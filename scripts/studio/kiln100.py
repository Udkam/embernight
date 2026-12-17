"""A single long-kiln landmark and its one actual moving draft service.
The post, horn, ceramic lining and pressure gate share the kiln spatial survey."""
from pottery import *

RED='a45e49'
ASH='4d4239'
PUTTY='ce9b70'
DRY='855445'
RUST='775b45'
HOT='dbb080'
BRASS='aa8558'
BLACK='292c30'
GLASS='567266'
WASH='a9976d'

def chimney():
    g=Group('KilnSpineTower100')
    b=Batch('KilnTowerBody100',g)
    b.loft([
      [(-1.87,-1.255,-.71),(1.59,-1.39,-.71),(1.81,1.21,-.71),(-1.98,1.42,-.71)],
      [(-1.77,-1.29,.194),(1.50,-1.22,.194),(1.69,1.19,.194),(-1.72,1.22,.194)],
      [(-1.25,-1.03,1.05),(1.17,-.99,1.05),(1.29,.98,1.05),(-1.40,1.12,1.05)],
    ],DRY)
    b.turn((.019,-.044,.51),[
        (0,1.033),(.22,1.171),(.49,1.113),(.614,1.079),
        (.81,.944),(1.81,.805),(2.88,.71),(4.10,.66),(4.44,.66),
        (4.51,.718),(4.61,.756),(4.71,.716),(4.78,.641),
        (4.76,.526),(4.59,.532),(4.56,.572),(3.27,.574),
        (2.28,.637),(1.14,.748),(.12,.89),
    ],RED,47)
    for j,(z,r,f) in enumerate([(.27,1.096,.051),(.91,.943,.054),(1.63,.824,.048),(2.38,.761,.049),
      (3.14,.701,.041),(3.80,.674,.048),(4.42,.665,.06),(4.71,.702,.051)]):
        b.hoop((0,0,z+.51),r,f,PUTTY if j in (0,1,4,7) else ASH,37,7)
    for i,(start,z) in enumerate([(-.29,1.46),(2.23,2.96),(4.11,3.64)]):
        trail=[(.86*cos(start+.04*j),.86*sin(start+.04*j),z-.1*j) for j in range(5)]
        b.tube(trail,.023,WASH,7)
    b.tube([(-.548,1.06,1.613),(-.689,1.074,1.16),(-.862,1.077,.59),(-1.118,1.29,.439)],
           .079,ASH,11)
    return g

def door():
    g=Group('KilnDraftFrame100')
    b=Batch('KilnDraftBrickJamb100',g)
    for side in [-1,1]:
        x=side*2.32
        b.loft([[(x-.2,-.501,z),(x+.281,-.385,z),(x+.207,.435,z),(x-.278,.463,z)]
            for z in [-.21,.25,2.91]],DRY)
        b.tube([(side*2.137,-.261,.058),(side*2.137,-.26,2.92)],.061,RUST,10)
        f=[(side*2.15,-.43),(side*2.85,-.59),(side*3.031,.41),(side*2.13,.47)]
        b.plate(f,-.276,.302,ASH)
        b.loft([[(x*.985,y*.941,z) for x,y in f] for z in [.289,.647]],DRY)
        b.tube([(side*2.23,-.341,.315),(side*2.48,-.41,.339),(side*2.752,-.49,.334)],.025,RUST,7)
    b.plate([(-2.56,-.399),(2.58,-.378),(2.49,.461),(-2.54,.471)],2.91,3.254,ASH)
    b.tube([(-2.03,-.41,3.047),(-.815,-.49,3.07),(.82,-.417,3.104),(2.15,-.369,3.071)],.061,PUTTY,8)
    g2=Group('KilnDraftLeaf100',g)
    s=Batch('KilnDraftBars100',g2)
    for j,x in enumerate([-1.93,-1.41,-.922,-.47,0,.471,.94,1.421,1.93]):
        s.rod((x,-.043,.094),(x,-.043,2.258),.037,RUST if j%2 else ASH,9)
    s.rod((-2.043,-.04,.13),(2.02,-.038,.13),.057,BRASS,10)
    s.rod((-2.043,-.04,2.22),(2.02,-.038,2.22),.061,BRASS,10)
    s.rod((-1.81,-.04,.42),(1.819,-.04,1.91),.039,ASH,9)
    s.disk((0,-.052,1.311),.15,.06,BRASS,27)
    return g

def latch():
    g=Group('KilnDraftWheel100')
    b=Batch('KilnDraftStand100',g)
    b.loft([[(-.56,-.38,z),(.53,-.35,z),(.48,.41,z),(-.46,.43,z)] for z in [-.07,.169,.23]],ASH)
    b.tube([(-.38,.04,.134),(-.4,.08,.421),(-.355,.073,.74),(-.212,.07,1.071)],.077,RUST,9)
    b.tube([(.39,.001,.136),(.42,.084,.472),(.363,.073,.735),(.191,.06,1.091)],.081,RUST,9)
    b.rod((0,.107,.928),(0,.113,1.307),.072,ASH,14)
    g2=Group('KilnDraftDial100',g,loc=(0,.064,1.298))
    a=Batch('KilnDraftDialSpokes100',g2)
    with a.at((0,0,0),(pi*.5,0,0)):
        a.hoop((0,0,0),.354,.044,BRASS,35,9)
        for t in ring(5):
            a.rod((0,0,0),(.343*cos(t),.343*sin(t),0),.028,RUST,7)
        a.disk((0,0,0),.084,.109,HOT,23,.019)
    return g
def ashes():
    g=Group('KilnAshTrough100')
    b=Batch('KilnRoundedAshTrough100',g)
    pts=[(-.79,-.366),(.68,-.421),(.766,-.12),(.692,.31),(.41,.451),(-.63,.39),(-.806,.15)]
    b.loft([[(x*.83,y*.91,-.075) for x,y in pts],[(*p,.14) for p in pts],[(*p,.48) for p in pts]],DRY)
    b.plate([(.87*x,.81*y) for x,y in pts],.47,.514,ASH)
    for j,(a,z) in enumerate(zip(pts,pts[1:]+pts[:1])):
        b.rod((*a,.509),(*z,.505),.043,RUST,7)
    b.turn((-.18,-.037,.53),[(0,.052),(.048,.059),(.076,.171),(.121,.18),
                            (.133,.154),(.114,.144),(.067,.124),(.048,.03)],WASH,24)
    return g
def models():return [chimney(),door(),latch(),ashes()]
