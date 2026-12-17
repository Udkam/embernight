"""Watertight original wharf machinery and a clockwork street-carrying turtle."""
from pottery import *
import json,re

SHELL="365d60"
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
    body.turn(ZERO,[(-.651,1.36),(-.469,1.813),(-.124,2.167),(.208,2.041),(.57,1.828),(.819,1.663),(1.037,1.229)],SHELL,32)
    # Lap-jointed scutes separate around the cap with the shell curvature.
    # Elevations share the shoulder profile, rather than floating as a decal.
    profile=[(1.229,1.037),(1.663,.819),(1.828,.57),(2.041,.208),(2.167,-.124)]
    def cap(r):
        for (x,h),(y,g) in zip(profile,profile[1:]):
            if x<=r<=y:return (h*(y-r)+g*(r-x))/(y-x)
        return 1.037 if r<1.229 else -.124
    seam=lambda a,r,up=.012:xy(a,r,cap(r)+up)
    for aperture,count,step in [(1.43,7,.053),(1.827,11,.054)]:
        for i,a in enumerate(ring(count)):
            bend=[seam(a+tau*n/count/9,aperture+step*sin(n*pi/9)) for n in range(10)]
            body.tube(bend,.029,DARK,7)
            if i%3!=2:body.tube([V(q)+V((0,0,.024)) for q in bend[3:8]],.013,GLAZE,7)
    for j,a in enumerate(ring(9)):
        body.tube([seam(a-.031,1.434),seam(a+.073,1.61),seam(a+.049,1.843),seam(a+.081,2.042)],.028,TAR if j%4==0 else DARK,7)
    body.turn(ZERO,[(-.393,1.883),(-.323,2.052),(-.245,2.161),(-.17,2.154)],DARK,30)
    for j in range(11):
        a=j*tau/11+.028
        # Hull-shaped scutes with individual worn edges, following the shell
        # rather than bolted rectangular blocks floating outside its radius.
        body.sector(ZERO,1.91,2.185,a+.04,a+.45,-.241,-.137,BRONZE if j%3==1 else TAR,7)
        body.tube([xy(a+.065,2.145,-.172),xy(a+.231,2.178,-.159),xy(a+.409,2.146,-.179)],.024,ROPE,8)
        body.tube([xy(a+.221,2.02,.274),xy(a+.201,1.93,.48),xy(a+.267,1.792,.65)],.034,GLAZE if j%4==1 else DARK,8)
    for x,mark in [(-1,'L'),(1,'R')]:
        with body.at((x*1.933,.218,.011),(0,x*pi*.47,.224*x)):
            body.sector(ZERO,.219,.26,0,tau,-.082,.065,BRONZE,20)
            body.disk((0,0,.007),.213,.102,DARK,19,.024)
        jam=Batch('BackCityTurtleBallast'+mark,body.node,(x*1.962,.219,.01))
        with jam.at(ZERO,(0,x*pi*.49,.219*x)):
            jam.rod((-.143,0,.094),(.174,0,.098),.039,ROOF,10)
            jam.ball((.079,.052,.094),(.066,.053,.038),PAPER,11,7)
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
    for x in [-.343,.343]:
        head.ball((x,-.973,.222),(.169,.101,.092),TAR,14,8)
        head.ball((x,-1.029,.232),(.092,.052,.059),PAPER,14,8)
        head.rod((x*1.19,-1.015,.312),(x*.73,-1.055,.278),.039,SHELL,9,.021)
    head.tube([(-.277,-1.047,-.012),(0,-1.212,-.046),(.278,-1.043,-.012)],.031,DARK,12)
    houses=[(-.728,-.374,.343,.403,1.05,1.533,'701f2b',ROOF,'灯房'),
            (.732,-.321,.318,.448,1.07,1.711,'405c56','6b5942','米铺'),
            (.032,.558,.524,.348,1.062,1.498,'8a654c','466869','纸窗')]
    for x,y,w,d,lo,eave,wall,tiles,kind in houses:
        with body.at((x,y,0),ZERO):
            profile=[(-w,-d*.81),(-w*.7,-d),(w*.71,-d),(w,-d*.91),(w,d),(-w,d*.94)]
            body.plate(profile,lo,eave-.08,wall)
            strand=[(-w*1.2,.01),(-w*.82,.017),(-w*.54,.104),(0,.221),
                    (w*.57,.11),(w*.89,.012),(w*1.24,-.01)]
            base=1.079*eave-.087
            for j in range(4):
                z=-d*1.18+j*d*.626
                with body.at((0,z,base-.042*j),(pi/2,0,0)):
                    body.plate(strand+[(a,h-.069) for a,h in reversed(strand)],0,d*.635,tiles)
            body.rod((0,-d*1.18,base+.217),(0,d*1.214,base+.067),.036,BRONZE,9)
            if kind=='灯房':
                for u in [-.16,.17]:
                    body.rod((u,-d-.02,eave+.025),(u,-d-.04,eave-.239),.016,DARK,9)
                    body.turn((u,-d-.049,eave-.255),[(-.07,.043),(-.041,.072),(.079,.072),(.132,.033)],PAPER,11,glow=.36)
            elif kind=='米铺':
                for j in [-1,0,1]:
                    body.ball((j*.131,-d-.032,eave-.301),(.063,.073,.091),ROPE,12,7)
                for j in [-1,1]:
                    body.rod((j*w*.833,-d-.032,lo),(j*w*.833,-d-.032,eave),.036,DARK,9)
            else:
                with body.at((0,-d*.972,lo+.177),(pi/2,0,0)):
                    body.plate([(-.406,-.087),(.405,-.074),(.389,.137),(-.382,.111)],-.046,-.007,PAPER)
                for j in range(-2,3):
                    body.rod((j*.147,-d-.047,lo+.091),(j*.147+.013,-d-.047,lo+.287),.011,TAR,7)
    body.tube([(-1.22,-.456,.95),(-.141,.446,1.06),(.621,-.387,1.071),(1.296,.143,.987)],.041,ROPE,10)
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
