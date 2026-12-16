"""Jointed performers and ceremonial regalia for the Embernight prologue."""
from city import *
from cast import cook, crawler, moth
from guardians import kite

def edge(b,hero=False,large=False):
    # Moon sliver. The bright back winds around the grip, the core stays dark.
    s=1.62 if large else 1 if hero else .777
    flame='78fff8' if hero else 'ff6031'
    with b.at(scale=(s,)*3):
        b.rod((0,.36,0),(0,-.34,0),.052,INK,9)
        b.ball((0,.352,0),.082,BRASS,9,5)
        for j in range(6):
            b.rod((0,.284-j*.091,0),(0,.263-j*.091,0),.057,GOLD,8)
        b.rod((0,-.191,-.192),(0,-.191,.195),.048,BRASS,7)
        with b.at((0,-.227,0),(0,pi/2,0)):
            b.hoop(ZERO,.156,.042,GOLD,12,6)
            b.disk(ZERO,.078,.116,flame,10,glow=.87)
        # Curve in the vertical plane of the wrist. Close both faces of the inlay.
        with b.at(rot=(0,pi/2,0)):
            b.plate([(-.089,-.314),(-.104,-.774),(-.162,-1.11),(-.326,-1.513),(-.491,-1.793),(-.239,-1.649),(.011,-1.373),(.161,-1.047),(.196,-.722),(.108,-.314)],-.042,.042,'3c8996' if hero else '842939',rough=.22)
            b.plate([(.083,-.316),(.123,-.734),(.09,-1.044),(-.059,-1.328),(-.261,-1.622),(-.498,-1.801),(-.196,-1.689),(.069,-1.392),(.218,-1.064),(.242,-.732),(.123,-.316)],-.052,.052,WHITE if hero else 'ffad55',glow=.878,rough=.216)
            b.plate([(-.093,-.318),(-.106,-.776),(-.167,-1.113),(-.33,-1.517),(-.485,-1.786),(-.239,-1.497),(-.084,-1.107),(-.032,-.738),(-.046,-.319)],-.054,.054,flame,glow=.73)
            for j in range(3):
                y=-.487-j*.131
                b.plate([(.01,y),(.038,y-.064),(.071,y),(.036,y+.047)],-.051,.051,GOLD,glow=.22)

def traveler(parent):
    rig=empty('Pilgrim',parent)
    trunk=empty('Mantle',rig,(0,0,.682))
    b=Batch('Cloak',trunk)
    # Folded cape, unequal silhouettes and a gold stitched hem.
    def hem(height,r,lift):
        pts=[]
        for a in ring(36):
            l=(sin(a)+1)*.5
            rr = r*(1+.078*cos(7*a)+.032*sin(5*a))
            pts.append((rr*cos(a),rr*sin(a)+lift*.22,
                        height+lift*(.18*l+.042*sin(a*4))))
        return pts
    b.loft([hem(-.274,.542,1),hem(-.18,.533,.98),hem(.164,.391,.3),hem(.44,.242,0)],RED,rough=.72)
    b.loft([hem(-.26,.549,1),hem(-.227,.548,1)],GOLD)
    b.loft([hem(-.295,.539,1),hem(-.275,.546,1)],'751526')
    # The rising sun is stitched to the actual folds on the back. Interpolate
    # adjacent profile vertices so the narrow thread doesn't hover on a bend.
    lower,upper=hem(-.18,.533,.98),hem(.164,.391,.3)
    def stitch(x,z):
        j=(pi/2+x)*36/tau
        i=int(j)
        u=j-i
        v=(z+.0918)/.2828
        def interp(k):
            a=lower[i][k]*(1-u)+lower[i+1][k]*u
            b=upper[i][k]*(1-u)+upper[i+1][k]*u
            return a*(1-v)+b*v
        return (interp(0),interp(1)+.004,z)
    b.tube([stitch(k*.047,-.082) for k in range(-12,13)],.009,GOLD,5)
    b.tube([stitch(.226*cos(i*pi/14),-.08+.124*sin(i*pi/14)) for i in range(15)],.014,GOLD,6)
    for i in range(7):
        a=(i+1)*pi/8
        r=.243 if i%2 else .206
        b.tube([stitch(1.82*q*cos(a),-.08+q*sin(a)) for q in (.159,(r+.159)/2,r)],.011,GOLD,6)
    for sign in (-1,1):
        b.ball(stitch(.651*sign,-.081),.021,LIGHT,7,4)
    for a in (.5,2.65,4.75):
        b.tube([xy(a,.274,.423),xy(a,.389,.212)+V((0,.073,.01)),xy(a,.478,.013)+V((0,.185,.008))],.026,'a92020',6)
    b.ball((0,0,.433),(.357,.354,.152),'991721',16,7)
    b.ball((0,-.01,.49),(.362,.348,.12),'ff4c25',16,7)
    b.ball((0,-.321,.361),.086,GOLD,11,6)
    b.ball((0,-.383,.378),.041,SEA,8,5,glow=.9)
    # Crossed scarf folds, brass clasp and narrow embroidered side seams.
    for j in range(3):
        b.tube([(.348*cos(a),.343*sin(a)-.01,.472+.043*sin(2*a+j*.384)+j*.023)
                for a in ring(33)],.029,['bb1c21','d72a1e','f55727'][j],8,True)
    with b.at((0,-.381,.378),(pi*.5,0,0)):
        b.hoop(ZERO,.062,.012,GOLD,18,6)
        for a in ring(8):
            b.ball((.067*cos(a),.067*sin(a),.006),.0097,BRASS,6,4)
    for j in [1,5,12,18,24,30,35]:
        path=[hem(z,r,lift)[j] for z,r,lift in [(-.206,.545,1),(-.18,.54,.98),(.164,.397,.3),(.44,.251,0)]]
        b.tube(path,.008,'8a2525',6)
    for j in range(36):
        x,y,z=hem(-.194,.541,.97)[j]
        if j%2==0:
            b.ball((x,y,z),.014,GOLD,6,4)
    b.finish()
    head = Batch('Visor',trunk,(0,0,.878))
    head.ball((0,0,0),(.462,.416,.416),PORCELAIN,48,26)
    def mend(a,t):
        return (.462*cos(a)*cos(t),.416*sin(a)*cos(t),.416*sin(t))
    cracks=[(-.63,.41),(-.47,.51),(-.54,.644),(-.37,.76),(-.43,.929),(-.35,1.14)]
    head.tube([mend(a,t) for a,t in cracks],.011,BRASS,5)
    head.tube([mend(a,t) for a,t in [cracks[2],(-.794,.73),(-.919,.68)]],.008,GOLD,5)
    # Convex inset visor and thin brass rim. Front is -Y.
    head.ball((0,-.268,.016),(.415,.197,.2),'97663d',36,18)
    head.ball((0,-.28,.016),(.41,.204,.181),'0e1a24',36,18,rough=.51)
    head.ball((0,-.481,.024),(.071,.043,.112),SEA,14,8,glow=.9)
    head.ball((.012,-.513,.062),(.036,.02,.052),WHITE,9,5,glow=1)
    head.turn((0,0,0),[(.376,.211),(.402,.212),(.438,.157),(.457,.144),(.52,.172)],BRASS,18)
    head.disk((0,0,.52),.187,.056,GOLD,18,.019)
    for f in (-1,1):
        head.ball((f*.145,0,.528),.058,BRASS,12,6)
        head.ball((f*.45,0,.02),(.043,.071,.071),BRASS,10,7)
    head.tube([(-.142,0,.533),(-.247,0,.616),(-.259,0,.742),(-.197,0,.824),(.195,0,.824),(.259,0,.742),(.247,0,.616),(.142,0,.533)],.032,BRASS,9)
    head.rod((-.181,0,.818),(.181,0,.818),.047,GOLD,9)
    # The blue glaze and the repair follow the ellipsoid. A side branch of
    # white plum flowers is legible in profile, two river swallows on the back.
    def enamel(a,t,bump=.002):
        return V(((.462+bump)*cos(a)*cos(t),(.416+bump)*sin(a)*cos(t),(.416+bump)*sin(t)))
    def cobalt(points,r=.006,c='264162'):
        head.tube([enamel(a,t) for a,t in points],r,c,6)
    branch=[(-2.76,.287),(-2.984,.502),(-3.17,.478),(-3.466,.856),(-3.54,1.015)]
    cobalt(branch,.012,BRASS)
    cobalt([branch[1],(-2.862,.732),(-2.91,.818),(-2.568,1.07)],.007,GOLD)
    cobalt([branch[2],(-3.525,.29),(-3.591,.127),(-3.846,.016)],.006,GOLD)
    for side in [0,pi]:
        cobalt([(side+a,t) for a,t in [(-.51,.287),(-.26,.384),(-.04,.353),(.18,.467),(.31,.747),(.583,.879)]],.012)
        cobalt([(side+a,t) for a,t in [(.21,.467),(.476,.442),(.58,.371),(.85,.386)]],.006)
        for ph,lat,size in [(.276,.722,.137),(.641,.407,.106),(-.144,.387,.073)]:
            a=side+ph
            for i in range(5):
                b=i*tau/5+.33
                q=[(a+size*r*cos(b+v),lat+size*r*sin(b+v)) for v,r in [(-.47,.333),(-.52,.87),(0,1.218),(.52,.87),(.47,.333)]]
                cobalt(q,size*.049,'32557a')
            head.ball(enamel(a,lat,.004),size*.125,GOLD,8,4)
        # Inlaid waves taper off where the chin meets the red collar.
        for i in range(4):
            a=side+.47*i+.33
            for j in range(2):
                q=[(a+(.218-.056*j)*cos(k*pi/9),-.334+(.16-.052*j)*sin(k*pi/9)+.05*i) for k in range(10)]
                cobalt(q,.008 if j==0 else .005,'285378' if j==0 else '5d98a9')
    for a in [1.32,1.74]:
        cobalt([(a+da,lat) for da,lat in [(-.235,.515),(-.116,.476),(-.055,.369),(0,.285),(.083,.396),(.244,.482)]],.014)
        cobalt([(a-.083,.437),(a+.021,.255),(a+.113,.437)],.009)
    for sign in [-1,1]:
        with head.at((sign*.461,0,.019),(0,pi*.5,0)):
            head.disk(ZERO,.081,.026,INK,16)
            head.hoop((0,0,sign*.017),.072,.01,BRASS,19)
            head.ball((0,0,sign*.017),(.044,.044,.024),GOLD,9,5)
            head.ball((0,0,sign*.04),.015,SEA,7,4,glow=.62)
        head.tube([(sign*.16,-.449,.104),(sign*.259,-.394,.098),(sign*.29,-.37,.08)],.005,SEA,5,glow=.34)
    for a in ring(12):
        head.ball((.161*cos(a),.161*sin(a),.497),.0177,LIGHT,7,4)
    head.finish()
    for side,sign in (('L',-1),('R',1)):
        foot=Batch('Thigh'+side,rig,(.159*sign,0,.661))
        foot.rod((0,0,0),(0,-.04,-.278),.082,'402a27',9,r2=.057)
        foot.ball((0,-.04,-.278),.071,BRASS,9,5)
        knee=foot.finish()
        boot=Batch('Shin'+side,knee,(0,-.04,-.278))
        boot.rod((0,0,0),(0,.03,-.291),.06,INK,9,r2=.08)
        boot.disk((0,.018,-.237),.09,.044,COPPER,10)
        boot.ball((0,-.043,-.29),(.095,.174,.088),'402520',14,6)
        boot.ball((0,-.149,-.293),(.091,.086,.068),BRASS,10,6)
        for j in range(2):
            boot.disk((0,.013,-.114-j*.046),.078,.021,BRASS if j else 'af3825',12)
        boot.finish()
        arm=Batch('Arm'+side,trunk,(.241*sign,-.033,.315))
        arm.rod((0,0,0),(.133*sign,-.103,-.211),.068,INK,9)
        arm.rod((.133*sign,-.103,-.211),(.106*sign,-.312,-.344),.061,'60322a',9)
        arm.ball((.101*sign,-.324,-.345),.089,'663527',10,7)
        arm.ball((.119*sign,-.276,-.317),.084,BRASS,10,7)
        for j in range(3):
            arm.rod((sign*(.128-j*.004),-.174-j*.033,-.248-j*.018),
                    (sign*(.124-j*.004),-.188-j*.033,-.256-j*.018),.068,GOLD if j!=1 else RED,10)
        arm.ball((.085*sign,-.048,-.093),(.106,.134,.11),'305167',13,7)
        arm.hoop((.085*sign,-.048,-.117),.116,.009,GOLD,13)
        if sign==1:
            sword=Batch('Moonblade',arm.node,(.101,-.324,-.345))
            edge(sword,True)
        else:
            with arm.at((-.101,-.34,-.343),(.54,0,0)):
                arm.disk(ZERO,.134,.131,INK,9)
                arm.hoop((0,0,.068),.13,.025,GOLD,10)
                arm.ball((0,0,.074),.079,SEA,8,6,glow=1)
        arm.finish()
        knot=empty('Silk'+side, trunk, (sign*.091,.282,.436))
        for i in range(7):
            tail=Batch('Tail'+side+str(i),knot,(0,.149 if i else 0,0))
            w=.079+sin(i*.806)*.018
            d=.187 if i<6 else .232
            if i<6:
                tail.box((0,d*.393,0),(w*2,d,.035),'d83125' if sign>0 else 'b41819',.014)
            else:
                tail.plate([(-w,-.016),(w,-.016),(w*1.3,d),(0,d*.72),(-w,d)],-.02,.02,RED)
                tail.box((0,.151,.017),(2*w,.038,.011),GOLD)
            tail.rod((sign*w*.729,0,.015),(sign*w*.783,d*.776,.015),.006,'ff9b50',5)
            knot=tail.finish()
    return rig


def mantle(b,base,top,radius,drape,col,folds=9):
    def loop(z,r,offset):
        return [(r*cos(a)*(1+.074*cos(folds*a)),offset+1.157*r*sin(a)*(1+.064*cos(folds*a)),z) for a in ring(folds*4)]
    delta=top-base
    b.loft([loop(base,radius,drape),loop(base+.16*delta,radius*.91,drape*.85),loop(top-.237*delta,radius*.657,.04),loop(top,radius*.621,0)],col)
    b.loft([loop(base+.026*delta,radius*1.001,drape),loop(base+.068*delta,radius*.987,drape*.956)],BRASS)

def emberEyes(b,x,y,z,w):
    for s in (-1,1):
        with b.at((s*x,y,z),(0,-.323*s,0)):
            b.ball(ZERO,(w*1.34,w*.882,w*.749),'200f26',9,6)
            b.ball((0,-w*.56,.006),(w*1.122,w*.448,w*.451),'ff3e28',9,6,glow=1.)
            b.ball((0,-w*.94,.003),(w*.546,w*.12,w*.269),'ffe197',8,4,glow=1.)

def pauldrons(b,s,size,col):
    with b.at(rot=(0,.36*s,0),scale=(size,)*3):
        for j in range(3):
            r=.327-j*.026
            z=.19-j*.121
            b.turn((0,0,z),[(-.16,r),(-.037,r*.91),(.066,r*.66),(.113,r*.39)],col,9)
            b.disk((0,0,z-.151),r+.011,.05,BRASS,9)
        b.rod((0,0,.243),(.172*s,0,.528),.115,GOLD,6,r2=.007)

def knight(name,job):
    root=Group(name)
    heavy=job=='tower'
    monk=job=='monk'
    col='32415c' if heavy else '6d4886' if monk else '66314a'
    trunk=Group(name+'Spine',root,(0,0,.716))
    b=Batch(name+'Armor',trunk)
    mantle(b,-.376,.631,.61 if heavy else .548,.116,col)
    b.turn(ZERO,[(0,.312),(.225,.344),(.472,.438),(.638,.316),(.733,.28)],BRICK,9)
    for z in (.071,.304,.53):b.hoop((0,0,z),.379+z*.101,.039,BRASS,10)
    b.ball((0,-.428,.463),.131,GOLD,9,5)
    b.ball((0,-.51,.461),.087,'ff8435',9,5,glow=.89)
    for j in range(3):
        b.ball((0,.021,.603+j*.074),(.48,.493,.102),RED if j==0 else col,12,6)
    head=Batch(name+'Helm',trunk,(0,-.08,1.023))
    head.ball(ZERO,(.447,.411,.437),INK,16,9)
    head.turn((0,0,.096),[(0,.518),(.16,.456),(.271,.37),(.351,.184),(.426,.092)],BRASS if heavy else col,12)
    head.disk((0,0,.1),.53,.059,GOLD,14,.016)
    head.turn((0,0,-.301),[(0,.292),(.092,.43),(.162,.428)],'58323b',11)
    emberEyes(head,.172,-.387,-.021,.129)
    for side,s in [('L',-1),('R',1)]:
        with head.at((.363*s,0,0),(.07,.217*s,0)):
            head.box((0,0,-.158),(.13,.517,.463),BRASS,.042)
            head.rod((0,.01,.08),(.185*s,.251,.491),.098,GOLD,6,r2=.01)
        leg=Batch(name+'Leg'+side,root,(.208*s,0,.541))
        leg.rod(ZERO,(0,-.074,-.458),.113,INK,8)
        leg.ball((0,-.124,-.44),(.15,.261,.132),DARK,9,5)
        leg.ball((0,-.301,-.443),(.141,.118,.096),BRASS,8,5)
        arm=Batch(name+'Arm'+side,trunk,(.423*s,-.011,.49))
        pauldrons(arm,s,1.149 if heavy else .859,col)
        arm.rod(ZERO,(.118*s,-.146,-.35),.139,INK,7)
        arm.rod((.118*s,-.146,-.35),(.092*s,-.586,-.455),.137,BRASS,8,r2=.092)
        arm.ball((.092*s,-.586,-.455),.146,'3b242d',9,6)
        hand=(.092*s,-.611,-.467)
        if s==1 and not monk:
            blade=Batch(name+'Fang',arm.node,hand)
            edge(blade)
        elif heavy and s==-1:
            with arm.at((.314,-.723,-.328),(pi/2,0,-.12)):
                pts=[(-.59,.589),(-.46,-.341),(0,-.802),(.561,-.324),(.66,.592),(0,.893)]
                for r,z,c in [(1,0,BRASS),(.914,.081,BRICK),(.722,.148,BLUE),(.682,.161,INK)]:
                    arm.plate([(x*r,y*r) for x,y in pts],z-.132,z+.056,c)
                arm.hoop((0,.072,.223),.282,.035,GOLD,14)
                arm.plate([(-.129,.073),(0,-.473),(.129,.073),(0,.663)],.21,.289,GOLD)
        elif monk:
            with arm.at(hand):
                arm.rod((0,0,-.65),(0,0,1.325),.048,BRASS,9)
                with arm.at((0,0,1.419),(pi/2,0,0)):
                    arm.hoop(ZERO,.278,.051,GOLD,14,6)
                    arm.ball(ZERO,.168,'f472ff',10,6,glow=.83)
    if monk:
        head.turn((0,0,.261),[(0,.691),(.161,.329),(.492,.267),(.693,.073)],'683c74',9)
        head.disk((0,0,.31),.624,.06,BRASS,10)
    elif not heavy:
        head.tube([(0,0,.369),(0,0,.611),(0,.318,.664),(0,.621,.417),(0,.748,.157)],.098,RED,7)
    else:
        for s in (-1,1):
            head.rod((s*.281,0,.226),(s*.711,.081,.811),.151,BRASS,6,r2=.026)
    return root

def hound():
    rig=Group('Hound')
    torso=Batch('HoundSpine',rig,(0,0,1.116))
    t=torso.node
    torso.ball((0,.016,.045),(.774,1.515,.845),BRICK,15,9)
    torso.ball((0,-.491,.125),(.887,.831,.898),'26243b',14,7)
    for i in range(6):
        y=-.794+.351*i
        with torso.at((0,y,.046),(pi/2-.144,0,0)):
            radius=.889-abs(i-1)*.074
            torso.turn(ZERO,[(-.179,radius),(-.04,radius*1.035),(.093,radius*.972),(.2,radius*.81)],SLATE if i%2 else ASH,12)
            torso.hoop((0,0,-.087),radius*1.022,.036,BRASS,12,6)
        torso.rod((0,y,radius*.954),(0,y+.344,radius+.378),.169,GOLD,5,r2=.017)
    with torso.at((0,-1.123,.236),(pi/2+.314,0,0)):
        torso.disk(ZERO,.842,.211,LACQUER,15)
        for j,a in enumerate(ring(14)):
            torso.rod(xy(a,.641,0),xy(a,1.161-j%2*.172,-.32),.181,'c65a28',5,r2=.018)
            torso.ball(xy(a,.766,.151),.057,GOLD,7,4)
    face=Batch('HoundHead',t,(0,-1.201,.382))
    face.ball((0,-.34,.046),(.724,.862,.698),'693439',12,8)
    face.ball((0,-.271,.284),(.736,.828,.623),BONE,12,8)
    face.ball((0,-.938,-.143),(.46,.381,.384),DARK,10,7)
    face.ball((0,-1.216,-.132),(.374,.142,.188),INK,9,6)
    face.ball((0,-.941,-.407),(.476,.404,.216),FIRE,9,6,glow=.876)
    face.rod((0,-.64,.453),(0,-1.194,.126),.193,GOLD,6,r2=.024)
    emberEyes(face,.383,-.955,.149,.237)
    # A broken sun painted into the brow. The two outside cheek guards
    # have their own hinges; swallowing lamplight fastens them to the mask.
    with face.at((0,-.997,.534),(pi/2-.507,0,0)):
        face.hoop(ZERO,.149,.024,BLUE,20,5)
        face.disk((0,0,.012),.088,.061,LACQUER,13)
        face.ball((0,.011,.052),(.049,.063,.031),GOLD,9,5)
        for a in ring(8):
            face.rod(xy(a,.158,.025),xy(a,.221,.037),.019,BRASS,6,r2=.006)
    for side,s in [('L',-1),('R',1)]:
        for i in range(2):
            face.tube([(s*.076,-1.098,.277+i*.077),(s*.271,-1.084,.321+i*.08),
               (s*.49,-.927,.396+i*.087),(s*.617,-.774,.553+i*.051),
               (s*.695,-.489,.581+i*.067)],.043 if not i else .019,[BLUE,BRASS][i],6)
        face.tube([(s*.113,-.514,.894),(s*.161,-.683,.847),
                   (s*.291,-.852,.732),(s*.404,-.858,.596)],.024,BLUE,6)
        face.rod((s*.496,-.817,-.221),(s*.997,-.973,-.219),.038,BRASS,7,r2=.011)
        face.rod((s*.521,-.814,-.294),(s*.938,-.886,-.39),.023,GOLD,6,r2=.007)
        for i in range(4):
            y=-.527+i*.33
            torso.ball((s*(.921-i*.047),y,.131),.079,GOLD,8,4)
        for j in range(3):
            face.ball((s*(.829+j*.006),-.094-j*.059,1.12+j*.094),
                (.142-j*.021,.105,.055),LACQUER if j==1 else GOLD,8,4)
        guard=Batch('Mantle'+side,face.node,(s*.634,-.51,.232))
        with guard.at((0,0,0),(.239,s*.17,s*.623)):
            # Three laced plates nest under the horn and open on impact.
            for j in range(3):
                z=.397-j*.361
                guard.ball((s*.142,-.265,z),(.319,.18,.334),SLATE,10,6)
                guard.tube([(s*-.136,-.299,z-.113),(s*.128,-.456,z-.047),
                           (s*.368,-.408,z+.083),(s*.612,-.26,z+.271)],.053,GOLD,7)
                guard.tube([(s*-.101,-.362,z-.031),(s*.128,-.467,z+.055),
                           (s*.411,-.342,z+.211)],.028,FIRE,6,glow=.96)
                guard.ball((s*.166,-.466,z+.167),.047,BONE,8,4)
            guard.rod((s*.329,-.255,.58),(s*.638,.391,1.212),.221,'db4915',6,r2=.028,glow=.611)
            guard.rod((s*.359,-.369,.566),(s*.58,.147,1.086),.116,GOLD,6,r2=.029)
    jaw=Batch('HoundJaw',face.node,(0,-.481,-.36))
    jaw.ball((0,-.471,-.211),(.489,.523,.217),BRICK,10,6)
    for side,s in [('L',-1),('R',1)]:
        for j in range(3):
            x=s*(.378-.062*j)
            face.rod((x,-.924-j*.135,-.183),(x+s*.018,-1.06-j*.135,-.624+j*.093),.136-j*.019,PORCELAIN,6,r2=.012)
        jaw.rod((s*.402,-.72,-.273),(s*.612,-.832,.245),.153,BRASS,6,r2=.029)
        face.rod((s*.482,-.342,.621),(s*.828,-.081,1.06),.229,BRASS,8,r2=.127)
        face.rod((s*.828,-.081,1.06),(s*.85,-.43,1.551),.134,GOLD,7,r2=.016)
        for j in range(5):
            face.rod((s*.541,-.262,.464-j*.191),(s*(1.012+.231*sin(j*.851)),.31,.762-j*.303),.261,RED if j%2 else BURN,6,r2=.028)
        for prefix,y,z in [('Front',-.913,.991),('Rear',.993,.946)]:
            f=Batch('Hound'+prefix+side,rig,(s*.674,y,z))
            for k,(r,c) in enumerate([(.462,SLATE),(.42,BRASS),(.361,'31344d')]):
                f.ball((s*.033,.051+k*.061,.127-k*.26),(r,r*1.091,.398),c,9,6)
            f.rod((0,.094,-.416),(.09*s,-.213,.216-z),.257,BRICK,7,r2=.18)
            f.disk((.08*s,-.095,.357-z),.281,.163,GOLD,9)
            f.ball((.092*s,-.221,.18-z),(.343,.486,.189),INK,10,6)
            for j in range(3):
                f.rod((s*.119+(j-1)*.186,-.511,.166-z),(s*.119+(j-1)*.207,-.812,.04-z),.119,BONE,6,r2=.013)
    tip=t
    for i in range(5):
        f=Batch('HoundTail'+str(i),tip,(0,1.13,.056) if not i else (0,.381,.138))
        f.rod(ZERO,(0,.402,.176),.214-i*.022,'783343' if i%2==0 else BRASS,8)
        if i==4:
            f.ball((0,.376,.15),.239,FIRE,9,6,glow=.849)
            f.rod((0,.472,.117),(0,1.091,.529),.234,GOLD,6,r2=.023)
        tip=f.node
    return rig

def monarch():
    rig=Group('Warden')
    body=Group('Regalia',rig,(0,0,1.118))
    b=Batch('WardenRobe',body)
    mantle(b,-.888,1.192,1.029,.39,'3b2740',12)
    for z,r in [(.006,.716),(.231,.631),(.517,.675),(.923,.777)]:
        b.turn((0,0,z),[(-.148,r),(-.037,r*1.048),(.066,r*.91),(.244,r*.824)],'303044',12)
        b.hoop((0,0,z-.079),r*1.041,.052,BRASS,12)
    b.ball((0,-.64,.786),(.42,.276,.493),BRASS,9,6)
    b.ball((0,-.762,.831),(.268,.204,.319),BURN,9,6,glow=.86)
    for i in range(4):
        b.ball((0,.011,1.21+i*.091),(.932,.864,.131),LACQUER if i%2 else RED,14,7)
    with b.at((0,-.69,.337),(pi/2,0,0)):
        b.plate([(-.315,.116),(-.318,-.832),(0,-1.147),(.297,-.832),(.291,.116)],-.046,.097,LACQUER)
        b.plate([(-.135,-.54),(0,-.91),(.134,-.54),(0,.04)],.091,.129,GOLD)
    head=Batch('Crowned',body,(0,-.112,1.711))
    head.ball((0,0,.173),(.684,.648,.744),INK,15,11)
    head.ball((0,-.169,.181),(.734,.683,.649),BONE,15,11)
    head.ball((0,-.668,-.045),(.548,.316,.323),'231529',14,8)
    head.turn((0,0,.517),[(0,.641),(.214,.602),(.291,.49),(.369,.424)],BRASS,12)
    head.disk((0,0,.647),.672,.063,GOLD,14)
    for a in ring(9):
        head.rod(xy(a,.526,.679),xy(a,.668,1.17),.141,BRASS,5,r2=.01)
    with head.at((0,-.815,.206),(pi/2-.15,0,0)):
        head.plate([(-.49,.009),(0,-.922),(.491,.007),(0,.38)],-.101,.097,PORCELAIN)
        head.plate([(-.149,.041),(0,-.69),(.157,.041),(0,.294)],.096,.133,BLUE)
        head.plate([(-.052,.041),(0,-.49),(.054,.041),(0,.198)],.13,.159,GOLD)
    emberEyes(head,.388,-.815,.039,.194)
    halo=Batch('Eclipse',body,(0,1.05,1.76))
    with halo.at(rot=(pi/2,0,0)):
        for r,c in [(1.479,GOLD),(1.556,BRASS),(1.732,BRASS)]:
            halo.hoop(ZERO,r,.046,c,48,6,glow=.249)
        for j,a in enumerate(ring(32)):
            with halo.at(rot=(0,0,a)):
                halo.plate([(-.068,1.711),(0,1.47),(.068,1.711),(0,2.313 if j%4==0 else 1.917)],-.033,.051,FIRE if j%4==0 else GOLD,glow=.71)
    for side,s in [('L',-1),('R',1)]:
        for j in range(3):
            with head.at((s*(.49+.126*j),-.16+j*.061,-.063+j*.121),(.19,.23*s,0)):
                head.rod((0,0,.192),(.016*s,.19,-.629+j*.164),.198,BONE if j!=1 else BLUE,6,r2=.018)
        branch=[(.471*s,-.021,.402),(.933*s,.04,.711),(1.206*s,.158,1.276),(1.148*s,.299,1.92)]
        for j,(a,c) in enumerate(zip(branch,branch[1:])):
            head.rod(a,c,.136-.024*j,BRASS,8,r2=.112-.025*j if j!=2 else .011)
            if j>0:head.ball(a,.134,GOLD,9,6)
        for j,a in enumerate(branch[1:-1]):
            p=(s*(1.399+j*.277),.216,.873+j*.571)
            head.rod(a,p,.093,BRASS,7,r2=.062)
            head.rod(p,(p[0]+s*.168,.113,p[2]+.562),.069,GOLD,6,r2=.008)
        head.rod((.898*s,0,.686),(.72*s,-.022,1.363),.098,GOLD,7,r2=.011)
        f=Batch('WardenLeg'+side,rig,(.401*s,0,.819))
        f.rod(ZERO,(0,-.134,-.662),.199,DARK,9)
        f.disk((0,-.115,-.52),.257,.116,BRASS,8)
        f.ball((0,-.207,-.664),(.264,.42,.167),INK,10,6)
        f.ball((0,-.478,-.697),(.21,.184,.122),BRASS,10,6)
        arm=Batch('WardenArm'+side,body,(.829*s,0,.943))
        pauldrons(arm,s,1.713,'574151' if s<0 else '5d384d')
        arm.rod(ZERO,(.34*s,-.216,-.621),.227,'312130',8)
        arm.rod((.34*s,-.216,-.621),(.218*s,-.944,-.782),.181,BRASS,8,r2=.143)
        arm.ball((.201*s,-.907,-.761),.237,INK,9,6)
        for j in range(3):
            arm.rod((.204*s,-.89,-.701-j*.092),(.132*s,-1.197,-.596-j*.106),.079,GOLD,6,r2=.031)
        if s==1:
            edge(Batch('LastMoon',arm.node,(.201,-.988,-.749)),large=True)
        else:
            with arm.at((-.188,-1,-.671)):
                arm.hoop(ZERO,.316,.049,GOLD,14)
                arm.ball((0,0,.193),.192,FIRE,12,6,glow=.947)
        cloak=Batch('Wake'+side,body,(s*.289,.569,1.209))
        for j in range(4):
            with cloak.at((s*(j*.186-.121),0,-j*.086),(-.532,.032,-s*.101*j)):
                length=2.376-.19*j
                cloak.plate([(-.248,0),(-.364,length),(0,length-.518),(.29,length-.153),(.213,0)],-.052,.069,LACQUER if j%2 else 'ad252f')
                cloak.rod((.169,0,.081),(.198,length-.36,.081),.019,BRASS,5)
        wing=Batch('Shard'+side,body,(s*.574,.847,1.209))
        for j in range(7):
            with wing.at(rot=(pi/2,0,0)):
                u=(j-2)*.271
                r=2.377-j*.141
                with wing.at((0,0,-.09*j),rot=(0,0,s*u)):
                    wing.plate([(s*.142,-.091),(s*r*.63,-.213),(s*r,0),(s*r*.68,.209)],-.052,.036,'70364c' if j%2 else BONE)
                    wing.plate([(s*.183,.023),(s*r*.679,.124),(s*r*.984,0),(s*r*.63,-.048)],.039,.073,FIRE,glow=.823)
    return rig

def cast():
    for actor in (traveler(None),cook(None),crawler(None,'Beetle',True),moth(None,'Moth'),kite(None),
                  knight('Shade','knife'),knight('Bastion','tower'),knight('Cantor','monk'),hound(),monarch()):
        yield actor.name,actor
