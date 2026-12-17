"""Original metre-scale Year Watch stage. Clear the fighting floor, not the geometry.

The theatre sits on the existing northern shore slot; its physical step is
smaller than the old stage. Inside, the four playable-set visuals replace
the previous drums at precisely their existing obstruction origins.
"""
from pottery import *

WOOD='4a2834'
SEAM='63383d'
DARK='241e2a'
BRASS='9f714c'
THREAD='b18f63'
SKIN='b99569'
COAL='2d2936'
OLDRED='7c3339'
RED='9a4744'
PATCH='664b4c'
CLOTH='54313f'
DUSK='3e424f'


def drum():
    root=Group('YearWatchDrum85')
    a=Batch('YearWatchDrumCradle85',root)
    for j in (-1,1):
        y=j*.382
        a.box((0,y,.057),(.986,.166,.114),DARK,.033)
        for i in (-1,1):
            x=i*.403
            a.rod((x,y,.101),(i*.278,y*.84,.421),.073,WOOD,8,.053)
            a.box((x,y,.121),(.139,.166,.074),BRASS,.016)
    a.rod((-.484,-.381,.143),(.48,.369,.143),.046,SEAM,8)
    a.rod((-.491,.383,.138),(.491,-.38,.138),.046,SEAM,8)
    # Side rings and membrane occupy actual old crate bounds; no poles.
    a.turn((0,0,.268),[(0,.335),(.14,.451),(.314,.513),(.461,.481),(.573,.404)],OLDRED,24,rough=.84)
    for z,r in ((.38,.422),(.493,.493),(.726,.478),(.839,.426)):
        a.hoop((0,0,z),r,.026,BRASS,22,6)
    a.disk((0,0,.859),.426,.058,SKIN,24,.012)
    a.disk((-.012,-.025,.888),.253,.005,'947456',22)
    # Real stitched skins, with fewer and dimmer points than a hazard.
    for j,t in enumerate(ring(12)):
        a.rod(xy(t,.392,.86),xy(t+.031,.45,.764),.009,THREAD if j%4 else PATCH,5)
        a.ball(xy(t,.452,.815),.014,BRASS,7,5)
    for j in (-1,1):
        a.rod((-.362,j*.091,.901),(.269,j*.161,1.009),.031,WOOD,7,.023)
        a.ball((.274,j*.161,1.012),.044,THREAD,8,5)
    return root


def stage():
    root=Group('YearWatchStage85')
    wood=Batch('YearWatchBackstage85',root)
    # Bridge route is untouched; the steps face inward but stop north of
    # the walkable deck. The roof's folded cloth line follows the ridge.
    wood.box((0,.193,.144),(7.42,3.43,.308),COAL,.107)
    wood.box((0,-1.42,.285),(3.22,.48,.244),WOOD,.037)
    wood.box((0,-1.69,.115),(3.76,.34,.20),DARK,.028)
    for j in (-1,1):
        x=j*2.664
        wood.rod((x,-.911,.283),(x,-.911,3.936),.149,WOOD,10,.123)
        wood.rod((x,1.081,.292),(x,1.081,3.824),.171,DARK,10,.123)
        for y in (-.911,1.081):
            wood.disk((x,y,.331),.209,.145,'745257',10,.019)
        wood.rod((x,-1.058,3.372),(j*2.061,-1.083,3.955),.071,SEAM,7)
        wood.rod((x,1.049,3.382),(j*2.028,1.049,3.951),.074,SEAM,7)
        # Two unequal-sized rolls of carry cloth, stowed behind the front step.
        y=.017 if j<0 else .198
        wood.rod((x*.719,y,.393),(x*.719,y,.781+j*.041),.206,CLOTH,14,.172)
        wood.hoop((x*.719,y,.59),.192,.024,THREAD,15,6)
        wood.hoop((x*.719,y,.686),.177,.018,PATCH,15,6)
    wood.rod((-3.222,-.93,3.988),(3.222,-.93,3.988),.133,WOOD,10)
    wood.rod((-3.129,1.195,3.971),(3.129,1.195,3.971),.121,WOOD,10)
    wood.rod((-3.064,0,4.678),(3.064,0,4.678),.094,DUSK,9)
    for j in (-1,1):
        y=j*.755
        p=[(-3.02,3.929),(-2.877,3.968),(-1.74,4.292),(0,4.68),(1.723,4.291),(2.917,3.99),(3.037,3.924),(2.823,3.858),
           (0,4.535),(-2.825,3.849)]
        # Front dropped eave makes the curtain tension visible.
        with wood.at((0,y,0),(pi/2,0,0)):
            wood.plate(p,-.72,.72,DUSK)
    # Copper pins in real asymmetric wear positions.
    for i,x in enumerate([-2.601,-2.298,-.264,.315,1.988,2.49]):
        wood.ball((x,-1.039,3.993+.018*cos(i)),.048,BRASS,8,5)
    silk=Batch('YearWatchCloth85',root,(0,-.965,3.909))
    for s in (-1,1):
        with silk.at((s*1.374,-.107,0),(pi/2,0,0)):
            silk.plate([(-.981,-.047),(.973,-.047),(.968,-1.968+s*.145),(.442,-2.126+s*.172),
                        (-.203,-2.041-s*.116),(-.706,-2.286+s*.033),(-.978,-2.105)],-.018,.025,CLOTH if s>0 else OLDRED)
            if s==-1:
                silk.plate([(-.603,-1.305),(-.292,-1.339),(-.254,-1.723),(-.67,-1.695)],.026,.042,PATCH)
                for k in range(4):silk.rod((-.612+k*.079,-1.303,.046),(-.583+k*.079,-1.361,.047),.007,THREAD,5)
            for x in (-.764,.787):
                silk.rod((x,-.177,.043),(x*.984,-1.91+s*.072,.041),.015,THREAD,6)
            # Stitched brow and eye, half a face on each broad cloth fall.
            silk.tube([(-.651,-.764,.061),(-.284,-.659,.061),(.066,-.704,.066),(.353,-.627,.061),
                       (.643,-.459,.051)],.073,BRASS,7)
            silk.disk((.067,-.978,.052),.243,.037,SKIN,16)
            silk.disk((.076,-1.001,.075),.149,.046,DARK,19)
            silk.disk((.111,-.963,.101),.059,.032,THREAD,14)
    return root


def models():
    yield drum()
    yield stage()
