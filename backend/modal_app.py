"""Modal serverless GPU deployment for the AI Video Dubbing backend.

Architecture:
  - CPU web container (`web`) handles HTTP uploads, status polling, and MP4 downloads
    so polling never burns GPU credits.
  - GPU worker (`run_dubbing_job`) runs on a T4/L4 GPU, scales to 0 when idle ($0),
    and shares state via Modal Dict + persistent Modal Volumes.

Deploy:
  pip install modal
  modal setup
  modal deploy backend/modal_app.py
"""

import os
import shutil
import time
import uuid
from pathlib import Path

import modal

app = modal.App("avaar-backend")

# Persistent volumes: XTTS-v2 weights (~1.8 GB) and per-job media files
tts_volume = modal.Volume.from_name("avaar-tts-cache", create_if_missing=True)
jobs_volume = modal.Volume.from_name("avaar-jobs-data", create_if_missing=True)

# Shared job status store across CPU web container and GPU worker
jobs_dict = modal.Dict.from_name("avaar-jobs-state", create_if_missing=True)

BACKEND_DIR = Path(__file__).parent

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "git", "curl", "libgl1", "libglib2.0-0", "libsndfile1")
    .pip_install("numpy<2.0")
    .pip_install(
        "torch==2.6.0",
        "torchaudio==2.6.0",
        extra_index_url="https://download.pytorch.org/whl/cu124",
    )
    .pip_install(
        "transformers==4.46.3",
        "coqpit==0.0.17",
        "TTS==0.22.0",
        "fastapi>=0.110.0",
        "python-multipart>=0.0.9",
        "aiofiles>=23.2.1",
        "opencv-python-headless>=4.8.0",
        "face-alignment>=1.4.1",
        "gdown>=5.1.0",
        "librosa>=0.10.0",
        "scipy>=1.11.0",
        "tqdm>=4.66.0",
    )
    .run_commands(
        "git clone https://github.com/Rudrabha/Wav2Lip.git /app/Wav2Lip",
        "mkdir -p /app/Wav2Lip/checkpoints /app/Wav2Lip/face_detection/detection/sfd /app/Wav2Lip/temp",
        'curl -L --retry 5 -o /app/Wav2Lip/checkpoints/wav2lip_gan.pth "https://huggingface.co/Nekochu/Wav2Lip/resolve/main/wav2lip_gan.pth"',
        'curl -L --retry 5 -o /app/Wav2Lip/face_detection/detection/sfd/s3fd.pth "https://www.adrianbulat.com/downloads/python-fan/s3fd-619a316812.pth"',
    )
    .env({
        "COQUI_TOS_AGREED": "1",
        "PYTHONUNBUFFERED": "1",
        "PYTHONUTF8": "1",
        "LANG": "C.UTF-8",
        "LC_ALL": "C.UTF-8",
    })
    .add_local_file(
        str(BACKEND_DIR / "Wav2Lip" / "inference.py"),
        remote_path="/app/Wav2Lip/inference.py",
    )
    .add_local_file(
        str(BACKEND_DIR / "patches" / "audio.py"),
        remote_path="/app/Wav2Lip/audio.py",
    )
    .add_local_file(str(BACKEND_DIR / "voice_clone.py"), remote_path="/app/voice_clone.py")
    .add_local_file(str(BACKEND_DIR / "lip_sync.py"), remote_path="/app/lip_sync.py")
    .add_local_file(str(BACKEND_DIR / "video_utils.py"), remote_path="/app/video_utils.py")
)

JOBS_ROOT = Path("/data/jobs")
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "250")) * 1024 * 1024
MAX_VIDEO_SECONDS = float(os.getenv("MAX_VIDEO_SECONDS", "600"))
MAX_TEXT_CHARS = int(os.getenv("MAX_TEXT_CHARS", "2500"))
JOB_TTL_SECONDS = int(os.getenv("JOB_TTL_SECONDS", "3600"))


@app.function(
    image=image,
    gpu="T4",  # Change to "L4" for ~2x faster rendering
    timeout=600,
    scaledown_window=30,
    max_containers=2,
    volumes={
        "/root/.local/share/tts": tts_volume,
        "/data/jobs": jobs_volume,
    },
)
def run_dubbing_job(job_id: str, text: str, language: str) -> None:
    """Run audio extraction, XTTS-v2 voice cloning, and Wav2Lip on a cloud GPU."""
    import sys

    sys.path.insert(0, "/app")
    from lip_sync import sync_lips
    from video_utils import check_min_audio_duration, extract_audio
    from voice_clone import clone_voice, offload_tts_model

    jobs_volume.reload()
    tts_volume.reload()

    job_dir = JOBS_ROOT / job_id
    input_video = job_dir / "input.mp4"
    audio_wav = job_dir / "audio.wav"
    speech_wav = job_dir / "speech.wav"
    output_mp4 = job_dir / "output.mp4"

    try:
        jobs_dict[job_id] = {
            "status": "processing",
            "progress": 5,
            "message": "Extracting audio from video",
        }
        extract_audio(input_video, audio_wav)
        check_min_audio_duration(
            audio_wav, min_seconds=3.0, max_seconds=MAX_VIDEO_SECONDS
        )

        jobs_dict[job_id] = {
            "status": "processing",
            "progress": 20,
            "message": "Cloning voice with XTTS-v2 (GPU)",
        }
        clone_voice(audio_wav, text, language, speech_wav)
        tts_volume.commit()
        offload_tts_model()

        jobs_dict[job_id] = {
            "status": "processing",
            "progress": 60,
            "message": "Syncing lips with Wav2Lip (GPU)",
        }
        sync_lips(input_video, speech_wav, output_mp4)

        jobs_volume.commit()
        jobs_dict[job_id] = {
            "status": "done",
            "progress": 100,
            "message": "Complete — ready to download",
        }
    except Exception as exc:
        jobs_dict[job_id] = {"status": "error", "progress": 0, "message": str(exc)}
        print(f"[modal_pipeline] Job {job_id} failed: {exc}")


@app.function(
    image=image,
    volumes={"/data/jobs": jobs_volume},
    timeout=300,
)
@modal.asgi_app()
def fastapi_app():
    """Lightweight CPU web server for FastAPI endpoints."""
    import aiofiles
    from fastapi import FastAPI, File, Form, UploadFile
    from fastapi.middleware.cors import CORSMiddleware
    from fastapi.responses import FileResponse, JSONResponse

    web = FastAPI(title="AI Video Dubbing API (Modal)")

    # Allow Vercel + localhost by default; override via CORS_ORIGINS env var
    cors_env = os.getenv("CORS_ORIGINS", "*")
    allow_origins = [o.strip() for o in cors_env.split(",") if o.strip()]
    web.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    def _cleanup_expired() -> None:
        if not JOBS_ROOT.exists():
            return
        cutoff = time.time() - JOB_TTL_SECONDS
        removed = False
        for entry in JOBS_ROOT.iterdir():
            if entry.is_dir():
                try:
                    if entry.stat().st_mtime < cutoff:
                        shutil.rmtree(entry, ignore_errors=True)
                        jobs_dict.pop(entry.name, None)
                        removed = True
                except OSError:
                    pass
        if removed:
            jobs_volume.commit()

    @web.post("/process")
    async def process_video(
        video: UploadFile = File(...),
        text: str = Form(...),
        language: str = Form(default="en"),
    ) -> JSONResponse:
        cleaned_text = text.strip()
        if not cleaned_text:
            return JSONResponse({"error": "text must not be empty"}, status_code=422)
        if len(cleaned_text) > MAX_TEXT_CHARS:
            return JSONResponse(
                {"error": f"text exceeds maximum length of {MAX_TEXT_CHARS} characters"},
                status_code=422,
            )

        content = await video.read()
        if len(content) > MAX_UPLOAD_BYTES:
            max_mb = MAX_UPLOAD_BYTES // (1024 * 1024)
            return JSONResponse(
                {"error": f"video exceeds maximum size of {max_mb} MB"},
                status_code=413,
            )

        jobs_volume.reload()
        _cleanup_expired()

        job_id = str(uuid.uuid4())
        job_dir = JOBS_ROOT / job_id
        job_dir.mkdir(parents=True, exist_ok=True)

        async with aiofiles.open(job_dir / "input.mp4", "wb") as f:
            await f.write(content)

        jobs_volume.commit()
        jobs_dict[job_id] = {"status": "queued", "progress": 0, "message": "Queued on GPU"}

        run_dubbing_job.spawn(job_id, cleaned_text, language)
        return JSONResponse({"job_id": job_id})

    @web.get("/status/{job_id}")
    async def get_status(job_id: str) -> JSONResponse:
        state = jobs_dict.get(job_id)
        if state is None:
            return JSONResponse(
                {"status": "not_found", "progress": 0, "message": "Job not found"},
                status_code=404,
            )
        return JSONResponse(state)

    @web.get("/download/{job_id}")
    async def download_result(job_id: str):
        jobs_volume.reload()
        output_path = JOBS_ROOT / job_id / "output.mp4"
        if not output_path.exists():
            return JSONResponse({"error": "Output not ready"}, status_code=404)
        return FileResponse(
            str(output_path),
            media_type="video/mp4",
            filename=f"dubbed_{job_id[:8]}.mp4",
        )

    @web.delete("/job/{job_id}")
    async def delete_job(job_id: str) -> JSONResponse:
        jobs_volume.reload()
        job_dir = JOBS_ROOT / job_id
        if job_dir.exists():
            shutil.rmtree(job_dir, ignore_errors=True)
            jobs_volume.commit()
        jobs_dict.pop(job_id, None)
        return JSONResponse({"deleted": job_id})

    @web.get("/")
    async def health() -> JSONResponse:
        return JSONResponse({"status": "ok", "service": "AI Video Dubbing API (Modal)"})

    return web
