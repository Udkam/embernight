"""Three ward spirits and a folded courier. The neutral face looks south (-Y)."""
from fittings import *

def eyes(b,x,y,z,r,iris=FIRE):
    for sign in (-1,1):
        with b.at((x*sign,y,z),(pi/2,0,.473*sign)):
            b.ball(ZERO,(r,r*1.083,r*.617),INK,14,8)
            b.hoop(ZERO,r,.15*r,GOLD,20,6)
            b.ball((0,0,r*.424),(r*.624,r*.685,r*.337),iris,12,6,glow=.819)
            b.ball((-.119*r,.156*r,.728*r),(.269*r,)*3,WHITE,8,5,glow=.91)

def fan_leaf(b,pts,col,ink=BRASS):
    b.plate(pts,-.023,.023,col)
    b.tube([(x,y,0) for x,y in pts],.024,ink,5,True)

def kite(parent):
    # Folded crane in lacquered red. V-shaped, articulated paper fans carry a poem.
    root=Group('Crane',parent)
    b=Batch('CraneBody',root)
    with b.at(rot=(pi/2,0,0)):
        b.turn((0,0,0),[(-.735,.086),(-.38,.287),(.032,.364),(.421,.226),(.52,.185)],PORCELAIN,8)
        for z,r in [(-.546,.202),(-.355,.307),(-.051,.371),(.159,.348),(.42,.239)]: b.hoop((0,0,z),r,.024,GOLD,12)
    b.tube([(0,-.389,.074),(0,-.568,.328),(0,-.623,.682),(0,-.768,.764)],.172,RED,8)
    b.ball((0,-.768,.787),(.291,.339,.291),WHITE,10,6)
    b.ball((0,-.759,1.045),(.194,.243,.072),RED,10,5)
    b.rod((0,-1.001,.714),(0,-1.737,.516),.173,INK,6,r2=.008)
    eyes(b,.21,-.913,.815,.119)
    for sign in (-1,1):
        for j in range(3):
            b.rod((sign*.069,-.682,.965),(sign*(.17+j*.104),-.146,1.349-j*.1),.079,GOLD,5,r2=.009)
        b.tube([(sign*.142,.213,-.291),(sign*.144,.422,-.522),(sign*.268,.732,-.61)],.037,INK)
        b.rod((sign*.266,.712,-.601),(sign*.254,.996,-.534),.051,BRASS,6,r2=.011)
        with b.at((0,.613,.027),(.346,0,0)):
            b.plate([(0,-.236),(.411*sign,.392),(.35*sign,1.367),(0,.712)],-.039,.056,RED)
            b.rod((0,-.236,.061),(.35*sign,1.367,.062),.027,GOLD)
    b.finish()
    for side,sign in [('L',-1),('R',1)]:
        wing=Batch('CraneWing'+side,root,(.212*sign,-.083,.131))
        with wing.at(rot=(.297,-sign*.165,0)):
            for i in range(8):
                a=(i-2.8)*.221
                r=2.268-.129*abs(i-2)
                pts=[(0,0),(.77*sign*r*cos(a-.134),.77*r*sin(a-.134)),
                     (sign*r*cos(a),r*sin(a)),(.862*sign*r*cos(a+.126),.862*r*sin(a+.126))]
                with wing.at((0,0,-i*.043),rot=(.04*i,0,0)):
                    fan_leaf(wing,pts,WHITE if i%2 else 'f9c690',COPPER)
                    wing.plate([(xx,yy) for xx,yy in pts[1:]],.029,.051,RED if i!=6 else BLUE)
                    wing.rod(ZERO,(pts[2][0],pts[2][1],.068),.026,BRASS,5)
            wing.ball((sign*.34,0,.177),(.366,.523,.177),RED,9,5)
            wing.hoop((sign*.341,0,.347),.217,.027,GOLD,12)
        wing.finish()
    tail=Batch('CraneRibbon',root,(0,1.563,.296))
    with tail.at(rot=(.6,0,0)):
        tail.hoop(ZERO,.371,.052,GOLD,20)
        tail.ball(ZERO,.191,LIGHT,12,6,glow=.88)
        for sign in (-1,1):
            with tail.at((sign*.312,.167,0),rot=(0,0,-sign*.314)):
                tail.plate([(-.086,0),(.097,0),(.146,1.117),(-.189,.826)],-.024,.021,RED)
    tail.finish()
    return root

def carp(parent):
    root=Group('Carp',parent)
    b=Batch('CarpMask',root)
    b.ball((0,-.335,.094),(.622,.843,.708),PORCELAIN,19,12)
    b.ball((0,-.618,.554),(.443,.442,.259),'24659b',13,7)
    b.ball((0,-.736,.792),(.116,.107,.098),GOLD,8,4)
    eyes(b,.474,-.819,.173,.204)
    with b.at((0,-1.118,-.092),(1.981,0,0),scale=(1.157,.817,1)):
        b.disk(ZERO,.239,.064,INK,15)
        b.hoop((0,0,.027),.239,.042,GOLD,19,6)
        b.ball((0,0,.03),(.146,.119,.064),SEA,10,6,glow=.75)
    for s in (-1,1):
        b.tube([(s*.19,-1.05,-.08),(s*.44,-1.236,-.174),(s*.771,-1.387,-.304),
                (s*1.121,-1.207,-.273),(s*1.376,-.94,-.184)],.037,BRASS,6)
        b.ball((s*1.376,-.94,-.184),.066,LIGHT,8,5,glow=.72)
        for i in range(3): b.ball((s*.557,-.45+i*.193,-.174),(.062,.121,.217),'246693',9,6)
        b.rod((s*.252,-.34,.562),(s*.517,.141,1.038),.103,BRASS,7,r2=.029)
        b.rod((s*.375,-.101,.756),(s*.653,-.012,.896),.069,GOLD,6,r2=.014)
        b.ball((s*.517,.141,1.038),.074,SEA,8,5,glow=.726)
    b.finish()
    trunk=root
    for i,r in enumerate((.642,.541,.436,.315,.217)):
        trunk=Group('CarpSpine'+str(i),trunk,(0,.235 if not i else .381,.039 if i!=3 else -.037))
        b=Batch('CarpScale'+str(i),trunk)
        b.ball(ZERO,(r,.478,r*1.037),BLUE if i%2 else '368eae',13,9)
        with b.at(rot=(pi/2,0,0)):
            b.hoop(ZERO,r,.04,GOLD,16,6)
            for k in ring(9):
                with b.at(xy(k,r*.9,-.174),(0,0,k)):
                    b.ball(ZERO,(.083,.137,.206),PORCELAIN if i%2 else '69d1d1',8,5)
        with b.at((0,0,r-.012),(.677,0,0)): b.box((0,.113,.122),(.074,.427,.332),GOLD,.018)
        b.finish()
    tail=Batch('CarpTail',trunk,(0,.282,0))
    with tail.at(rot=(0,1.34,0)):
        for sign in (-1,1):
            fan_leaf(tail,[(0,0),(.692*sign,.248),(1.214*sign,1.362),(.487*sign,1.171),(0,.652)],'5bc4d3',GOLD)
            for i in range(3):
                tail.rod(ZERO,(sign*(.541+i*.263),1.16+i*.026,.038),.03,BLUE,5)
    tail.finish()
    for sign,side in [(-1,'L'),(1,'R')]:
        fin=Batch('CarpFin'+side,root,(sign*.478,-.322,-.146))
        with fin.at(rot=(.384,sign*.276,0)):
            fan_leaf(fin,[(0,0),(sign*.846,.267),(sign*1.11,.936),(sign*.847,.868),(sign*.612,1.117),(.116*sign,.681)],'308ab0')
            for j in range(3):
                fin.rod(ZERO,(sign*(.436+.22*j),.824,.054),.023,GOLD,5)
        fin.finish()
    return root

def cauldron(parent):
    root=Group('Kiln',parent)
    b=Batch('KilnBody',root,(0,0,1.174))
    b.turn(ZERO,[(-.792,.651),(-.669,.913),(-.268,1.113),(.24,1.123),(.548,.979),(.823,.968),(.916,1.064)],'643831',20)
    for z,r in [(-.782,.706),(-.331,1.131),(.293,1.146),(.817,1.098),(.957,1.054)]:
        b.hoop((0,0,z),r,.073,BRASS,22)
    b.disk((0,0,.986),.975,.121,'ff662d',19,glow=.857)
    for j,a in enumerate(ring(16)):
        with b.at(rot=(0,0,a)):
            b.box((1.081,0,.042),(.189,.309,.746),INK,.052)
            b.box((1.18,0,.042),(.043,.126,.427),FIRE,.013,glow=.838)
            b.ball((1.167,0,.329),.069,GOLD,9,5)
            b.rod((.949,0,.737),(1.168,0,1.356-j%2*.236),.11,COPPER,6,r2=.016)
            b.ball((.737,0,1.032),(.146,.19,.117),GOLD,7,5,glow=.633)
    with b.at((0,-1.051,.089),(pi/2,0,0)):
        b.disk(ZERO,.631,.363,BRASS,20,.067)
        b.disk((0,0,.213),.534,.134,INK,21)
        b.hoop((0,0,.287),.475,.04,GOLD,20)
        for a in ring(8):
            with b.at(rot=(0,0,a)):
                b.ball((.287,0,.347),(.124,.069,.043),RED,10,5,glow=.9)
        b.ball((0,0,.357),(.143,.143,.073),LIGHT,13,7,glow=1)
    for i in (-1,1):
        b.turn((i*.55,.765,.526),[(0,.271),(.259,.271),(.393,.17),(1.016,.17),(1.124,.247),(1.18,.25)],BRASS,10)
        b.disk((i*.55,.765,1.711),.184,.061,INK,10)
    b.finish()
    for i,a in enumerate([-.631,0,.841,pi-.841,pi,pi+.631]):
        leg=Batch('KilnLeg'+str(i),root,xy(a,.891,.806))
        with leg.at(rot=(0,0,a)):
            leg.ball(ZERO,.251,COPPER,10,6)
            leg.rod((0,0,0),(.534,0,.21),.168,GOLD,8,r2=.213)
            leg.ball((.572,0,.209),.237,BRASS,10,6)
            leg.rod((.57,0,.174),(.778,0,-.41),.201,INK,8,r2=.127)
            leg.rod((.778,0,-.408),(.789,0,-.806),.114,BRASS,8,r2=.022)
        leg.finish()
    for s,side in [(-1,'L'),(1,'R')]:
        joint=Group('KilnArm'+side,root,(s*.859,-.481,1.318))
        fore=Batch('KilnRod'+side,joint)
        fore.rod(ZERO,(s*.622,-.819,0),.239,BRASS,10)
        fore.ball((s*.649,-.866,0),.326,INK)
        fore.hoop((s*.649,-.866,0),.347,.047,GOLD)
        fore.finish()
        for i in (-1,1):
            claw=Batch('KilnClaw'+side+str(i+1),joint,(s*.649,-.866,0))
            with claw.at(rot=(0,.284,i*.537)):
                claw.rod(ZERO,(0,-.588,.014),.22,'d34820',9,r2=.124)
                claw.rod((0,-.581,.014),(-i*.324,-1.058,.173),.131,GOLD,7,r2=.019)
                claw.ball((0,-.592,.015),.154,BRASS,8,5)
                for j in range(3):
                    claw.rod((0,-.171-j*.132,0),(-i*.256,-.275-j*.132,.076),.092,PORCELAIN,5,r2=.007)
            claw.finish()
    return root

def courier(parent):
    root=Group('Courier',parent)
    b=Batch('NoteBody',root)
    b.ball(ZERO,(.068,.214,.071),PORCELAIN,8,5)
    b.rod((0,-.038,0),(0,-.287,.268),.079,GOLD,4,r2=.057)
    b.rod((0,-.287,.268),(0,-.457,.173),.057,RED,4,r2=.007)
    b.rod((0,0,0),(0,.501,.362),.068,WHITE,4,r2=.007)
    for s in (-1,1):
        with b.at(rot=(0,-s*.53,0)):
            fan_leaf(b,[(0,-.131),(s*.583,.114),(s*.234,.289),(0,.116)],PORCELAIN,GOLD)
    b.finish()
    return root
