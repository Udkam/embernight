"""纸翼逆行: original west-ward acoustic score, 24 bars of 3/4 at 108 BPM.

Placed voices share the same musical clock. Response bars stretch 3+3 into
2+2+2 without putting a metronome or mechanical tell in the recording.
"""
from argparse import ArgumentParser
from pathlib import Path
import json,sys
import numpy as np
from lowwater import Part,TARGET,render,encode,SR

TITLE='纸翼逆行'
PACE=108
H=[
 (43,50,58,62),(43,50,57,64),(41,53,57,60),(48,55,60,62),
 (43,50,58,65),(46,53,58,62),(48,55,60,64),(50,57,62,65),
 (43,50,58,62),(40,52,55,58),(41,53,57,62),(48,55,60,64),
 (46,53,60,62),(45,52,57,60),(48,55,60,65),(43,50,58,62),
 (43,55,57,62),(41,48,57,60),(46,53,58,62),(48,55,60,64),
 (45,52,57,62),(41,53,60,65),(50,57,62,65),(43,50,58,62),
]
LINES=[
 [(.15,67,.75),(1.24,70,.41),(2.07,69,.64)],[(.32,74,1.21),(1.73,72,.68)],
 [(.39,69,.81),(1.46,67,.52),(2.38,65,.44)],[(.77,64,1.21)],
 [(.18,67,.72),(1.32,70,.46),(2.13,77,.61)],[(.663,74,.987),(1.91,70,.688)],
 [(.14,67,.69),(.97,69,.4),(1.74,72,.9)],[(.558,74,1.52)],
 [(.19,70,.72),(1.56,67,.59)],[(.42,64,1.3),(2.18,67,.48)],
 [(.18,69,.731),(1.46,74,.897)],[(.352,72,1.644)],
 [(.26,70,.73),(1.37,67,.428),(2.05,65,.638)],[(.64,64,.815),(1.84,69,.66)],
 [(.21,72,1.46),(1.94,70,.619)],[(.479,67,1.463)],
 [(.128,67,.62),(1.13,70,.425),(2.09,74,.72)],[(.344,72,.85),(1.71,69,.774)],
 [(.13,70,.99),(1.49,74,.677)],[(.414,76,.503),(1.331,72,1.095)],
 [(.213,69,.777),(1.423,67,.451),(2.117,62,.62)],[(.541,65,1.373)],
 [(.17,62,.741),(1.074,65,.917),(2.29,69,.469)],[(.77,67,1.371)]
]

def music():
    shore,eddy,wing=[Part('runnel'+x,PACE,18,TITLE) for x in ('Bank','Eddy','Wing')]
    reed=shore.stave('FluteSusNV',-28.4,-.169,.155,185,5410)
    cello=shore.stave('CelloEnsPizz',-29.7,.101,.131,68,5570)
    voile=shore.stave('ViolaEnsSusVib-Quiet',-32.3,.242,.181,107,4080)
    harp=eddy.stave('Harp',-30.0,.182,.154,106,6330)
    pluck=eddy.stave('SViolinPizz',-32.1,-.212,.112,209,5830)
    wood=eddy.stave('Marimba',-34.4,-.017,.087,167,3850)
    solo=wing.stave('SViolinVib-Quiet',-29.2,.137,.185,181,5590)
    flute=wing.stave('FluteExpVib',-31.0,-.248,.211,316,6230)
    low=wing.stave('CelloEnsSusVib-Quiet',-32.4,.052,.172,73,3010)
    for i,((r,f,m,h),notes) in enumerate(zip(H,LINES)):
        t=i*3
        v=[.43,.51,.485,.564,.52,.446][i//4]
        for j,(beat,n,length) in enumerate(notes):
            reed(t+beat,n,length,v+(.085 if j==0 else -.025*j),.012)
        if i%7!=6:cello(t+.083,r,.499,v+.141)
        if i%4 not in (2,):cello(t+1.611,f,.487,v+.046)
        if i not in (3,7,15,23):voile(t+.259,m,2.299,v-.093)
        # Ripple runs approach the first pitch backwards with a little space
        # where a wooden catch might sound. No percussion on every beat.
        beat=[(.167,h),(.643,m),(1.019,f),(1.854,r+12),(2.516,m)] if i%4 in (1,2) else [
              (.34,r+12),(.978,f),(1.431,m),(1.942,h),(2.601,f+12)]
        for j,(at,n) in enumerate(beat):
            if (i+j*3)%8!=2 and not(i in (7,15,23) and at>1.5):
                harp(t+at,n,.717 if j in (0,3) else .426,v+.108*(j in (0,3))-.043*j)
        if i%2==0:
            pluck(t+1.42,h+12,.276,v-.029);pluck(t+2.641,m+12,.191,v-.061)
        elif i in (5,9,13,17,21):pluck(t+.924,f+12,.47,v+.021)
        if i%4 in (2,3):wood(t+.332,m,.436,v-.064)
        if i in (1,9,11,15,19,22):wood(t+2.061,f,.492,v-.103)
        if i%4 in (0,1):
            solo(t+.602,h+12,1.712,v+.154)
            if i%8==1:flute(t+2.47,m+12,.443,v-.09)
        elif i%4==2:
            solo(t+.114,h+12,.69,v+.084)
            flute(t+1.367,m+12,1.18,v+.148)
        else:
            flute(t+.482,f+12,1.013,v+.12)
            solo(t+1.992,m+12,.725,v-.013)
        if i not in (3,5,7,11,15,19,23):low(t+.139,f,2.311,v-.046)
    return [shore,eddy,wing]

def build():
    p=ArgumentParser()
    for k in ('studio','work','out'):p.add_argument('--'+k,type=Path,required=True)
    a=p.parse_args()
    if not all(x.is_absolute() for x in (a.studio,a.work,a.out)):p.error('Absolute build directories required.')
    a.work.mkdir(parents=True,exist_ok=True);a.out.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(a.studio));import render_sfz
    TARGET.update(runnelBank=-24.05,runnelEddy=-27.6,runnelWing=-25.38)
    facts={};tracks=[]
    for v in music():
        (a.out/(v.name+'.score.json')).write_text(json.dumps(v.data(),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        pcm=render(v,a.work,render_sfz)
        prop=encode(a.out/(v.name+'.mp3'),pcm,.468)
        prop.update(instruments=[x['sfz'] for x in v.staves],notes=sum(len(x['notes']) for x in v.staves),
                    written_bars=24,meter='3/4',pace=PACE)
        facts[v.name]=prop;tracks.append(np.tile(pcm,(2,1)))
        print(v.name,prop['notes'],prop['rmsDB'],prop['peakDB'],flush=True)
    # Separate audition: each lift exposes a written response, not looping
    # back to the start. This 80 s edition is not shipped as a fourth stem.
    plan=[(16,(.90,0,0)),(4,(.61,.23,0)),(16,(.70,.677,0)),
          (3,(.29,.071,0)),(13,(.81,.21,0)),(2,(.29,.071,0)),
          (15,(.77,.11,.805)),(11,(.814,0,.411))]
    mix=np.zeros((80*SR,2),np.float32);offset=0;prior=np.zeros(3)
    for seconds,gain in plan:
        n=seconds*SR; ramp=n if n<SR//3 else SR//3
        f=np.vstack((np.linspace(prior,gain,ramp),np.tile(gain,(n-ramp,1))))
        for k,t in enumerate(tracks):mix[offset:offset+n]+=t[offset:offset+n]*f[:,k:k+1]
        offset+=n;prior=np.asarray(gain)
    assert offset==len(mix)
    mix[-2*SR:]*=np.linspace(1,0,2*SR)[:,None]
    meta=encode(a.out/(TITLE+'.mp3'),mix,.54)
    (a.out/'runnel56.json').write_text(json.dumps(dict(theme=TITLE,source='VSCO-2-CE 1.1.0 / CC0',
        composition='runnel56.py',game_stems=facts,listening=meta),ensure_ascii=False,indent=2)+'\n',encoding='utf8')

if __name__=='__main__': build()
