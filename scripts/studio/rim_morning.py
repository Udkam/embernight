"""The old year's performance and the first shoots one street over."""
from lacquer_actors import *
from rim_water import FERN,MINT,LIME
POME='a21c23';BLOSSOM='ffa8b0';PITH='fff0c4';MOSS='315447'
def fringe(b,p,col,length=.39):
    x,y,z=p
    for j in [-1,0,1]:
        b.rod((x+.087*j,y,z),(x+.156*j,y-.04,z-length+.062*abs(j)),.064,col,6,.022)
    b.ball(p,.079,GOLD,9,5)
def portable(chief):
    r=Group('Clapper' if chief else 'Firecoat')
    b=Batch(r.name+'Body',r,(0,0,.74 if chief else .496))
    b.turn(ZERO,[(-.372,.319),(-.217,.411),(.214,.322),(.362,.285)],POME if chief else RED,9)
    for z,w in [(-.32,.381),(.232,.375)]:band(b,(0,0,z),w,.068,GOLD,9)
    if chief:
        b.rod((-.531,.126,.107),(.531,.126,.107),.059,BRASS)
        b.facade((0,-.312,-.028),.354,.369,WOOD,16)
        b.facade((0,-.506,-.028),.322,.031,CHALK,16)
        for a in ring(10):gem(b,(.292*cos(a),-.524,.292*sin(a)-.028),.026,SUN)
    else:
        for j in [-1,0,1]:
            with b.at((j*.19,.213,.312),(.197,.379*j,0)):
                b.disk(ZERO,.091,.729,CIN,7)
                band(b,(0,0,.35),.112,.09,GOLD,7)
                b.rod((0,0,.39),(0,.091,.491),.017,INK,6)
                gem(b,(0,.092,.518),.042,FLAME)
    h=Batch(r.name+'Head',b.node,(0,-.074,.397))
    visor(h,ZERO,.261 if chief else .21,INK if chief else WHITE,CIN,SUN)
    if chief:
        band(h,(0,0,.211),.409,.084,INK,10)
        h.ball((0,0,.224),(.318,.349,.199),BLUE,11,6)
        h.disk((0,0,.476),.074,.231,GOLD,8)
        fringe(h,(.213,-.04,.149),POME)
    else:
        h.rod((0,0,.128),(.049,0,.619),.036,POME,7)
        h.ball((.049,0,.661),(.142,.123,.181),FLAME,8,6,glow=.591)
    for i,k in pair():
        leg=Batch(r.name+'Leg'+k,b.node,(i*.172,0,-.219))
        z=-.401 if chief else -.159
        leg.rod(ZERO,(0,.056,z),.081,BLUE,7)
        leg.box((0,-.04,z-.021),(.184,.318,.128),INK,.031)
        arm=Batch(r.name+'Arm'+k,b.node,(i*.311,0,.141))
        arm.rod(ZERO,(i*.147,-.312,-.086),.093,CIN,7)
        if chief:
            arm.rod((i*.171,-.29,-.25),(i*.088,-.493,.314),.044,BRASS,7)
            arm.ball((i*.088,-.493,.314),.098,WHITE,8,6)
        else:
            arm.ball((i*.135,-.301,-.114),.112,INK,9,6)
            fringe(arm,(i*.157,-.259,-.122),GOLD,.272)
    return r

def year():
    r=Group('YearLion')
    b=Batch(r.name+'Body',r,(0,.074,.963))
    # Layered cloth with a front shoulder seam and a separate rear
    # fold, following two operators rather than drawing stripes on a ball.
    b.ball((0,.059,-.017),(.562,.787,.393),'622635',14,8)
    front=Batch('YearLionFrontCloth86',b.node,(0,-.223,.127))
    front.ball((0,-.04,.021),(.641,.501,.405),POME,20,9)
    rear=Batch('YearLionRearCloth86',b.node,(0,.372,.076))
    rear.ball((0,.083,.083),(.596,.557,.413),'8b3035',20,9)
    for part,pairs in ((front,[(-.129,.607,WHITE),(.092,.608,'c98b46')]),
                       (rear,[(-.117,.571,'ba643d'),(.137,.584,'e4bd85'),(.326,.505,'923b3d')])):
        for y,radius,col in pairs:
            with part.at((0,y,-.075),(pi/2,0,0),(1,.977,1)):
                part.sector(ZERO,radius-.077,radius,-.21,pi+.255,-.038,.044,col,20)
        for i in (-1,1):
            # Observable scarf folds end where cloth is tied; no new
            # costume prop is collision or a world-ready projectile.
            for j in range(3):
                y=-.181+.149*j
                points=[(i*.474,y,-.113),(i*.576,y+.019,-.208-.027*j),
                        (i*.621,y+.047,-.34+.033*j),(i*.599,y+.109,-.145-.014*j)]
                part.plate([(x,k) for x,k,z in points],-.297+j*.039,-.269+j*.039,
                           ['7b3d41','af6150','915048'][j])
            part.rod((i*.391,-.274,.196),(i*.551,.201,.103),.013,'c98e58',6)
    h=Batch(r.name+'Head',b.node,(0,-.566,.474))
    h.ball(ZERO,(.841,.685,.68),RED)
    h.ball((0,-.646,-.156),(.676,.329,.31),GOLD)
    h.ball((0,-.874,-.113),(.45,.198,.177),INK)
    h.rod((0,0,.54),(0,.124,1.254),.191,GOLD,11,.021)
    h.facade((0,-.417,.556),.259,.099,BRASS,16)
    h.facade((0,-.505,.556),.207,.097,ICE,12,glow=.222)
    gem(h,(0,-.586,.556),.127,SUN)
    jaw=Batch(r.name+'Jaw',h.node,(0,-.321,-.291))
    jaw.ball((0,-.315,-.211),(.76,.461,.237),RED)
    jaw.ball((0,-.392,-.112),(.662,.424,.173),COAL)
    for j in range(-3,4):
        jaw.box((j*.137,-.727+.019*j*j,-.069),(.122,.107,.178),PITH,.032)
        fringe(jaw,(j*.178,-.536+.018*j*j,-.374),WHITE,.476-.041*abs(j))
    for i,k in pair():
        z=.22
        for y,rad,col in [(-.466,.421,WHITE),(-.56,.343,GOLD),(-.64,.287,INK),(-.71,.192,WHITE),(-.747,.141,INK)]:
            h.facade((i*.433,y,z),rad,.111,col,17)
        gem(h,(i*.479,-.816,.259),.059,WHITE)
        for j in range(5):
            u=j/4
            h.ball((i*(.141+.721*u),-.479,.493+sin(u*pi)*.263),(.16,.144,.183),WHITE,9,5)
        for j in range(4):
            h.ball((i*(.708+.041*sin(j)),-.341,-.28+j*.15),(.213,.157,.141),PITH,9,5)
        h.rod((i*.527,0,.437),(i*.949,.073,.79),.214,RED,8,.064)
        h.rod((i*.641,0,.551),(i*.967,.073,.817),.163,GOLD,8,.097)
        for name,y in [('Arm',-.414),('Leg',.517)]:
            a=Batch(r.name+name+k,b.node,(i*.422,y,-.126))
            a.rod(ZERO,(0,-.038,-.733),.189,COAL,8,.146)
            for z in [-.237,-.459]:band(a,(0,0,z),.224,.086,WHITE,11)
            a.box((0,-.106,-.68),(.414,.512,.251),GOLD,.064)
            for j in [-1,0,1]:a.ball((j*.126,-.339,-.694),.084,PAPER,8,6)
    tail=Batch(r.name+'Tail',b.node,(0,.853,.122))
    for j in range(4):tail.ball((0,j*.116,.056+j*.123),(.251,.176,.157),[CIN,WHITE,RED,GOLD][j],10,6)
    return r

def bloom(b,p,s,c=BLOSSOM,inner=SUN,n=6):
    with b.at(p,scale=(s,s,s)):
        for j,a in enumerate(ring(n)):
            with b.at(xy(a,.554,.042*cos(j*2.26)),(.071,-.329,a)):
                b.ball(ZERO,(.53,.246,.104),c,9,6)
        b.ball((0,0,.084),(.324,.324,.143),inner,10,6)
        for a in ring(6):gem(b,xy(a,.216,.196),.051,PITH)
def sprout():
    r=Group('Seedling')
    b=Batch(r.name+'Body',r,(0,0,.032))
    b.ball(ZERO,(.281,.267,.376),MOSS)
    b.turn((0,0,-.226),[(-.297,.019),(0,.232),(.114,.251)],GOLD,9)
    for i,k in pair():
        gem(b,(i*.097,-.251,-.041),.044,LIME)
        a=Batch(r.name+'Arm'+k,b.node,(i*.16,.041,-.066))
        a.rod(ZERO,(i*.252,-.184,.237),.063,MINT,7,.029)
        a.ball((i*.25,-.188,.234),(.117,.161,.114),FERN,8,5)
    o=Batch(r.name+'Orbit',b.node,(0,0,.294))
    bloom(o,ZERO,.58,PITH,FLAME,7)
    return r
def mantis():
    r=Group('Mantis')
    b=Batch(r.name+'Body',r,(0,.092,.733))
    b.rod((0,.288,-.437),(0,-.196,.366),.171,FERN,9,.122)
    b.ball((0,.336,-.274),(.261,.433,.193),MOSS)
    h=Batch(r.name+'Head',b.node,(0,-.219,.427))
    h.loft([[(-.259,-.087,.151),(.259,-.087,.151),(0,-.144,-.188)],
            [(-.178,.132,.144),(.178,.132,.144),(0,.131,-.111)]],MINT)
    for i,k in pair():
        gem(h,(i*.196,-.101,.089),.091,SUN)
        h.rod((i*.111,0,.117),(i*.251,.04,.481),.019,INK,6,.008)
        leg=Batch(r.name+'Leg'+k,b.node,(i*.096,.102,-.233))
        for j in [1,-1]:
            leg.rod((0,j*.132,0),(i*.367,j*.252,.151),.056,FERN,6)
            leg.rod((i*.367,j*.252,.151),(i*.53,j*.477,-.419),.052,MOSS,7,.026)
        a=Batch(r.name+'Arm'+k,b.node,(i*.124,-.123,.177))
        a.rod(ZERO,(i*.337,-.273,.187),.081,FERN,8,.059)
        a.rod((i*.337,-.273,.187),(i*.527,-.477,.677),.119,LIME,7,.056)
        a.rod((i*.527,-.477,.677),(i*.416,-.713,-.039),.063,PITH,6,.011)
        w=Batch(r.name+'Wing'+k,b.node,(i*.061,.032,-.093))
        w.rod(ZERO,(i*.186,.841,-.226),.123,MINT,6,.041)
    return r
def gardener():
    r=Group('Orchardist')
    b=Batch(r.name+'Body',r,(0,0,.963))
    b.turn(ZERO,[(-.917,.261),(-.639,.606),(-.242,.533),(.121,.339),(.519,.431)],MOSS,11)
    for a in ring(11):
        with b.at(xy(a,.411,-.183),(.047,.467,a)):
            b.ball((.134,0,-.237),(.316,.163,.663),FERN if a<pi else MINT,9,5)
            b.rod((.14,0,-.721),(.218,0,.142),.024,LIME,6)
    h=Batch(r.name+'Head',b.node,(0,-.071,.656))
    visor(h,ZERO,.313,PITH,MOSS,BLOSSOM)
    for i,k in pair():
        for j in range(3):
            base=(i*.151,.071,.14)
            point=(i*(.33+.414*j),.062+.062*j,.987-.157*j)
            h.rod(base,point,.069,WOOD,8,.014)
            bloom(h,point,.298-.034*j,PITH if j==1 else BLOSSOM,FLAME,5)
        a=Batch(r.name+'Arm'+k,b.node,(i*.333,-.035,.356))
        a.rod(ZERO,(i*.488,-.347,-.348),.135,MOSS,7,.072)
        a.rod((i*.488,-.347,-.348),(i*.743,-.591,-.292),.072,WOOD,8,.044)
        for j in [-1,1]:
            a.rod((i*.681,-.509,-.306),(i*.96,-.676,-.32+j*.131),.033,MINT,6,.017)
        if i<0:bloom(a,(-.753,-.599,-.217),.344,PITH)
        else:
            a.rod((.72,-.596,-1.159),(.697,-.57,1.461),.063,WOOD,7,.038)
            a.rod((.695,-.568,.914),(1.049,-.424,1.263),.042,WOOD,7,.016)
            bloom(a,(1.049,-.424,1.263),.248)
        w=Batch(r.name+'Wing'+k,b.node,(i*.261,.287,.223))
        for j in range(3):
            with w.at((i*(.247+.192*j),.14,.096+.202*j),(0,i*(.417+.251*j),0)):
                w.ball(ZERO,(.221,.087,.69),BLOSSOM if j%2 else PINK,12,6)
    return r

def models():return [portable(False),portable(True),year(),mantis(),sprout(),gardener()]
