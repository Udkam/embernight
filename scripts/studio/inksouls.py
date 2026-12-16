"""Wash-paint silhouettes: a brush tail, paper kite and the branching hart."""
from inlets import *

HAZE='9bbdae'
JADEITE='68e9ba'
SMOKE='314448'
TEA='603932'
LAMP='ec5431'
SHADE='112b35'
VELLUM='fff6dc'

def nib():
    root=Group('Nib')
    b=Batch('NibBack',root,(0,0,.502))
    b.ball((0,.081,0),(.331,.51,.342),SHADE)
    b.ball((0,-.172,-.088),(.289,.247,.286),HAZE,12,8)
    for i in [-1,1]:
        for j,y in enumerate([-.228,.301]):
            g=Batch('NibPaw'+str(j)+('R' if i>0 else 'L'),b.node,(.234*i,y,-.093))
            g.ball(ZERO,(.112,.128,.15),SMOKE,10,6)
            g.rod(ZERO,(.036*i,-.08,-.289),.081,SHADE,7)
            g.ball((.036*i,-.137,-.32),(.101,.149,.102),VELLUM,9,6)
    collar=Batch('NibCollar',b.node,(0,-.294,.066))
    collar.disk((0,0,.006),.341,.106,LAMP,13)
    collar.ball((0,-.353,-.056),.108,GOLD,9,6)
    h=Batch('NibMask',collar.node,(0,-.059,.282))
    h.ball(ZERO,(.404,.328,.314),SHADE,14,9)
    h.ball((0,-.219,.023),(.326,.156,.226),VELLUM,14,9)
    for i in [-1,1]:
        with h.at((i*.239,-.04,.157),rot=(0,.428*i,0)):
            h.rod(ZERO,(0,0,.394),.173,SHADE,7,.011)
            h.rod((0,-.062,.058),(0,-.022,.315),.106,LAMP,7,.014)
        with h.at((.138*i,-.339,.047),(pi*.5,.193*i,-.162*i)):
            h.plate([(i*x,y) for x,y in [(-.096,.071),(.154,.116),(.075,-.043),(-.039,-.143)]],-.029,.024,SMOKE)
            h.disk(ZERO,.049,.071,JADEITE,8,glow=1.04)
        for u in [0,1]:
            h.rod((.204*i,-.287,-.062),(.499*i,-.458,-.114+.124*u),.012,HAZE,6,.003)
    h.ball((0,-.381,-.073),(.051,.033,.034),LAMP,8,5)
    tail=Batch('NibBrush',b.node,(0,.342,.085))
    tail.tube([(0,0,0),(0,.386,.197),(.112,.491,.418),(.222,.456,.577)],.068,SHADE,7)
    with tail.at((.204,.442,.511),(-.329,.55,0)):
        tail.turn(ZERO,[(0,.077),(.126,.136),(.247,.148),(.293,.133)],GOLD,10)
        tail.turn(ZERO,[(.25,.137),(.478,.194),(.636,.157),(.804,.099),(.954,.019)],VELLUM,12)
        tail.turn(ZERO,[(.514,.191),(.706,.14),(.87,.074),(.981,.011)],SHADE,11)
        tail.hoop((0,0,.256),.135,.029,LAMP,12)
    return root

def leaf():
    root=Group('Leaf')
    b=Batch('LeafDart',root,(0,0,1.49))
    b.rod((0,-.622,0),(0,.472,0),.247,VELLUM,5,.017)
    b.rod((0,-.732,.004),(0,-.562,0),.176,INK,5,.193)
    for i in [-1,1]:
        b.rod((.163*i,-.411,.087),(.274*i,-.271,.44),.117,VELLUM,4,.008)
        b.facade((.083*i,-.741,.027),.047,.042,LAMP,7,glow=.715)
        a=Batch('LeafWing'+('L' if i<0 else 'R'),b.node,(.151*i,-.241,.027))
        with a.at(rot=(0,-.262*i,0)):
            a.plate([(i*x,y) for x,y in [(-.027,.036),(.443,-.323),(.537,.232),(.295,.446),(.207,.296),(.091,.454)]],-.026,.028,HAZE)
            a.plate([(i*x,y) for x,y in [(.001,.026),(.443,-.326),(.353,.176)]],.029,.044,VELLUM)
            a.plate([(i*x,y) for x,y in [(.112,.25),(.244,.186),(.238,.296)]],.022,.051,LAMP)
        d=Batch('LeafCrease'+('L' if i<0 else 'R'),a.node,(i*.429,-.286,.112))
        with d.at(rot=(0,.281*i,0)):
            d.plate([(i*x,y) for x,y in [(-.021,-.041),(.566,.16),(.828,.611),(.423,.47),(.422,.657),(.232,.536),(.096,.71),(.031,.479)]],-.024,.028,VELLUM)
            d.plate([(i*x,y) for x,y in [(.003,-.011),(.551,.152),(.818,.579)]],.029,.046,SHADE)
            d.plate([(i*x,y) for x,y in [(.007,.041),(.178,.438),(.411,.471)]],.028,.046,'719595')
            d.disk((i*.27,.289,.049),.083,.023,LAMP,9)
    return root

def antler(node,side):
    b=Batch('HartTine'+('R' if side>0 else 'L'),node,(side*.279,-.092,.261))
    def v(p):
        x,y,z=p
        return (x*side,y,z)
    # Six distinct forks per crown. Guide the eye to the unbroken horn tip.
    branches=[
        ([(0,0,0),(.235,.02,.39),(.647,.118,.603),(1.109,.43,.929),
          (1.349,.687,1.28),(1.672,.813,1.622)],[.122,.104,.093,.074,.048,.009]),
        ([(.231,.018,.389),(.211,-.205,.894),(.329,-.395,1.234)],[.096,.057,.006]),
        ([(.226,-.201,.882),(.056,-.323,1.192)],[.041,.005]),
        ([(.656,.112,.599),(.72,.063,1.161),(.597,-.145,1.472),(.648,-.148,1.837)],[.077,.058,.032,.005]),
        ([(1.104,.432,.94),(1.477,.25,1.121),(1.924,.211,1.171)],[.066,.051,.005]),
        ([(1.335,.684,1.284),(1.257,.658,1.644),(1.414,.634,1.977)],[.049,.031,.005]),
        ([(1.241,.665,1.647),(1.106,.578,1.827)],[.031,.005]),
        ([(.717,.067,1.156),(.921,.21,1.456)],[.043,.009])]
    for j,(pts,widths) in enumerate(branches):
        for i in range(1,len(pts)):
            tip=i==len(pts)-1
            b.rod(v(pts[i-1]),v(pts[i]),widths[i-1],GOLD if tip else (TEA if j in [0,4] else '9c643a'),
                  8,widths[i],glow=.467 if tip else 0)
            if not tip:
                b.ball(v(pts[i]),widths[i]*1.06,'a4713d',8,5)
    for x,y,z in [(.613,.105,.578),(1.36,.698,1.262),(1.47,.251,1.112),(.593,-.173,1.461)]:
        b.ball(v((x,y,z)),.069,LAMP,8,5,glow=.71)
        for a in ring(4):
            b.rod(v((x,y,z)),v((x+.156*cos(a),y+.149*sin(a),z+.082)),.059,VELLUM,6,.009,glow=.296)
    g=Batch('HartPrayer'+('R' if side>0 else 'L'),b.node,v((1.461,.259,1.127)))
    g.rod(ZERO,(0,0,-.222),.017,GOLD,6)
    g.ball((0,0,-.242),.054,LAMP,8,5)
    with g.at((0,0,-.263),(pi/2,0,-side*.211)):
        g.plate([(-.089,0),(-.115,-.54),(-.052,-.614),(.093,-.58),(.103,0)],-.021,.015,LAMP)
        for i in range(3):
            g.box((.011*i,-.135-.137*i,.028),(.106,.052,.019),GOLD)

def hart():
    root=Group('Hart')
    b=Batch('HartLoin',root,(0,0,1.491))
    b.ball((0,.061,0),(.537,1.224,.528),VELLUM,18,10)
    b.ball((0,.816,.077),(.512,.677,.549),'dfead4',16,10)
    b.ball((0,-.625,.039),(.572,.667,.661),VELLUM,16,10)
    with b.at((0,.119,.313),(.037,0,0)):
        b.ball(ZERO,(.441,1.298,.281),BLEED,14,9)
    b.tube([(0,.401,.456),(0,.91,.556),(0,1.221,.371),(0,1.617,.561)],.117,'e6f9d8',7)
    for side in [-1,1]:
        for j in range(11):
            a=.269+j*.886
            y=-.16+.132*j
            b.ball((side*(.367+.047*cos(a)),y,.389+.071*sin(a)),.059 if j%3 else .081,JADEITE,8,5,glow=.653)
        # Split hooves at the end of a reverse hock.
        for k,y in enumerate([-.674,.828]):
            name='Hart'+('R' if side==1 else 'L')+str(k)
            leg=Batch(name,b.node,(side*.371,y,-.081))
            leg.ball(ZERO,(.219,.366,.386),VELLUM,11,7)
            knee=(side*.069,-.154 if k else .092,-.622)
            leg.rod(ZERO,knee,.215,VELLUM,10,.091)
            mid=Batch(name+'Shin',leg.node,knee)
            mid.ball(ZERO,.118,HAZE,9,6)
            ankle=(0,.432 if k else -.097,-.498)
            mid.rod(ZERO,ankle,.097,'759f93',8,.069)
            mid.ball(ankle,.093,BLEED,8,5)
            low=(0,ankle[1]-.109,-.687)
            mid.rod(ankle,low,.074,BLEED,9,.053)
            mid.disk(low,.085,.052,GOLD,9)
            for i in [-1,1]:
                mid.rod(low,(i*.051,low[1]-.072,-.793),.058,SHADE,7,.054)
    collar=Batch('HartWithers',b.node,(0,-.801,.149))
    collar.rod(ZERO,(0,-.544,.971),.469,VELLUM,13,.29)
    for i in range(6):
        collar.rod((0,-.115*i,.051+.17*i),(0,.436-.141*i,.564+.161*i),
                   .249-i*.019,HAZE if i%2 else BLEED,6,.024)
    with collar.at((0,-.297,.572),(.541,0,0)):
        collar.disk(ZERO,.411,.163,LAMP,16)
        for z in [-.086,.086]:
            collar.disk((0,0,z),.427,.042,GOLD,15)
        collar.rod((0,-.42,0),(0,-.599,-.282),.036,GOLD)
        collar.turn((0,-.599,-.275),[(-.161,.157),(-.124,.133),(.046,.096),(.08,.031)],GOLD,9)
    h=Batch('HartBrow',collar.node,(0,-.541,1))
    h.ball((0,-.166,.024),(.421,.533,.394),VELLUM,16,9)
    h.rod((0,-.309,.065),(0,-.893,-.182),.337,VELLUM,11,.203)
    h.ball((0,-.918,-.157),(.197,.139,.128),SHADE,12,6)
    h.rod((0,-.643,.261),(0,-.32,.409),.067,LAMP,6,.016)
    h.ball((0,-.49,.358),.076,JADEITE,8,5,glow=.98)
    for side in [-1,1]:
        antler(h.node,side)
        h.rod((side*.255,.052,.094),(side*.926,.186,.46),.196,'bacdb8',6,.032)
        h.rod((side*.331,-.064,.171),(side*.851,.135,.43),.114,TEA,5,.008)
        h.ball((side*.317,-.419,.039),(.112,.176,.106),SHADE,10,7)
        h.ball((side*.368,-.514,.049),(.061,.091,.077),JADEITE,11,6,glow=1.385)
        h.rod((side*.358,-.412,.107),(side*.471,-.212,.269),.062,TEA,6,.012)
        h.tube([(side*.256,-.541,-.067),(side*.379,-.384,-.131),(side*.304,-.268,-.212)],.023,LAMP)
    return root
