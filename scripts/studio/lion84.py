"""守岁市《锣止一息》, chamber reply to the original score (24 bars, 180 BPM).

Acoustic note samples, new composition in counterpoint to the preserved
Lion Bank. Studio resource is VSCO-2-CE 1.1.0 / CC0, not a regional recording.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import sys

import numpy as np
from lowwater import Part, TARGET, render, encode

PACE=180
TITLE='锣止一息'
# Harmonies taken from our own daybreak_scores.lion (each row is eight beats).
ROOTS=(38,38,43,45,38,35,36,33,38,43,40,33)
# Low head/body answers. Do not put any dry woodclicks on the scored rhythm:
# the short practical wick cue is heard only when the player is in range.
CALLS=(
 ((.044,0,1.22,.78),(2.501,7,.54,.48),(4.259,0,.89,.62),(6.067,0,.68,.51)),
 ((.042,0,.94,.63),(1.479,0,.58,.49),(4.538,7,1.01,.61),(7.003,7,.62,.45)),
 ((.151,0,1.27,.74),(3.095,7,.83,.53),(3.737,7,.61,.48),(5.801,0,.92,.65)),
 ((.057,0,1.116,.63),(4.787,7,.713,.45)),
)
# A different, much slower actor moves against the footsteps. Written
# durations are expressive and never used as a substitute for attack timing.
BREATH=(
 ((.746,7,1.473), (2.59,4,1.06), (5.23,12,1.81)),
 ((.354,12,1.383), (2.155,9,1.918), (5.251,7,1.223)),
 ((.745,12,1.267), (2.379,7,1.46), (5.624,4,1.69)),
 ((2.01,7,1.277), (5.943,4,1.254)),
 ((.613,4,1.401), (3.017,7,1.89), (6.393,12,1.063)),
 ((.326,4,1.41), (2.488,7,1.77), (5.572,9,1.035)),
 ((.724,12,1.579), (3.161,9,1.81), (5.9,7,1.094)),
 ((2.145,7,1.466), (4.667,4,2.37)),
 ((.319,7,1.261), (2.21,12,1.61), (4.658,14,1.8)),
 ((.611,7,1.3), (2.507,12,1.63), (5.729,9,1.46)),
 ((.571,7,1.627), (3.198,12,1.701), (6.043,7,1.04)),
 ((1.396,7,1.769), (4.331,12,1.916)),
)


def score():
    low=Part('lionTread',PACE,24,TITLE)
    high=Part('lionAnswer',PACE,24,TITLE)
    felt=low.stave('Timpani',-27.6,-.094,.13,52,2730)
    cello=low.stave('CelloEnsPizz',-33.5,.183,.103,94,3210)
    bowed=high.stave('ViolaEnsSusVib-Quiet',-33.9,.196,.183,144,3900)
    reed=high.stave('FluteSusNV',-34.2,-.209,.116,134,4130)
    flare=high.stave('Harp',-39.8,.098,.195,128,2620)
    for i,r in enumerate(ROOTS):
        t=i*8
        for j,(at,shift,d,v) in enumerate(CALLS[i%4]):
            if (i,j)==(11,1):continue
            felt(t+at,r+7+shift,d,v+(.031 if i>=8 else 0),.014)
            if j<2 or i>=8:
                cello(t+at+.263,r+12+shift,.882 if not j else .437,v-.155,.017)
        for j,(at,shift,d) in enumerate(BREATH[i]):
            # Fold the upper line only into the quiet flute's comfortable middle.
            p=r+24+shift
            reed(t+at,p,d,.48+.057*(j==0)+.027*(i>=8),.011)
            if j in (1,2) and i not in (3,7,11):
                bowed(t+at+.181,p+7,d*.913,.348+.052*(i>=8),.023)
        if i in (0,3,5,7,8,10):
            flare(t+(4.84 if i%2 else 1.83),r+19,1.356,.371,.019)
    return low,high


def main():
    p=ArgumentParser()
    for x in ('studio','out','work'):p.add_argument('--'+x,required=True,type=Path)
    a=p.parse_args()
    if not all(x.is_absolute() for x in (a.studio,a.out,a.work)):p.error('Use absolute paths.')
    a.out.mkdir(parents=True,exist_ok=True);a.work.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(a.studio))
    import render_sfz
    TARGET.update(lionTread=-24.5,lionAnswer=-28.3)
    stats={}
    for part in score():
        (a.out/(part.name+'.score.json')).write_text(json.dumps(part.data(),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        pcm=render(part,a.work,render_sfz)
        r=encode(a.out/(part.name+'.mp3'),pcm,.52)
        assert len(pcm)==1536000 and np.isfinite(pcm).all() and max(np.abs(pcm[0]-pcm[-1]))<.022
        r.update(title=TITLE,tempo=PACE,bars=part.bars, meter='4/4 (composed in paired 2/4)',
                 samplesPerLoop=len(pcm),instruments=[k['sfz'] for k in part.staves],
                 notes=sum(len(k['notes']) for k in part.staves), samplesLicense='VSCO-2-CE 1.1.0 / CC0')
        stats[part.name]=r
        print(part.name,json.dumps(r),flush=True)
    (a.out/'lion84.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n',encoding='utf8')


if __name__=='__main__':main()
