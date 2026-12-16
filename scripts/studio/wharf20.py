"""Watertight original wharf machinery and a clockwork street-carrying turtle."""
from pottery import *
import json,re

SHELL="2d5354"
DARK="142934"
ROPE="d7b88b"
BRONZE="aa8154"
SEA="487d7c"
ROOF="924d46"
GLAZE="8db7ae"
PAPER="edcd8e"
TAR="4a3436"

def turtle():
    root=Group("BackCityTurtle")
    body=Batch("BackCityTurtleBody",root,(0,0,1.002))
    body.turn(ZERO,[(-.651,1.36),(-.462,1.872),(-.124,2.174),(.225,2.024),(.819,1.663),(1.037,1.229)],SHELL,18)
    for j in range(18):
        a=j*pi/9
        p=(2.151*cos(a),2.151*sin(a),-.28)
        with body.at(p,(0,0,a)):
            body.box((0,0,0),(.289,.499,.201),BRONZE,b=.06)
    for side,n in [(-1,"L"),(1,"R")]:
        for row,label in [(-1,"Arm"),(1,"Leg")]:
            f=Batch("BackCityTurtle"+label+n,body.node,(side*1.24,row*.963,-.372))
            f.rod(ZERO,(side*.51,.414*row,-.23),.37,DARK,12,.102)
            f.ball((side*.528,.462*row,-.282),.291,SEA,10,7)
            for k in range(3):
                f.rod((side*.54,.313*row+k*.128,-.311),(side*.799,.319*row+k*.159,-.39),.076,ROPE,8,.038)
    head=Batch("BackCityTurtleHead",body.node,(0,-1.539,-.106))
    head.rod((0,.143,.051),(0,-.581,.048),.45,SEA,12,.08)
    head.ball((0,-.713,.085),.524,SHELL,14,8)
    for x in [-.363,.363]:
        head.box((x,-.969,.21),(.257,.201,.107),PAPER,b=.037)
        head.rod((x,-1.006,.242),(x,-1.16,.242),.048,DARK,8)
    for k,(x,y) in enumerate([(-.71,-.31),(.61,-.392),(-.58,.632),(.63,.59)]):
        body.box((x,y,1.168),(.711,.781,.817),SEA if k%2 else TAR,b=.055)
        with body.at((x,y,1.61),(0,.39 if k%2 else -.39,0)):
            body.box((-.24,0,0),(.601,.922,.159),ROOF,b=.043)
        with body.at((x,y,1.61),(0,-.39 if k%2 else .39,0)):
            body.box((.24,0,0),(.601,.922,.159),BRONZE if k%2 else ROOF,b=.043)
        for u in [-.19,.18]:
            body.box((x+u,y-.397,1.185),(.112,.07,.215),PAPER,b=.018)
    mast=Batch("BackCityTurtleTailL",body.node,(-.19,.099,1.122))
    mast.rod(ZERO,(0,0,1.398),.065,BRONZE,12)
    mast.rod((-.367,0,1.151),(.367,0,1.151),.057,ROPE,10)
    mast.box((0,0,1.338),(.213,.217,.357),PAPER,b=.025)
    tail=Batch("BackCityTurtleTailR",body.node,(0,1.72,-.285))
    tail.rod(ZERO,(0,.881,-.406),.219,SHELL,13,.095)
    tail.rod((0,.842,-.403),(0,1.202,-.461),.102,BRONZE,10,.038)
    return root

def dock():
    root=Group("DriftDeckSolid")
    floor=Batch("DriftDeckFloor",root)
    survey=Path(__file__).resolve().parents[2]/"src"/"game"/"ebb"/"drift-layout.js"
    data=re.search(r"export const deckBoundary=(\[.*?\]);",survey.read_text(encoding="utf8"),re.S)
    if not data:raise ValueError("Runtime deck survey not found")
    plan=json.loads(data[1])
    floor.plate(plan,-1.38,-.044,TAR)
    floor.plate([(x*.95,y*.952) for x,y in plan],-.048,.016,SEA)
    for s in [-1,1]:
        for k in range(8):
            y=-7.56+k*2.17
            floor.box((s*5.21,y,-.031),(8.603,.046,.131),BRONZE,b=.016)
        floor.rod((s*2.82,-8.79,.048),(s*2.82,9.48,.048),.052,ROPE,8)
    for k,(a,b) in enumerate(zip(plan,plan[1:]+plan[:1])):
        if k in [1,6,8]:continue
        floor.rod((a[0]*.91,a[1]*.91,.81),(b[0]*.91,b[1]*.91,.81),.111,DARK,12,.048)
        for n in [.1,.85]:
            x,y=((a[0]*(1-n)+b[0]*n)*.91,(a[1]*(1-n)+b[1]*n)*.91)
            floor.rod((x,y,-.09),(x,y,1.146),.137,BRONZE,10,.033)
            floor.ball((x,y,1.15),.158,GLAZE,10,6)
    for s in [-1,1]:
        for y in [-5.72,5.67]:
            peg=Batch("DriftLamp"+("South" if y>0 else "North")+("East" if s>0 else "West"),root,(s*9.11,y,0))
            peg.rod(ZERO,(0,0,1.66),.118,BRONZE,10,.03)
            peg.box((0,0,1.46),(.352,.37,.501),PAPER,b=.04)
            peg.turn((0,0,1.53),[(.196,.286),(.399,.065)],DARK,8)
    return root

def counterweight():
    root=Group("TurtleCounterweight")
    q=Batch("TurtleCounterweightFoot",root)
    q.box((0,0,-.11),(2.72,1.56,.384),TAR,b=.072)
    for s in [-1,1]:
        q.rod((s*.741,0,0),(s*.741,0,1.044),.209,SEA,12,.065)
        q.ball((s*.741,0,.951),.173,BRONZE,12,7)
    q.rod((-.911,0,.906),(.911,0,.906),.124,BRONZE,12)
    wheel=Batch("TurtleCounterweightLid",q.node,(.14,0,.903))
    with wheel.at((0,0,0),(0,pi/2,0)):wheel.hoop(ZERO,.58,.071,ROPE,22,8)
    for k in range(6):
        a=k*pi/3
        wheel.rod((0,0,0),(0,.549*cos(a),.549*sin(a)),.046,BRONZE,8)
    wheel.rod((0,.543,0),(.308,.543,0),.078,ROOF,9)
    q.box((.048,.518,.31),(.292,.181,.396),PAPER,b=.03)
    return root

def models():
    return [turtle(),dock(),counterweight()]
