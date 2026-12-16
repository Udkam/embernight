"""Sculta layouts for the first stretch of water. Coordinates in local metres."""
from fittings import *

PEARL = 'e4f9e9'
JADE = '4adcbb'
OIL = '132939'
GLOW = 'ffb64e'
CHALK = 'b1cbca'
BRICK = '83472d'
CRIMSON = 'be3028'
WINE = '681d35'
CANAL = '217482'


def plinth(root, j, x, y, r):
    # A stone core survives the bite. Its fuel and enamel shade are independent.
    b = Batch('HuntProp'+str(j), root, (x, y, 0))
    b.turn(ZERO, [(0,r),(.21,r),(.36,.79),(.83,.717),(1.1,.911),(1.24,.95),
                  (1.37,.682),(1.84,.501),(1.93,.883),(2.16,.883)], OIL, 12)
    for z,size in ((.28,.976),(.97,.814),(1.28,.931),(1.982,.925),(2.206,1.018)):
        b.disk((0,0,z),size,.083,BRASS,12,.017)
    for a in ring(8):
        with b.at(rot=(0,0,a)):
            b.box((.728,0,.618),(.146,.282,.548),BLUE,.052)
            b.box((.812,0,.621),(.058,.067,.426),LIGHT,.017)
            b.rod((.643,0,1.64),(.856,0,2.134),.067,GOLD,7)
            b.rod((.821,0,2.132),(.68,0,3.456),.065,BRASS,7)
    b.disk((0,0,3.438),1.022,.103,BRASS,12,.047)
    b.turn((0,0,3.47), [(0,.993),(.08,.887),(.21,.86),(.369,.517),(.61,.163)], BLUE,12)
    b.hoop((0,0,3.667),.832,.048,GOLD,24)
    b.ball((0,0,4.095),(.144,.144,.23),GOLD,10,6)
    flame = Batch('HuntWick'+str(j),b.node,(0,0,2.212))
    flame.turn(ZERO,[(.013,.598),(.173,.674),(.796,.71),(1.089,.571),(1.18,.496)],GLOW,12,glow=.99)
    for a in ring(4):
        with flame.at(rot=(0,0,a+.41)):
            flame.box((.672,0,.668),(.093,.157,.897),WHITE,.029,glow=.847)
    with b.at((0,0,.029)):
        for a in ring(8):
            b.sector(ZERO,r+.14,r+.246,a+.051,a+.715,-.073,.021,GOLD,6)
            b.sector(ZERO,r+.29,r+.311,a+.051,a+.715,-.061,.024,JADE,6,glow=.36)


def gable(b, pos, w, d, h, roof=SLATE):
    """Upswept ridgeline, three roof planes with tips expressed in silhouette."""
    with b.at(pos,scale=(w,d,h)):
        for k in (-1,1):
            for j in range(3):
                with b.at((0,k*(.142+.317*j),(.898,.466,.212)[j]),(-k*(1.04,.773,.279)[j],0,0)):
                    b.box(ZERO,(1.89+.08*j,(.647,.527,.421)[j],.131),roof,.032)
            b.box((0,k*.996,.162),(2.083,.087,.123),BRASS,.021)
            b.box((0,k*.931,.034),(2.006,.184,.099),OIL)
            for side in (-1,1):
                b.rod((side*.896,k*.991,.163),(side*1.15,k*1.02,.307),.061,GOLD,6,r2=.019)
                b.rod((side*.81,k*.921,-.017),(side*.704,k*.73,-.418),.058,BRICK,6)
                b.rod((side*.798,k*.988,.176),(side*.943,0,1.193),.048,BRASS,6)
        b.box((0,0,1.192),(2.261,.145,.214),roof,.041)
        for k in [-1,1]:
            b.ball((k*1.104,0,1.219),(.061,.089,.16),GOLD,8,4)


def shrine(parent):
    # A broken sun hangs beyond the last playable stone. Readable even at
    # battle zoom. The jaw, chain and flame occupy different depth bands.
    b = Batch('SunkenGate',parent,(0,17.89,-.52))
    with b.at((0,1.12,6.87),(pi/2,0,0)):
        b.disk(ZERO,6.67,.712,'471c34',64,.026)
        b.disk((0,0,.392),5.72,.171,'be4627',56,glow=.304)
        b.sector(ZERO,5.53,5.938,0,tau,.435,.562,GLOW,64,glow=.64)
        b.sector(ZERO,5.188,5.248,0,tau,.443,.577,LIGHT,64,glow=.92)
        b.sector(ZERO,6.119,6.293,0,tau,.455,.549,BRASS,64)
        for j,a in enumerate(ring(32)):
            with b.at(rot=(0,0,a)):
                b.box((6.378,0,.236),(.82 if j%4 else 2.354,.221,.327),BRASS,.043)
                b.box((5.72,0,.641),(.471,.084,.091),LIGHT,glow=.497)
                if not j%4:
                    b.plate([(6.791,-.344),(9.22,0),(6.791,.344)],-.092,.417,COPPER)
        b.disk((0,0,.524),4.911,.291,'210f23',48)
    for k in (-1,1):
        with b.at((k*2.136,-.218,3.176),(0,k*.037,-k*.196)):
            b.box(ZERO,(2.897,1.072,5.807),OIL,.144)
            b.box((0,-.584,0),(2.587,.161,5.39),COAL,.072)
            for j in range(3):
                b.box((k*.805*(j-1),-.707,0),(.123,.172,5.392),BRICK,.047)
            b.box((-k*1.143,-.781,0),(.387,.151,5.656),BRASS,.058)
            b.box((-k*1.302,-.818,0),(.048,.18,5.428),GLOW,glow=.844)
            for i in range(5):
                for j in range(3):
                    b.ball((k*(j-1)*.737,-.83,1.04*(i-2)),.095,GOLD,7,4)
        for x in (4.352,7.091):
            h=7.141 if x<6 else 8.347
            b.turn((k*x,0,-1.632),[(0,1.11),(2,1.01),(2.364,.798),(h,.657),(h+.572,1.011)],'671e2d',10)
            for z in (.531,1.012,h-2.18,h-1.55):
                b.disk((k*x,0,z),.904,.183,BRASS,12,.03)
            lamp(b,(k*x,-1.04,3.34),1.92,1.057)
        for j in range(5):
            x=k*(9.63+2.731*j)
            h=R.uniform(2.93,6.16)
            y=-.81*j-.13*j*j
            b.rod((x,y,-5.613),(x+.43*k,y+.34,h),1.065,OIL,7,r2=.482)
            b.rod((x+.43*k,y+.34,h),(x+1.27*k,y+.31,h+2.819),.641,SLATE,7,r2=.021)
            b.disk((x+.19*k,y+.174,h*.39),1.151,.351,BRASS,9)
            if j%2:
                b.rod((x-1.9,y,h),(x+1.9,y,h),.122,COPPER)
                lamp(b,(x-1.4,y,h-1.457),1.19,.682)
                lamp(b,(x+1.4,y,h-1.457),1.19,.682)
        # Carved stone hound. The eyebrows and ivory canine teeth make the
        # same four-pronged silhouette as the animal guarding the causeway.
        with b.at((0,-.93,7.219)):
            b.rod((k*1.38,0,.735),(k*3.84,0,4.015),1.25,BLUE,6,r2=.032)
            b.rod((k*1.58,-.577,.837),(k*3.574,0,3.801),.679,BRASS,6,r2=.012)
            b.ball((k*1.262,0,.181),(1.916,1.36,1.975),DARK,10,7)
            with b.at((k*1.363,-1.266,.181),(0,-k*.317,0)):
                b.ball(ZERO,(.858,.219,.379),FIRE,10,5,glow=.88)
                b.ball((0,-.182,0),(.159,.074,.416),INK,8,4)
                b.box((k*.216,-.145,.467),(2.213,.68,.381),BRASS,.097)
            b.rod((k*1.093,-.997,-1.271),(k*1.31,-1.41,-3.22),.381,PORCELAIN,7,r2=.023)
            b.rod((k*.731,-1.118,-1.22),(k*.757,-1.332,-2.421),.256,LIGHT,7,r2=.021)
            for h in range(3):
                b.rod((k*1.991,-.272,.631-.684*h),(k*(3.216+.501*h),-.39,1.084-.512*h),.581,BLUE,6,r2=.025)
    b.ball((0,-1.76,6.438),(1.625,.951,.976),DARK,10,6)
    b.ball((0,-2.51,6.739),(.714,.461,.448),INK,8,4)
    b.box((0,.881,1.543),(15.1,2.516,3.29),OIL,.085)
    for i in range(3):
        b.box((0,-.1-.38*i,.292-.12*i),(10.623+.987*i,1.16,.268),SLATE,.05)
    for i in range(18):
        with b.at(rot=(0,0,i*pi/9)):
            b.rod((10.1,0,-6.08),(10.1,0,-.081),.179,BRASS,6)
