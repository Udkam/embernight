"""A working quay, two silhouettes and one medicine bundle for the Dawn Ferry."""
from pottery import *

OAK="4e352c"
WOODWORN="8f6744"
BRONZE="49655d"
IRON="353838"
HEMP="d6af73"
IVORY="e5d6ab"
INDIGO="314455"
BLUECLOTH="4f5e6b"
COAT="8b5744"
STRAP="74403a"
RUST="ae5c43"
SKIN="b87c58"
SHADE="483d3a"

def oval(cx,cy,rx,ry,z,n=12):
    return [(cx+rx*cos(tau*i/n),cy+ry*sin(tau*i/n),z) for i in range(n)]

def cleat():
    r=Group("WakeTieHorn59")
    lip=Batch("WakeTieCasting59",r)
    lip.plate([(-.39,-.18),(.19,-.224),(.367,-.092),(.371,.08),(.148,.185),(-.359,.151)],.018,.084,BRONZE)
    lip.loft([oval(0,0,.225,.111,.065),oval(.013,.006,.199,.103,.134),oval(-.03,-.008,.135,.085,.466),
      oval(-.018,.009,.162,.081,.582),oval(.0,.0,.138,.076,.701),oval(.005,.009,.129,.078,.774)],IRON)
    lip.tube([(-.297,.014,.814),(-.208,.012,.749),(0,0,.73),(.212,-.012,.752),(.321,-.012,.839)],.052,WOODWORN,13)
    for x,y in [(-.28,-.104),(.251,.093)]:
        lip.turn((x,y,.068),[(0,.067),(.019,.060),(.037,.033)],IRON,11)
    cable=Batch("WakeTieLoop59",r,(0,0,.772))
    cable.tube([(-.103,.044,-.045),(-.124,-.04,-.023),(-.036,-.087,.018),(.107,-.051,.026),(.108,.064,-.01),(.025,.127,-.055),(-.094,.104,-.027)],.033,HEMP,10)
    cable.tube([(.082,.101,-.018),(.042,.169,-.055),(.132,.211,-.10)],.029,IVORY,9)
    return r

def actor(name,coat,lining,scarf,rider):
    r=Group(name)
    parts=Batch(name+"Shoes",r)
    # Feet support the fore-lean; the two knees and hem are not a cylinder.
    for x,y in [(-.132,-.069),(.137,.051)]:
        parts.loft([oval(x,y,.093,.145,.018),oval(x+.014,y+.019,.103,.14,.071),oval(x+.013,y+.041,.069,.087,.144)],SHADE)
        parts.tube([(x,y+.044,.11),(x*1.13,y-.01,.266),(x*.92,y+.034,.458)],.088,lining,12)
    torso=Batch(name+"Body",r,(0,0,.459))
    torso.loft([oval(0,.063,.231,.136,-.123),oval(-.019,.028,.247,.137,.031),oval(-.022,.011,.205,.131,.198),oval(.014,-.011,.268,.147,.365),
       oval(.01,-.024,.151,.113,.455)],coat)
    torso.tube([(-.119,-.118,.399),(-.02,-.15,.242),(.14,-.102,.205)],.032,scarf,10)
    torso.tube([(-.207,-.041,.104),(-.118,-.114,.091),(.013,-.142,.079),(.155,-.122,.085),(.227,-.014,.109)],.031,lining,10)
    head=Batch(name+"Head",torso.node,(.015,-.041,.537))
    head.ball((0,-.009,.04),(.128,.11,.151),SKIN,13,9)
    head.ball((0,-.102,.028),(.039,.043,.033),SKIN,10,7)
    head.loft([oval(.015,.02,.136,.103,-.03),oval(0,.005,.163,.126,.079),oval(-.032,.029,.138,.111,.177),
      oval(-.047,.047,.059,.054,.205)],scarf)
    if rider:
        head.plate([(-.118,.036),(-.041,.086),(-.134,.347),(-.222,.331),(-.195,.179)],.008,.036,IVORY)
    else:
        head.tube([(-.145,-.003,.106),(-.069,-.093,.137),(.062,-.102,.127),(.155,-.034,.096)],.027,IRON,10)
    for sign in [-1,1]:
        fore=Batch(name+("HandR" if sign>0 else "HandL"),torso.node,(sign*.199,-.022,.329))
        fore.tube([(0,0,0),(sign*.114,-.061,-.127),(sign*.103,-.163,-.219)],.074,coat,11)
        fore.tube([(sign*.108,-.152,-.223),(sign*.107,-.214,-.225)],.055,lining,10)
        fore.ball((sign*.101,-.254,-.232),(.052,.061,.047),SKIN,11,7)
    if rider:
        oar=Batch("WakeBoatPaddle59",r,(.166,-.192,.579))
        oar.rod((-.032,.479,.524),(.041,-.672,-.558),.031,WOODWORN,12,.020)
        oar.loft([oval(.036,-1.025,.061,.025,-.899),oval(.056,-.887,.136,.025,-.763),oval(.052,-.736,.121,.023,-.594),
            oval(.041,-.659,.043,.023,-.522)],OAK)
    return r

def bundle():
    r=Group("WakeMedicine59")
    case=Batch("WakeDampPlanks59",r)
    for i,pts in enumerate([
      [(-.552,-.263),(.37,-.29),(.51,-.16),(.502,.19),(.319,.237),(-.51,.211)],
      [(-.526,-.257),(.347,-.278),(.485,-.157),(.474,.177),(.308,.224),(-.494,.202)]]):
        case.plate(pts,.036+.222*i,.272+.032*i,[OAK,WOODWORN][i])
    case.rod((-.509,-.258,.211),(.371,-.279,.206),.027,OAK,13)
    case.rod((-.496,.206,.216),(.315,.229,.208),.024,OAK,13)
    for x in [-.298,.218]:
        case.tube([(x,-.264,.098),(x,-.27,.265),(x,-.21,.322),(x,.198,.322),(x,.233,.26),(x,.227,.093)],.022,HEMP,10)
    tag=Batch("WakeMedicineSlip59",r,(.015,-.092,.309))
    tag.plate([(-.185,-.089),(.224,-.079),(.2,.127),(-.17,.118)],0,.016,IVORY)
    tag.tube([(.03,-.051,.019),(.099,-.06,.019),(.159,-.013,.019),(.131,.081,.020),(.076,.089,.022)],.016,RUST,9)
    return r

def models():
    return [cleat(),actor("WakeShoreKeeper59",INDIGO,BLUECLOTH,STRAP,False),
      actor("WakeBoatRider59",COAT,SHADE,IVORY,True),bundle()]
