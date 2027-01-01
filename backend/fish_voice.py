"""Default English voice: Fish Speech 1.5 using a calibrated profile reference."""
import json
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

WORKER = Path(__file__).resolve().with_name("fish_worker.py")
ROOT = WORKER.parents[1]
TARGET_RATE = 24000


def fish_profile(folder) -> dict | None:
    """Return the Fish Speech config in the profile folder, if complete."""
    if not folder:
        return None
    folder = Path(folder)
    config = folder / "fish.json"
    if not config.is_file():
        return None
    try:
        data = json.loads(config.read_text(encoding="utf8"))
    except (OSError, ValueError):
        return None
    reference = data.get("reference", "")
    if not reference or not data.get("reference_text") or not (folder / reference).is_file():
        return None
    return data


def _run_worker(folder: Path, text: str, partial: Path, cancel: Path, log_path: Path, seed_offset: int) -> None:
    with log_path.open("wb") as log:
        proc = subprocess.Popen(
            [sys.executable, str(WORKER), str(folder), text, str(partial), str(seed_offset)],
            cwd=str(ROOT), stdout=log, stderr=subprocess.STDOUT,
        )
        while proc.poll() is None:
            if cancel.exists():
                proc.kill()
                proc.wait()
                raise InterruptedError("Cancelled")
            time.sleep(0.3)
        if cancel.exists():
            raise InterruptedError("Cancelled")
        if proc.returncode != 0:
            raise RuntimeError(f"Fish Speech worker exited with code {proc.returncode}")


def fish_speech(folder, text: str, target) -> None:
    """Generate speech for text with Fish Speech and write a 24 kHz mono WAV."""
    folder, target = Path(folder).resolve(), Path(target)
    cancel = target.parent / "cancel.request"
    partial = target.parent / "fish-speech.wav"
    log_path = target.parent / ".fish-speech.log"
    error = None
    for seed_offset in (0, 1):
        partial.unlink(missing_ok=True)
        try:
            _run_worker(folder, text, partial, cancel, log_path, seed_offset)
            audio, rate = sf.read(partial, dtype="float32", always_2d=True)
        except InterruptedError:
            partial.unlink(missing_ok=True)
            log_path.unlink(missing_ok=True)
            raise
        except Exception as exc:
            error = exc
            continue
        channel = audio.mean(axis=1)
        if len(channel) < rate * 0.25 or not np.isfinite(channel).all() or float(np.max(np.abs(channel))) < 0.001:
            error = ValueError("Fish Speech produced no usable audio")
            continue
        if rate != TARGET_RATE:
            channel = resample_poly(channel, TARGET_RATE, rate).astype(np.float32)
        channel = channel * (0.86 / float(np.max(np.abs(channel))))
        tmp = target.with_suffix(".tmp.wav")
        sf.write(tmp, channel, TARGET_RATE, subtype="PCM_16")
        tmp.replace(target)
        partial.unlink(missing_ok=True)
        log_path.unlink(missing_ok=True)
        return
    partial.unlink(missing_ok=True)
    raise error or RuntimeError("Fish Speech failed")
