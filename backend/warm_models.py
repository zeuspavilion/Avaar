"""Verify or fill the shared weight cache without provisioning a GPU."""
from pathlib import Path
import modal

app = modal.App("avaar-cache-check")
volume = modal.Volume.from_name("avaar-public-models-v1", create_if_missing=True)
image = modal.Image.debian_slim(python_version="3.11")
if modal.is_local():
    for name in ("model_cache.py", "model_manifest.json"):
        image = image.add_local_file(str(Path(__file__).with_name(name)), remote_path="/root/" + name)


@app.function(image=image, volumes={"/model-cache": volume}, timeout=3600)
def warm():
    import model_cache
    result = model_cache.populate(volume)
    model_cache.link_files()
    return result


@app.local_entrypoint()
def main():
    print(warm.remote())
