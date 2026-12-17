"""Original low shipwright's craft pieces for the Airlock puzzle."""
from pottery import *
from math import sin, cos, pi
WOOD='614736'
BLACK='1e343c'
BRASS='bb946b'
GREEN='628984'
GREEN_L='80aba0'
IVORY='eadbb5'
TAR='292a34'
COPPER='b48760'
SALT='aeb8a0'

def octagon(x,y,bevel=.28):
    return [(-x+bevel,-y),(x-bevel,-y),(x,-y+bevel),(x,y-bevel),(x-bevel,y),(-x+bevel,y),(-x,y-bevel),(-x,-y+bevel)]

def float_box():
    g=Group('AirlockFloat81')
    hull=Batch('AirlockFloatShell81',g)
    hull.loft([[(x,y,z) for x,y in octagon(a,b,c)] for a,b,c,z in [
        (.45,.58,.267,.029),(.589,.762,.279,.104),(.693,.841,.302,.203),(.627,.815,.306,.32),(.584,.771,.281,.354)
    ]],GREEN)
    planks=octagon(.632,.803,.295)
    for (x,y),(u,v) in zip(planks,planks[1:]+planks[:1]):
        hull.rod((x*.961+u*.039,y*.961+v*.039,.308),(u*.961+x*.039,v*.961+y*.039,.308),.021,BRASS,10)
    hull.plate(octagon(.531,.705,.264),.353,.379,WOOD)
    hull.plate(octagon(.421,.578,.175),.379,.392,BLACK)
    for j in range(3):
        y=(j-1)*.26
        hull.rod((-.498,y,.392),(.498,y,.392),.015,BRASS,9)
        for side in [-1,1]:
            hull.turn((side*.542,y,.371),[(0,.027),(.034,.03),(.046,.017)],IVORY,11)
    for a in [-1,1]:
        hull.tube([(-.328,a*.717,.37),(-.186,a*.783,.419),(.186,a*.783,.419),(.328,a*.717,.37)],.024,BRASS,10)
    wheel=Batch('AirlockFloatSpool81',g)
    wheel.turn((0,0,.392),[(0,.137),(.028,.159),(.074,.095),(.109,.098),(.121,.065)],BRASS,18)
    wheel.hoop((0,0,.461),.121,.019,IVORY,24,8)
    for j in range(4):
        t=pi*j/2
        wheel.rod((.066*cos(t),.066*sin(t),.471),(.154*cos(t),.154*sin(t),.453),.016,IVORY,9)
    return g

def stop():
    g=Group('AirlockKeelStop81')
    ribs=Batch('AirlockStopRib81',g)
    ribs.plate(octagon(.722,.679,.226),.017,.081,TAR)
    ribs.plate(octagon(.694,.661,.219),.083,.109,WOOD)
    ribs.tube([(-.673,-.335,.106),(-.46,-.146,.248),(-.205,-.018,.316),(.202,-.018,.316),(.454,-.146,.248),(.673,-.335,.106)],.056,BRASS,12)
    ribs.tube([(-.672,.385,.107),(-.477,.188,.213),(-.214,.079,.283),(.212,.079,.283),(.473,.188,.221),(.673,.385,.106)],.047,GREEN,11)
    for side in [-1,1]:
        ribs.rod((side*.523,.436,.117),(side*.58,-.375,.135),.029,IVORY,10)
        ribs.turn((side*.591,.355,.141),[(0,.064),(.062,.053),(.079,.029)],COPPER,13)
        ribs.rod((side*.362,.351,.108),(side*.282,-.336,.167),.031,BLACK,11)
    return g

def cradle():
    g=Group('AirlockCradle81')
    seat=Batch('AirlockSealSeat81',g)
    o=octagon(.793,.747,.255)
    seat.plate(o,.029,.097,BLACK)
    for (x,y),(u,v) in zip(o,o[1:]+o[:1]):
        seat.rod((x*.956+u*.044,y*.956+v*.044,.111),(u*.956+x*.044,v*.956+y*.044,.111),.018,BRASS,9)
    for y in [-.36,.36]:
        seat.rod((-.624,y,.106),(.631,y,.106),.035,GREEN,11)
        seat.rod((-.608,y,.131),(.602,y,.131),.015,IVORY,11)
    cap=Batch('AirlockSealPlate81',g)
    cap.plate(octagon(.406,.492,.139),.084,.118,GREEN)
    for i,x in enumerate([-.239,-.086,.087,.239]):
        cap.tube([(x,-.272,.126),(x-.014,-.112,.174),(x,.114,.194),(x+.018,.258,.142)],.017,COPPER if i<3 else IVORY,10)
    return g

def cleat():
    g=Group('AirlockCleat81')
    seat=Batch('AirlockCleatFoot81',g)
    seat.plate(octagon(.412,.48,.195),0,.079,WOOD)
    seat.plate(octagon(.387,.451,.183),.079,.128,BLACK)
    for side in [-1,1]:
        seat.turn((side*.253,0,.105),[(0,.093),(.06,.073),(.265,.09),(.284,.055)],BRASS,13)
        seat.rod((side*.268,-.29,.116),(side*.244,-.137,.15),.025,IVORY,9)
    axle=Batch('AirlockCleatHanger81',g)
    axle.rod((-.31,0,.283),(.311,0,.283),.037,COPPER,13)
    axle.turn((0,0,.29),[(0,.075),(.087,.121),(.128,.094)],GREEN_L,14)
    axle.hoop((0,0,.408),.099,.014,IVORY,18,7)
    return g

def line():
    g=Group('AirlockTowline81')
    rope=Batch('AirlockTowBraid81',g)
    for x,col in [(0,WOOD),(-.009,IVORY),(.009,COPPER)]:
        rope.rod((x,.016,.036),(x,.991,.029),.008 if x else .018,col,9)
    eye=Batch('AirlockTowCollar81',g)
    eye.rod((0,0,.034),(0,.074,.035),.029,BRASS,12)
    return g

def models():
    return [float_box(),stop(),cradle(),cleat(),line()]
