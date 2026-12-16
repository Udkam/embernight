"""Eight new diegetic cues cut solely from CC0 physical percussion.
Do not import amped game sounds; these events sit *around* those attacks."""
from argparse import ArgumentParser
from pathlib import Path
import json,hashlib
from functools import lru_cache
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt
import soundfile as sf
from lowwater import encode,SR,level

def main():
    p=ArgumentParser()
    for name in ['bank','out']:p.add_argument('--'+name,type=Path,required=True)
    args=p.parse_args();bank=args.bank.resolve();out=args.out.resolve()
    if not (bank/'LICENSE').read_text(encoding='utf8').startswith('CC0'):raise ValueError('No notice')
    sources={}
    @lru_cache(maxsize=15)
    def read(name):
        f=bank/'Percussion'/(name+'.wav')
        sources[f.name]=hashlib.sha256(f.read_bytes()).hexdigest()
        y,rate=sf.read(f,dtype='float32',always_2d=True)
        x=resample_poly(y.mean(axis=1),SR,rate)
        i=max(0,np.nonzero(np.abs(x)>np.max(np.abs(x))*.064)[0][0]-47)
        return x[i:]/np.max(np.abs(x))
    def cue(n,ing,leveldb,tail):
        count=round(SR*n)
        x=np.zeros(count,np.float32)
        for key,start,speed,gain,lo,hi in ing:
            y=read(key)
            y=resample_poly(y,100,speed) if speed!=100 else y
            y=sosfilt(butter(2,[lo,hi],btype='band',fs=SR,output='sos'),y)
            i=round(start*SR);p=min(count-i,len(y));x[i:i+p]+=y[:p]*gain
        x[:42]*=np.linspace(0,1,42)
        t=round(SR*tail)
        x[-t:]*=np.linspace(1,0,t)**1.64
        return level(x,leveldb,-2.81)
    anvil='Anvil_Hit1_v2_Sum'
    brake='BrakeDrum1_Hammer_v2_Sum'
    muted='Triangle6-HitM_v2_rr1_Sum'
    wood='Claves1_Hit_v1_rr2_Sum'
    hi='LogDrumHi_MedM_v2_rr2_Sum'
    lo='LogDrumLo_MedM_v3_rr1_Sum'
    metal='BellTree_Stroke2_v1_Sum'
    gong='gongHit_mf'
    # Pitch ratios are integer hundredths of the recording rate.
    clips={
        'glint':cue(.159,[(brake,0,124,.92,820,9341),(wood,.011,106,.43,488,5170)],-15.3,.107),
        'uncross':cue(.318,[(anvil,0,73,.661,561,7343),(lo,.019,90,.938,72,1241),
              (anvil,.142,57,.631,517,7422)],-16,.133),
        'peg':cue(.666,[(lo,0,93,.827,133,2622),(hi,.202,109,.957,227,4215),
              (wood,.423,93,.541,343,5853)],-18,.204),
        'homecall':cue(3.537,[(gong,0,116,.793,102,4106),(metal,.261,84,.296,1174,8688),
              (muted,.181,71,.231,819,5573),(gong,.557,79,.484,117,2824)],-21,1.131),
        'smite':cue(.453,[(lo,0,64,1,46,2622),(brake,.012,61,.59,387,6651),
              (anvil,.036,39,.341,91,3564)],-15.54,.27),
        'stave':cue(.252,[(hi,.001,117,.396,252,4822),(wood,.017,79,.847,486,5416)],-16.8,.147),
        'fired':cue(.493,[(muted,0,69,.637,1717,9321),(wood,.019,126,.8,241,5261),
              (lo,.043,81,.572,118,2739)],-17.4,.319),
        'pact':cue(.911,[(lo,0,62,.854,46,3288),(anvil,.064,61,.514,421,6536),
              (muted,.103,92,.533,1241,8762),(gong,.054,87,.671,91,1981)],-17.74,.547),
    }
    where={};t=0;data=[]
    for key,x in clips.items():
        data.append(np.zeros(4320,np.float32));t+=4320
        where[key]=[round(t/SR,6),round(len(x)/SR,6)];data.append(x);t+=len(x)
    data.append(np.zeros(4320,np.float32))
    meta=encode(out/'earmarks.mp3',np.concatenate(data).astype(np.float32),.413)
    meta.update(cuts=where,sources=sources,license='VSCO 2 CE 1.1.0 / CC0 1.0 Universal')
    (out/'earmarks.json').write_text(json.dumps(meta,indent=2)+'\n',encoding='utf8')
    (out.parent.parent.parent/'game/ebb/earmarks.js').write_text('// Derived from scripts/studio/earmarks.py.\nexport const marks = '+json.dumps(where,indent=2)+';\n',encoding='utf8')
    print(meta['bytes'],meta['seconds'],meta['peakDB'])
if __name__=='__main__':main()
