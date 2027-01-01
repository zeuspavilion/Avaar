"""Rank English XTTS takes using the uploaded speaker and voiced pitch."""
import numpy as np
import soundfile as sf
import torch
from scipy.signal import resample_poly, find_peaks

def pitch(y,rate):
    x=resample_poly(y,8000,rate)
    if len(x)<400: return 0.
    frames=np.lib.stride_tricks.sliding_window_view(x,400)[::160]
    frames=frames-frames.mean(axis=1,keepdims=True)
    power=np.mean(frames**2,axis=1)
    frames=frames[power>max(1e-6,np.percentile(power,95)*.04)]
    if not len(frames): return 0.
    ac=np.fft.irfft(abs(np.fft.rfft(frames,800))**2)
    values=[]
    for row in ac:
        peaks=find_peaks(row[:125],height=row[0]*.40)[0]
        peaks=peaks[peaks>=23]
        if peaks.size:
            values.append(8000/peaks[np.argmax(row[peaks])])
    return float(np.median(values)) if len(values)>5 else 0.

def best_take(model,folder,cond,embedding,line,target):
    ref,sr=sf.read(folder/'reference.wav',dtype='float32')
    base=pitch(ref,sr)
    speaker=embedding.to(model.device)
    takes=[]
    style=None
    if (folder/'style.npz').exists():
        from v5_profile import distance
        with np.load(folder/'style.npz',allow_pickle=False) as data:
            style=dict(data)
    trials=[(45,.65),(64,.60),(16,.56)] if style else [(64,.60),(845,.70),(16,.56)]
    personalized = False
    reference_vector = speaker
    preset = folder/'source-match.npz'
    if style and preset.is_file():
        from v5_profile import ROOT
        if folder.resolve() == ROOT.resolve():
            personalized = True
            # Condition on continuous speech, but rank against the entire recording.
            with np.load(preset, allow_pickle=False) as data:
                cond = torch.from_numpy(data['cond'])
                speaker = torch.from_numpy(data['speaker']).to(model.device)
                reference_vector = torch.from_numpy(data['original']).to(model.device)
            trials = [(45,.60),(64,.60),(16,.56)]
    for seed,temp in trials:
        if (target.parent/'cancel.request').exists(): raise InterruptedError('Cancelled')
        with torch.random.fork_rng():
            torch.manual_seed(seed)
            result=model.inference(line,'en',cond.to(model.device),speaker,
                temperature=temp,top_p=.83 if style else .88,speed=1. if style else .98,enable_text_splitting=False)
        y=np.asarray(result['wav'],dtype=np.float32).flatten()
        if not np.isfinite(y).all() or len(y)<4800 or np.max(abs(y))<.001: continue
        vec=model.get_speaker_embedding(torch.from_numpy(y)[None].to(model.device),24000)
        similarity=float(torch.nn.functional.cosine_similarity(vec.flatten(),reference_vector.flatten(),dim=0))
        hz=pitch(y,24000)
        gap=abs(np.log2(hz/base)) if hz and base else .5
        try:
            penalty=.24*distance(y,style) if style else 0.
            if personalized:
                penalty *= .2
        except ValueError:
            continue
        takes.append((similarity-.32*gap-penalty,len(y),seed,y,hz,similarity))
    if not takes: raise ValueError('No usable voice take')
    typical=np.median([t[1] for t in takes])
    duration_weight = .08 if personalized else .35
    winner=max(takes,key=lambda t:t[0]-duration_weight*abs(np.log(t[1]/typical)))
    print('Voice selection',base,[(t[2],t[4],t[5]) for t in takes],winner[2],flush=True)
    return winner[3]
