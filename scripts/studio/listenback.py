"""Decode actually shipped stems and inspect every live lower-city blend.
This checks the pre-limiter score bus, not loudspeaker quality or SFX priority.
"""
from pathlib import Path
from hashlib import sha256
import argparse,json
import numpy as np
import soundfile as sf


def db(x):return round(float(20*np.log10(max(x,1e-9))),2)
def meter(mix):
    crest=np.max(np.abs(mix)); rms=np.sqrt(np.mean(mix**2))
    frames=len(mix)//19200
    window=mix[:frames*19200].reshape(frames,-1)
    loudness=20*np.log10(np.maximum(1e-9,np.sqrt(np.mean(window**2,axis=1))))
    diff=max(abs(mix[0]-mix[-1]));hi=np.percentile(np.abs(np.diff(mix,axis=0)),99.9)
    return dict(peakDB=db(crest),rmsDB=db(rms),bodyDB=round(float(np.median(loudness)),2),
       rangeDB=round(float(np.percentile(loudness,95)-np.percentile(loudness,5)),2),
       seamTo99=round(float(diff/max(hi,.000001)),4),nonfinite=int((~np.isfinite(mix)).sum()))


def inspect(root,index):
    book=json.loads((root/'ledger.json').read_bytes())
    assert book['sampleRate']==48000
    last=None;cache={};all={}
    for key,gains in index.items():
        first=next(iter(gains))
        if first!=last:
            cache={};last=first
        frames=max(book['parts'][name]['frames'] for name in gains)
        mix=np.zeros((frames,2),np.float32)
        for name,gain in gains.items():
            if name not in cache:
                path=root/(name+'.mp3'); info=book['parts'][name]
                assert sha256(path.read_bytes()).hexdigest()==info['sha256'],name
                song,rate=sf.read(path,dtype='float32',always_2d=True)
                assert rate==48000 and song.shape==(info['frames'],2),name
                cache[name]=song
            song=cache[name]; assert frames%len(song)==0
            for offset in range(0,frames,len(song)):
                mix[offset:offset+len(song)]+=gain*song
        record=meter(mix*(1.067*.887))
        assert not record['nonfinite'] and record['rmsDB']>-48,key
        all[key]=record
    return all


def main():
    p=argparse.ArgumentParser()
    p.add_argument('index',type=Path);p.add_argument('out',type=Path)
    p.add_argument('--root',type=Path,default=Path('src/assets/audio/tide'))
    a=p.parse_args();results=inspect(a.root,json.loads(a.index.read_bytes()))
    a.out.write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
    print(len(results),'stereo arrangements before ceiling, 48 kHz')
    for key in ['peakDB','seamTo99','rangeDB']:
        print(key,sorted([(v[key],k) for k,v in results.items()],reverse=True)[:5])
if __name__=='__main__':main()
