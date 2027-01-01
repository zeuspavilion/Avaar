"""Avaar local supervisor. Run through Start-Avaar.cmd."""
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
import webbrowser
from datetime import datetime

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "frontend"
LOG = ROOT / "runtime"
LOG.mkdir(exist_ok=True)
os.environ["AVAAR_STABLE"] = "1"
NODE = shutil.which("node")
NEXT = "node_modules/next/dist/bin/next"
http = urllib.request.build_opener(urllib.request.ProxyHandler({}))

def note(message):
    line = f"{datetime.now():%Y-%m-%d %H:%M:%S}  {message}"
    print(line, flush=True)
    with (LOG / "launcher.log").open("a", encoding="utf8") as f:
        print(line, file=f)

def stale():
    build = WEB / ".studio" / "BUILD_ID"
    if not build.exists():
        return True
    stamp = build.stat().st_mtime
    files = [WEB / name for name in ("package.json","package-lock.json","next.config.ts","tsconfig.json","postcss.config.mjs")]
    files.extend((WEB / "app").rglob("*"))
    files.extend((WEB / "public").rglob("*"))
    return any(f.is_file() and f.stat().st_mtime > stamp for f in files)

class Service:
    def __init__(self, name, port, command, cwd, path, marker):
        self.name, self.port, self.command, self.cwd = name,port,command,cwd
        self.url = f"http://127.0.0.1:{port}{path}"
        self.marker = marker
        self.proc = None
        self.failures = 0
        self.started = 0
        self.ready = False
        self.misses = 0

    def occupied(self):
        with socket.socket() as sock:
            sock.settimeout(0.5)
            return sock.connect_ex(("127.0.0.1", self.port)) == 0

    def healthy(self):
        try:
            with http.open(self.url, timeout=4) as response:
                return self.marker in response.read(512000)
        except (OSError, ValueError):
            return False

    def ensure(self):
        if self.healthy():
            if not self.ready:
                note(f"{self.name} ready at {self.url}")
            self.ready, self.misses = True, 0
            if time.monotonic()-self.started > 120:
                self.failures = 0
            return True
        self.misses += 1
        if self.ready and self.misses < 3:
            return False
        if self.ready:
            note(f"{self.name} stopped responding. Checking for recovery.")
            self.ready = False
        if self.occupied() or (self.proc and self.proc.poll() is None):
            if self.misses in (1, 6):
                note(f"Waiting for port {self.port}. Existing processes will be left alone.")
            return False
        if self.failures >= 4:
            raise RuntimeError(f"{self.name} repeatedly failed. See runtime/{self.name}.log")
        if time.monotonic()-self.started < min(30, 2**self.failures):
            return False
        with (LOG / f"{self.name}.log").open("ab") as log:
            if self.name == "studio" and stale():
                note("Building changed studio files")
                subprocess.run([NODE,NEXT,"build","--webpack"],cwd=WEB,stdout=log,
                               stderr=subprocess.STDOUT,check=True)
            note(f"Starting {self.name}")
            self.proc = subprocess.Popen(self.command,cwd=self.cwd,stdout=log,
                stderr=subprocess.STDOUT,creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0))
        self.started = time.monotonic()
        self.failures += 1
        return False

def services(api=8000, web=3000):
    return [
        Service("api",api,[sys.executable,"-m","uvicorn","main:app","--app-dir","backend",
            "--host","127.0.0.1","--port",str(api)],ROOT,"/",b"AI Video Dubbing API"),
        Service("studio",web,[NODE,NEXT,"start","--hostname","127.0.0.1","--port",str(web)],
            WEB,"/dashboard/create",b"Generate video")]

def main():
    import msvcrt
    lock = (LOG / "launcher.lock").open("a+b")
    lock.seek(0)
    try:
        msvcrt.locking(lock.fileno(),msvcrt.LK_NBLCK,1)
    except OSError:
        note("Avaar supervisor already running")
        if services()[1].healthy():
            webbrowser.open(services()[1].url)
        return
    if not all(shutil.which(x) for x in ("node","ffmpeg","ffprobe")):
        raise RuntimeError("Missing Node, FFmpeg or FFprobe")
    for file in [WEB/NEXT, ROOT/"models/tts/tts_models--multilingual--multi-dataset--xtts_v2/model.pth",
                 ROOT/"backend/MuseTalk/models/musetalkV15/unet.pth"]:
        if not file.is_file():
            raise FileNotFoundError(file)
    import fastapi, torch, uvicorn, psutil
    note("GPU: "+torch.cuda.get_device_name(0))
    pair = services()
    opened = False
    try:
        while True:
            ready = all([s.ensure() for s in pair])
            if ready and not opened:
                webbrowser.open(pair[1].url)
                opened = True
            time.sleep(8 if ready else 2)
    finally:
        for s in pair:
            if s.proc and s.proc.poll() is None:
                s.proc.terminate()
        lock.close()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        note("Supervisor stopped")
    except Exception as exc:
        note(str(exc))
        raise
