"""XTTS-v2 voice cloning wrapper.

Pinned stack: TTS==0.22.0 + transformers==4.46.3 + torch==2.6.0
This combination is confirmed working by multiple open-source dubbing repos
(ViDubb, etc). Do not upgrade transformers past 4.46.x without retesting XTTS.

The TTS model is loaded once as a module-level singleton so subsequent jobs
within the same server process reuse the loaded weights.

First run: XTTS-v2 (~1.8 GB) is downloaded to
  ~/.local/share/tts/tts_models--multilingual--multi-dataset--xtts_v2/
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import TYPE_CHECKING

# Prevent interactive Coqui TOS prompt from hanging non-interactive server startup
os.environ.setdefault("COQUI_TOS_AGREED", "1")

import torch

# torch 2.6 changed torch.load default to weights_only=True.
# Coqui XTTS checkpoints use pickle with custom TTS classes — they need weights_only=False.
_real_torch_load = torch.load


def _torch_load_compat(*args, **kwargs):
    kwargs.setdefault("weights_only", False)
    return _real_torch_load(*args, **kwargs)


torch.load = _torch_load_compat  # type: ignore[assignment]

if TYPE_CHECKING:
    from TTS.api import TTS as TTSType

# Supported XTTS-v2 language codes (matches frontend dropdown)
SUPPORTED_LANGUAGES = {
    "en", "es", "fr", "de", "it", "pt", "pl", "tr",
    "ru", "nl", "cs", "ar", "zh-cn", "hu", "ko", "ja", "hi",
}

_tts_model: TTSType | None = None


def _get_device() -> str:
    if torch.cuda.is_available():
        return "cuda"
    if torch.backends.mps.is_available() and torch.backends.mps.is_built():
        return "mps"
    return "cpu"


def get_tts_model() -> "TTSType":
    """Return the singleton XTTS-v2 model, loading it on first call."""
    global _tts_model
    device = _get_device()
    if _tts_model is None:
        from TTS.api import TTS

        print(f"[voice_clone] Loading XTTS-v2 on {device} …")
        _tts_model = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(device)
        print("[voice_clone] XTTS-v2 ready.")
    elif device == "cuda":
        _tts_model.to(device)
    return _tts_model


def offload_tts_model() -> None:
    """Move XTTS-v2 off GPU VRAM so Wav2Lip can use the full GPU memory."""
    if _tts_model is not None and torch.cuda.is_available():
        _tts_model.to("cpu")
        torch.cuda.empty_cache()


def _clone_voice_fish(
    reference_audio: Path,
    text: str,
    output_path: Path,
) -> Path:
    """Synthesise speech via a running Fish Speech 1.5 API server."""
    import base64
    import urllib.request
    import json

    fish_url = os.getenv("FISH_API_URL", "http://127.0.0.1:8080/v1/tts")
    audio_b64 = base64.b64encode(reference_audio.read_bytes()).decode("ascii")
    payload = json.dumps({
        "text": text,
        "references": [{"audio": audio_b64, "text": ""}],
        "format": "wav",
        "streaming": False,
    }).encode("utf-8")

    req = urllib.request.Request(
        fish_url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=600) as resp:
        output_path.write_bytes(resp.read())
    return output_path


def clone_voice(
    reference_audio: Path,
    text: str,
    language: str,
    output_path: Path,
) -> Path:
    """Generate speech that mimics the speaker in reference_audio.

    Uses VOICE_ENGINE=fish (Fish Speech 1.5) when configured, otherwise XTTS-v2.
    """
    engine = os.getenv("VOICE_ENGINE", "xtts").lower()
    if engine == "fish":
        return _clone_voice_fish(reference_audio, text, output_path)

    if language not in SUPPORTED_LANGUAGES:
        raise ValueError(
            f"Language '{language}' is not supported by XTTS-v2. "
            f"Supported: {sorted(SUPPORTED_LANGUAGES)}"
        )

    model = get_tts_model()
    model.tts_to_file(
        text=text,
        speaker_wav=str(reference_audio),
        language=language,
        file_path=str(output_path),
    )
    return output_path
