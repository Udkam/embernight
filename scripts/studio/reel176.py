"""两封散场信；original playable layer for the still-live silk transport.
Twenty 4/4 measures at 150 BPM: 32 seconds each. Same film harmony and clock;
two different answers, no generated hit cue or motion telemetry on tape.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import sys
from lowwater import Part, TARGET, render, encode
from river_scores import SILK_HARMONY

TITLE='两封散场信'
SPEED=150

def music():
    restore=Part('filmLetter',SPEED,20,TITLE)
    stay=Part('filmSeat',SPEED,20,TITLE)
    harp=restore.stave('Harp',-26.2,.18,.129,117,7330)
    flute=restore.stave('FluteSusNV',-27.3,-.17,.146,180,6570)
    wood=restore.stave('GM-StylePerc',-35.1,.138,.092,98,4270)
    keys=stay.stave('UprightPiano',-26.8,-.177,.168,97,4850)
    viola=stay.stave('ViolaEnsSusVib-Quiet',-28.8,.159,.197,123,5000)
    viol=stay.stave('CelloEnsPizz',-33.1,.043,.164,56,4590)
    for i,(r,a,b,c,d) in enumerate(SILK_HARMONY):
        beat=4*i
        hook=((.19,b),(.69,c),(1.26,d),(2.22,c),(2.83,b),(3.31,a+12))
        lift=((.16,c),(.71,d),(1.13,b+12),(1.72,d),(2.75,c),(3.22,b))
        # Phrases change gait, rather than keeping a compulsory grid.
        motif=hook if i%4 in (0,1) else lift
        if i in (3,7,11,15,19):motif=motif[:3]
        if i==16:motif=motif[:1]
        v=.53+(.071 if i in (0,4,8,12,17) else 0)
        for j,(t,n) in enumerate(motif):
            harp(beat+t+.008*(j%2),n,.31+.18*(j%3==2),v+.072*(j==0)-.033*(j%3==1))
        if i in (1,4,6,8,10,13,17,18):
            flute(beat+2.009,c+12,.52,v-.086)
            flute(beat+2.618,b+12,.45,v-.091)
        if i in (2,4,6,8,10,13,17):
            wood(beat+.038,75,.397,.43)
            if i%3:wood(beat+2.627,76,.365,.397)
        # The empty seat is not another ostinato. Open seconds of silence
        # before low bowed responses allow the actual aisle and footsteps in.
        if i not in (5,10,16,19):
            piano=((.33,a),(.83,c),(2.24,b)) if i%4==0 else                   ((.69,c),(1.51,b)) if i%4 in (1,2) else ((2.87,a),)
            for j,(t,n) in enumerate(piano):
                keys(beat+t,n,.78+.39*(j==0),.464-.029*j)
        if i in (0,2,4,6,8,9,12,14,15,17,18):
            note=b if i in (4,8,15,18) else c
            viola(beat+(.47 if i%2 else 1.069),note,1.80+.33*(i%2),.427+.058*(i%4==0))
        if i in (3,7,13,17):
            viol(beat+1.997,r+12,.663,.417)
    return restore,stay

def build():
    p=ArgumentParser()
    for k in ('studio','work','out'):
        p.add_argument('--'+k,type=Path,required=True)
    o=p.parse_args()
    if not all(x.is_absolute() for x in (o.studio,o.work,o.out)):p.error('Absolute paths required')
    o.work.mkdir(parents=True,exist_ok=True)
    o.out.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(o.studio))
    import render_sfz
    TARGET.update(filmLetter=-28.5,filmSeat=-31.0)
    rows={}
    for score in music():
        info=score.data()
        (o.out/(score.name+'.score.json')).write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        a=render(score,o.work,render_sfz)
        item=encode(o.out/(score.name+'.mp3'),a,.506)
        item.update(notes=sum(len(s['notes']) for s in score.staves),tracks=len(score.staves),
                    written_cells=20,meter='4/4',pace=SPEED)
        rows[score.name]=item
        print(score.name,item['notes'],item['rmsDB'],item['peakDB'],flush=True)
    (o.out/'reel176.json').write_text(json.dumps(dict(source='VSCO-2-CE 1.1.0 / CC0',
        title=TITLE,composition='reel176.py',game_stems=rows),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__':build()
