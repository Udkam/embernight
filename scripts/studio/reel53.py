"""Hand-cut ticket and wet-brass motion for two genuinely different exits."""
from pottery import *
BRASS='b28d66'; TAR='243943'; RED='844b49'; ROSE='b47051'; IVORY='eadab4'; WOOD='785848'; SILK='5e697d'; GREEN='54767a'

def spindle():
 r=Group('ReelReturnSpindle'); b=Batch('ReelReturnSpindleMount',r)
 b.plate([(-.61,-.282),(-.41,-.421),(.413,-.41),(.663,-.14),(.571,.366),(-.439,.398)],.032,.126,TAR)
 for x in [-.392,.404]:
    b.rod((x,.193,.089),(x*.95,.142,.729),.083,GREEN,12,.045)
    b.tube([(x,-.238,.156),(x*.872,-.093,.284),(x*.72,.06,.605)],.035,BRASS,11)
    b.hoop((x,.139,.465),.09,.019,BRASS,14,7)
 b.turn((0,.091,.117),[(0,.304),(.169,.345),(.401,.289),(.589,.271)],WOOD,14)
 c=Batch('ReelReturnSpindleWheel',r,(0,-.022,.763))
 with c.at(ZERO,(pi*.5,.061,.188)):
    c.hoop(ZERO,.393,.072,BRASS,28,9)
    c.hoop((0,0,.067),.293,.026,RED,24,8)
    c.disk(ZERO,.151,.163,GREEN,18)
    for i in range(5):
       a=i*tau/5
       c.rod((.151*cos(a),.151*sin(a),.102),(.359*cos(a),.359*sin(a),.074),.035,WOOD,10,.029)
    c.ball((0,0,.154),.077,BRASS,14,8)
 paper=Batch('ReelReturnBacking',r,(.433,-.2,.537))
 paper.plate([(-.213,-.133),(.167,-.128),(.197,.076),(.083,.189),(-.213,.121)],-.154,-.095,IVORY)
 paper.rod((-.159,-.111,-.088),(.172,.084,-.081),.017,RED,8,.013)
 paper.disk((.067,-.047,-.083),.054,.027,ROSE,12)
 return r

def bench():
 r=Group('ReelWaitingBench');b=Batch('ReelWaitingLacquer',r)
 for i in [-1,1]:
    x=i*.356
    for v in [-1,1]:
       b.tube([(x*1.268,v*.288,.075),(x*.921,v*.23,.27),(x,v*.17,.507)],.064,WOOD,11)
       b.hoop((x*1.263,v*.284,.126),.078,.015,BRASS,13,7)
 b.plate([(-.518,-.225),(-.412,-.357),(.435,-.347),(.546,-.168),(.456,.294),(-.508,.277)],.421,.564,WOOD)
 b.tube([(-.53,.252,.503),(-.471,.275,.752),(-.257,.298,.843),(.297,.28,.852),(.459,.231,.764),(.501,.21,.523)],.064,RED,12)
 for x in [-.309,0,.299]:
    b.rod((x,.225,.552),(x+.01,.281,.806),.035,BRASS,9,.027)
 q=Batch('ReelFoldedPair',r,(.132,-.03,.567))
 q.plate([(-.217,-.221),(.151,-.227),(.217,.027),(.091,.053),(.111,.163),(-.191,.207)],0,.055,IVORY)
 q.plate([(-.138,-.16),(.142,-.191),(.183,.018),(.12,.075),(-.092,.123)],.053,.071,SILK)
 q.tube([(-.113,-.132,.08),(.015,-.085,.087),(.144,-.066,.083)],.009,IVORY,8)
 q.disk((-.092,.037,.072),.036,.028,RED,12)
 return r

def lamp():
 r=Group('ReelDoubleLamp');b=Batch('ReelDoubleCrown',r)
 b.plate([(-.385,-.258),(.366,-.278),(.488,-.041),(.286,.291),(-.287,.336),(-.451,.126)],0,.133,TAR)
 b.turn(ZERO,[(.082,.283),(.265,.247),(.413,.149),(.715,.143),(.892,.205),(1.011,.224)],GREEN,14)
 for i in (-1,1):
    b.tube([(i*.148,.075,.77),(i*.27,.038,.941),(i*.358,-.028,1.237),(i*.288,-.081,1.427)],.033,BRASS,10)
    with b.at((i*.277,-.106,1.284),(pi*.5,.105*i,0)):
       b.disk(ZERO,.168,.114,TAR,18)
       b.hoop((0,0,.076),.151,.032,BRASS,21,7)
       b.disk((0,0,.09),.114,.022,IVORY,18,glow=.677)
 return r
def models():return [spindle(),bench(),lamp()]
