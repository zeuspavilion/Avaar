"""Fish Speech 1.5 synthesis worker for a calibrated local profile.

Runs as a separate process so GPU memory is released when speech is ready.
"""
import json
import os
import re
import sys
import threading
from pathlib import Path


def main():
    profile = Path(sys.argv[1])
    text = sys.argv[2]
    target = Path(sys.argv[3])
    seed_offset = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    config = json.loads((profile / "fish.json").read_text(encoding="utf8"))
    root = Path(__file__).resolve().parents[1]
    fish_root = root / "models" / "fish-speech-1.5"
    runtime = root / "audit" / "ab"
    sys.path[:0] = [str(runtime / name) for name in ("fishwheel", "fishextra", "fish")]
    import numpy as np
    import soundfile as sf
    import torch
    torch.set_num_threads(min(4, torch.get_num_threads()))
    from tools.llama.generate import launch_thread_safe_queue
    from tools.vqgan.inference import load_model
    from tools.inference_engine import TTSInferenceEngine
    from tools.schema import ServeTTSRequest

    device = "cuda" if torch.cuda.is_available() else "cpu"
    precision = torch.float16 if device == "cuda" else torch.float32

    def fail(args):
        import traceback
        traceback.print_exception(args.exc_type, args.exc_value, args.exc_traceback)
        sys.stderr.flush()
        os._exit(1)

    threading.excepthook = fail
    decoder = load_model("firefly_gan_vq", str(next(fish_root.glob("firefly*.pth"))), device)
    queue = launch_thread_safe_queue(str(fish_root), device, precision, False)
    engine = TTSInferenceEngine(llama_queue=queue, decoder_model=decoder, precision=precision, compile=False)

    reference = dict(audio=(profile / config["reference"]).read_bytes(), text=config["reference_text"])
    seed = int(config.get("seed", 45)) + seed_offset
    base_tokens = int(config.get("max_new_tokens", 170))
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", text.strip()) if s.strip()]
    if not sentences:
        raise ValueError("Empty script")
    pieces = []
    rate = None
    for sentence in sentences:
        limit = min(1024, max(base_tokens, len(sentence.split()) * 10))
        request = ServeTTSRequest(text=sentence, references=[reference], seed=seed, max_new_tokens=limit)
        audio = None
        for result in engine.inference(request):
            if result.code == "error":
                raise result.error
            if result.code == "final":
                rate, wave = result.audio
                audio = np.asarray(wave, dtype=np.float32).reshape(-1)
        if audio is None or len(audio) < rate / 4 or not np.isfinite(audio).all() or float(np.max(np.abs(audio))) < 0.001:
            raise ValueError("Fish Speech produced no usable audio")
        pieces.append(audio)
    gap = np.zeros(int(0.25 * rate), dtype=np.float32)
    joined = pieces[0]
    for piece in pieces[1:]:
        joined = np.concatenate([joined, gap, piece])
    sf.write(target, joined, rate, subtype="PCM_16")
    print("Fish Speech generated", round(len(joined) / rate, 2), "seconds at", rate, "Hz", flush=True)


if __name__ == "__main__":
    main()
