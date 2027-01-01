"""Deploy from a clean checkout with modal deploy backend/modal_app.py.

Only code and a public model manifest are packaged. Never mount the project
root, jobs, cache directories, or a person's calibrated V5 profile.
"""
from pathlib import Path
import modal

ROOT = Path(__file__).resolve().parents[1]
app = modal.App("avaar-backend")
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "libgl1", "libglib2.0-0", "libsndfile1", "libgomp1", "espeak-ng", "git")
    .pip_install("torch==2.6.0", "torchvision==0.21.0", "torchaudio==2.6.0",
                 index_url="https://download.pytorch.org/whl/cu124")
    .pip_install(
        "numpy==1.26.4", "transformers==4.46.2", "coqui-tts==0.25.3",
        "diffusers==0.30.2", "accelerate==0.28.0", "huggingface-hub==0.36.2",
        "opencv-python-headless<4.12", "face-alignment==1.5.0", "einops>=0.7",
        "fastapi>=0.115", "python-multipart>=0.0.9", "aiofiles", "psutil",
        "librosa>=0.10.1", "soundfile", "scipy", "omegaconf==2.3.0",
        "hydra-core==1.3.2", "loguru", "loralib", "natsort", "tiktoken==0.8.0",
        "vector-quantize-pytorch==1.14.24", "einx==0.2.2", "lightning==2.5.0",
        "pytorch-lightning==2.5.0", "torchmetrics==1.6.1", "ormsgpack",
        "opencc-python-reimplemented", "resampy", "pydub", "pyrootutils",
    )
    .run_commands("git clone https://github.com/fishaudio/fish-speech.git /srv/audit/ab/fish && cd /srv/audit/ab/fish && git checkout 7902e408c85b37193ce3f3c2361ca3c76be0d533")
    .pip_install("click")
    .env({"CORS_ORIGINS": "https://avaar.vercel.app,http://localhost:3000", "PYTHONUNBUFFERED": "1",
          "HF_HUB_OFFLINE": "1", "TORCH_HOME": "/srv/torch", "AVAAR_CLOUD": "1"})
)

def deployment_files():
    backend = ROOT / "backend"
    for name in ("main avatar_voice fast_render fish_voice fish_worker lip_sync "
                 "reference_audio v5_profile video_utils voice_clone voice_match").split():
        yield backend / (name + ".py"), "/srv/backend/" + name + ".py"
    muse = backend / "MuseTalk"
    for pattern in (
        "avatar_render.py", "export_video.py", "face_track.py", "realism.py",
        "render_progress.py", "steady_start.py", "v5_quality.py", "scripts/inference.py",
        "musetalk/models/*.py", "musetalk/utils/*.py", "musetalk/utils/face_detection/**/*.py",
        "musetalk/utils/face_parsing/*.py",
    ):
        paths = sorted(muse.glob(pattern))
        if not paths:
            raise FileNotFoundError(pattern)
        for path in paths:
            yield path, "/srv/backend/MuseTalk/" + path.relative_to(muse).as_posix()
weights = modal.Volume.from_name("avaar-public-models-v1", create_if_missing=True)
loader = modal.Image.debian_slim(python_version="3.11")
if modal.is_local():
    for name in ("model_cache.py", "model_manifest.json"):
        src = str(ROOT / "backend" / name)
        loader = loader.add_local_file(src, remote_path="/srv/backend/" + name)
        image = image.add_local_file(src, remote_path="/srv/backend/" + name)

@app.function(image=loader, volumes={"/model-cache": weights}, timeout=3600, max_containers=1)
def cache_models():
    import sys
    sys.path.insert(0, "/srv/backend")
    import model_cache
    return model_cache.populate(weights)

if modal.is_local():
    for source, destination in deployment_files():
        if not source.is_file() or source.is_symlink() or not source.stat().st_size and source.name != "__init__.py":
            raise FileNotFoundError(source)
        image = image.add_local_file(str(source), remote_path=destination)

# Keep status polling and cancellation on the same worker as the in-memory GPU queue.
@app.function(image=image, gpu="T4", timeout=14400, max_containers=1,
              scaledown_window=300, volumes={
                  "/model-cache": weights.read_only(),
                  "/srv/backend/jobs": modal.Volume.from_name("avaar-jobs-data", create_if_missing=True),
                  "/srv/backend/avatars": modal.Volume.from_name("avaar-avatars-data", create_if_missing=True),
              })
@modal.concurrent(max_inputs=16)
@modal.asgi_app()
def fastapi_app():
    import sys
    sys.path.insert(0, "/srv/backend")
    import model_cache
    if not model_cache.available():
        cache_models.remote()
        weights.reload()
    model_cache.link_files()
    from main import app as api
    return api
