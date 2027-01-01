"""Choose a contiguous speech-rich excerpt without compressing the speaker's dynamics."""
from pathlib import Path
import numpy as np
import soundfile as sf

def select_reference(source: Path, output: Path):
    audio, sr = sf.read(source, dtype='float32', always_2d=True)
    audio = audio.mean(axis=1)
    step = int(.05*sr)
    frames = audio[:len(audio)//step*step].reshape(-1,step)
    if len(frames) < 60:
        raise ValueError("Voice reference needs three seconds of audio.")
    level = np.sqrt(np.mean(frames**2,axis=1))
    peak = float(np.percentile(level,97))
    active = level > max(.0015,peak*.08)
    if active.sum() < 20:
        raise ValueError("Too little audible speech. Choose a recording with a clear voice.")
    clipped = (abs(frames)>.995).mean(axis=1)
    scores = active.astype(float) - np.minimum(2,clipped*150)
    width = min(len(scores),400)
    start = int(np.argmax(np.convolve(scores,np.ones(width),mode='valid')))
    chosen = np.flatnonzero(active[start:start+width])
    if chosen.size == 0:
        raise ValueError("Reference is distorted or silent.")
    left = max(0,start+int(chosen[0])-4)
    right = min(len(frames),max(left+61,start+int(chosen[-1])+6))
    left = max(0,min(left,right-61))
    segment = audio[left*step:right*step]
    gain = min(6.,.89/max(float(np.max(abs(segment))),.001))
    sf.write(output,segment*gain,sr,subtype="PCM_16")
    return output
