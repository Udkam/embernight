"""Chart keeper's night sky: armillary sphere, lunar phases and an empty clock."""
from lacquer_clock import *
DUSK='37306d'; SKY='62489c'; MOON='fff1b2'; COMET='dc6047'; HAZE='c1adff'; FOG='8ac5db'
def crescent(b,p,s,c=MOON,angle=0):
    with b.at(p,(pi/2,.232,angle),(s,s,s)):
        n=18
        # Two tapered arcs, joined at the horns; the negative space stays open.
        outline=[xy(j*pi/n+pi*.51,1)[:2] for j in range(n+1)]
        outline+=[(.254+.952*cos(j*pi/n+pi*.51),.907*sin(j*pi/n+pi*.51)) for j in range(n-1,0,-1)]
        b.plate(outline,-.054,.054,c)
        for j in [4,9,14]:gem(b,xy(j*pi/n+pi*.51,.827,.041),.052,GOLD)
def star(b,p,r,c=MOON):
    with b.at(p,(pi/2,0,0)):
        b.plate([xy(pi*j*.25,r*(.423 if j%2 else 1))[:2] for j in range(8)],-.193*r,.187*r,c,glow=.367)
def comet():
    r,b=creature('Comet',.893)
    b.ball(ZERO,.229,COMET,10,6)
    b.hoop(ZERO,.263,.034,GOLD,12,5)
    h=limb(r,b,'Head',(0,-.116,0))
    visor(h,(0,-.063,.034),.176,RED,SOOT,FIRE)
    t=limb(r,b,'Tail',(0,.127,.018))
    for j in range(-2,3):
        end=(j*.117,.471+.124*sin(j),.102+.071*j)
        t.rod((j*.073,0,0),end,.079,LIGHT if j%2 else RED,6,.056)
        t.rod(end,(j*.126,.971-abs(j)*.099,.247+j*.084),.061,COMET if j%2 else GOLD,6,.004)
    star(b,(0,0,.259),.124)
    return r
def lune():
    r,b=creature('Lune',.581)
    b.ball(ZERO,(.233,.217,.347),DUSK,10,6)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.111,0,-.219))
        f.rod(ZERO,(i*.066,-.027,-.239),.063,SKY,7)
        f.ball((i*.069,-.091,-.261),(.094,.142,.084),GOLD,8,5)
        a=limb(r,b,'Arm'+k,(i*.159,0,.12))
        a.rod(ZERO,(i*.215,-.106,-.087),.087,HAZE,6,.053)
        a.ball((i*.212,-.116,-.097),.078,SKY,8,5)
        if i==-1:crescent(a,(-.043,-.167,-.013),.44)
        else:star(a,(.306,-.148,.116),.217)
    h=limb(r,b,'Head',(0,0,.206))
    visor(h,(0,-.084,.082),.222,HAZE,DUSK,GOLD)
    h.turn(ZERO,[(.206,.32),(.259,.344),(.349,.146),(.509,.017)],SKY,10)
    gem(h,(0,0,.497),.064)
    return r
def lens():
    r,b=creature('Lens',.88)
    h=limb(r,b,'Head',ZERO)
    with h.at(ZERO,(pi/2,0,0)):
        h.turn(ZERO,[(-.346,.116),(-.229,.126),(.152,.264),(.231,.257)],DUSK,12)
        for z,rad in [(-.31,.148),(.061,.262),(.223,.311)]:band(h,(0,0,z),rad,.064,BRASS,12)
        h.ball((0,0,.214),(.244,.244,.102),FOG,10,6,glow=.581)
        gem(h,(0,0,.273),.107,MOON)
    a=limb(r,b,'Plate',ZERO)
    with a.at(ZERO,(pi/2,0,0)):
        a.hoop(ZERO,.418,.041,BRASS,16,6)
        for j in range(4):
            a.rod(xy(pi*j/2,.203,0),xy(pi*j/2,.577,0),.043,GOLD,6,.012)
    for i,k in pair():
        w=limb(r,b,'Wing'+k,(i*.318,.074,0))
        for j in range(3):
            w.rod((0,.086*j,-.044*j),(i*(.383-.065*j),.296,.21-.21*j),.078,HAZE if j==1 else SKY,5,.009)
    return r
def prism():
    r,b=creature('Prism',.623)
    b.turn(ZERO,[(-.57,.489),(-.473,.503),(-.268,.194),(-.201,.291)],DUSK,6)
    band(b,(0,0,-.529),.523,.044,GOLD,6)
    z=limb(r,b,'Orbit',(0,0,.113))
    z.turn(ZERO,[(-.414,.039),(-.117,.261),(-.021,.264),(.477,.021)],HAZE,5,glow=.321)
    for j in range(5):
        with z.at(xy(tau*j/5,.326,0),(0,.359,tau*j/5)):
            z.turn(ZERO,[(-.293,.022),(-.059,.119),(.341,.081),(.454,.017)],SKY if j%2 else FOG,5)
            gem(z,(.059,0,-.011),.051)
    band(b,(0,0,-.194),.282,.086,GOLD,8)
    star(b,(0,-.346,-.333),.14)
    return r
def eclipse():
    r,b=creature('Eclipse',1.163)
    b.turn(ZERO,[(-.788,.523),(-.559,.577),(-.062,.326),(.419,.631),(.581,.187)],NIGHT,10)
    band(b,(0,0,-.071),.393,.152,GOLD,10)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.289,0,-.542))
        f.rod(ZERO,(i*.044,.016,-.474),.163,DUSK,8,.104)
        f.box((i*.044,-.094,-.472),(.269,.508,.247),SOOT,.032)
        a=limb(r,b,'Arm'+k,(i*.471,0,.349))
        a.rod(ZERO,(i*.324,-.169,-.369),.184,SKY,8,.139)
        a.ball((i*.094,-.041,-.061),.243,GOLD,10,6)
        a.rod((i*.32,-.166,-.369),(i*.432,-.637,-.257),.149,DUSK,8,.101)
        a.ball((i*.453,-.664,-.249),.134,SOOT,10,6)
        crescent(a,(i*.296,-.724,-.181),.742,MOON if i<0 else COMET,0 if i<0 else pi)
        t=limb(r,b,'Tail'+k,(i*.203,.26,.332))
        t.rod(ZERO,(i*.616,.63,-.162),.168,SKY,5,.261)
        t.rod((i*.607,.623,-.151),(i*.909,1.204,-.633),.261,DUSK,5,.017)
    h=limb(r,b,'Head',(0,-.041,.558))
    h.ball((0,0,.221),.394,SOOT,14,8)
    with h.at((0,0,.28),(pi/2,0,0)):
        h.hoop(ZERO,.462,.049,COMET,20,6,glow=.592)
        for j,a in enumerate(ring(14)):h.rod(xy(a,.462,0),xy(a,.702 if j%2 else .614,0),.041,GOLD,5,.007)
    star(h,(0,-.413,.237),.183)
    b.rod((-.356,-.311,.452),(.226,-.339,-.221),.076,BRASS,6)
    return r
def orrery():
    r,b=creature('Orrery',1.243)
    b.turn(ZERO,[(-1.073,.792),(-.786,.756),(-.16,.463),(.416,.488),(.721,.217)],DUSK,12)
    for j,a in enumerate(ring(12)):
        b.rod(xy(a,.469,-.163),xy(a,.807,-1.057),.021,BRASS,5)
        gem(b,xy(a,.748,-.856),.043,HAZE if j%2 else LIGHT)
    band(b,(0,0,-.054),.503,.091,BRASS)
    band(b,(0,0,-1.047),.834,.084,GOLD)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.357,0,-.973))
        f.box((0,-.086,-.142),(.253,.512,.233),SOOT,.027)
        a=limb(r,b,'Arm'+k,(i*.413,0,.397))
        a.rod(ZERO,(i*.548,-.244,-.477),.176,SKY,10,.298)
        a.rod((i*.49,-.204,-.427),(i*.648,-.487,-.15),.197,HAZE,10,.087)
        a.ball((i*.66,-.48,-.146),.142,GOLD,10,6)
        star(a,(i*.748,-.51,.211),.231,COMET if i>0 else MOON)
    h=limb(r,b,'Head',(0,-.136,.627))
    visor(h,(0,-.084,.093),.313,MOON,SOOT,HAZE)
    h.turn(ZERO,[(.251,.509),(.313,.537),(.526,.202),(.788,.059)],SKY,10)
    band(h,(0,0,.306),.538,.053,GOLD,10)
    star(h,(0,0,.874),.188)
    z=limb(r,b,'Orbit',(0,.139,.356))
    for j,(rx,ry,color) in enumerate([(1.213,.352,BRASS),(.553,-.774,GOLD),(.036,.016,SKY)]):
        rr=1.118+.141*j
        with z.at(ZERO,(rx,ry,0)):
            z.hoop(ZERO,rr,.036,color,28,6)
            for i,k in pair():
                p=xy(i*1.557+j*.713,rr,0)
                z.ball(p,.104+.041*j,[HAZE,COMET,FOG][j],10,6,glow=.343)
                if j==2:z.hoop(p,.237,.023,GOLD,12,5)
    return r
def anchorite():
    r,b=creature('Anchorite',1.261)
    # A child has been standing inside a bronze clock for seven winters.
    profile(b,(0,0,-.064),1.773,BRASS,TEAL)
    b.rod((-.558,-.428,.264),(.242,-.828,-.558),.138,CIN,9,.081)
    b.rod((.48,-.428,.286),(-.264,-.794,-.536),.108,PAPER,8,.067)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.416,0,-.856))
        f.rod(ZERO,(.024*i,0,-.242),.153,SOOT,8)
        f.box((0,-.177,-.281),(.318,.623,.222),CIN,.029)
        a=limb(r,b,'Arm'+k,(i*.573,-.09,.326))
        a.rod(ZERO,(i*.409,-.181,-.416),.212,SOOT,9,.188)
        a.ball((i*.067,0,-.111),.242,BRASS,10,6)
        a.rod((i*.421,-.184,-.414),(i*.629,-.642,-.294),.169,TEAL,10,.239)
        a.rod((i*.593,-.573,-.316),(i*.674,-.708,-.279),.257,BRASS,10,.232)
        a.ball((i*.696,-.712,-.248),.146,PAPER,10,6)
        if i==1:
            with a.at((.728,-.767,-.24),(0,.576,0)):
                a.rod((0,0,-1.024),(0,0,1.016),.086,OAK,9,.065)
                profile(a,(0,0,.791),.657,BRASS,CIN)
                band(a,(0,0,-.77),.114,.068,GOLD,10)
        else:
            with a.at((-.744,-.722,-.158),(0,-.142,0)):
                a.turn(ZERO,[(0,.124),(.113,.157),(.31,.384)],CHALK,12)
                band(a,(0,0,.286),.403,.052,BLUE,12)
                a.disk((0,0,.312),.313,.024,SEA,12,glow=.677)
        t=limb(r,b,'Tail'+k,(i*.184,.301,.658))
        t.rod(ZERO,(i*.662,.911,.092),.141,CIN,5,.121)
        t.rod((i*.658,.901,.096),(i*.923,1.629,-.257),.127,RED,5,.028)
    h=limb(r,b,'Head',(0,-.083,.646))
    visor(h,(0,-.228,.261),.369,PAPER,SOOT,SEA)
    h.ball((0,.014,.464),(.426,.356,.374),SOOT,12,7)
    for i,k in pair():
        h.ball((i*.311,.123,.677),.161,SOOT,10,6)
        band(h,(i*.294,.103,.63),.173,.052,CIN,10)
        h.rod((i*.171,-.423,.074),(i*.423,-.073,.207),.074,CIN,6,.091)
    with b.at((0,.482,.321),(pi/2,0,0)):
        b.hoop(ZERO,1.402,.074,BRASS,28,6)
        b.hoop(ZERO,1.297,.026,SEA,28,6,glow=.637)
        for j in range(6):
            q=xy(-.276+j*(pi+.552)/5,1.374,0)
            with b.at(q,(-pi/2,0,0)):profile(b,ZERO,.343,GOLD,[INK,PINK,RED,AZURE,BRASS,SKY][j])
    return r
def models():
    for build in (comet,lune,lens,prism,eclipse,orrery,anchorite): yield build()
