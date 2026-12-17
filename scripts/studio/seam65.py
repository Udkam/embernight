"""Repair bench at Shardgate. It replaces one existing collision footprint,
rather than occupying the ritual route with another invisible obstacle.
"""
from pottery import *
TEAL='587d73'
GLAZE='77a994'
STONE='394c4a'
SILT='736451'
CLAY='a27857'
MILK='deb78b'
CHAR='402e24'
BRASS='d5a365'
ASH='b39a81'
FERN='7fac91'
RED='a84e3c'


def seat():
    g=Group('KilnFittingStand65')
    stone=Batch('KilnStoneBody65',g)
    # Splayed iron-fitted feet and a hollow ceramic cradle, not a box plinth.
    for sign in [-1,1]:
        stone.tube([(sign*.436,-.299,.051),(sign*.351,-.22,.44),
                    (sign*.486,-.119,.85)],.111,STONE,12)
        stone.tube([(sign*.405,.326,.055),(sign*.351,.212,.418),
                    (sign*.486,.119,.85)],.079,TEAL,12)
        stone.plate([(sign*.18,-.38),(sign*.514,-.487),(sign*.662,-.31),
                     (sign*.538,-.109),(sign*.243,-.083)],.013,.044,CHAR)
        stone.rod((sign*.36,-.188,.373),(sign*.36,.188,.373),.043,BRASS,11)
    with stone.at((0,.067,0),scale=(1,.811,1)):
        stone.turn((0,0,.779),[(0,.628),(.051,.697),(.107,.721),
                   (.132,.651),(.153,.573)],SILT,40)
        stone.sector((0,0,.899),.505,.685,0,tau,0,.05,TEAL,46)
        stone.hoop((0,0,.962),.616,.022,GLAZE,38,9)
    for i in range(11):
        a=-.24+i*.471
        s=.568+.011*sin(i*1.73)
        stone.rod(xy(a,s,.98),xy(a+.017,s+.041,.986),.009,MILK,7,.005)
    rest=Batch('KilnBenchSocket65',g,(0,.08,.979))
    # The other part of the bowl stays in the clamp. The last chip is missing
    # on purpose, even after the join; the ledgers can keep that place open.
    arc=[.346+q*.14 for q in range(18)]
    def lip(z,r,u):
        return [xy(a,r,z+.009*sin(i*1.913)) for i,a in enumerate(arc)]+[xy(a,u,z) for a in reversed(arc)]
    rest.loft([lip(.013,.252,.108),lip(.068,.386,.256),lip(.146,.434,.32),
               lip(.212,.469,.394),lip(.254,.49,.436)],'ba916c')
    rest.tube([xy(a,.475,.256) for a in arc],.027,GLAZE,10)
    for sign in [-1,1]:
        rest.rod((sign*.531,.317,.025),(sign*.593,.397,.253),.035,BRASS,10,.029)
        rest.rod((sign*.59,.391,.243),(sign*.502,.315,.283),.038,CHAR,11,.028)
    rail=Batch('KilnRitualTray65',g)
    rail.plate([(-.653,-.231),(-.531,-.619),(.534,-.617),(.671,-.237),
                (.514,-.087),(-.564,-.096)],.879,.957,CLAY)
    rail.tube([(-.601,-.223,.965),(-.521,-.574,.975),(.508,-.576,.975),
                 (.626,-.221,.964)],.021,BRASS,11)
    # Actual objects (a shallow basin, a metal join, a stamp), not UI colors.
    cup=Batch('KilnRinse65',g,(-.39,-.422,.981))
    cup.turn((0,0,0),[(0,.063),(.024,.105),(.069,.121),(.081,.103),
             (.052,.076)],GLAZE,24)
    cup.disk((0,0,.059),.076,.011,FERN,24)
    gold=Batch('KilnStaple65',g,(0,-.502,.987))
    gold.tube([(-.071,-.065,0),(-.086,.047,.056),(-.054,.087,.087),
               (.055,.08,.082),(.082,.044,.051),(.068,-.064,0)],.023,BRASS,10)
    seal=Batch('KilnSeal65',g,(.39,-.421,.986))
    seal.plate([(-.099,-.081),(.101,-.079),(.077,.083),(-.06,.103)],0,.051,RED)
    seal.rod((0,0,.01),(.019,0,.138),.033,CHAR,11,.034)
    seal.rod((-.043,.053,.057),(.06,-.038,.059),.01,MILK,7)
    rinseMark=Batch('KilnRinseMark65',g,(-.39,-.422,1.057))
    rinseMark.hoop((0,0,0),.066,.011,'b5f0d0',22,8,glow=.54)
    stapleMark=Batch('KilnStapleMark65',g,(0,-.502,1.072))
    stapleMark.tube([(-.064,.066,0),(-.04,.086,.006),
                    (.049,.08,.005),(.062,.062,-.01)],.018,'ffd58c',9,glow=.54)
    sealMark=Batch('KilnSealMark65',g,(.39,-.421,1.063))
    sealMark.tube([(-.085,-.056,0),(.079,-.062,.002),(.073,.069,.004),
                  (-.051,.085,0)],.013,'f4a48b',9,glow=.46)
    weld=Batch('KilnJoinedGold65',g,(0,.08,.979))
    for i,(a,b) in enumerate([
        ((-.309,-.292,.123),(-.342,-.311,.211)),
        ((-.352,-.324,.211),(-.402,-.331,.248)),
        ((.433,-.049,.173),(.472,-.083,.247)),
        ((.446,-.067,.121),(.456,-.089,.174)),
    ]):
        weld.tube([a,((a[0]+b[0])*.5+.024,(a[1]+b[1])*.5,(a[2]+b[2])*.5),b],.015,BRASS,8)
    return g


def models():
    return [seat()]
