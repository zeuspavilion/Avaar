"""XTTS-v2 voice cloning wrapper.

Pinned stack: TTS==0.22.0 + transformers==4.46.3 + torch==2.6.0
This combination is confirmed working by multiple open-source dubbing repos
(ViDubb, etc). Do not upgrade transformers past 4.46.x without retesting XTTS.

The TTS model is loaded once as a module-level singleton so subsequent jobs
within the same server process reuse the loaded weights.

XTTS-v2 is loaded from the existing project directory
  models/tts/tts_models--multilingual--multi-dataset--xtts_v2/
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import TYPE_CHECKING

MODEL_ROOT = Path(__file__).resolve().parents[1] / "models"
os.environ["TTS_HOME"] = str(MODEL_ROOT)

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
        folder = MODEL_ROOT / "tts" / "tts_models--multilingual--multi-dataset--xtts_v2"
        for name in ("config.json","model.pth","vocab.json","speakers_xtts.pth"):
            if not (folder / name).is_file():
                raise FileNotFoundError(f"Missing local XTTS file: {folder / name}")
        from TTS.api import TTS

        print(f"[voice_clone] Loading XTTS-v2 on {device} …")
        _tts_model = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(device)
        print("[voice_clone] XTTS-v2 ready.")
    elif device == "cuda":
        _tts_model.to(device)
    return _tts_model


def offload_tts_model() -> None:
    """Move XTTS-v2 off GPU VRAM so MuseTalk can use the full GPU memory."""
    if _tts_model is not None and torch.cuda.is_available():
        _tts_model.to("cpu")
        torch.cuda.empty_cache()


def direct_english(reference: Path, text: str, target: Path) -> None:
    """Single XTTS pass with the original recording and default sampling."""
    model = get_tts_model()
    with torch.random.fork_rng():
        torch.manual_seed(45)
        model.tts_to_file(text=text, speaker_wav=str(reference),
                          language="en", file_path=str(target))


def clone_voice(
    reference_audio: Path,
    text: str,
    language: str,
    output_path: Path,
) -> Path:
    """Generate speech that mimics the speaker in reference_audio.

    Args:
        reference_audio: WAV file extracted from the original video (>=3 s).
        text:            New script to synthesise.
        language:        ISO 639-1 code — must be in SUPPORTED_LANGUAGES.
        output_path:     Destination WAV file path.

    Returns:
        output_path on success.
    """
    if language not in SUPPORTED_LANGUAGES:
        raise ValueError(
            f"Language '{language}' is not supported by XTTS-v2. "
            f"Supported: {sorted(SUPPORTED_LANGUAGES)}"
        )

    from reference_audio import select_reference
    reference_audio = select_reference(reference_audio, output_path.with_suffix(".reference.wav"))
    model = get_tts_model()
    model.tts_to_file(
        text=text,
        speaker_wav=str(reference_audio),
        language=language,
        file_path=str(output_path),
        temperature=0.65, top_p=0.83,
    )
    return output_path


