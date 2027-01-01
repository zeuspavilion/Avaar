"""FastAPI backend for the AI Video Dubbing System.

Endpoints:
  POST   /process          — upload video + text, start background pipeline
  GET    /status/{job_id}  — poll processing status
  GET    /download/{job_id}— stream finished MP4
  DELETE /job/{job_id}     — cleanup job files + state

The pipeline (run_pipeline) is a plain def so FastAPI's BackgroundTasks
dispatches it on the threadpool executor — correct for CPU/GPU-bound work.
"""

from __future__ import annotations

import os
import secrets
import re
import asyncio
import shutil
import json
import psutil
import threading
import uuid
from pathlib import Path
from typing import Any

import aiofiles
from fastapi import BackgroundTasks, FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

# ── App setup ───────────────────────────────────────────────────────────────

app = FastAPI(title="AI Video Dubbing API")

_cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── State ────────────────────────────────────────────────────────────────────

# In-memory job store — survives within a single uvicorn worker process.
# Keys: job_id (str)
# Values: { status, progress, message }
jobs: dict[str, dict[str, Any]] = {}

# Serialize GPU jobs so concurrent requests don't OOM a 4 GB GPU
_gpu_lock = threading.Lock()

def warm_models():
    with _gpu_lock:
        try:
            import torch
            torch.set_num_threads(min(4,torch.get_num_threads()))
            from voice_clone import get_tts_model,offload_tts_model
            from fast_render import load_renderer
            from voice_match import pitch
            get_tts_model()
            offload_tts_model()
            load_renderer()
            print("Avaar voice and renderer imports ready",flush=True)
        except Exception as exc:
            print("Warmup deferred:",exc,flush=True)

@app.on_event("startup")
async def start_warmup():
    if os.getenv("AVAAR_WARMUP","1")=="1" and (Path(__file__).resolve().parents[1]/"models/v5-local/profile.json").exists():
        threading.Thread(target=warm_models,daemon=True).start()

JOBS_DIR = Path(__file__).parent / "jobs"
JOBS_DIR.mkdir(exist_ok=True)

AVATARS = JOBS_DIR.parent / "avatars"
AVATARS.mkdir(exist_ok=True)
active_avatars = {}
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "1024")) * 1024 * 1024
MAX_VIDEO_SECONDS = float(os.getenv("MAX_VIDEO_SECONDS", "600"))
MAX_TEXT_CHARS = int(os.getenv("MAX_TEXT_CHARS", "2500"))

def _update(job_id: str, status: str, progress: int, message: str) -> None:
    jobs[job_id] = {"status": status, "progress": progress, "message": message}


def run_pipeline(job_id: str, job_dir: Path, text: str, language: str, mode: str = "balanced", avatar: Path | None = None, voice_mode: str = "v5") -> None:
    def cancelled():
        if job_id not in jobs or jobs[job_id]['status'] == 'cancelled':
            return True
        if (job_dir / "cancel.request").exists():
            _update(job_id,"cancelled",0,"Render cancelled")
            return True
        return False
    if cancelled():
        return
    with _gpu_lock:
        if cancelled():
            return
        try:
            from lip_sync import sync_lips
            from video_utils import check_min_audio_duration, extract_audio
            from voice_clone import clone_voice, offload_tts_model

            input_video = (avatar or job_dir) / "input.mp4"
            audio_wav = (avatar or job_dir) / "audio.wav"
            speech_wav = job_dir / "speech.wav"
            output_mp4 = job_dir / "output.mp4"

            from v5_profile import profile_for, SCRIPT, check_export
            profile=profile_for(input_video)
            direct = language == "en" and voice_mode == "direct"
            if profile and language=="en" and not direct and text.strip()==SCRIPT:
                check_export(profile/'approved.mp4')
                shutil.copyfile(profile/'approved.mp4',output_mp4)
                _update(job_id,"done",100,"Reused approved V5 render")
                return
            # Step 1 - extract speaker audio
            _update(job_id, "processing", 5, "Extracting audio from video")
            if direct:
                audio_wav = job_dir / "direct-reference.wav"
            elif profile and language=="en":
                audio_wav=profile/'reference.wav'
            if not audio_wav.exists():
                partial = audio_wav.with_name("extracting.wav")
                extract_audio(input_video, partial, highpass=not direct)
                partial.replace(audio_wav)
            check_min_audio_duration(
                audio_wav, min_seconds=3.0, max_seconds=MAX_VIDEO_SECONDS
            )

            if cancelled():
                return
            # Step 2 — clone voice & synthesise new speech
            folder = profile or avatar or job_dir
            from fish_voice import fish_profile
            fish = language == "en" and not direct and fish_profile(folder) is not None
            _update(job_id, "processing", 6, f"Cloning voice with {'Fish Speech' if fish else 'XTTS-v2'} (GPU)")
            try:
                if direct:
                    from voice_clone import direct_english
                    direct_english(audio_wav, text, speech_wav)
                elif fish:
                    try:
                        from fish_voice import fish_speech
                        fish_speech(folder, text, speech_wav)
                    except InterruptedError:
                        raise
                    except Exception as exc:
                        print(f"Fish Speech failed, using XTTS: {exc}", flush=True)
                        _update(job_id, "processing", 6, "Cloning voice with XTTS-v2 (GPU)")
                        from avatar_voice import english_speech
                        english_speech(folder,text,speech_wav,match=True)
                elif language=="en":
                    from avatar_voice import english_speech
                    english_speech(folder,text,speech_wav,match=True)
                else:
                    clone_voice(audio_wav, text, language, speech_wav)
            finally:
                offload_tts_model()

            if cancelled():
                return
            # Step 3 — lip sync
            _update(job_id, "processing", 21, "Syncing lips with MuseTalk 1.5 (GPU, may take several minutes)")
            if profile:
                input_video=profile/'input.mp4'
                mode='ultra'
            pending=job_dir/'checking.mp4'
            finished=False
            if (profile or avatar) and mode=="ultra":
                from fast_render import prepared_render
                finished=prepared_render(input_video,speech_wav,pending,profile or avatar)
            if not finished:
                sync_lips(input_video, speech_wav, pending, mode=mode, avatar_dir=profile or avatar or job_dir)
            if cancelled(): return
            check_export(pending,speech_wav)
            if cancelled(): return
            pending.replace(output_mp4)

            _update(job_id, "done", 100, "Complete — ready to download")

        except Exception as exc:
            if cancelled():
                return
            message = str(exc)
            if avatar:
                message = message.replace(avatar.name,"[local avatar]")
            jobs[job_id] = {"status":"error","progress":0,"message":message}
            print(f"[pipeline] Job {job_id} failed: {message}")


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.post("/process")
async def process_video(
    background_tasks: BackgroundTasks,
    video: UploadFile | None = File(default=None),
    avatar_key: str = Form(default=""),
    save_avatar: bool = Form(default=False),
    text: str = Form(...),
    language: str = Form(default="en"),
    mode: str = Form(default="ultra"),
    voice_mode: str = Form(default="v5"),
) -> JSONResponse:
    """Accept a video upload + new script and start the dubbing pipeline."""
    if voice_mode not in {"v5", "direct"} or (voice_mode == "direct" and language != "en"):
        return JSONResponse({"error":"Unsupported voice mode for this language"},status_code=422)
    if mode not in {"preview","balanced","ultra"}:
        return JSONResponse({"error":"Unknown quality mode"},status_code=422)
    cleaned_text = text.strip()
    if not cleaned_text:
        return JSONResponse({"error": "text must not be empty"}, status_code=422)
    if len(cleaned_text) > MAX_TEXT_CHARS:
        return JSONResponse(
            {"error": f"text exceeds maximum length of {MAX_TEXT_CHARS} characters"},
            status_code=422,
        )

    if bool(video)==bool(avatar_key):
        return JSONResponse({"error":"Choose one recording or saved avatar"},status_code=422)
    avatar=None
    if avatar_key:
        if not re.fullmatch("[0-9a-f]{64}",avatar_key) or not (AVATARS/avatar_key/"input.mp4").is_file():
            return JSONResponse({"error":"Saved avatar unavailable on this device"},status_code=404)
        avatar=AVATARS/avatar_key
    job_id=str(uuid.uuid4())
    job_dir=JOBS_DIR/job_id
    job_dir.mkdir()
    if video:
        if save_avatar:
            avatar_key=secrets.token_hex(32)
            avatar=AVATARS/avatar_key
            avatar.mkdir()
        partial=(avatar or job_dir)/"upload.mp4"
        size=0
        try:
            async with aiofiles.open(partial,"wb") as file:
                while chunk := await video.read(1024*1024):
                    size+=len(chunk)
                    if size>MAX_UPLOAD_BYTES:
                        return JSONResponse({"error":f"Upload exceeds {MAX_UPLOAD_BYTES//1048576} MB"},status_code=413)
                    await file.write(chunk)
            if avatar:
                from lip_sync import _duration
                duration=await asyncio.to_thread(_duration,partial)
                if not 59.95<=duration<=300.05:
                    return JSONResponse({"error":"A saved avatar needs a 1 to 5 minute recording."},status_code=422)
            partial.replace(partial.with_name("input.mp4"))
        finally:
            partial.unlink(missing_ok=True)
            if not (partial.parent/"input.mp4").exists():
                if avatar: avatar.rmdir()
                job_dir.rmdir()
    _update(job_id,"queued",0,"Waiting for GPU")
    if avatar:
        active_avatars[job_id]=avatar
    background_tasks.add_task(render_job,job_id,job_dir,cleaned_text,language,mode,avatar,voice_mode)
    return JSONResponse({"job_id":job_id,"avatar_key":avatar_key})


def render_job(job_id,*args):
    try:
        run_pipeline(job_id,*args)
    finally:
        active_avatars.pop(job_id,None)


@app.post("/avatar/remove")
async def remove_avatar(avatar_key: str=Form(...)):
    if not re.fullmatch("[0-9a-f]{64}",avatar_key):
        return JSONResponse({"error":"Invalid avatar"},status_code=400)
    path=AVATARS/avatar_key
    if path in active_avatars.values():
        return JSONResponse({"error":"Avatar is rendering"},status_code=409)
    if path.is_dir() and not path.is_symlink() and path.resolve().parent==AVATARS.resolve():
        shutil.rmtree(path)
    return {"removed":True}


@app.get("/status/{job_id}")
async def get_status(job_id: str) -> JSONResponse:
    """Return current job status."""
    if job_id not in jobs:
        return JSONResponse(
            {"status": "not_found", "progress": 0, "message": "Job not found"},
            status_code=404,
        )
    data = jobs[job_id].copy()
    folder = JOBS_DIR / job_id
    if data["status"] in ("queued","processing"):
        data["ram_percent"] = psutil.virtual_memory().percent
        if data["progress"] >= 21:
            try:
                data.update(json.loads((folder / "progress.json").read_text(encoding="utf8")))
            except (OSError, ValueError):
                pass
        if (folder / "cancel.request").exists():
            data.update(status="cancelling",message="Stopping at the next safe point")
    if data["status"] == "done":
        try:
            data["performance"]=json.loads((folder/"performance.json").read_text(encoding="utf8"))
        except (OSError,ValueError):
            pass
    return JSONResponse(data)


@app.post("/cancel/{job_id}")
async def cancel_job(job_id: str):
    job = jobs.get(job_id)
    if not job:
        return JSONResponse({"error":"Unknown job"}, status_code=404)
    if job["status"] not in ("processing","queued"):
        return JSONResponse({"error":"Already finished"}, status_code=409)
    (JOBS_DIR / job_id / "cancel.request").touch()
    if job["status"] == "queued":
        _update(job_id,"cancelled",0,"Render cancelled")
    return {"accepted": True}


@app.get("/download/{job_id}")
async def download_result(job_id: str) -> FileResponse:
    """Stream the finished MP4. Supports HTTP range requests for video scrubbing."""
    output_path = JOBS_DIR / job_id / "output.mp4"
    if not output_path.exists():
        return JSONResponse({"error": "Output not ready"}, status_code=404)
    return FileResponse(
        str(output_path),
        media_type="video/mp4",
        filename=f"dubbed_{job_id[:8]}.mp4",
    )


@app.delete("/job/{job_id}")
async def delete_job(job_id: str) -> JSONResponse:
    """Remove job files and state."""
    try:
        if str(uuid.UUID(job_id)) != job_id:
            raise ValueError
    except ValueError:
        return JSONResponse({"error":"Invalid job ID"},status_code=400)
    if jobs.get(job_id,{}).get("status") in ("queued","processing"):
        return JSONResponse({"error":"Cancel the active render first"},status_code=409)
    job_dir = JOBS_DIR / job_id
    if job_dir.exists():
        shutil.rmtree(job_dir)
    jobs.pop(job_id, None)
    return JSONResponse({"deleted": job_id})


@app.get("/")
async def health() -> JSONResponse:
    return JSONResponse({"status": "ok", "service": "AI Video Dubbing API"})

