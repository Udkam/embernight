"""Seven radial fittings, one low collector and a red thread token.

Each leaf rolls around its radial axle. Only the axle and the lever are
animated: the datum is the old E contact and saved puzzle bit.
"""
from pottery import *
PATINA='5e837d'
BRONZE='927154'
LUSTR='d6a877'
SUPPORT='3c5260'
EAST='d9a0a2'
LEFT='4b6677'
MOSS='58705a'
INK='2b3c46'

def leaf():
    a=Group('PetalFrame88')
    mount=Batch('PetalBase88',a)
    mount.turn((0,-.035,.087),[(0,.314),(.067,.409),(.108,.359),(.235,.283)],SUPPORT,7)
    mount.box((0,.153,.144),(.323,.491,.099),BRONZE,.048)
    for sign in (-1,1):
        mount.rod((sign*.159,.042,.169),(sign*.107,.531,.434),.067,BRONZE,8)
        mount.rod((sign*.13,.463,.441),(sign*.147,-.235,.449),.049,PATINA,8)
    mount.rod((0,-.238,.44),(0,1.276,.44),.031,LUSTR,10)
    # External peg is an affordance, not a second interaction origin.
    pin=Batch('PetalIndexLever88',mount.node,(0,-.238,.441))
    pin.rod((0,0,.002),(.013,-.318,.188),.046,BRONZE,8,.026)
    pin.ball((.017,-.322,.191),.104,EAST,10,5)
    cover=Batch('PetalTurnLeaf88',mount.node,(0,.72,.443))
    outline=[(0,-.786),(.308,-.657),(.532,-.39),(.514,-.181),(.41,.083),(.282,.317),
             (.186,.614),(0,.865),(-.184,.642),(-.318,.4),(-.441,.094),(-.526,-.278),(-.4,-.532),(-.192,-.712)]
    cover.plate(outline,-.083,.055,BRONZE)
    cover.plate([(x*.909,y*.879) for x,y in outline],.055,.077,EAST)
    cover.plate([(x*.907,y*.884) for x,y in outline],-.101,-.081,LEFT)
    cover.rod((0,-.621,.085),(0,.717,.09),.012,LUSTR,6)
    cover.rod((0,-.587,-.11),(0,.659,-.11),.022,INK,7)
    for side in (-1,1):
        for i,y in enumerate([-.449,-.199,.032,.23,.395]):
            end=.31-.031*i
            cover.rod((0,y,.093),(side*end,y+.181,.087),.012 if i<2 else .009,LUSTR,6)
            if i<4:cover.rod((0,y,-.116),(side*.192,y+.128,-.111),.008,PATINA,6)
    return a

def collector():
    a=Group('PetalCollector88')
    b=Batch('PetalCollectorTile88',a)
    b.turn(ZERO,[(-.026,.601),(.014,.61),(.045,.522),(.026,.136),(.006,.113)],SUPPORT,28)
    b.hoop((0,0,.053),.551,.012,BRONZE,28,6)
    for k,a0 in enumerate(ring(7)):
        b.rod(xy(a0,.177,.058),xy(a0,.468,.049),.015,PATINA,7)
        b.ball(xy(a0,.426,.058),(.037,.043,.031),BRONZE,9,5)
    seeds=Batch('PetalCollectorSeed88',b.node,(0,0,.054))
    for k,a0 in enumerate(ring(7)):
        seeds.ball(xy(a0,.221,.029),(.034,.041,.055),['cba388','d5b178','9dba9b','e1c7a8'][k%4],8,6,glow=.42)
    seeds.ball((0,0,.019),(.049,.049,.037),PATINA,10,5)
    return a

def thread():
    a=Group('PetalLastThread88')
    b=Batch('PetalRedKnot88',a)
    b.tube([(.012,-.233,.469),(-.098,-.25,.522),(-.119,-.168,.557),(-.041,-.14,.56),
            (.016,-.169,.507),(.124,-.19,.518),(.155,-.108,.553),(.065,-.088,.519),(.012,-.161,.472)],.015,'b7585a',8)
    b.rod((.019,-.174,.475),(.011,-.345,.323),.014,'a74850',7,.011)
    b.rod((.061,-.157,.483),(.119,-.2,.372),.014,'a74850',7,.011)
    return a

def models():
    yield leaf()
    yield collector()
    yield thread()
