"""The six shore marks: one cast mounting pattern, six different silhouettes.
The brass slip for the fold-boat is a separate original object."""
from pottery import *
STONE='444e50'
WOOD='5a483e'
IRON='59645e'
RIM='92785b'
BRASS='c39767'
PAPER='dfc19b'
INK='303746'
CELADON='7bb2a2'
RUSSET='bc7057'
SNOW='cedecc'
STAR='dae1aa'
AMBER='ffe3ae'
COLD='b1e5cd'
titles=['Wash','Wick','Silt','Crust','Catch','Dust']


def waypost(k):
    name='ShoreSign'+titles[k]+'69'
    g=Group(name)
    body=Batch(name+'Belt',g)
    # Silt-worn basalt socket and a tapered yoke. Names are structural,
    # not screen labels made into geometry.
    body.turn((0,0,0),[(0,.293),(.06,.328),(.104,.285),(.194,.199)],STONE,12)
    body.turn((0,0,.148),[(0,.202),(.076,.151),(.31,.113),(.75,.096),
                    (.994,.122)],WOOD,9)
    body.hoop((0,0,.404),.119,.017,BRASS,14,7)
    body.hoop((0,0,.928),.131,.023,RIM,18,8)
    for sign in [-1,1]:
        body.rod((sign*.088,0,.753),(sign*.368,0,1.089),.054,BRASS,10,.046)
        body.rod((sign*.37,0,1.084),(sign*.355,0,1.429),.044,RIM,9,.028)
    mark=Batch(name+'Silhouette',g,(0,0,1.273))
    # Signs are readable from either side of the same bridge.
    if k==0:
        shape=[(-.411,-.197),(-.204,-.284),(.076,-.188),(.376,-.29),
         (.385,.226),(.068,.31),(-.163,.198),(-.415,.273)]
        with mark.at((0,0,0),(pi/2,0,0)):
            mark.plate(shape,-.06,.072,PAPER)
            for x,z in [(-.28,-.13),(-.09,-.114),(.1,-.124),(.279,-.143)]:
                mark.rod((x,z,.074),(x+.035,z+.208,.077),.018,INK,8)
            for sign in [-1,1]:
                mark.rod((-.408,.26,.079*sign),(.379,.212,.079*sign),.026,RUSSET,9,.02)
    elif k==1:
        mark.turn((0,0,-.201),[(0,.15),(.049,.269),(.313,.273),(.402,.183)],RUSSET,14)
        mark.hoop((0,0,-.169),.278,.02,BRASS,26,8)
        mark.hoop((0,0,.168),.253,.025,BRASS,26,8)
        for i in range(9):
            a=i*tau/9
            mark.rod(xy(a,.268,-.156),xy(a,.275,.181),.017,WOOD,8,.012)
        mark.rod((0,0,.192),(0,0,.461),.04,IRON,9)
    elif k==2:
        mark.turn((0,0,-.181),[(0,.118),(.068,.206),(.206,.361),(.261,.382),
                   (.282,.345)],CELADON,26)
        mark.hoop((0,0,.089),.351,.025,BRASS,32,8)
        mark.rod((-.22,-.14,-.161),(-.328,-.188,.092),.023,WOOD,10,.014)
    elif k==3:
        vertices=[]
        for i in range(12):
            a=i*tau/12;r=.35 if i%2==0 else .133
            vertices.append((r*cos(a),r*sin(a)))
        with mark.at((0,0,0),(pi/2,0,0)):
            mark.plate(vertices,-.065,.067,SNOW)
            mark.hoop((0,0,.069),.169,.021,CELADON,20,8)
        mark.rod((-.172,-.08,-.201),(.198,-.072,.207),.021,BRASS,9)
    elif k==4:
        with mark.at((0,0,0),(pi/2,0,0)):
            mark.hoop((0,0,0),.305,.066,BRASS,30,9)
            mark.hoop((0,0,.009),.236,.024,INK,26,7)
            for a in ring(8):
                mark.rod(xy(a,.25,0),xy(a,.385,0),.035,BRASS,8,.037)
            mark.rod((0,-.021,.083),(.102,.186,.095),.041,WOOD,8,.018)
            mark.ball((0,0,.058),.081,CELADON,10,6)
    else:
        with mark.at((0,0,0),(pi/2,0,0)):
            for j,(x,z) in enumerate([(-.258,-.122),(.019,.142),(.279,.039)]):
                v=[]
                for i in range(8):
                    a=i*tau/8;r=(.144+j*.026) if i%2==0 else .059
                    v.append((x+r*cos(a),z+r*sin(a)))
                mark.plate(v,-.071,.065,STAR)
            mark.rod((-.283,-.25,-.055),(.31,.174,-.047),.031,BRASS,9)
    ember=Batch(name+'Glow',g,(0,0.004,1.726))
    ember.ball((0,0,0),(.11,.112,.088),COLD if k in [0,3,4] else AMBER,14,9,glow=.69)
    ember.hoop((0,0,-.015),.137,.016,BRASS,22,6)
    return g


def slip():
    g=Group('ShoreFoldSlip69')
    base=Batch('ShoreFoldRail69',g)
    # Flush to the walkable side of the quay, on the actual boarding range.
    base.plate([(-.56,-.87),(.45,-.83),(.597,-.44),(.541,.76),
               (.355,.927),(-.481,.894),(-.607,.532)],.015,.062,WOOD)
    for x in [-.427,.461]:
        base.tube([(x,-.69,.059),(x-.024,-.21,.085),(x,.432,.083),(x,.758,.047)],.029,RIM,10)
    for j in range(6):
        y=-.6+j*.242
        base.rod((-.407,y,.069),(.447,y,.077),.013,BRASS,8)
    sign=Batch('ShoreBoatFloatingMark69',g,(0,.106,.131))
    sign.plate([(-.401,-.419),(.282,-.377),(.375,-.192),(.317,.421),
                (.017,.59),(-.301,.442),(-.375,.173)],.006,.037,CELADON)
    sign.plate([(-.221,-.198),(.187,-.198),(.234,-.041),(.157,.087),
                (-.154,.082),(-.212,-.074)],.046,.061,PAPER)
    sign.plate([(-.031,-.069),(-.038,.408),(.178,.106)],.058,.075,BRASS)
    n=Batch('ShoreSlipLight69',g,(0,.106,.131))
    n.tube([(-.332,-.307,.05),(-.331,.229,.053),(-.155,.516,.059),
            (.058,.586,.058),(.277,.448,.058)],.022,COLD,9,glow=.54)
    # One real cleat at the shore lip, not a free-standing barrier. Give the
    # berth a recognisable short raised sail as well as the tactile deck tile.
    cleat=Batch('ShoreFoldCleat69',g,(0,.29,.12))
    cleat.turn((0,0,0),[(0,.155),(.089,.175),(.135,.105),(.419,.083),
                          (.661,.09),(.73,.127)],RIM,13)
    cleat.hoop((0,0,.472),.099,.023,BRASS,19,7)
    with cleat.at((0,0,.786),(pi/2,0,0)):
        cleat.plate([(-.322,-.31),(.286,-.31),(.347,-.176),(.26,-.089),
                     (-.277,-.076)],-.052,.043,CELADON)
        cleat.plate([(-.165,-.096),(-.119,.384),(.242,-.076)],-.061,.058,PAPER)
        cleat.rod((-.153,-.223,.061),(-.107,.383,.066),.018,BRASS,9)
        cleat.rod((-.061,-.068,-.066),(.116,.035,-.06),.022,BRASS,8)
    return g


def models():
    return [waypost(i) for i in range(6)]+[slip()]
