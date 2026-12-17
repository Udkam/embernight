"""Physical Pendula lamp rite: one missing tooth and six related castings.

The release key and each coloured lamp remain real state in the game; the
sculpture only follows state. Use three single/double/triple ivory teeth
so monochrome test players need not decode hue.
"""
from pottery import *
BASALT='404f55'
DARK='212f35'
OAK='584637'
BRASS='cf9e5a'
VERDIGRIS='649084'
IRON='69766e'
PALE='eee8c9'
LAMPS=['96d5c1','df9675','f3cb82']


def wheel():
    g=Group('PendulaReverseWheel71')
    foot=Batch('PendulaReverseApron71',g)
    edge=[(-1.3,-.59),(.99,-.65),(1.25,-.33),(1.29,.49),
          (.94,.75),(-1.01,.69),(-1.27,.47)]
    foot.plate(edge,.014,.161,BASALT)
    for x in [-.914,.901]:
        # A cast knee instead of an upright rectangular base.
        foot.tube([(x,-.41,.115),(x,-.252,.504),(x*.928,-.023,1.065),
                   (x*.476,.118,1.283)],.119,IRON,14)
        foot.rod((x,-.391,.18),(x*.817,.282,.669),.062,VERDIGRIS,11)
        foot.rod((x,-.49,.116),(x,.437,.116),.105,DARK,10)
        foot.hoop((x,-.37,.173),.091,.021,BRASS,15,7)
    foot.rod((-1.12,.411,.393),(1.128,.411,.393),.098,OAK,13)
    foot.rod((0,-.431,1.317),(0,.301,1.317),.137,IRON,16)
    foot.ball((-.85,-.38,.183),.099,BRASS,13,7)
    foot.ball((.84,-.38,.183),.099,BRASS,13,7)
    rotor=Batch('PendulaReverseRotor71',g,(0,-.157,1.317))
    with rotor.at((0,0,0),(pi/2,0,0)):
        rotor.hoop((0,0,0),.81,.102,VERDIGRIS,42,9)
        rotor.hoop((0,0,.094),.697,.051,BRASS,43,9)
        rotor.hoop((0,0,.075),.247,.067,IRON,27,9)
        for i,a in enumerate(ring(13)):
            if i!=2:
                rotor.rod(xy(a,.78,-.008),xy(a+.026,.961,.033),
                          .103,IRON if i%3 else BRASS,10,.073)
        for a in ring(5):
            rotor.rod(xy(a,.218,.07),xy(a+.146,.77,.02),.069,BRASS,12,.049)
        rotor.rod((.42,-.42,.108),(.466,-.534,.341),.086,OAK,11,.072)
        rotor.ball((.466,-.534,.346),.095,DARK,12,8)
    core=Batch('PendulaReverseCore71',g,(0,-.25,1.317))
    with core.at((0,0,0),(pi/2,0,0)):
        core.turn((0,0,0),[(0,.155),(.054,.213),(.129,.18),(.176,.128)],BRASS,19)
        core.hoop((0,0,.157),.109,.019,PALE,22,7,glow=.41)
        for a in ring(3):
            core.ball(xy(a,.117,.179),.03,LAMPS[0],9,7,glow=.26)
    return g


def pressmark(k):
    name='PendulaTeethPlaque'+str(k+1)+'71'
    g=Group(name)
    item=Batch(name+'Enamel',g)
    item.plate([(-.48,-.36),(-.32,-.54),(.32,-.54),(.475,-.32),
                (.44,.385),(.232,.471),(-.404,.45)],.029,.084,DARK)
    item.plate([(-.39,-.3),(-.21,-.426),(.216,-.426),(.394,-.276),
                (.33,.338),(-.34,.338)],.084,.1,VERDIGRIS)
    light=Batch(name+'Inlay',g)
    for j in range(k+1):
        x=(j-k/2)*.23
        item.rod((x,-.206,.104),(x,.192,.112),.043,'b59a62',11,.037)
        light.rod((x,-.206,.129),(x,.192,.141),.048,PALE,11,.037,glow=.66)
        light.ball((x,.163,.141),.052,PALE,11,7,glow=.54)
    return g


def lamp(k):
    name='PendulaToothLamp'+str(k+1)+'71'
    g=Group(name);base=Batch(name+'Casting',g)
    base.turn((0,0,0),[(0,.38),(.053,.438),(.084,.379),(.198,.263)],BASALT,12)
    base.turn((0,0,.153),[(0,.194),(.126,.148),(.49,.121),(.739,.116),
                         (.88,.191)],VERDIGRIS,13)
    base.hoop((0,0,.673),.172,.026,BRASS,19,7)
    lamp=Batch(name+'Vessel',g,(0,0,.976))
    lamp.turn((0,0,-.118),[(0,.13),(.056,.243),(.21,.289),(.324,.241),
                         (.414,.132)],IRON,16)
    lamp.hoop((0,0,.318),.267,.02,LAMPS[k],26,8)
    for a in ring(5 if k==0 else k+5):
        lamp.rod(xy(a,.2,-.079),xy(a,.299,.273),.028,BRASS,10,.015)
    # Crown silhouette: one round upright, two curved teeth, or three narrow teeth.
    for j in range(k+1):
        x=(j-k/2)*.199
        lamp.rod((x,-.006,.373),(x*.99,.003,.622-abs(x)*.35),.052- .006*k,PALE,10,.031)
    heart=Batch(name+'Pulse',g,(0,0,1.113))
    heart.ball((0,0,0),(.215,.209,.186),LAMPS[k],19,11,glow=.87)
    heart.hoop((0,0,-.156),.338,.031,PALE,27,8,glow=.63)
    return g


def quiet_bell():
    g=Group('PendulaInvertedBell71')
    cast=Batch('PendulaSiltBronze71',g)
    # A shape with a neck, sunken lip and silt stain, not an unlit duplicate
    # of the three active lamps. The old prop centre/radius stay where they were.
    cast.turn((0,0,0),[(0,.578),(.07,.724),(.148,.64),(.198,.548)],BASALT,17)
    cast.turn((0,0,.187),[(0,.472),(.089,.509),(.147,.627),(.307,.53),
                          (.424,.385),(.594,.263),(.67,.214),(.734,.123)],'526667',29)
    cast.hoop((0,0,.316),.57,.044,IRON,32,8)
    cast.hoop((0,0,.565),.375,.02,'948676',30,7)
    cast.hoop((0,0,.818),.211,.046,VERDIGRIS,23,8)
    for i,a in enumerate(ring(9)):
        cast.rod(xy(a,.464,.4),xy(a+.153,.239,.688),.023,
                 '466365' if i%2 else '7e7762',8,.017)
    for i in range(6):
        a=2.622+i*.317
        cast.ball(xy(a,.523+.057*(i%2),.379-i*.007),(.044,.034,.026),
                  '766a48',10,6)
    return g


def models():
    return [wheel(),quiet_bell()]+[lamp(k) for k in range(3)]+[pressmark(k) for k in range(3)]
