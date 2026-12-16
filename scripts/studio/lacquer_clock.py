"""Machines out of time, from a winding key to an orchestra of suspended bronze."""
from lacquer_festival import *
VERDIGRIS='4d9188'; TEAL='20555b'; GILT='cab84f'; OAK='773e22'
def key(b,p,w=1):
    with b.at(p,scale=(w,w,w)):
        b.rod(ZERO,(0,0,.39),.066,BRASS,7)
        with b.at((0,0,.397),(pi/2,0,0)):
            for i,k in pair(): b.hoop((.128*i,0,0),.129,.039,GOLD,12,5)
def dial(b,p,r,c=PAPER):
    with b.at(p,(pi/2,0,0),(r,r,r)):
        b.disk(ZERO,.987,.172,c,16)
        b.hoop((0,0,.061),.942,.081,GOLD,16,6)
        for j,a in enumerate(ring(12)):
            b.rod(xy(a,.662 if j%3==0 else .78,.118),xy(a,.927,.118),.041,SOOT,5)
        b.rod(ZERO,(.119,.721,.206),.078,SOOT,6,.023)
        b.rod((0,0,.146),(-.513,.239,.151),.076,CIN,6,.027)
        b.ball((0,0,.149),.112,BRASS,8,5)
def train(b,p,w=1):
    with b.at(p,(0,pi/2,0),(w,w,w)):
        gear(b,ZERO,.422,.106,10,BRASS)
        b.hoop(ZERO,.313,.047,SOOT,16,5)
def cog():
    r,b=creature('Cog',.486)
    a=limb(r,b,'Wheel',ZERO)
    train(a,ZERO)
    for i,k in pair():
        b.rod(ZERO,(i*.261,0,0),.081,TEAL,8)
        b.rod((i*.217,0,0),(i*.176,-.229,.379),.051,SOOT,6)
        gem(b,(.26*i,0,0),.08,CIN)
    h=limb(r,b,'Head',(0,-.194,.397))
    visor(h,(0,-.047,.044),.167,VERDIGRIS)
    b.rod((0,0,0),(0,.343,.319),.048,GOLD,6)
    b.rod((0,.339,.318),(0,.641,.199),.074,RED,6,.011)
    return r
def spring():
    r,b=creature('Spring',.694)
    b.ball(ZERO,(.236,.314,.226),VERDIGRIS,12,7)
    b.ball((0,-.183,-.039),(.21,.183,.187),GOLD,10,6)
    key(b,(0,.126,.168),.549)
    for i,k in pair():
        w=limb(r,b,'Wing'+k,(i*.171,-.041,.06))
        for j in range(3):
            w.rod((0,-.062*j,.023*j),(i*(.201+.04*j),.361-j*.096,.071-j*.083),.066,BRASS if j%2 else TEAL,6,.014)
    t=limb(r,b,'Weight',(0,0,-.102))
    pts=[(.139*cos(j*pi*.33),.139*sin(j*pi*.33),-.019*j) for j in range(26)]
    for a,z in zip(pts,pts[1:]):t.rod(a,z,.036,BRASS,6)
    t.disk((0,0,-.503),.253,.116,SOOT,10)
    h=limb(r,b,'Head',(0,-.212,.127))
    h.ball(ZERO,.189,TEAL,10,6)
    for i,k in pair():gem(h,(i*.093,-.151,.061),.061)
    h.rod((0,-.123,0),(0,-.41,-.028),.087,GOLD,5,.008)
    return r
def magnet():
    r,b=creature('Magnet',.467)
    b.ball((0,.091,.041),(.364,.369,.372),TEAL,12,7)
    b.turn(ZERO,[(-.422,.337),(-.314,.422),(-.251,.333)],BRASS,10)
    for i,k in pair():
        with b.at((i*.259,.08,.112),(0,i*pi*.5,0)):
            b.disk(ZERO,.304,.182,VERDIGRIS,12)
            b.hoop((0,0,.103),.253,.036,GOLD,14,6)
            b.ball((0,0,.107),.13,SOOT,8,5)
        w=limb(r,b,'Arm'+k,(i*.093,-.109,-.054))
        w.rod(ZERO,(i*.096,-.409,.16),.03,BRASS,7)
        gem(w,(i*.097,-.418,.156),.069,AZURE if i==1 else CIN)
    h=limb(r,b,'Head',(0,-.249,0))
    visor(h,(0,-.084,-.038),.169,INK)
    z=limb(r,b,'Orbit',(0,.074,.411))
    z.sector(ZERO,.166,.294,0,pi,-.068,.07,STEEL,12)
    for i,k in pair():
        z.box((i*.231,-.111,0),(.136,.252,.137),AZURE if i>0 else CIN,.016)
        z.box((i*.231,-.267,0),(.151,.092,.154),PAPER,.018)
    return r
def pendulum():
    r,b=creature('Pendulum',.741)
    b.box((0,.119,-.01),(.498,.252,1.082),OAK,.049)
    for i,k in pair():
        b.rod((.231*i,-.127,-.447),(.23*i,-.127,.462),.049,GOLD,8)
        a=limb(r,b,'Arm'+k,(i*.227,.051,.194))
        a.rod(ZERO,(i*.32,-.119,-.128),.078,BRASS,8)
        a.ball((i*.322,-.12,-.128),.12,TEAL,10,5)
        f=limb(r,b,'Leg'+k,(i*.157,.092,-.356))
        f.rod(ZERO,(.076*i,-.044,-.261),.084,STEEL,8)
        f.box((.081*i,-.106,-.294),(.202,.337,.161),TEAL,.021)
    w=limb(r,b,'Pendulum',(0,-.216,.322))
    w.rod(ZERO,(0,0,-.761),.036,BRASS,7)
    w.facade((0,0,-.704),.146,.091,GOLD,12)
    gem(w,(0,-.071,-.71),.067,CIN)
    h=limb(r,b,'Head',(0,-.072,.341))
    dial(h,(0,-.184,.013),.317)
    b.turn((0,0,.484),[(0,.372),(.028,.389),(.238,.048)],TEAL,6)
    gem(b,(0,0,.741),.079)
    return r
def rook():
    r,b=creature('GearRook',.924)
    b.turn(ZERO,[(-.556,.901),(-.387,1),(-.161,.802),(.627,.664),(.729,.922),(1.013,.901)],TEAL,8)
    for z,rad in [(-.431,1.014),(-.127,.837),(.72,.942),(1,.963)]:band(b,(0,0,z),rad,.081,BRASS,8)
    for j,z in enumerate(ring(8)):
        with b.at(xy(z,.769,1.146),(0,0,z)):
            b.box(ZERO,(.309,.298,.362),BRASS if j%2 else VERDIGRIS,.037)
        with b.at(xy(z,.707,.204),(0,0,z)):
            b.box(ZERO,(.092,.207,.386),SOOT,.023)
            gem(b,(.049,0,.022),.078)
    a=limb(r,b,'Wheel',(0,0,-.491))
    for i,k in pair():
        train(a,(i*.691,0,0),.933)
        arm=limb(r,b,'Arm'+k,(i*.665,-.076,.162))
        arm.rod(ZERO,(i*.411,-.27,-.374),.238,BRASS,9,.174)
        arm.box((i*.462,-.378,-.42),(.432,.554,.407),TEAL,.066)
        for j in [-1,0,1]:arm.box((i*.47+j*.121,-.623,-.454),(.101,.153,.262),GOLD,.018)
    h=limb(r,b,'Head',(0,-.49,.574))
    visor(h,(0,-.28,-.084),.373,VERDIGRIS,SOOT,CIN)
    dial(h,(0,-.397,.353),.293)
    g=limb(r,b,'Orbit',(0,0,.841))
    g.rod(ZERO,(0,0,.943),.041,BRASS,7)
    g.ball((0,0,.914),.081,GOLD,8,5)
    with g.at((.007,0,.719),(pi/2,0,0)):
        g.plate([(0,-.239),(.397,-.168),(.671,-.179),(.428,-.023),(.519,.127),(0,.081)],-.034,.034,CIN)
    return r
def carillon():
    r,b=creature('Carillon',1.243)
    b.turn(ZERO,[(-1.029,.53),(-.772,.648),(-.126,.414),(.384,.557),(.536,.412)],TEAL,10)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.227,0,-.787))
        f.rod(ZERO,(i*.052,-.034,-.301),.118,BRASS,9)
        f.box((i*.037,-.124,-.311),(.291,.537,.238),SOOT,.027)
        a=limb(r,b,'Arm'+k,(i*.441,0,.32))
        a.rod(ZERO,(i*.316,-.097,-.201),.151,BRASS,8,.183)
        a.rod((i*.316,-.097,-.201),(i*.692,-.431,.056),.146,VERDIGRIS,8,.087)
        a.ball((i*.694,-.442,.071),.14,PAPER,10,7)
        a.rod((i*.51,-.423,-.373),(i*.931,-.691,.762),.043,GOLD,8)
        a.ball((i*.928,-.686,.761),.131,CIN,9,6)
        tail=limb(r,b,'Tail'+k,(i*.242,.191,.051))
        tail.rod(ZERO,(i*.217,.756,-.61),.164,SOOT,5,.237)
        tail.rod((i*.209,.667,-.56),(i*.319,1.146,-.833),.239,BRASS,5,.043)
        # Hand graduated metal pipes: six on either side, two open choirs.
        w=limb(r,b,'Wing'+k,(i*.29,.29,.287))
        w.rod(ZERO,(i*.994,.124,.353),.056,BRASS,8)
        for j in range(6):
            x,y=i*(.212+.169*j),.128+j*.041
            h=1.482-.122*j
            z=-.446+j*.115
            w.disk((x,y,z+h*.5),.074,h,BRASS if j%2 else GILT,9)
            band(w,(x,y,z+h),.096,.062,GOLD,8)
            w.disk((x,y,z+h+.035),.063,.011,SOOT,8)
            gem(w,(x,y-.058,z+.077),.044,SEA)
    dial(b,(0,-.581,.107),.421)
    w=limb(r,b,'Pendulum',(0,-.578,-.153))
    w.rod(ZERO,(0,0,-.593),.034,BRASS,6)
    profile(w,(0,0,-.642),.383,BRASS,VERDIGRIS)
    h=limb(r,b,'Head',(0,-.087,.574))
    visor(h,(0,-.112,.158),.313,PAPER,TEAL,SEA)
    h.turn(ZERO,[(.279,.594),(.337,.588),(.424,.338),(.798,.39),(.864,.357)],SOOT,12)
    band(h,(0,0,.457),.367,.117,GOLD,12)
    key(h,(0,0,.783),.741)
    return r
def models():
    for build in (cog,spring,magnet,pendulum,rook,carillon): yield build()
