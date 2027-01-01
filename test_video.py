"""Test script for the Avaar video dubbing backend.

Usage:
  backend\\venv\\Scripts\\python.exe test_video.py [options]

Options:
  --backend URL   Backend base URL (default: Modal URL or BACKEND_URL env)
  --video PATH    Input video file (default: audit/ab/current/input.mp4)
  --text TEXT     New script text
  --language CODE Language code (default: en)
  --mode MODE     preview|balanced|ultra (default: ultra)
  --voice MODE    v5|direct (default: v5)
  --output PATH   Output MP4 path (default: test_output.mp4)
  --poll SECONDS  Poll interval (default: 5)
  --timeout SECS  Max wait time (default: 1800)
"""

import argparse
import os
import sys
import time
from pathlib import Path

import requests

DEFAULT_BACKEND = "https://ronitchoudharywork--avaar-backend-fastapi-app.us-east.modal.run"
DEFAULT_VIDEO = "audit/ab/current/input.mp4"
DEFAULT_TEXT = "Hello, this is a test of the Avaar video dubbing system."


def main():
    parser = argparse.ArgumentParser(description="Test Avaar video dubbing backend")
    parser.add_argument("--backend", default=os.getenv("BACKEND_URL", DEFAULT_BACKEND))
    parser.add_argument("--video", default=DEFAULT_VIDEO)
    parser.add_argument("--text", default=DEFAULT_TEXT)
    parser.add_argument("--language", default="en")
    parser.add_argument("--mode", default="ultra", choices=["preview", "balanced", "ultra"])
    parser.add_argument("--voice", default="v5", choices=["v5", "direct"])
    parser.add_argument("--output", default="test_output.mp4")
    parser.add_argument("--poll", type=float, default=5.0)
    parser.add_argument("--timeout", type=float, default=1800.0)
    args = parser.parse_args()

    backend = args.backend.rstrip("/")
    video_path = Path(args.video)
    if not video_path.is_file():
        print(f"ERROR: video file not found: {video_path}", file=sys.stderr)
        return 1

    # 1. Health check
    print(f"Backend: {backend}")
    try:
        r = requests.get(f"{backend}/", timeout=30)
        print(f"Health: {r.status_code} {r.text}")
        if r.status_code != 200:
            print("Backend not healthy.", file=sys.stderr)
            return 1
    except Exception as e:
        print(f"Health check failed: {e}", file=sys.stderr)
        return 1

    # 2. Submit job
    print(f"Submitting video: {video_path} ({video_path.stat().st_size} bytes)")
    with video_path.open("rb") as f:
        files = {"video": (video_path.name, f, "video/mp4")}
        data = {
            "text": args.text,
            "language": args.language,
            "mode": args.mode,
            "voice_mode": args.voice,
        }
        r = requests.post(f"{backend}/process", files=files, data=data, timeout=120)
    print(f"Submit: {r.status_code} {r.text}")
    if r.status_code != 200:
        print("Submit failed.", file=sys.stderr)
        return 1
    job_id = r.json()["job_id"]
    print(f"Job ID: {job_id}")

    # 3. Poll status
    start = time.time()
    last_msg = None
    while True:
        if time.time() - start > args.timeout:
            print("TIMEOUT waiting for job.", file=sys.stderr)
            return 1
        try:
            r = requests.get(f"{backend}/status/{job_id}", timeout=30)
            info = r.json()
        except Exception as e:
            print(f"Status poll error: {e}", file=sys.stderr)
            time.sleep(args.poll)
            continue
        status = info.get("status")
        progress = info.get("progress", 0)
        message = info.get("message", "")
        if message != last_msg:
            print(f"[{status}] {progress}% - {message}")
            last_msg = message
        if status == "done":
            break
        if status in ("error", "cancelled", "not_found"):
            print(f"Job ended with status: {status} - {message}", file=sys.stderr)
            return 1
        time.sleep(args.poll)

    # 4. Download result
    out_path = Path(args.output)
    print(f"Downloading result to {out_path} ...")
    with requests.get(f"{backend}/download/{job_id}", stream=True, timeout=300) as r:
        r.raise_for_status()
        with out_path.open("wb") as f:
            for chunk in r.iter_content(chunk_size=1024 * 1024):
                if chunk:
                    f.write(chunk)
    print(f"Saved: {out_path} ({out_path.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
