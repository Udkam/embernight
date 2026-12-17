"""一行迟到: an acoustic miniature for Embernight's four-seal record scene.

The existing home's D-A-E-flat vocabulary is answered quietly in flute colour, piano, low bowed strings, harp and a muted upper string. A score
is not a control cable: no quill scratch, percussion or button is in the parts.
"""
from argparse import ArgumentParser
from pathlib import Path
import json,sys
import numpy as np
from lowwater import Part,TARGET,render,encode,SR

TITLE='一行迟到'
PACE=72
D=[(38,45,53,62),(39,46,55,62),(43,50,58,65),(45,52,58,61),
   (41,48,57,65),(43,50,58,62),(45,52,55,61),(38,45,54,62)]
# D / A / E-flat are a shared original motif, not a quotation of another work.
QUESTION=[
 [(.36,62,1.1),(1.914,57,.858),(3.003,63,.74)],
 [(.29,62,2.55)],
 [(.265,65,.82),(1.387,63,.694),(2.783,62,1.018)],
 [(.53,61,1.418)],
 [(.382,65,1.172),(2.07,69,1.256)],
 [(.19,67,.70),(1.216,65,.681),(2.17,62,1.134)],
 [(.31,61,1.728)],
 [(.54,62,1.41)],
]
ANSWER=[
 [(.925,69,1.366),(2.59,74,.932)],
 [(.345,75,1.078),(1.678,74,1.861)],
 [(.661,70,.902),(1.79,69,1.205),(3.199,67,.692)],
 [(1.385,69,1.652)],
 [(.306,72,1.037),(1.741,74,.855),(2.992,77,.747)],
 [(.23,74,1.203),(1.96,70,1.082),(3.292,69,.60)],
 [(.31,67,.988),(1.776,69,.82),(3.085,73,.719)],
 [(.216,74,1.78)],
]


def score():
    bed=Part('bookBank',PACE,8,TITLE)
    returner=Part('bookInk',PACE,8,TITLE)
    keys=bed.stave('UprightPiano',-33.4,-.135,.081,122,4060)
    wheel=bed.stave('CelloEnsSusVib-Quiet',-33.2,.109,.178,61,2820)
    question=bed.stave('ViolaEnsSusVib-Quiet',-37.7,.151,.161,217,3340)
    breath=returner.stave('FluteSusNV',-30.8,-.148,.121,241,3980)
    strings=returner.stave('SViolinVib-Quiet',-39.2,.187,.175,233,4040)
    broken=returner.stave('Harp',-38.5,.127,.117,170,3580)
    for i,(r,f,third,top) in enumerate(D):
        t=i*4
        v=[.361,.397,.432,.398,.448,.465,.422,.341][i]
        keys(t+.052,r+12,1.119,v+.113,.008)
        keys(t+.904,f+12,.822,v-.023,.021)
        if i%4!=3:
            keys(t+2.911,top,.812,v+.045,.019)
            wheel(t+.211,r+12,3.072,v+.09,.019)
        else:
            if i==3:wheel(t+.075,f,1.198,v-.045,.018)
            if i==7:wheel(t+.185,r+12,1.785,v-.078,.018)
        for j,(at,pitch,pulse) in enumerate(QUESTION[i]):
            question(t+at,pitch,pulse,v+.053-.028*j,.019)
        for j,(at,pitch,pulse) in enumerate(ANSWER[i]):
            breath(t+at,pitch,pulse,v+.117-.045*(j%3),.012)
        if i%4!=3:
            strings(t+1.64,third+12,1.642,v-.095,.025)
        if i%2==0:
            broken(t+.367,f+12,.788,v-.134,.021)
            broken(t+2.63,top,.615,v-.109,.023)
        if i==5:
            broken(t+1.4,r+12,.577,v-.135,.017)
    return bed,returner


def main():
    p=ArgumentParser()
    for x in ('studio','out','work'):p.add_argument('--'+x,required=True,type=Path)
    a=p.parse_args()
    if not all(x.is_absolute() for x in (a.studio,a.out,a.work)):p.error('Use absolute paths.')
    a.out.mkdir(parents=True,exist_ok=True);a.work.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(a.studio))
    import render_sfz
    TARGET.update(bookBank=-29.1,bookInk=-29.65)
    stats={}
    for part in score():
        path=a.out/(part.name+'.score.json')
        path.write_text(json.dumps(part.data(),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        pcm=render(part,a.work,render_sfz)
        r=encode(a.out/(part.name+'.mp3'),pcm,.52)
        assert len(pcm)==1280000 and np.isfinite(pcm).all() and max(np.abs(pcm[0]-pcm[-1]))<.021
        r.update(title=TITLE,tempo=PACE,bars=part.bars,samplesPerLoop=len(pcm),meter='4/4',
                 instruments=[k['sfz'] for k in part.staves],notes=sum(len(k['notes']) for k in part.staves),
                 samplesLicense='VSCO-2-CE 1.1.0 / CC0; original score with own D-A-Eb motive')
        stats[part.name]=r
        print(part.name,json.dumps({k:r[k] for k in ('notes','rmsDB','peakDB','bytes','seconds')}),flush=True)
    (a.out/'book77.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n',encoding='utf8')


if __name__=='__main__':main()
