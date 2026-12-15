"""Ceramic and brass actors. Pivots are exported as named GLB nodes."""
from fittings import *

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
    b.finish()
    head = Batch('Visor',trunk,(0,0,.878))
    head.ball((0,0,0),(.462,.416,.416),PORCELAIN,28,16)
    def mend(a,t):
        return (.462*cos(a)*cos(t),.416*sin(a)*cos(t),.416*sin(t))
    cracks=[(-.63,.41),(-.47,.51),(-.54,.644),(-.37,.76),(-.43,.929),(-.35,1.14)]
    head.tube([mend(a,t) for a,t in cracks],.011,BRASS,5)
    head.tube([mend(a,t) for a,t in [cracks[2],(-.794,.73),(-.919,.68)]],.008,GOLD,5)
    # Convex inset visor and thin brass rim. Front is -Y.
    head.ball((0,-.268,.016),(.415,.197,.2),'97663d',24,12)
    head.ball((0,-.28,.016),(.41,.204,.181),'0e1a24',24,12,rough=.51)
    head.ball((0,-.481,.024),(.071,.043,.112),SEA,14,8,glow=.9)
    head.ball((.012,-.513,.062),(.036,.02,.052),WHITE,9,5,glow=1)
    head.turn((0,0,0),[(.376,.211),(.402,.212),(.438,.157),(.457,.144),(.52,.172)],BRASS,18)
    head.disk((0,0,.52),.187,.056,GOLD,18,.019)
    for f in (-1,1):
        head.ball((f*.145,0,.528),.058,BRASS,12,6)
        head.ball((f*.45,0,.02),(.043,.071,.071),BRASS,10,7)
    head.tube([(-.142,0,.533),(-.247,0,.616),(-.259,0,.742),(-.197,0,.824),(.195,0,.824),(.259,0,.742),(.247,0,.616),(.142,0,.533)],.032,BRASS,9)
    head.rod((-.181,0,.818),(.181,0,.818),.047,GOLD,9)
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
        boot.finish()
        arm=Batch('Arm'+side,trunk,(.241*sign,-.033,.315))
        arm.rod((0,0,0),(.133*sign,-.103,-.211),.068,INK,9)
        arm.rod((.133*sign,-.103,-.211),(.106*sign,-.312,-.344),.061,'60322a',9)
        arm.ball((.101*sign,-.324,-.345),.089,'663527',10,7)
        arm.ball((.119*sign,-.276,-.317),.084,BRASS,10,7)
        if sign==1:
            arm.rod((.1,-.275,-.414),(.1,-.66,-.036),.031,BRASS,9,r2=.019)
            arm.ball((.1,-.675,-.028),.058,GOLD,10,6)
            arm.ball((.1,-.712,.013),.046,SEA,9,6,glow=.973)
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
            knot=tail.finish()
    return rig

def cook(parent):
    root=empty('Keeper',parent)
    b=Batch('Kettle',root)
    b.turn((0,0,0),[(0,.42),(.29,.63),(.48,.76),(.96,.884),(1.38,.847),(1.57,.716),
                     (1.854,.602),(2,.30)],PORCELAIN,32,smooth=True)
    b.hoop((0,0,1.29),.864,.034,BLUE,32)
    b.hoop((0,0,1.35),.86,.013,BLUE,32)
    b.tube([(-.68,0,1.039),(-1.03,0,1.11),(-1.282,0,1.321),(-1.315,0,1.63),(-1.124,0,1.778),(-.90,0,1.75),(-.687,0,1.61)],.104,BRASS,10)
    b.box((0,-.81,.719),(1.096,.217,.982),BLUE,.11)
    b.box((0,-.914,.746),(.529,.071,.373),'2d639c',.042)
    b.rod((-.254,-.958,.902),(.254,-.958,.902),.021,GOLD)
    for sign in (-1,1):
        b.rod((.38*sign,-.91,1.068),(.511*sign,-.58,1.331),.059,BLUE)
        b.ball((sign*.38,-.924,1.086),.054,GOLD,8,4)
        with b.at((sign*.696,-.567,1.007),(pi/2,0,sign*.8)): blossom(b,(0,0,0),.171)
        b.ball((sign*.445,-.69,1.467),(.108,.044,.064),'e5805b')
        b.tube([(sign*.267+.085*cos(a*pi/6),-.756+sign*.03*cos(a*pi/6),
                 1.552+.075*sin(a*pi/6)) for a in range(7)],.026,INK,7)
    b.tube([(.117*cos(a*pi/6),-.803,1.496-.074*sin(a*pi/6)) for a in range(7)],.018,INK,7)
    b.rod((-.785,-.145,1.234),(-1.003,-.534,.874),.081,BRASS)
    b.rod((-1.003,-.534,.874),(-.87,-1.337,.965),.072,BRASS)
    b.ball((-.87,-1.337,.965),(.19,.163,.14),GOLD)
    b.finish()
    lid=Batch('Lid',root,(0,0,1.81))
    lid.turn((0,0,0),[(0,.836),(.064,.855),(.185,.732),(.343,.463),(.397,.18)],WHITE,27,smooth=True)
    for z,r,c in ((.075,.843,BLUE),(.256,.615,BLUE),(.391,.269,GOLD)):
        lid.hoop((0,0,z),r,.03,c,32,5)
    lid.ball((0,0,.512),(.172,.172,.138),GOLD,14,8)
    for a in ring(10):
        with lid.at(xy(a,.439,.353),(.522,0,a+pi/2)): blossom(lid,(0,0,0),.113)
    lid.finish()
    arm=Batch('Spoon',root,(.823,-.16,1.14))
    arm.rod((0,0,0),(.31,-.224,.334),.067,BRASS)
    arm.ball((.31,-.224,.334),.116,GOLD)
    arm.rod((.31,-.224,.334),(.46,-.728,.647),.06,BRASS)
    arm.ball((.46,-.728,.647),.128,BRASS)
    arm.rod((.316,-.5,.83),(.939,-1.165,.355),.04,GOLD)
    arm.ball((.998,-1.245,.303),(.205,.212,.097),BRASS)
    arm.disk((.998,-1.245,.37),.162,.025,FIRE,16,glow=.205)
    arm.finish()
    return root

def crawler(parent,name,large):
    enemy=empty(name,parent)
    s = 1.048 if large else .815
    body=Batch(name+'Carapace',enemy,(0,0,.558*s))
    with body.at(scale=(s,s,s)):
        body.ball((0,.03,0),(.581,.623,.481 if large else .559),BRASS,20,12)
        for z,r,c in [(-.128,.564,INK),(-.089,.577,COPPER),(.238,.531 if large else .555,GOLD)]:
            body.hoop((0,0,z),r,.027,c,22,5)
        for a in ring(10):
            body.ball(xy(a,.586,.036),.04,GOLD,7,4)
        for x,y in ([(.21,.266),(-.19,.114)] if large else [(0,.081)]):
            with body.at((x,y,.33),(.21,.139,0)):
                body.turn((0,0,0),[(0,.156),(.172,.114),(.41,.105),(.432,.151),(.486,.161)],COPPER,12)
                body.disk((0,0,.501),.109,.027,INK,11)
        with body.at((0,-.538,.063),(1.214,0,0)):
            body.disk((0,0,0),.367,.21,INK,20,.035)
            body.hoop((0,0,.092),.331,.041,GOLD)
            if large:
                for i in range(-2,3):
                    body.ball((.097*i,0,.113),(.03,.209-.03*abs(i),.024),'ff532f',8,4,glow=.891)
            else:
                for a in ring(6):
                    with body.at(rot=(0,0,a)):
                        body.ball((.167,0,.111),(.094,.061,.02),'ff5e33',9,4,glow=.869)
                body.disk((0,0,.126),.059,.026,LIGHT,10,glow=1)
    body.finish()
    for i,a in enumerate([-.724,.023,.792,pi-.785,pi,pi+.724]):
        leg=Batch(name+'Leg'+str(i),enemy,xy(a,s*.451,.434*s))
        with leg.at(rot=(0,0,a),scale=(s,s,s)):
            leg.ball((0,0,0),.156,COPPER,10,6)
            leg.rod((0,0,0),(.249,0,.09),.111,BRASS,8,r2=.135)
            leg.ball((.243,0,.089),.14,GOLD,8,5)
            leg.rod((.245,0,.092),(.4,0,-.165),.132,BRASS,8,r2=.071)
            leg.rod((.40,0,-.152),(.443,0,-.438),.071,INK,8,r2=.012)
        leg.finish()
    return enemy

def moth(parent,name,regent=False):
    bug = empty(name,parent)
    b=Batch(name+'Breast',bug)
    size=1.04 if regent else .86
    with b.at(scale=(size,)*3):
        b.ball((0,0,0),(.318,.295,.439),INK,18,9)
        for i in range(4):
            b.ball((0,.071*i,-.268-i*.12),(.184-.019*i,.169,.134),GOLD if i%2 else BRASS,10,6)
        # The back has its own silhouette. An opaline tail flame leads into two
        # long feelers and a dark blue spine, distinct from the cyclops eye.
        with b.at((0,.261,.03),(-.36,0,0)):
            b.ball((0,0,0),(.216,.109,.347),BLUE if regent else PATINA,12,7)
            b.rod((0,.074,-.29),(0,.102,.294),.023,GOLD,6)
            for j in (-1,1):
                for k in range(3):
                    b.rod((0,.095,-.22+k*.141),(.154*j,.071,-.089+k*.134),.017,GOLD,5)
                b.tube([(.052*j,.018,-.11),(.152*j,.36,-.203),(.2*j,.648,-.254),(.171*j,.882,-.204)],.025,BRASS)
                b.ball((.171*j,.882,-.204),(.039,.099,.053),LIGHT,8,5,glow=.452)
        b.ball((0,-.057,.09),(.338,.348,.326),PORCELAIN if regent else BRASS,18,11)
        with b.at((0,-.34,.142),(1.258,0,0)):
            b.disk((0,0,0),.249,.141,INK,20)
            b.hoop((0,0,.062),.229,.026,GOLD)
            b.ball((0,0,.069),(.17,.17,.073),'ff4638',15,7,glow=.933)
            b.ball((0,0,.132),(.103,.103,.032),LIGHT,10,6,glow=1)
        for sign in (-1,1):
            b.tube([(sign*.101,0,.304),(sign*.178,-.056,.517),(sign*.368,-.112,.681)],.023,BRASS)
            b.ball((sign*.38,-.126,.684),(.044,.046,.095),GOLD)
            for j in range(2):
                b.tube([(sign*.14,-.039,-.08-j*.193),(sign*(.316+j*.111),-.14,-.257),
                        (sign*(.325+j*.084),-.163,-.499-j*.17)],.033,GOLD)
        if regent:
            b.turn((0,0,0),[(.279,.267),(.397,.291),(.497,.35),(.54,.388)],BRASS,16)
            b.hoop((0,0,.527),.399,.036,LIGHT)
            for a in ring(7):
                b.rod(xy(a,.34,.52),xy(a,.42,.746),.092,GOLD,7,r2=.012)
                b.ball(xy(a,.419,.762),.036,LIGHT,7,4,glow=.42)
            with b.at((0,.381,.13),(pi/2,0,0)):
                b.hoop((0,0,0),.951,.021,GOLD,36)
                for a in ring(16):
                    b.rod(xy(a,.897),xy(a,1.104),.034,GOLD,5,r2=.001)
            for sign in (-1,1):
                for k in range(4):
                    b.rod((sign*.269,0,-.181),(sign*(.421+.041*k),.227,-.72-k*.137),.027,BRASS,6)
                    b.ball((sign*(.421+.041*k),.227,-.72-k*.137),.063,LIGHT,7,4,glow=.457)
    b.finish()
    for sign,label in ((1,'R'),(-1,'L')):
        wing=Batch(name+'Wing'+label,bug,(.193*sign,.038,.023))
        # Sculpted folding wings with gold veins, rim and glazed eyespots.
        with wing.at(rot=(.347,0,0),scale=(size,)*3):
            for upper in (False,True):
                pts = ([(.0,0),(.171,.291),(.678,.669),(1.107,.81),(1.33,.771),(1.369,.648),
                        (1.221,.359),(.856,.069),(.52,-.092),(.14,-.095)]
                       if upper else [(0,0),(.727,.072),(.899,-.04),(.842,-.301),(.5,-.57),
                                      (.299,-.652),(.157,-.573),(.108,-.29)])
                # A thin extrusion gives the wing a visible edge in inspection mode.
                verts = [(x*sign,0,y) for x,y in pts]
                # Vertex positions follow the same plane even for the faceted edging.
                with wing.at(rot=(pi/2,0,0)):
                    wing.plate([(x*sign,y) for x,y in pts],-.012,.012,WHITE if upper else ('7e9eb5' if regent else 'deb478'))
                wing.tube(verts,.027,BRASS,6,closed=True)
                for index in (2,4,6):
                    t=V(verts[index])
                    wing.rod((0,-.018,0),t-V((0,.012,0)),.014,BLUE if regent else COPPER,5)
                    wing.rod((0,.018,0),t+V((0,.012,0)),.017,BRASS,5)
                if upper:
                    with wing.at((.875*sign,.021,.35),(-pi/2,0,0)):
                        wing.disk(ZERO,.199,.032,BLUE if regent else PATINA,16)
                        wing.hoop((0,0,.021),.189,.015,BRASS,16,5)
                        wing.hoop((0,0,.021),.103,.016,LIGHT,12,5)
                        wing.ball((0,0,.035),(.048,.078,.021),GOLD,8,5)
                    with wing.at((.875*sign,-.024,.35),(pi/2,0,0)):
                        wing.disk((0,0,0),.172,.052,BLUE if regent else 'ae4234',16)
                        wing.hoop((0,0,.026),.171,.017,GOLD,16,5)
                        blossom(wing,(0,0,.032),.119,PORCELAIN)
                    if regent:
                        for k in range(4):
                            with wing.at((sign*(.5+k*.142),-.018,.061*k),(.906,0,0)):
                                wing.ball((0,0,-.026),(.047,.224,.056),BLUE,7,4)
                elif regent:
                    wing.tube([verts[4],(.611*sign,.235,-.966),(.513*sign,.449,-1.244)],.042,BRASS)
                    wing.ball((.515*sign,.443,-1.24),(.091,.088,.178),GOLD,8,6)
        wing.finish()
    return bug
