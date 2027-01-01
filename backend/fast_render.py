"""Fast path for a prepared V5 timeline. Called only inside the API GPU lock."""
import os,sys,gc
from pathlib import Path
from contextlib import contextmanager

def load_renderer():
    directory=str(Path(__file__).resolve().parent/'MuseTalk')
    if directory not in sys.path:
        sys.path.insert(0,directory)
    import avatar_render
    from musetalk.models.vae import VAE
    from musetalk.models.unet import UNet
    from musetalk.utils.audio_processor import AudioProcessor
    from transformers import WhisperModel
    return avatar_render

@contextmanager
def progress_context(folder):
    import render_progress as progress
    old=os.environ.get('AVAAR_JOB_DIR')
    oldroot=progress._root
    progress._root=os.environ['AVAAR_JOB_DIR']=str(folder)
    progress._started.clear()
    progress._last.clear()
    try:
        yield
    finally:
        progress._root=oldroot
        if old is None: os.environ.pop('AVAAR_JOB_DIR',None)
        else: os.environ['AVAAR_JOB_DIR']=old

def prepared_render(video,audio,target,profile):
    import cv2,soundfile,torch
    renderer=load_renderer()
    cap=cv2.VideoCapture(str(video))
    try:
        length=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps=cap.get(cv2.CAP_PROP_FPS)
    finally:
        cap.release()
    if length<=0 or fps<=0: return False
    needed=min(length,max(1,round(soundfile.info(audio).duration*fps)))
    for start in range(0,needed,renderer.BLOCK):
        path=profile/'faces-v1'/f'{start}.npz'
        if renderer.load_block(path,min(renderer.BLOCK,length-start)) is None:
            return False
    try:
        with progress_context(target.parent):
            renderer.render(video,audio,target,profile)
        return True
    finally:
        gc.collect()
        torch.cuda.empty_cache()
