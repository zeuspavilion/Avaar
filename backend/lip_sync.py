"""Lip-sync wrapper for MuseTalk 1.5 (replaces Wav2Lip).

MuseTalk's inference is a standalone script (relative paths, writes temp
folders under its own tree), so it runs as a subprocess with cwd set to the
MuseTalk folder.  Output keeps the source video resolution and frame rate.

The old Wav2Lip implementation stays in Wav2Lip/ and can be restored with
``git checkout backend/lip_sync.py``.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).parent.resolve()
MUSETALK_DIR = BACKEND_DIR / "MuseTalk"
UNET_MODEL = MUSETALK_DIR / "models" / "musetalkV15" / "unet.pth"
UNET_CONFIG = MUSETALK_DIR / "models" / "musetalkV15" / "musetalk.json"

# Fallback if ffmpeg is not on PATH when the subprocess starts
FFMPEG_FALLBACK_DIR = BACKEND_DIR.parent / "tools" / "bin"


def _check_setup() -> None:
    if not UNET_MODEL.exists():
        raise RuntimeError(
            f"MuseTalk model not found at {UNET_MODEL}. "
            "Run backend/MuseTalk/fetch_models.sh first."
        )
    if not UNET_CONFIG.exists():
        raise RuntimeError(f"MuseTalk config not found at {UNET_CONFIG}.")


def _ffmpeg_dir() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return str(Path(exe).parent)
    return str(FFMPEG_FALLBACK_DIR)


def _tool(name: str) -> str:
    directory = Path(_ffmpeg_dir())
    exe = directory / (name + (".exe" if os.name == "nt" else ""))
    return str(exe if exe.exists() else name)


def _duration(media_path: Path) -> float:
    result = subprocess.run(
        [
            _tool("ffprobe"), "-v", "quiet",
            "-show_entries", "format=duration",
            "-of", "csv=p=0",
            str(media_path),
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    try:
        return float((result.stdout or "").strip())
    except ValueError:
        return 0.0


def _trim_video_to_audio(video_path: Path, audio_path: Path, work_dir: Path) -> Path:
    """Cut a long recording down to the new speech length.

    MuseTalk finds the face on every frame of the input video, even when the
    speech is shorter. Trimming first saves a lot of time on long uploads.
    """
    video_dur = _duration(video_path)
    audio_dur = _duration(audio_path)
    if audio_dur <= 0 or video_dur <= audio_dur + 0.5:
        return video_path

    trimmed = work_dir / "input_trimmed.mp4"
    result = subprocess.run(
        [
            _tool("ffmpeg"), "-y", "-v", "error",
            "-i", str(video_path),
            "-t", f"{audio_dur + 0.5:.3f}",
            "-c:v", "copy", "-an",
            str(trimmed),
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if result.returncode == 0 and trimmed.exists() and trimmed.stat().st_size > 0:
        return trimmed.resolve()
    return video_path


def sync_lips(
    video_path: Path,
    audio_path: Path,
    output_path: Path,
    mode: str = "balanced",
    avatar_dir: Path | None = None,
    **_ignored,
) -> Path:
    """Sync the speaker's lips in video_path to the speech in audio_path.

    Uses MuseTalk 1.5 at fp16.  Output resolution = input resolution.
    Takes several minutes for ~10 s of video on a 4 GB laptop GPU.
    """
    _check_setup()
    video_path = Path(video_path).resolve()
    audio_path = Path(audio_path).resolve()
    output_path = Path(output_path).resolve()
    out_dir = output_path.parent

    work_dir = out_dir / "musetalk_work"
    if work_dir.exists():
        shutil.rmtree(work_dir, ignore_errors=True)
    work_dir.mkdir(parents=True)

    reuse = avatar_dir is not None and mode == "ultra"
    if not reuse:
        video_path = _trim_video_to_audio(video_path, audio_path, work_dir)

    # MuseTalk reads tasks from a YAML file. Forward slashes avoid escaping.
    task_yaml = work_dir / "task.yaml"
    if not reuse:
        task_yaml.write_text(
            "task_0:\n"
            f'  video_path: "{video_path.as_posix()}"\n'
            f'  audio_path: "{audio_path.as_posix()}"\n'
            '  result_name: "synced.mp4"\n',
            encoding="utf-8",
        )
    
    result_dir = work_dir / "results"
    ff_dir = _ffmpeg_dir()

    cmd = [
        sys.executable, "-m", "scripts.inference",
        "--inference_config", str(task_yaml),
        "--result_dir", str(result_dir),
        "--unet_model_path", str(UNET_MODEL),
        "--unet_config", str(UNET_CONFIG),
        "--version", "v15",
        "--ffmpeg_path", ff_dir,
        "--use_float16",
        "--batch_size", "2" if mode == "ultra" else "4",     # fits 4 GB VRAM together with the other models
    ]

    env = os.environ.copy()
    env["AVAAR_MODE"] = mode
    env["AVAAR_JOB_DIR"] = str(out_dir)
    env["PATH"] = ff_dir + os.pathsep + env.get("PATH", "")

    if reuse:
        destination = result_dir / "v15" / "synced.mp4"
        destination.parent.mkdir(parents=True, exist_ok=True)
        cmd = [sys.executable, "-m", "avatar_render", str(video_path), str(audio_path),
               str(destination), str(avatar_dir.resolve())]

    result = subprocess.run(
        cmd,
        cwd=str(MUSETALK_DIR),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=14400,
        env=env,
    )

    produced = result_dir / "v15" / "synced.mp4"
    stdout = result.stdout or ""
    stderr = result.stderr or ""

    if result.returncode != 0 or not produced.exists():
        raise RuntimeError(
            "MuseTalk failed "
            f"(exit {result.returncode}, output exists: {produced.exists()}).\n"
            f"STDOUT tail: {stdout[-1500:]}\n"
            f"STDERR tail: {stderr[-1500:]}"
        )

    shutil.move(str(produced), str(output_path))
    shutil.rmtree(work_dir, ignore_errors=True)
    return output_path

