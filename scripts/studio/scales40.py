"""两盘之间 / Between the Pans. Original 16-cell chamber miniature.

Each cell is seven eighth-notes (2+2+3). In the runtime the joined phrase is
56 quarter-beats at 112: exactly 30 s. One voice measures the copper weight,
one reads the paper. Playable layers are not alternate pre-mixes.
"""
from argparse import ArgumentParser
from pathlib import Path
import sys,json
import numpy as np
from lowwater import Part,render,encode,TARGET,SR

TITLE='两盘之间'
CHORDS=[
 (38,45,53,57),(38,45,53,61),(34,41,50,53),(33,40,55,61),
 (38,45,53,57),(36,43,52,57),(31,43,50,55),(33,45,52,57),
 (38,45,55,62),(34,46,53,57),(31,43,50,55),(33,45,52,61),
 (38,45,53,57),(36,43,52,55),(34,41,50,57),(33,45,52,61),
]
# Notes are not quantized to the percussion. Short gaps in the reed phrase
# are breathing space, and every fourth cell has no high percussive answer.
LEAD=[
 [(0.47,62,.861),(1.572,65,.324),(2.122,64,.861)],
 [(0.239,62,1.022),(2.384,57,.52)],[(.411,65,.872),(1.806,62,.602),(2.678,58,.545)],
 [(1.004,61,1.193)],[(.091,62,.961),(1.409,69,1.32)],[(.22,67,.87),(1.618,64,.399),(2.326,62,.77)],
 [(0.652,67,.524),(1.881,62,1.437)],[],[(.48,74,.812),(1.487,69,.653),(2.493,67,.764)],
 [(0.14,65,1.11),(1.829,62,.381),(2.6,65,.542)],[(.39,67,.87),(1.56,70,.52),(2.216,67,.707)],
 [(1.162,64,.412),(1.872,61,1.05)],[(.082,62,.755),(1.159,65,1.092),(2.608,64,.61)],
 [(0.33,60,1.574),(2.23,64,.649)],[(.467,65,1.0),(1.852,62,.719),(2.8,58,.344)],
 [(1.13,57,.787),(2.47,61,.472)],
]

def make_parts():
    a,b,c=[Part('scale'+name,112,14,TITLE) for name in ('Bank','Oars','Flood')]
    fore=a.stave('ClarinetSus',-25,.141,.128,148,4870)
    strip=a.stave('Harp',-31,-.265,.214,90,5316)
    bow=a.stave('CelloEnsPizz',-24.5,-.093,.083,65,3900)
    floor=a.stave('CelloEnsSusVib-Quiet',-30,.013,.155,52,2505)
    strokes=b.stave('ViolaEnsSpic',-24.3,.227,.127,193,3472)
    wrist=b.stave('Marimba',-29,-.198,.104,166,4065)
    answer=b.stave('CelloEnsSusVib',-26,-.074,.154,102,3980)
    frog=c.stave('CelloEnsSpic',-24.4,-.132,.117,92,2930)
    core=c.stave('FHornSus',-27,.114,.144,117,3150)
    drum=c.stave('Timpani',-29,-.189,.151,52,2910)
    wood=c.stave('GM-StylePerc',-34,.168,.102,230,3260)
    for k,((r,f,third,high),line) in enumerate(zip(CHORDS,LEAD)):
        t=k*3.5
        amp=[.53,.57,.645,.57][k//4]
        for j,(at,n,length) in enumerate(line):
            fore(t+at,n,length,amp-.048*j,.012)
        for at,n,v in [(.13,f,.59),(1.86,third,.48),(2.871,high,.364)]:
            if k%4!=3 or at<1.9:strip(t+at,n,.881,v)
        bow(t+.012,r+12,.598,.657)
        if k%3!=1:bow(t+1.613,f,.575,.549)
        floor(t+.311,r,2.827,.473+(.088 if k in [3,7,11,15] else 0))
        for j,(at,n) in enumerate([(.008,f),(.497,third),(1.003,high),(1.448,third),(2.009,f),(2.51,third),(3.034,high)]):
            if (j,k%4) not in [(4,0),(1,1),(6,2),(3,3),(5,3)]:
                strokes(t+at,n,.29 if j in [0,2,4] else .182,.73 if j in [0,2,4] else .43)
        if k%4!=3:
            for at,n in [(.154,third),(1.495,high),(2.742,third)]:
                wrist(t+at,n,.697,.55 if at<2 else .417)
        answer(t+.815,f,1.006 if k%2 else 1.637,.616)
        if k in [4,8,10,13]:answer(t+2.643,third,.614,.498)
        for j,(at,n) in enumerate([(.011,r),(1.011,r+12),(2.033,f),(2.563,third)]):
            frog(t+at,n,.247 if j%2 else .496,.718 if j<2 else .551)
        if k not in [3,7,15]:
            core(t+(1.094 if k%3 else .788),f,1.788,.515+(.067 if k>=8 else 0))
        if k in [0,3,4,6,8,10,12,14]:
            drum(t+.071,r+12,.698,.719 if k%4==0 else .542)
        if k in [2,6,8,10,12]:
            wood(t+.538,76,.224,.512)
            wood(t+2.13,77,.19,.451)
        if k in [5,9,13]:wood(t+2.846,76,.381,.43)
    return a,b,c

def main():
    parser=ArgumentParser()
    for k in ('studio','work','out'):
        parser.add_argument('--'+k,type=Path,required=True)
    args=parser.parse_args()
    if not all(x.is_absolute() for x in (args.studio,args.work,args.out)):
        parser.error('Pass absolute paths')
    args.work.mkdir(exist_ok=True,parents=True)
    args.out.mkdir(exist_ok=True,parents=True)
    sys.path.insert(0,str(args.studio))
    import render_sfz
    now={}
    TARGET.update(scaleBank=-25.7,scaleOars=-27.45,scaleFlood=-25.5)
    frames=[]
    for part in make_parts():
        phrase=part.data()
        (args.out/(part.name+'.score.json')).write_text(json.dumps(phrase,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        pcm=render(part,args.work,render_sfz)
        frames.append(pcm)
        record=encode(args.out/(part.name+'.mp3'),pcm,.453)
        record.update(theme=TITLE,bpm=part.bpm,bars=part.bars,notes=sum(len(t['notes']) for t in part.staves),
                      tracks=len(part.staves),written_cells=16,phase_signature='7/8 (2+2+3)')
        now[part.name]=record
        print(part.name,record['seconds'],record['rmsDB'],record['peakDB'],record['notes'],flush=True)
    # Audition render follows the same phrase across fader changes, exactly like
    # the game. Short tails are only for the listening file, never runtime stems.
    cuts=[([.82,0,0],30),([.71,.65,0],15),([.35,.11,0],3.75),([.64,.78,.59],11.25),([.82,.22,0],7.5)]
    n=sum(round(x[1]*SR) for x in cuts)
    sources=[np.concatenate([s]*3,axis=0)[:n] for s in frames]
    levels=np.zeros((n,3),np.float32)
    cursor=0
    prev=np.zeros(3)
    for gain,d in cuts:
        end=cursor+round(d*SR);levels[cursor:end]=gain
        slew=min(end-cursor,round(.256*SR))
        levels[cursor:cursor+slew]=np.linspace(prev,gain,slew,dtype=np.float32)
        cursor=end;prev=gain
    mix=sum(s*levels[:,i:i+1] for i,s in enumerate(sources))
    mix[:SR//4]*=np.linspace(0,1,SR//4)[:,None]
    mix[-2*SR:]*=np.linspace(1,0,2*SR)[:,None]
    audition=encode(args.out/(TITLE+'.mp3'),mix,.51)
    receipts=dict(version=1,sample_rate=SR,source='VSCO-2-CE 1.1.0 / CC0',generated_score='scales40.py',parts=now,audition=audition)
    (args.out/'scales40.json').write_text(json.dumps(receipts,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__': main()
