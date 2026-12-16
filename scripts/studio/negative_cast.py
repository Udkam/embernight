"""After-hours darkroom. -Y is the front of the subject. The mechanisms
share actual lens/shutter tooling but not a chassis or a movement skeleton.
"""
from lacquer_actors import *
BLACK='151524'; LAC='50253c'; BRONZE='9a5837'; VARNISH='c67133'
FILM='432339'; NEGATIVE='223781'; JADEGLASS='2fe1d4'; SILVER='cce7df'

def lens(body,p,k,tint=JADEGLASS):
    with body.at(p,scale=(k,k,k)):
        for y,w,col in [(0,.256,BLACK),(-.053,.232,GOLD),(-.091,.214,BLACK),(-.106,.186,BRASS),(-.124,.164,NEGATIVE)]:
            body.facade((0,y,0),w,.041,col,14)
        body.ball((0,-.143,0),(.149,.081,.149),tint,13,8,glow=.36)
        body.facade((0,-.211,0),.071,.024,BLACK,12)
        gem(body,(-.042,-.232,.056),.041,WHITE)
        for n in range(3):body.box((.211,-.112,-.058+n*.049),(.068,.021,.013),WHITE)
def spool(b,r=1):
    with b.at(ZERO,scale=(r,r,r)):
        b.facade(ZERO,.362,.174,BLACK,18)
        b.facade((0,-.087,0),.375,.068,BRASS,18)
        b.facade((0,-.122,0),.331,.039,PAPER,18)
        for a in ring(5):
            x,z=.192*cos(a),.192*sin(a)
            b.facade((x,-.148,z),.097,.023,BLACK,9)
            b.facade((x,-.165,z),.059,.021,FILM,9)
        b.facade((0,-.168,0),.092,.047,VARNISH,10)
        gem(b,(0,-.188,0),.05,JADEGLASS)
def shutter(head,name,w):
    iris=Batch(name+'Aperture',head.node,(0,-w*.506,.009))
    with iris.at(ZERO,scale=(w,w,w)):
        for i,a in enumerate(ring(8)):
            with iris.at((0,0,0),(pi/2,a,0)):
                iris.plate([(.07,.109),(.229,-.007),(.303,.022),(.173,.154),(.112,.17)],
                     -.027,-.011,SILVER if i%2 else BRASS)
def print_hare():
    r=Group('Pinhole')
    b=Batch(r.name+'Body',r,(0,0,.509))
    b.ball((0,.025,-.04),(.326,.416,.332),SILVER,10,7)
    band(b,(0,0,.149),.326,.117,LAC,12)
    b.ball((0,.382,.013),.19,WHITE,10,6)
    h=Batch(r.name+'Head',b.node,(0,-.167,.33))
    h.box(ZERO,(.762,.52,.527),VARNISH,.087)
    h.box((0,-.212,.015),(.783,.183,.461),PAPER,.053)
    lens(h,(0,-.303,0),.932)
    shutter(h,r.name,.943)
    for side,k in pair():
        leg=Batch(r.name+'Leg'+k,b.node,(side*.217,.112,-.198))
        leg.ball((0,.07,-.026),(.193,.223,.237),BRASS,9,5)
        leg.box((0,-.118,-.217),(.156,.338,.14),BLACK,.03)
        leg.box((0,-.241,-.227),(.182,.174,.113),GOLD,.021)
        b.ball((side*.251,-.244,-.037),(.116,.159,.168),PAPER,8,5)
        ear=Batch(r.name+'Ear'+k,h.node,(side*.215,.026,.204))
        with ear.at(ZERO,(.142,side*.231,0)):
            ear.rod(ZERO,(0,0,.32),.042,BRONZE,6)
            ear.box((0,0,.447),(.224,.109,.598),BLACK,.047)
            ear.box((0,-.056,.453),(.153,.051,.51),RED,.021)
            for j in range(4):
                ear.box((0,-.09,.237+j*.143),(.122,.029,.079),WHITE,.006,glow=.243)
            ear.disk((0,0,.759),.093,.051,GOLD,8)
        h.facade((side*.309,-.319,.077),.049,.053,FILM,7)
        gem(h,(side*.309,-.348,.077),.024,LIGHT)
    return r
def rewind():
    r=Group('Reelrunner')
    b=Batch(r.name+'Body',r,(0,0,.442))
    b.box((0,0,.068),(.921,1.013,.38),FILM,.067)
    b.box((0,0,.213),(.948,.983,.077),BRASS,.027)
    h=Batch(r.name+'Head',b.node,(0,-.473,.139))
    h.box(ZERO,(.713,.323,.363),BLACK,.044)
    for side,k in pair():
        lens(h,(side*.177,-.171,.03),.556,LIGHT)
        drum=Batch(r.name+'Spindle'+k,b.node,(side*.362,-.026,.514));spool(drum,.94)
        b.rod((side*.351,-.026,.339),(side*.351,.12,.039),.079,COAL,7)
        b.facade((side*.329,-.418,.159),.081,.061,GOLD,10)
        for n,z in enumerate([-.29,.11,.422]):
            leg=Batch(r.name+['Leg','Foot','Toe'][n]+k,b.node,(side*.351,z,0))
            leg.rod(ZERO,(side*.265,-.099,.084),.084,BRASS,7,.066)
            leg.rod((side*.265,-.099,.084),(side*.465,-.177,-.351),.091,NEGATIVE,7,.032)
            leg.ball((side*.465,-.177,-.358),(.074,.112,.058),COPPER,7,5)
        jaw=Batch(r.name+'Jaw'+k,h.node,(side*.232,-.138,-.047))
        jaw.rod(ZERO,(side*.172,-.198,-.083),.064,GOLD,7,.102)
        jaw.rod((side*.172,-.198,-.083),(-side*.104,-.448,-.148),.096,SILVER,6,.019)
    # Film feeds through three individually sprung segments.
    p=b.node
    for q in range(3):
        part=Batch(r.name+'Strip'+str(q),p,(0,.446 if not q else .321,.082 if not q else 0));p=part.node
        part.box((0,.157,0),(.477,.355,.041),BLACK)
        part.box((0,.149,.028),(.292,.28,.017),LAC if q%2 else NEGATIVE)
        for j in (-1,1):
            for v in range(3):part.box((j*.19,.059+.095*v,.026),(.048,.048,.027),PAPER)
    return r

def photographer():
    r=Group('Apparitor')
    b=Batch(r.name+'Body',r,(0,0,1.137))
    # Articulated brass tripod in pressed wool. No human face under the cloth.
    b.turn((0,0,0),[(-.624,.477),(-.538,.5),(-.339,.302),(.297,.384),(.601,.582)],BLACK,12)
    for z,w in [(-.544,.53),(-.422,.42),(.001,.379),(.519,.547)]:
        band(b,(0,0,z),w,.072,BRASS,12)
    for i,a in enumerate(ring(9)):
        with b.at(ZERO,(0,0,a)):
            b.plate([(-.204,-.343),(.204,-.343),(.344,-.673),(.219,-.947),(-.311,-.786)],
                     -.548,-.461,NEGATIVE if i%3 else LAC)
            b.rod((0,-.486,-.483),(0,-.817,-.792),.061,BRONZE,7,.021)
    for side,k in pair():
        leg=Batch(r.name+'Leg'+k,b.node,(side*.223,-.251,-.32))
        leg.rod(ZERO,(side*.407,-.296,-.711),.094,GOLD,8,.057)
        leg.rod((side*.201,-.157,-.331),(side*.442,-.333,-.772),.093,BLACK,7,.033)
        leg.ball((side*.449,-.322,-.73),(.129,.193,.091),BRASS,8,5)
        arm=Batch(r.name+'Arm'+k,b.node,(side*.417,-.086,.312))
        arm.rod(ZERO,(side*.436,-.087,-.268),.108,BRONZE,9)
        arm.ball((side*.446,-.091,-.269),.168,COAL,9,6)
        arm.rod((side*.446,-.091,-.269),(side*.571,-.618,-.137),.088,PAPER,7)
        arm.ball((side*.583,-.616,-.131),.133,GOLD,9,5)
        if side<0:
            bulb=Batch(r.name+'Bulb',arm.node,(-.612,-.624,-.099))
            bulb.rod(ZERO,(-.174,0,.928),.053,BRASS,7)
            bulb.ball((-.177,0,1.019),(.237,.153,.218),INK,9,6)
            bulb.facade((-.172,-.181,1.017),.257,.094,SILVER,10)
            gem(bulb,(-.171,-.25,1.019),.164,LIGHT)
            for a in ring(7):gem(bulb,(-.171+.232*cos(a),-.24,1.019+.232*sin(a)),.03,SEA)
        else:
            slider=Batch(r.name+'Rake',arm.node,(.603,-.607,-.127))
            slider.rod((0,.222,0),(.259,-.687,.18),.054,GOLD,8)
            with slider.at((.212,-.712,.197),(pi/2-.35,.231,.055)):
                slider.plate([(-.168,.037),(.09,-.318),(.163,.227),(.071,.821),(-.126,.471)],-.066,.041,SILVER)
                slider.rod((.076,-.317,0),(.069,.811,0),.035,RED)
    b.rod((0,.229,-.31),(0,.687,-1.095),.077,BRASS,8)
    b.ball((0,.681,-1.058),(.147,.151,.076),DARK,7,5)
    h=Batch(r.name+'Head',b.node,(0,-.112,.719))
    h.box((0,.068,0),(1.137,.836,.878),BLACK,.09)
    for j in range(4):
        v=1-j*.043
        h.box((0,.098-.132*j,.016),(1.16*v,.244,.916*v),BRASS if j==0 else BLACK,.058)
    bellows=Batch(r.name+'Bellows',h.node,(0,-.404,.044))
    for n in range(4):
        bellows.box((0,-.082*n,0),(.894-.074*n,.062,.776-.054*n),LAC if n%2 else BRONZE,.019)
    lens(bellows,(0,-.298,0),1.416)
    iris=Batch(r.name+'Aperture',bellows.node,(0,-.572,0))
    for a in ring(7):
        with iris.at((.316*cos(a),0,.316*sin(a)),(pi/2,-a,0)):
            iris.plate([(-.127,-.058),(.094,-.047),(.19,.087),(-.091,.055)],-.023,.023,GOLD)
    for side,k in pair():
        support=Batch(r.name+'Hood'+k,h.node,(side*.549,.064,.241))
        with support.at(ZERO,(.219,side*-.192,0)):
            support.box((0,.48,-.539),(.126,1.472,1.352),NEGATIVE,.05)
            for j in range(4):
                y=-.234+.418*j
                support.rod((0,y,-1.19),(side*.082,y+.143,-1.421),.076,BRASS,7,.023)
            support.box((side*.067,.481,-.42),(.047,1.417,.062),GOLD)
        reel=Batch(r.name+'Spindle'+k,h.node,(side*.306,.097,.653))
        spool(reel,.881)
        h.facade((side*.48,-.382,.321),.089,.093,BRASS,8)
        gem(h,(side*.491,-.45,.323),.044,RED)
    h.box((0,.43,.366),(1.162,.68,.147),NEGATIVE,.058)
    return r

def models():
    return [print_hare(),rewind(),photographer()]
