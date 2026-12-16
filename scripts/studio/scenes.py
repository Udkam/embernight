"""Small moving sets. Every nested batch has an intentional hinge in Sculta
space (Z up), so opening a letter never swaps the model under the camera."""
from city import *

METAL = '325968'
PLUM = '632536'
JASPER = '23736d'
YELLOW = 'fea034'
WINE = '912123'
BARK = '492f33'
PAPER = 'fbdd9e'
MILK = 'fff0c2'
FELT = '323247'
JUNIPER = '244358'


def petals(b, pos, size, color, count=5):
    with b.at(pos, scale=(size, size, size)):
        for a in ring(count):
            with b.at(rot=(0, 0, a)):
                b.ball((.504, 0, 0), (.524, .27, .127), color, 7, 4)
        b.ball((0, 0, .137), .226, GOLD, 8, 4)


def evening():
    root = Group('Lamplighter')
    # Quilted indigo robe. The blue over-coat overlaps the plum under-skirt.
    b = Batch('Quilt', root)
    b.turn(ZERO, [(.026,.567),(.067,.603),(.28,.512),(.834,.336),(1.043,.438),(1.343,.337)], FELT, 18)
    for i in range(15):
        a = i*tau/15
        b.rod(xy(a,.359,.752), xy(a,.563,.098), .05, PLUM if i%4==0 else BLUE, 7, r2=.091)
    for h, r, c in [(.14,.589,BRASS),(.218,.541,METAL),(.733,.408,RED),(.862,.373,GOLD),(1.29,.36,BONE)]:
        b.hoop((0,0,h), r, .029 if h!=.733 else .091, c, 20, 6)
    b.tube([(-.36,-.055,1.28),(-.297,-.303,1.171),(.02,-.429,.933),(.321,-.257,.783)],.068,JASPER)
    b.tube([(.341,-.09,1.289),(.289,-.343,1.167),(-.018,-.426,1.008),(-.264,-.319,.788)],.072,BONE)
    b.facade((0,-.453,.757),.119,.061,GOLD)
    b.facade((0,-.497,.757),.079,.043,SEA,glow=.65)
    for sign in (-1,1):
        b.rod((.06*sign,-.389,.718),(.159*sign,-.529,.364),.041,RED)
        b.ball((.167*sign,-.54,.311),(.058,.052,.141),LIGHT,7,5)
        b.ball((.353*sign,-.031,1.12),(.208,.176,.19),JASPER,10,7)
    b = Batch('HearthMask', root, (0,0,1.327))
    b.ball((0,.124,.427),(.721,.589,.637),INK,22,13)
    b.ball((0,-.136,.401),(.614,.592,.559),PORCELAIN,27,17)
    b.ball((0,-.532,.35),(.476,.237,.25),'131e33',21,12)
    for sign in (-1,1):
        x=.173*sign
        # Slightly lifted, asymmetric pupils.
        b.ball((x,-.754,.352),(.039,.034,.089),SEA,11,6,glow=1)
        b.ball((x-.011,-.781,.391),.018,WHITE,7,4,glow=1)
        b.ball((sign*.397,-.573,.208),(.072,.039,.046),'e08a5f',8,5)
        with b.at((sign*.588,-.119,.452),(.126,.15*sign,.066)):
            b.ball(ZERO,(.157,.368,.417),DARK,13,8)
            b.disk((0,-.148,-.345),.103,.117,GOLD,12,.026)
            b.ball((0,-.15,-.487),(.064,.061,.112),SEA,10,6,glow=.613)
        with b.at((sign*.257,-.391,.795),(0,-.329*sign,.137*sign)):
            b.ball(ZERO,(.396,.293,.182),INK,16,8)
            b.ball((.019,-.202,.048),(.299,.089,.096),JUNIPER,12,6)
    b.ball((-.296,.162,1.089),(.41,.355,.333),DARK)
    b.rod((-.853,-.045,.894),(.437,.316,1.299),.027,GOLD)
    with b.at((-.562,-.385,.937),(1.23,-.071,-.522)):
        petals(b,ZERO,.233,RED)
        petals(b,(-.169,.132,0),.147,LIGHT)
    b = Batch('LanternArm', root, (.401,0,1.187))
    b.rod(ZERO,(.242,-.538,-.044),.174,JASPER,9,r2=.231)
    b.rod((.245,-.487,-.043),(.305,-.602,-.068),.232,BONE,10)
    b.ball((.345,-.699,-.086),.122,WHITE,11,7)
    with b.at((.368,-.706,-.237),(pi/2,0,.08)):
        b.hoop(ZERO,.161,.026,BRASS,14)
    with b.at((.358,-.724,-.663)):
        b.turn(ZERO,[(-.245,.146),(-.18,.217),(.166,.217),(.227,.138)],YELLOW,9,glow=.934)
        for h in [-.234,.241]:
            b.disk((0,0,h),.213,.083,BRASS,9,.026)
        for a in ring(6):
            b.rod(xy(a,.221,-.186),xy(a,.221,.184),.017,WOOD,5)
        b.rod((0,0,-.26),(0,0,-.436),.041,RED,7,r2=.062)
    b = Batch('FarewellArm',root,(-.384,0,1.146))
    b.rod(ZERO,(-.216,-.28,-.18),.181,JASPER,10)
    b.rod((-.231,-.287,-.186),(-.27,-.482,.139),.199,JASPER,10,r2=.217)
    b.rod((-.27,-.482,.139),(-.279,-.503,.22),.226,PAPER,10)
    b.ball((-.294,-.521,.32),(.104,.086,.156),PORCELAIN,10,7)
    b.ball((-.21,-.493,.301),(.057,.074,.088),PORCELAIN,9,6)
    return root


def window(b, x, near, width, height, low, bright=False):
    with b.at((x,near,low)):
        b.box((0,0,height*.5),(width,.107,height),PAPER if bright else '593d44',glow=.727 if bright else 0)
        for a in (-.5,0,.5):
            b.box((width*a,-.099,height*.5),(.082,.124,height+.01),WOOD,.02)
            b.box((0,-.119,(a+.5)*height),(width+.099,.135,.082),BARK,.02)
        for sign in (-1,1):
            for u in [-1,1]:
                off=.253*width*sign
                z=height*(.5+u*.25)
                with b.at((off,-.094,z),(0,pi*.25,0)):
                    for k in (-1,1):
                        w=min(width,height)*.122
                        b.box((0,-.034,k*w),(2*w,.09,.046),WOOD,.012)
                        b.box((k*w,-.039,0),(.046,.09,2*w),WOOD,.012)


def house():
    root=Group('Threshold')
    b=Batch('OldTimber',root)
    dice=Random(192207)
    b.box((0,0,-.412),(20,16,.562),INK)
    for j in range(22):
        b.box((0,j*.611-7.214,-.09),(18.8,.601,.18),dice.choice(['684141','533a37','4b3236','754732']),.027)
    b.box((0,4.376,2.517),(20,.5,6.71),BARK,.061)
    for i in range(-3,4):
        window(b,i*2.603,3.896,2.427,2.519,1.054,True)
        b.rod((2.6*i+1.301,3.82,-.46),(2.6*i+1.301,3.82,5.542),.188,PLUM,9)
    b.box((0,1.435,5.473),(19,9,.468),INK)
    b.box((0,-.109,3.963),(20,.77,1.373),BARK,.116)
    for sign in (-1,1):
        b.box((sign*5.832,0,2.111),(7.893,.426,4.576),'45343b')
        window(b,sign*4.113,-.328,3.228,2.438,.711,True)
        for t in (1.992,6.116,8.521):
            x=sign*t
            b.rod((x,-.241,-.162),(x,-.241,4.662),.206,LACQUER,12)
            for h in (.167,.36,3.027,3.252):
                b.disk((x,-.241,h),.286 if h==.167 else .237,.089,GOLD,12,.02)
            b.turn((x,-.241,0),[(.013,.373),(.13,.367),(.256,.264),(.39,.243)],BRICK,8)
        lamp(b,(sign*2.78,-.969,2.618),1.143,.748)
        b.rod((sign*2.78,-.969,4.431),(sign*2.78,-.969,3.147),.036,BRASS,7)
        b.box((sign*3.986,-.693,.561),(3.711,.849,.211),BARK,.037)
        for k in range(4):
            x=sign*(3.346+k*.478)
            with b.at((x,-.667,.659)):
                b.turn(ZERO,[(0,.108),(.123,.21),(.27,.19),(.324,.107),(.449,.103)],PORCELAIN if k==1 else DARK,14)
                b.hoop((0,0,.44),.102,.016,BRASS,14)
                if k==1:b.hoop((0,0,.204),.209,.022,BLUE,14)
                if k==0:
                    for a in ring(5):
                        p=xy(a,.178,.741+.07*sin(a*1.23))
                        b.rod((0,0,.376),p,.021,PATINA)
                        with b.at(p,(1.016,0,a+pi/2)):petals(b,ZERO,.112,RED)
        for k in range(8):
            x=sign*(1.77+k*.786)
            b.rod((x,-.47,3.373),(x,-1.536,3.831),.101,WOOD,8)
            b.ball((x,-1.532,3.828),.123,BRASS,8,5)
        # Sliding doors have independent pivots along the runner.
        q=Batch('Door'+('East' if sign==1 else 'West'),root,(sign*1.031,-.042,0))
        q.box((0,0,1.693),(2.056,.205,3.369),PLUM,.014)
        window(q,0,-.147,1.79,1.557,1.337,False)
        for x in (-.98,.98):q.box((x,-.146,1.683),(.084,.117,3.361),WOOD,.01)
        for h in (.126,1.133,3.133):q.box((0,-.161,h),(2.024,.109,.111),BRASS,.019)
        q.facade((-.687*sign,-.269,.951),.133,.108,BRASS,12)
        with q.at((-.687*sign,-.362,.873),(pi/2,0,0)):
            q.hoop(ZERO,.137,.023,GOLD,16)
        with q.at((.095*sign,-.133,.613),(pi/2,0,0)):
            sun(q,ZERO,.398,False,'b96932')
    b.box((0,-.913,3.354),(18,.516,.225),WOOD,.048)
    b.box((0,-.541,.059),(4.913,.813,.148),WOOD,.042)
    # Three place settings, the one in the middle still warm.
    with b.at((-.93,2.712,0)):
        for sign in [-1,1]:
            b.box((sign*1.612,0,.414),(.18,.884,.821),WOOD,.029)
        b.box((0,0,.836),(4.071,1.14,.223),BARK,.064)
        for i in range(-1,2):
            with b.at((i*1.218,-.127,.964)):
                b.turn(ZERO,[(0,.131),(.091,.147),(.239,.282),(.293,.296)],WHITE,16)
                b.hoop((0,0,.281),.293,.015,BLUE,16)
                b.disk((0,0,.296),.27,.018,'eda453',16)
                for j in [-1,1]:b.rod((.429+j*.051,-.374,.035),(.317+j*.052,.223,.048),.017,WOOD,6)
    return root


def coffer():
    root=Group('KeepsakeChest')
    b=Batch('GiltBox',root)
    for x in (-.932,.932):
        for y in (-.494,.494):
            b.turn((x,y,0),[(0,.139),(.134,.173),(.27,.116)],BRASS,8)
    b.box((0,0,.233),(2.493,1.51,.176),BRASS,.056)
    b.box((0,0,.353),(2.311,1.408,.331),WINE,.04)
    b.box((0,0,.729),(2.03,1.113,.316),'f84920',.038,glow=.981)
    for sign in (-1,1):
        b.box((0,.658*sign,.608),(2.266,.131,.602),PLUM,.02)
        b.box((sign*1.126,0,.625),(.164,1.411,.696),LACQUER,.026)
        for h in (.389,.873):
            b.box((0,.709*sign,h),(2.463,.107,.119),GOLD,.027)
            b.box((1.184*sign,0,h),(.107,1.382,.119),GOLD,.019)
        for x in (.797,1.148):
            b.box((x*sign,0,.616),(.106,1.574,.698),BRASS,.013)
            for z in (.421,.592,.782):
                b.facade((x*sign,-.81,z),.042,.063,LIGHT,7)
        with b.at((sign*1.279,0,.624),(0,pi/2,0)):
            b.hoop(ZERO,.19,.05,GOLD,14)
    with b.at((0,-.768,.536),(pi/2,0,0)):
        sun(b,ZERO,.597,False,GOLD)
        b.hoop((0,.11,.064),.194,.049,BRASS,12)
    for i in range(15):
        x=(i%5-2)*.377
        y=(i//5-1)*.299
        b.disk((x,y,.871+.039*sin(i*3.539)),.167,.067,GOLD,11,.016)
    b=Batch('BloodLid',root,(0,.651,.933))
    b.box((0,-.649,.091),(2.418,1.466,.209),LACQUER,.054)
    b.box((0,-.649,.253),(2.272,1.335,.246),BRASS,.081)
    b.box((0,-.649,.417),(2.147,1.146,.161),PLUM,.047)
    for sign in [-1,1]:
        b.box((.821*sign,-.649,.334),(.121,1.44,.417),GOLD,.031)
        b.box((0,-.649+.706*sign,.12),(2.434,.089,.131),GOLD,.019)
        b.rod((sign*.132,-.761,.526),(sign*.638,-.697,.516),.056,BRASS,6,r2=.021)
    b.disk((0,-.649,.497),.322,.106,GOLD,12,.023)
    b.ball((0,-.649,.599),(.263,.261,.172),'e32417',11,6,glow=.8)
    # The hasp hangs from the lid, not the lower box.
    b.box((0,-1.429,-.086),(.287,.127,.419),BRASS,.046)
    b.facade((0,-1.516,-.108),.117,.054,FIRE,8,glow=.941)
    return root


def remembrance():
    root=Group('Testament')
    b=Batch('Plinth',root)
    for level,r,depth,c in [(.132,.938,.25,BRICK),(.27,.836,.131,SEAM),(.48,.659,.32,STEEL),(.68,.724,.151,GOLD)]:
        b.disk((0,0,level),r,depth,c,8,.037)
    b.hoop((0,0,.418),.678,.038,JASPER,16)
    b.hoop((0,0,.762),.677,.029,SEA,16,6,glow=.896)
    for j,a in enumerate(ring(12)):
        with b.at(xy(a,.598,.779),(.423+.128*sin(j*4.717),0,a+pi/2)):
            b.plate([(-.116,0),(0,-.19),(.133,0),(.127,.056),(0,.707),(-.113,.067)],-.038,.027,WHITE if j%2 else PAPER)
    with b.at((.497,-.493,.802),(.786,0,.61)):
        petals(b,ZERO,.308,RED)
    letter=Group('PaperBird',root,(0,0,1.541))
    b=Batch('Envelope',letter)
    with b.at(rot=(pi/2,0,0)):
        b.box(ZERO,(1.437,.851,.086),PAPER,.026)
        for sign in [-1,1]:
            b.rod((0,-.032,.046),(sign*.679,-.396,.046),.012,REED,5)
        b.plate([(-.688,-.394),(.688,-.394),(0,.083)],.051,.078,MILK)
        for sign in (-1,1):b.box((sign*.594,-.163,.079),(.017,.247,.009),LACQUER)
    flap=Batch('GummedFlap',letter,(0,-.068,.411))
    with flap.at(rot=(pi/2,0,0)):
        flap.plate([(-.704,0),(0,-.577),(.704,0)],-.026,.051,WHITE)
        flap.disk((0,-.483,.062),.144,.063,RED,14,.019)
        flap.disk((0,-.483,.102),.062,.057,GOLD,7)
    b=Batch('Script',letter,(0,-.044,-.204))
    with b.at(rot=(pi/2,0,0)):
        b.box((0,0,0),(1.163,.699,.024),MILK,.007)
        for j in range(8):
            x=.471-j*.139
            for i in range(3+(j*153)%4):
                b.box((x,.233-i*.077,.016),(.037+.017*sin(j*i),.043,.01),BLUE if j!=7 else LACQUER)
    for sign in (-1,1):
        b=Batch('Crease'+('L' if sign<0 else 'R'),letter,(.666*sign,.007,0))
        with b.at(rot=(0,0,0 if sign>0 else pi)):
            b.plate([(-.182,0),(.493,-.247),(1.233,.476),(.396,.248)],-.033,.026,WHITE)
            b.plate([(.146,.013),(.55,-.023),(1.25,.484)],.028,.041,BLUE)
            b.plate([(.833,.329),(1.248,.48),(.889,.251)],.047,.061,RED)
    return root


def engraving():
    root=Group('Engraving')
    b=Batch('Soapstone',root)
    for z,w,d,h,c in [(.123,2.832,1.591,.236,BRICK),(.316,2.49,1.318,.214,REED),
                       (.448,2.308,1.236,.163,SLATE),(1.593,1.826,.865,2.281,DARK),
                       (2.714,2.064,1.122,.204,SEAM),(2.928,2.271,1.337,.289,STEEL)]:
        b.box((0,0,z),(w,d,h),c,.061)
    b.turn((0,0,3.034),[(-.036,.553),(.154,.33),(.276,.223)],BRICK,8)
    b.ball((0,0,3.389),.226,LIGHT,10,6,glow=.45)
    with b.at((0,-.46,1.593),(pi/2,0,0)):
        b.box(ZERO,(1.37,1.912,.113),BRICK,.026)
        for sign in [-1,1]:
            b.box((.657*sign,0,.052),(.059,1.939,.069),SEAM,.015)
            b.box((0,.932*sign,.052),(1.329,.047,.069),SEAM,.012)
        sun(b,(0,.536,.071),.357,False,BRASS)
        b.box((0,.598,.085),(.87,.019,.027),LIGHT)
    for sign in [-1,1]:
        b.rod((sign*.77,-.446,2.547),(sign*.77,-.447,.681),.051,SEAM,7)
        chain(b,(sign*1.038,-.29,2.906),1.981,.094)
        b.rod((sign*1.031,-.406,.65),(sign*1.031,-.397,.956),.034,RED,7,r2=.081)
        for j in range(3):
            x=sign*(.878-.231*j)
            h=.216+sin(j*9+sign)*.08
            b.disk((x,-.707,.291+h/2),.091,h,BONE,9)
            b.ball((x,-.707,.343+h),(.044,.045,.092),YELLOW,7,5,glow=1)
    for j in range(2):
        b=Batch('NameStrip'+str(j),root,((.243 if j==0 else -.243),-.47,1.481))
        with b.at(rot=(pi/2,0,0)):
            b.box((0,0,.117),(.287,1.259,.063),METAL,.016)
            for i in range(5):
                y=.453-i*.224
                b.box((.013,y,.173),(.014,.144,.025),LIGHT,glow=.52)
                for k in (-1,1):
                    b.box((.013*k,y+.044*k,.159),(.113+.032*sin(i*17+j+k),.023,.036),GOLD,glow=.611)
            b.disk((0,-.533,.163),.064,.033,RED,8)
    with b.at((-.937,-.702,.231),(1.028,0,-.56)):petals(b,ZERO,.268,PAPER)
    return root



def looking_glass():
    """The mirror opens along nine separate faults, with a traveller behind it."""
    root = Group('Palimpsest')
    b = Batch('Reliquary', root)
    jewel = 'e42574'
    near = 'f285ae'
    # Sculta Z-up, face the open door toward -Y. Turning leaves are authored
    # about an offset hub. They never intersect the silhouette before parting.
    for z, d, c in [(.12,.22,BRICK),(.258,.107,SEAM),(.44,.253,SLATE),(.619,.143,BRASS)]:
        b.disk((0,0,z),2.247-z*1.115,d,c,16)
    for side in (-1,1):
        x=side*2.741
        b.turn((x,0,0),[(0,.762),(.198,.74),(.41,.502),(.575,.501),
               (1.232,.346),(3.67,.234),(4.236,.492),(4.391,.433),(4.671,.134)],DARK,8)
        for z,r in [(.374,.607),(.675,.477),(2.491,.336),(4.02,.46),(4.262,.542)]:
            b.disk((x,0,z),r,.106,SEAM,8)
        b.rod((x,0,3.14),(x,0,5.818),.124,BRASS,7,r2=.017)
        b.rod((x,0,4.434),(x*.681,0,5.062),.126,GOLD,8)
        b.rod((x*.921,0,4.484),(x*1.464,0,4.976),.084,GOLD,8)
        chain(b,(x*1.37,.016,4.882),1.164,.068)
        lamp(b,(x*1.37,.016,3.454),1.397,.134)
        for j in range(6):
            a=j*.741
            h=1.071-j*.123
            xj=x+cos(a)*.686
            b.disk((xj,sin(a)*.653,.5*h),.094,h,BONE,7)
            b.ball((xj,sin(a)*.653,.049+h),(.052,.051,.122),YELLOW,7,5,glow=.94)
    hub=(0,0,2.631)
    with b.at(hub,(pi/2,0,0)):
        b.hoop(ZERO,2.417,.239,SLATE,64)
        for z,r,t,c in [(.203,2.424,.096,SEAM),(.217,2.255,.043,GOLD),
                         (.193,2.567,.057,GOLD),(.03,2.954,.028,SEAM),(-.13,2.138,.073,PLUM)]:
            b.hoop((0,0,z),r,t,c,64,6)
        for k,a in enumerate(ring(24)):
            with b.at(rot=(0,0,a)):
                b.plate([(-.159,2.507),(0,2.955+.293*(k%3==0)),(.159,2.507),(0,2.431)],-.053,.078,BRASS)
                b.ball((0,2.755,.107),(.038,.074,.044),near,7,4,glow=.79)
                b.ball((0,2.416,.288),.056,BRASS,7,4)
        for side in (-1,1):
            b.tube([(side*1.411,2.029,.162),(side*1.037,2.556,.322),
                    (side*.931,3.011,.366),(side*.563,3.426,.321),(0,3.676,.211)],.103,GOLD)
        petals(b,(0,2.637,.367),.451,PLUM,9)
        b.ball((0,2.641,.653),.172,near,12,6,glow=.972)
    b=Batch('Inscriptions',root,hub)
    with b.at(rot=(pi/2,0,0)):
        for k,a in enumerate(ring(15)):
            with b.at(rot=(0,0,a)):
                b.hoop((0,2.051,0),.127,.028,BRASS,12)
                b.box((0,2.111,.035),(.035,.314,.062),near,glow=.872)
    d=Random(673)
    count=11
    rays=[(j+.457*d.random())*2*pi/count for j in range(count)]
    shades=['6e3055','493867','8a3f68','453a67','345276','42547c']
    for j,a in enumerate(rays):
        b=Batch('Sliver'+str(j),root,hub)
        a2=rays[(j+1)%count] if j+1<count else rays[0]+2*pi
        pts=[(2.147*cos(a+(a2-a)*q/5),2.147*sin(a+(a2-a)*q/5)) for q in range(6)]
        with b.at(rot=(pi/2,0,0)):
            b.plate([(.029,.161),*pts],-.036,.016,shades[j%6],glow=.176)
            b.rod((.031,.169,.034),(*pts[0],.034),.021,near,6,glow=.71)
            b.rod((.861*pts[0][0],.861*pts[0][1],.031),(*pts[3],.029),.018,SEAM,5)
            for i in range(3):
                r=d.uniform(.968,1.925)
                v=a+(a2-a)*d.random()
                b.ball((r*cos(v),r*sin(v),.05),d.uniform(.013,.032),LIGHT,6,4,glow=.841)
    return root
