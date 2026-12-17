"""侧台两针. Original acoustic chamber score for the two-tailor encounter.

24 five-eighth measures: 24 * 2.5 quarter beats at 120 BPM, exactly 30 s.
The lead holds its breath in the uneven measure; no recorded attack cue is
baked into the song. Runtime geometry, not a pre-recorded metronome, tells.
"""
from argparse import ArgumentParser
from pathlib import Path
import json,sys
import numpy as np
from lowwater import Part,TARGET,render,encode,SR

TITLE='侧台两针'
TEMPO=120
# Em with a flattened second on the returning gate. Small unresolved seconds
# make the counterpoint press; the response ends on the open fifth, not a hit.
CHORDS=[
 (40,47,55,59),(40,47,54,60),(36,43,55,60),(38,45,54,62),
 (40,47,55,64),(43,50,55,62),(36,47,52,60),(47,54,57,63),
 (45,52,57,64),(38,45,54,62),(40,47,55,59),(41,48,57,60),
 (40,47,55,62),(36,43,52,59),(33,45,52,60),(47,54,57,63),
 (40,47,55,59),(40,47,54,60),(36,43,55,60),(38,45,54,57),
 (40,47,55,64),(36,48,55,60),(38,45,54,62),(40,47,52,59),
]
MELODY=[
 [(0.21,64,.714),(1.35,67,.459),(2.01,66,.381)],[(.366,64,.938),(1.652,60,.452)],
 [(.134,59,.603),(.963,62,.356),(1.405,64,.793)],[(.787,66,.543),(1.622,62,.608)],
 [(0.38,64,.812),(1.462,71,.334),(1.962,69,.461)],
 [(.392,67,.738),(1.228,62,1.034)],[(.34,64,.481),(1.075,59,1.172)],
 [(1.34,63,.84)],[(.08,69,.891),(1.258,67,.472),(1.887,64,.534)],
 [(.421,66,.942),(1.636,62,.64)],[(.16,64,.548),(1.003,67,1.043)],
 [(.28,65,.509),(1.184,60,.961)],[(.303,67,.907),(1.524,62,.639)],
 [(.172,64,.52),(1.296,59,.794)],[(.875,64,.987)],[],
 [(.243,64,.782),(1.289,67,.491),(1.971,66,.412)],[(.401,64,.835),(1.67,60,.561)],
 [(.12,59,.691),(.923,62,.334),(1.514,64,.687)],[(.61,66,1.289)],
 [(.191,71,.672),(1.394,67,.49),(2.04,64,.283)],[(.275,67,.439),(1.018,64,1.173)],
 [(.428,66,.92),(1.683,62,.521)],[(.262,64,.973)],
]

def music():
    A,B,C=[Part('hem'+name,TEMPO,15,TITLE) for name in ('Bank','Ply','Weight')]
    clar=A.stave('ClarinetSus',-25.1,.168,.121,137,5710)
    cello=A.stave('CelloEnsPizz',-29.6,-.108,.114,65,5624)
    harp=A.stave('Harp',-33.4,.223,.149,145,6305)
    air=A.stave('ViolaEnsSusVib-Quiet',-32.6,-.241,.163,86,4027)
    short=B.stave('ViolaEnsSpic',-26.3,-.181,.102,135,5067)
    pizz=B.stave('SViolinPizz',-30.1,.224,.096,173,6250)
    brush=B.stave('Marimba',-34.1,.019,.077,128,3902)
    bass=C.stave('ContrabassSpic',-26.1,-.065,.09,48,2967)
    bow=C.stave('CelloEnsSusVib',-27.9,.163,.139,70,3210)
    wood=C.stave('Timpani',-33.7,-.153,.082,39,2637)
    for i,((r,f,t,h),notes) in enumerate(zip(CHORDS,MELODY)):
        l=i*2.5
        v=.52+(.08 if 8<=i<16 else .022 if i>=16 else 0)
        for j,(at,n,length) in enumerate(notes):
            clar(l+at,n,length,v+.049*(j==0)-.036*j,.014)
        cello(l+.066,r+12,.438,v+.105)
        if i%3!=1:cello(l+1.311,f,.6,v-.054)
        if i in [1,4,6,10,13,15,18,21]:
            harp(l+.39,h+5,.616,v-.046)
            harp(l+1.48,t,.774,v-.076)
        if i%4!=1:air(l+.367,t,1.689,v-.087)
        # Each true minim group alternates between a two and a three-note
        # weight; the plucked answer is not a repeat-on-every-beat compressor.
        seq=[(.052,f),(.608,t),(1.102,h),(1.614,t),(2.118,f)] if i%2 else \
            [(0.033,t),(.514,h),(1.21,f),(1.708,t),(2.172,h)]
        for k,(at,n) in enumerate(seq):
            if (k+i)%7==4 or i in [7,15,23] and k>=3:continue
            short(l+at,n,.205+(.109 if k in [0,2] else 0),v+.117*(k in [0,2])-.071*(k==4))
        if i%4 in (0,2):
            pizz(l+.768,t+12,.361,v-.01);pizz(l+1.631,h+12,.275,v-.081)
        elif i%4==1:pizz(l+1.192,f+12,.306,v+.04)
        if i%5 in (0,3):brush(l+.283,t,.471,v-.063)
        if i%5==1:brush(l+1.571,f,.42,v-.083)
        bass(l+.12,r,.483,v+.152)
        if i not in [3,7,11,15,19,23]:bass(l+1.373,r+12,.611,v-.034)
        if i in [0,3,4,8,9,12,14,16,20,22]:bow(l+.546,f,1.69,v+.086)
        if i in [2,6,8,12,14,18,22]:wood(l+.189,r+7,.647,v+.071)
    return [A,B,C]

def build():
    p=ArgumentParser()
    for x in ('studio','work','out'):p.add_argument('--'+x,type=Path,required=True)
    o=p.parse_args()
    if not all(q.is_absolute() for q in (o.studio,o.work,o.out)):p.error('Absolute build paths required.')
    o.work.mkdir(parents=True,exist_ok=True);o.out.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(o.studio));import render_sfz
    TARGET.update(hemBank=-24.81,hemPly=-26.6,hemWeight=-25.3)
    info={};pcm=[]
    for v in music():
        (o.out/(v.name+'.score.json')).write_text(json.dumps(v.data(),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        a=render(v,o.work,render_sfz)
        fact=encode(o.out/(v.name+'.mp3'),a,.446)
        fact.update(notes=sum(len(s['notes']) for s in v.staves),tracks=len(v.staves),written_cells=24,meter='5/8',pace=TEMPO)
        info[v.name]=fact;pcm.append(a);print(v.name,fact['notes'],fact['rmsDB'],fact['peakDB'],flush=True)
    # Separate listening edition. The runtime audio keeps the three loops
    # independent, and this mix is not an extra soundbank recording.
    plan=[(15,(.857,0,0)),(13,(.72,.65,0)),(2,(.295,.071,0)),
      (12,(.641,.73,.625)),(2,(.295,.071,0)),(9,(.766,.322,0)),(7,(.846,.193,0))]
    n=sum(t for t,_ in plan)*SR
    mix=np.zeros((n,2),np.float32)
    tracks=[np.tile(x,(2,1)) for x in pcm]
    p=0;prior=np.zeros(3)
    for seconds,gains in plan:
        length=seconds*SR;size=min(length,int(SR*.14))
        f=np.vstack((np.linspace(prior,gains,size),np.tile(gains,(length-size,1))))
        for k,t in enumerate(tracks):
            mix[p:p+length]+=t[p:p+length]*f[:,k:k+1]
        p+=length;prior=np.asarray(gains)
    mix[:960]*=np.linspace(0,1,960)[:,None];mix[-SR:]*=np.linspace(1,0,SR)[:,None]
    listening=encode(o.out/(TITLE+'.mp3'),mix,.54)
    (o.out/'hem52.json').write_text(json.dumps(dict(source='VSCO-2-CE 1.1.0 / CC0',
      theme=TITLE,composition='hem52.py',game_stems=info,listening=listening),
      ensure_ascii=False,indent=2)+'\n',encoding='utf8')

if __name__=='__main__':build()
