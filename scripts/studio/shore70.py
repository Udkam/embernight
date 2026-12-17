"""六盏低灯: an original chamber miniature for choosing a road.

Two hands on the same 16-bar common-time score, played from existing VSCO2
acoustic samples. No tuned metal, electronic rhythm or gameplay cue baked in.
The upright open-fifth answer stalls on B-flat, then leaves the downbeat for
the quay itself; do not align an actual mechanical event to a musical beat.
"""
from argparse import ArgumentParser
from pathlib import Path
import json,sys
import numpy as np
from lowwater import Part,TARGET,render,encode,SR

TITLE='六盏低灯'
PACE=120
# F, C, E-flat and A stay dry around the wooden pier; the four phrases
# answer the same walking contour with a different last interval.
H=[
 (41,48,56,60),(39,46,55,62),(37,44,53,60),(36,43,55,58),
 (41,48,57,60),(38,45,56,62),(43,50,58,65),(36,43,58,62),
 (44,51,58,65),(39,46,55,62),(41,48,56,63),(37,44,55,60),
 (41,48,57,60),(39,46,55,65),(36,43,58,62),(41,48,56,60),
]
REED=[
 [(.74,65,1.23),(2.15,60,.70),(3.12,63,.58)],
 [(.24,67,1.05),(1.48,65,1.72)],
 [(.47,64,.49),(1.17,60,1.44),(2.86,56,.74)],
 [(1.16,58,1.389)],
 [(.59,65,1.17),(1.97,60,.59),(2.81,63,.71)],
 [(.238,67,.511),(1.12,69,1.889)],
 [(.165,70,.857),(1.226,65,.603),(2.17,62,1.022)],
 [(1.126,60,1.99)],
 [(.228,60,1.284),(1.84,63,.776),(2.963,70,.702)],
 [(.36,67,.629),(1.193,65,1.64)],
 [(.132,63,.932),(1.408,60,.599),(2.32,56,.981)],
 [(.19,55,1.735)],
 [(.66,65,1.18),(2.11,60,.66),(3.14,63,.51)],
 [(.27,67,.711),(1.404,65,1.837)],
 [(.239,62,.883),(1.494,58,.603),(2.391,60,.772)],
 [(.76,56,1.182)],
]


def score():
    bank,reply=(Part('shore'+name,PACE,16,TITLE) for name in ('Bank','Reply'))
    reed=bank.stave('ClarinetSus',-25.8,-.125,.118,166,5190)
    low=bank.stave('CelloEnsPizz',-31.1,.148,.118,61,3900)
    grain=bank.stave('ViolaEnsSusVib-Quiet',-35.1,.183,.157,159,3360)
    flute=reply.stave('FluteSusNV',-30.2,.117,.139,243,4280)
    bow=reply.stave('SViolinVib-Quiet',-35,-.194,.118,237,4660)
    wood=reply.stave('Marimba',-36.3,.072,.074,232,3650)
    for i,((r,f,m,h),line) in enumerate(zip(H,REED)):
        t=i*4
        v=[.48,.56,.50,.437][i//4]
        for j,(at,n,d) in enumerate(line):
            reed(t+at,n,d,v+(.109 if j==0 else -.041*j),.013)
        for j,(at,n) in enumerate(((.06,r),(1.62,f),(2.87,r+12))):
            if i%4!=3 or j==0 or i==7 and j==2:
                low(t+at,n,.66-.104*j,v+.122-.078*j,.015)
        if i not in (3,7,11,15):
            grain(t+.306,m,2.723,v-.103,.021)
        if i%4 in (0,2):
            flute(t+.989,f+12,.812,v+.071);flute(t+2.87,m+12,.736,v-.035)
            bow(t+1.38,h+12,1.21,v-.03)
        elif i%4==1:
            flute(t+.53,h,1.346,v+.016);flute(t+2.081,f+12,.829,v+.012)
            bow(t+2.1,m+12,1.188,v-.118)
        else:
            flute(t+.387,r+24,1.124,v-.044)
            bow(t+.778,h+12,1.355 if i!=15 else .755,v-.091)
        # An occasional two-wood rhythm, not the three strikes of the lock.
        for j,(at,n) in enumerate(((1.822,h),(2.61,m+12))):
            if i not in (3,7,11,15) and (i+j)%5!=1:
                wood(t+at,n,.352,v-.137+.035*j,.009)
    return bank,reply


def main():
    parser=ArgumentParser()
    for name in ('studio','work','out'):parser.add_argument('--'+name,type=Path,required=True)
    parser.add_argument('--winds',type=Path,help='VSCO2 sample root with the complete clarinet, if the studio contains only the subset')
    opt=parser.parse_args()
    if not all(x.is_absolute() for x in (opt.studio,opt.work,opt.out)):parser.error('Use absolute paths')
    opt.out.mkdir(parents=True,exist_ok=True);opt.work.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(opt.studio));import render_sfz
    TARGET.update(shoreBank=-25.25,shoreReply=-28.13)
    meta={}
    for part in score():
        (opt.out/(part.name+'.score.json')).write_text(json.dumps(part.data(),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        names=[v['sfz'] for v in part.staves]
        if opt.winds and names[0]=='ClarinetSus.sfz':
            location=opt.winds/'ClarinetSus.sfz'
            if not (location.is_absolute() and location.is_file()):parser.error('Complete clarinet SFZ required')
            part.staves[0]['sfz']=str(location)
        pcm=render(part,opt.work,render_sfz)
        row=encode(opt.out/(part.name+'.mp3'),pcm,.505)
        # Both the combined takes and the exposed loops have measured peaks.
        row.update(bars=part.bars,bpm=part.bpm,composition=TITLE,composer='Embernight original',
                   samples='VSCO-2-CE 1.1.0 / CC0',meter='4/4',tracks=len(part.staves),
                   notes=sum(len(v['notes']) for v in part.staves),
                   instruments=names)
        assert row['seconds']==32 and max(np.abs(pcm[0]-pcm[-1]))<.024
        meta[part.name]=row
        print(part.name,row['notes'],row['rmsDB'],row['peakDB'],row['bytes'],flush=True)
    (opt.out/'shore70.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n',encoding='utf8')


if __name__=='__main__': main()
