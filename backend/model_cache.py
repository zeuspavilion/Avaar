"""Content-addressed public model cache. No job data or speaker profiles."""
from pathlib import Path
import hashlib
import json
import os
import time
import tempfile
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor

MANIFEST = Path(__file__).with_name("model_manifest.json")
CACHE = Path("/model-cache")

def entries():
    return json.loads(MANIFEST.read_text(encoding="utf8"))

def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

def ensure(item, root=CACHE, fetch=urlopen):
    url, key, size = item
    path = root / key
    if path.is_file() and path.stat().st_size == size and digest(path) == key:
        return False
    for attempt in range(3):
        tmp = None
        try:
            with tempfile.NamedTemporaryFile(dir=root, delete=False) as out:
                tmp = Path(out.name)
                check = hashlib.sha256()
                with fetch(url, timeout=120) as response:
                    while block := response.read(4 * 1024 * 1024):
                        if out.tell() + len(block) > size:
                            raise ValueError("Oversized model")
                        check.update(block)
                        out.write(block)
                if out.tell() != size or check.hexdigest() != key:
                    raise ValueError("Model verification failed: " + url.split("/")[-1])
            tmp.replace(path)
            print("Verified", key[:12], size, flush=True)
            return True
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)
        finally:
            if tmp:
                tmp.unlink(missing_ok=True)

def populate(volume):
    unique = {item[1]: item for item in entries().values()}
    with ThreadPoolExecutor(max_workers=4) as pool:
        count = sum(pool.map(ensure, unique.values()))
    if count:
        volume.commit()
    return {"downloaded": count, "verified": len(unique)}

def available():
    return all((CACHE / key).is_file() and (CACHE / key).stat().st_size == size
               for _, key, size in entries().values())

def link_files():
    for dest, (_, key, size) in entries().items():
        path = Path(dest)
        if not path.resolve(strict=False).is_relative_to("/srv") and not path.is_symlink():
            raise ValueError(dest)
        source = CACHE / key
        if not source.is_file() or source.stat().st_size != size:
            raise FileNotFoundError(dest)
        path.parent.mkdir(parents=True, exist_ok=True)
        if path.is_symlink() and path.readlink() == source:
            continue
        path.symlink_to(source)
