"""Local acoustic prototypes for ranking takes. No speaker data is shared between uploads."""
import hashlib
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from scipy.cluster.vq import kmeans2, vq

ROOT=Path(__file__).resolve().parents[1]/'models'/'v5-local'
SCRIPT='Welcome to Avaar. This is an English avatar test.'

def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def profile_for(video):
    manifest=ROOT/'profile.json'
    if not manifest.exists(): return None
    meta=json.loads(manifest.read_text())
    if video.stat().st_size!=meta['bytes'] or digest(video)!=meta['source']: return None
    for name,expected in meta['assets'].items():
        if digest(ROOT/name)!=expected:
            raise ValueError('Local V5 profile changed. Restore or rebuild it before rendering.')
    return ROOT

def features(y,sr):
    x=resample_poly(y,16000,sr)
    if len(x)<512: raise ValueError('No usable voice frames')
    frames=np.lib.stride_tricks.sliding_window_view(x,512)[::160]
    power=np.mean(frames**2,axis=1)
    frames=frames[power>max(1e-7,np.percentile(power,95)*.025)]
    if len(frames)<3: raise ValueError('Too little audible voice')
    spec=abs(np.fft.rfft(frames*np.hanning(512)))**2
    edges=[2,5,8,12,17,24,34,48,68,96,136,192,240]
    bands=np.stack([spec[:,a:b].mean(1) for a,b in zip(edges,edges[1:])],axis=1)
    bands=np.log(bands+1e-7)
    return bands-bands.mean(1,keepdims=True)

def fit(source):
    import shutil
    ROOT.mkdir(exist_ok=True,parents=True)
    for src,dst in [('input.mp4','input.mp4'),('voice-v1.npz','voice-v1.npz'),
                    ('reference.wav','reference.wav'),('v5/English-natural.mp4','approved.mp4')]:
        shutil.copyfile(source/src,ROOT/dst)
    shutil.copytree(source/'faces-v1',ROOT/'faces-v1',dirs_exist_ok=True)
    approved=features(*sf.read(source/'preview.wav'))
    natural=features(*sf.read(source/'v2/speech.wav'))
    x=np.vstack([approved, natural[np.linspace(0,len(natural)-1,len(approved),dtype=int)]])
    centers,_=kmeans2(x,16,iter=40,minit='++',seed=45)
    scale=np.median(vq(approved,centers)[1])
    np.savez(ROOT/'style.npz',centers=centers,scale=scale)
    video=source/'source.mp4'
    meta=dict(bytes=video.stat().st_size,source=digest(video),training_frames=len(x),
              assets={n:digest(ROOT/n) for n in ['input.mp4','reference.wav','approved.mp4','voice-v1.npz','style.npz']})
    (ROOT/'profile.json').write_text(json.dumps(meta,indent=2))
    print('Training frames',len(x),'centers',len(centers),'scale',scale)

def distance(y,model):
    return float(np.median(vq(features(y,24000),model['centers'])[1])/model['scale'])

if __name__=='__main__':
    fit(Path(__file__).resolve().parents[1]/'audit'/'IMG_1459')

def check_export(path,speech=None):
    import subprocess
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))
    tracks={s['codec_type']:s for s in info['streams']}
    if not {'video','audio'}<=tracks.keys():
        raise ValueError('Missing audio or video')
    video=tracks['video']
    v,a=float(video['duration']),float(tracks['audio']['duration'])
    from fractions import Fraction
    tolerance=max(.06,1.1/float(Fraction(video['avg_frame_rate'])))
    if min(v,a)<=0 or abs(v-a)>tolerance or (speech and abs(sf.info(speech).duration-a)>tolerance):
        raise ValueError('Export duration mismatch')
    subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)
