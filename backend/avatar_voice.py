"""Speaker conditioning for local reusable avatars. Cache arrays, never executable objects."""
from pathlib import Path
import re
import numpy as np
import soundfile as sf
import torch
from reference_audio import select_reference

def english_speech(folder: Path, text: str, target: Path, match=False):
    from voice_clone import get_tts_model
    model=get_tts_model().synthesizer.tts_model
    cache=folder/'voice-v2.npz'
    calibrated=cache.exists()
    if not calibrated:
        cache=folder/'voice-v1.npz'
    seed,temperature,speed=64,.65,1.
    if cache.exists():
        with np.load(cache,allow_pickle=False) as data:
            cond,embedding=[torch.from_numpy(data[k]) for k in ('cond','embedding')]
            if calibrated:
                seed,temperature,speed=int(data['seed']),float(data['temp']),float(data['speed'])
    else:
        reference=select_reference(folder/'audio.wav',folder/'reference.wav')
        cond,embedding=model.get_conditioning_latents(audio_path=[str(reference)],gpt_cond_len=20,
            gpt_cond_chunk_len=4,max_ref_length=21)
        tmp=cache.with_suffix('.tmp')
        with tmp.open('wb') as file:
            np.savez(file,cond=cond.detach().cpu().numpy(),embedding=embedding.detach().cpu().numpy())
        tmp.replace(cache)
    # Prevent model token overflow while preserving punctuation and natural pauses.
    sentences=re.split(r'(?<=[.!?])\s+|\n+',text.strip())
    if (folder/'style.npz').exists():
        import textwrap
        sentences=[piece for line in sentences for piece in textwrap.wrap(line, width=150)]
    elif (match or calibrated) and len(text.strip().encode('utf8'))<=180:
        sentences=[text.strip()]
    audio=[np.zeros(2880,dtype=np.float32)]
    for sentence in sentences:
        if not sentence.strip(): continue
        if (target.parent/'cancel.request').exists():
            raise InterruptedError('Cancelled')
        if match and len(sentence.encode('utf8'))<=180:
            from voice_match import best_take
            if not (folder/'reference.wav').exists():
                select_reference(folder/'audio.wav',folder/'reference.wav')
            audio.extend([best_take(model,folder,cond,embedding,sentence.strip(),target),np.zeros(4320,dtype=np.float32)])
            continue
        with torch.random.fork_rng():
            torch.manual_seed(seed)
            result=model.inference(sentence.strip(),'en',cond.to(model.device),embedding.to(model.device),
                                   temperature=temperature,speed=speed,top_p=.88 if calibrated else .83,
                                   enable_text_splitting=len(sentence.encode('utf8'))>180)
        audio.extend([np.asarray(result['wav']).reshape(-1),np.zeros(4800 if calibrated else 4320,dtype=np.float32)])
    signal=np.concatenate(audio)
    peak=float(np.max(np.abs(signal)))
    if not np.isfinite(peak) or peak<.001: raise ValueError('Speech generation failed')
    sf.write(target,signal*((.86 if calibrated else .9)/peak),24000,subtype='PCM_16')
