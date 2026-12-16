"""The drowned procession. Local -Y is forward; glTF +Z is forward.
Character parts have rigid anatomical pivots rather than sprite billboards.
Glazing marks the vulnerable face, vermilion layers telegraph the second stance.
"""
from pottery import *
PAPER='eeddb9';SOOT='19222c';JADE='548078';CIN='c82818';EMERALD='9ae1be'
PINK='d04f75';VELVET='571635';IRIS='855f95';AZURE='60afd8';ICE='def6fc';CERULEAN='204f94'
SALT='c0d4d1';CHALK='f3f1df';PLUM='633857';FLAME='fc8636';IRON='324450';NIGHT='282342'
SUN='f9cf6e';TIN='98abaa';REED='a28d5f';BONE='f3c57e';PEARL='fff4db'
def pair():
    yield -1,'L'
    yield 1,'R'
def gem(b,p,r=.06,c=LIGHT):
    b.ball(p,(r,r*.74,r),c,10,6,glow=.86)
def band(b,p,r,h,c=GOLD,n=16):
    b.disk(p,r,h,c,n,bevel=.016)
def profile(b,p,w=1,trim=GOLD,body=PATINA):
    with b.at(p,scale=(w,w,w)):
        b.turn(ZERO,[(-.51,.53),(-.41,.47),(-.31,.44),(.22,.38),(.36,.31),(.41,.11)],body,18)
        for z,r in [(-.492,.545),(-.376,.487),(.17,.41),(.37,.277)]:
            band(b,(0,0,z),r,.044,trim)
        for a in ring(8):
            b.rod(xy(a,.436,-.29),xy(a,.388,.13),.015,trim,6)
            gem(b,xy(a,.419,-.077),.042)
        b.ball((0,0,-.585),.119,trim,10,6)
        with b.at((0,0,.515),(pi/2,0,0)):
            b.hoop(ZERO,.123,.044,trim,12,5)
def visor(b,p,r=.25,c=PAPER,trim=INK,lum=LIGHT):
    with b.at(p,scale=(r,r,r)):
        b.ball(ZERO,(1,.82,1),c,12,7)
        b.ball((0,-.65,-.04),(.91,.29,.379),trim,12,6)
        for i,k in pair():
            gem(b,(i*.383,-.889,.019),.137,lum)
            b.rod((i*.07,-.82,.208),(i*.869,-.591,.54),.08,trim,6,.023)
        b.rod((0,-.941,.153),(0,-.967,-.571),.113,GOLD,5,.014)
def gear(b,p,r,t,n=12,col=BRASS,face=0):
    with b.at(p,(pi/2*face,0,0)):
        b.sector(ZERO,r*.71,r,0,tau,-t*.5,t*.5,col,22)
        for a in ring(n):
            with b.at(xy(a,r), (0,0,a)):
                b.box(ZERO,(r*.235,r*.246,t),col)
        for a in ring(4):
            b.rod(ZERO,xy(a,r*.825),r*.067,col,6)
        b.disk(ZERO,r*.213,t*1.39,GOLD,10)
def quill(b,x=0,y=0,scale=1):
    with b.at((x,y,0),(-.45,-.17,.19),(scale,scale,scale)):
        b.turn(ZERO,[(-1.87,.013),(-1.42,.153),(-1.24,.158),(-1.18,.112)],SOOT,12)
        b.turn(ZERO,[(-1.47,.133),(-1.26,.166),(-1.05,.121)],PAPER,12)
        b.rod((0,0,-1.1),(0,0,1.56),.093,'975133',12,.062)
        for z in [-1.09,-.97,.65,1.36]: band(b,(0,0,z),.118,.077)
        b.ball((0,0,1.496),(.093,.093,.179),CIN,10,5)
        b.rod((0,0,1.46),(.34,.02,.906),.022,RED,6)
        b.rod((.34,.02,.906),(.394,-.04,.51),.04,RED,6,.086)
def scroll(b,p=(0,0,0),length=1.18):
    with b.at(p):
        b.rod((0,0,-length*.5),(0,0,length*.5),.13,PAPER,12)
        for i,k in pair():
            band(b,(0,0,length*.48*i),.166,.051,SOOT,12)
            band(b,(0,0,(length*.5+.047)*i),.082,.083,GOLD,10)
        band(b,ZERO,.143,.131,CIN,12)

def bell():
    r=Group('AnswerBell')
    b=Batch(r.name+'Stand',r)
    b.turn(ZERO,[(0,.79),(.09,.86),(.24,.81),(.3,.72)],INK,8)
    band(b,(0,0,.22),.821,.064,GOLD,8)
    b.hoop((0,0,.302),.635,.032,SEA,16,6,glow=.765)
    for i,k in pair():
        b.box((i*.716,0,1.23),(.148,.213,1.98),RED,.018)
        b.box((i*.72,0,.458),(.323,.35,.317),GOLD,.03)
        b.rod((i*.74,0,1.56),(i*.271,0,2.14),.079,GOLD,8)
        b.box((i*.727,0,2.082),(.246,.355,.19),INK,.027)
        b.rod((i*.891,0,2.152),(i*1.13,0,2.404),.099,BRASS,7,.026)
    b.box((0,0,2.189),(2.104,.237,.202),BRASS,.036)
    b.box((0,0,2.276),(1.927,.249,.077),GOLD)
    b.rod((0,0,2.101),(0,0,1.804),.069,INK,8)
    b=Batch(r.name+'Bronze',r,(0,0,1.986))
    profile(b,(0,0,-.672),1.165)
    return r
def tadpole():
    r=Group('Tadpole')
    b=Batch(r.name+'Body',r,(0,0,.41))
    b.ball((0,-.15,0),(.36,.512,.316),SOOT)
    b.rod((0,.187,0),(0,.65,.05),.278,SOOT,9,.093)
    visor(b,(0,-.39,0),.239,JADE)
    for i,k in pair():
        fin=Batch(r.name+'Arm'+k,b.node,(.247*i,.007,.034))
        fin.plate([(0,-.24),(.32*i,.073),(.373*i,.41),(0,.122)],-.036,.036,JADE)
        fin.rod((0,-.24,0),(.326*i,.089,0),.032,GOLD,6,.013)
        b.rod((.089*i,-.451,.115),(.4*i,-.54,.376),.034,CIN,6,.012)
    a=Batch(r.name+'Tail',b.node,(0,.58,.043))
    a.rod(ZERO,(0,.441,.169),.129,SOOT,9,.052)
    for i in [-1,1]:
        a.rod((0,.391,.14),(.19*i,.853,.33),.136,SOOT,7,.012)
    gem(a,(0,.44,.167),.057,CIN)
    return r
def kite():
    r=Group('Kite')
    b=Batch(r.name+'Body',r)
    b.plate([(0,-.63),(.27,0),(0,.813),(-.27,0)],-.069,.064,PAPER)
    b.rod((0,-.57,.066),(0,.749,.061),.041,SOOT,7)
    for i,k in pair():
        a=Batch(r.name+'Wing'+k,b.node,(i*.09,0,.056))
        a.plate([(0,-.395),(.864*i,.059),(.71*i,.287),(.404*i,.311),(0,.571)],-.029,.019,PAPER)
        a.plate([(.199*i,-.27),(.871*i,.036),(.799*i,.167),(.224*i,-.13)],.018,.032,SOOT)
        a.rod((0,-.39,.052),(.88*i,.037,.051),.025,BRASS,6,.011)
        a.disk((.464*i,.035,.046),.104,.026,CIN,8)
    visor(b,(0,-.414,-.024),.166,RED)
    tail=Batch(r.name+'Tail',b.node,(0,.576,0))
    for i,k in pair():
        tail.tube([(0,0,0),(.17*i,.531,-.103),(.1*i,.908,-.318),(.33*i,1.201,-.289)],.021,CIN,5)
        tail.rod((.32*i,1.102,-.32),(.294*i,1.42,-.341),.022,CIN,6,.082)
    return r
def stamp():
    r=Group('Stamp')
    b=Batch(r.name+'Body',r,(0,0,.341))
    b.box(ZERO,(.78,.81,.58),JADE,.082)
    b.box((0,0,-.225),(.811,.851,.144),CIN,.037)
    b.box((0,0,.27),(.731,.75,.068),GOLD,.02)
    b.box((0,-.4,.011),(.61,.08,.209),INK,.02)
    for i,k in pair():
        gem(b,(.114*i,-.455,.016),.054)
        a=Batch(r.name+'Arm'+k,b.node,(.392*i,.03,.064))
        a.rod(ZERO,(.253*i,-.043,.172),.068,GOLD)
        a.ball((.301*i,-.055,.153),.139,CIN,10,6)
        b.box((.327*i,0,-.314),(.073,.714,.03),PAPER)
        b.box((0,i*.35,-.314),(.725,.072,.03),PAPER)
    a=Batch(r.name+'Head',b.node,(0,0,.32))
    a.turn(ZERO,[(0,.267),(.156,.197),(.265,.177),(.38,.283),(.48,.231)],'393f3c',10)
    with a.at((0,0,.52),(pi/2,0,0)):a.hoop(ZERO,.17,.054,BRASS,14,5)
    a.rod((.127,0,.559),(.372,.08,.433),.033,RED,6)
    a.rod((.372,.08,.433),(.429,-.061,-.033),.037,RED,6,.078)
    return r
def inkstone():
    r=Group('Inkstone')
    b=Batch(r.name+'Body',r,(0,0,.57))
    b.turn(ZERO,[(-.286,.431),(-.13,.64),(.285,.602),(.393,.377)],'2d4140',8)
    band(b,(0,0,.28),.615,.052,BRASS,8)
    band(b,(0,0,.39),.471,.066,SOOT,8)
    for i,k in pair():
        for j in [-1,1]:
            a=Batch(r.name+('Leg' if j>0 else 'Arm')+k,b.node,(.376*i,.341*j,-.103))
            a.rod(ZERO,(.209*i,.099*j,-.334),.147,JADE,8,.105)
            a.box((.231*i,.11*j,-.331),(.296,.333,.216),PAPER,.041)
        b.box((.258*i,-.645,-.055),(.383,.192,.633),SOOT,.027)
        b.box((.258*i,-.75,.099),(.284,.054,.067),BRASS)
    a=Batch(r.name+'Head',b.node,(0,-.43,.15))
    visor(a,(0,-.141,0),.252,JADE,INK,SEA)
    b.rod((-.39,.353,.453),(.411,.38,.53),.097,RED,8)
    return r
def seal():
    r=Group('NailSeal')
    b=Batch(r.name+'Body',r,(0,0,.95))
    b.turn(ZERO,[(-.77,.936),(-.494,.882),(-.201,.634),(.415,.717),(.65,.38)],CIN,8)
    for z,rad in [(-.702,.959),(-.238,.689),(.339,.738)]:band(b,(0,0,z),rad,.074,BRASS,8)
    for i,k in pair():
        foot=Batch(r.name+'Leg'+k,b.node,(.42*i,0,-.69))
        foot.box((0,-.14,-.134),(.441,.772,.28),SOOT,.038)
        hand=Batch(r.name+'Arm'+k,b.node,(.598*i,-.09,.263))
        hand.rod(ZERO,(i*.359,-.371,-.14),.247,INK,8,.161)
        for z,sz,c in [(-.421,.754,CIN),(-.233,.721,'427269'),(.011,.581,BRASS),(.157,.327,SOOT)]:
            hand.box((i*.468,-.631,z),(sz,sz,.23),c,.036)
        hand.ball((.458*i,-.611,.298),.189,JADE,10,6)
        for j in range(3):
            with b.at((i*(.458+.217*j),.34,.463),(0,.34*i,0)):
                scroll(b,length=1.116)
    h=Batch(r.name+'Head',b.node,(0,-.17,.467))
    visor(h,(0,-.111,.242),.413,PAPER)
    h.turn((0,0,.521),[(0,.682),(.104,.619),(.292,.276),(.451,.194)],SOOT,8)
    band(h,(0,0,.774),.329,.065,GOLD,8)
    for a in ring(6):
        h.rod(xy(a,.39,.648),xy(a,.607,.996),.053,BRASS,6,.018)
        gem(h,xy(a,.604,1.015),.048,CIN)
    return r
def master():
    r=Group('Shanshui')
    b=Batch(r.name+'Body',r,(0,0,1.143))
    b.turn(ZERO,[(-1.01,.834),(-.546,.658),(-.07,.437),(.41,.542),(.693,.438)],PAPER,14)
    for a in ring(12):
        for i in range(2):
            if i==0 and sin(a)<-.9:continue
            b.rod(xy(a,.446,-.051),xy(a,.831,-1.01),.038 if i else .071,SOOT if i else JADE,6,.017 if i else .098)
    band(b,(0,0,-.93),.838,.087,SOOT,14)
    for i,k in pair():
        foot=Batch(r.name+'Leg'+k,b.node,(.313*i,0,-.884))
        foot.box((0,-.163,-.139),(.298,.643,.209),SOOT,.046)
        b.rod((.287*i,-.299,.731),(-.218*i,-.461,-.007),.112,JADE,6,.061)
        a=Batch(r.name+'Arm'+k,b.node,(.47*i,-.027,.425))
        a.rod(ZERO,(.561*i,-.496,-.05),.249,PAPER,12,.352)
        a.rod((.518*i,-.456,-.041),(.674*i,-.581,-.061),.368,SOOT,12,.293)
        a.rod((.57*i,-.527,-.05),(.727*i,-.619,-.07),.162,GOLD,10,.09)
        a.ball((.734*i,-.619,-.011),.146,PEARL,10,6)
        if i<0:quill(a,-.808,-.704,.973)
        else:
            with a.at((.754,-.677,.099),(0,.339,-.219)):
                scroll(a,length=1.419)
        tail=Batch(r.name+'Tail'+k,b.node,(.271*i,.241,.421))
        tail.rod(ZERO,(.709*i,1.314,-.224),.148,SOOT,6,.093)
        tail.rod((.692*i,1.281,-.21),(.437*i,2.034,-.509),.101,CIN,5,.016)
    band(b,(0,0,.048),.502,.183,SOOT,14)
    band(b,(0,0,.013),.521,.04,GOLD,14)
    gem(b,(0,-.521,.025),.111,CIN)
    h=Batch(r.name+'Head',b.node,(0,0,.67))
    visor(h,(0,-.096,.176),.328,PEARL,SOOT,SEA)
    for i,k in pair():
        for j in range(3):
            h.rod((i*(.043+j*.049),-.356,.099),(.14*i,-.591,-.647+j*.092),.056,CHALK,7,.009)
        h.rod((i*.109,-.36,.214),(.501*i,-.411,.263),.027,CHALK,6,.005)
    # Layered rain hat, black silk bow and hand-set flecks of cinnabar.
    with h.at((0,0,.324),(.117,0,.164)):
        h.turn(ZERO,[(0,1.043),(.047,1.061),(.169,.783),(.434,.179),(.459,.091)],SOOT,20)
        band(h,(0,0,.042),1.069,.037,BRASS,20)
        for a in ring(10):h.rod(xy(a,.119,.457),xy(a,1.05,.051),.018,JADE,5,.012)
        h.ball((0,0,.483),.119,CIN,10,6)
    return r

def models():
    for build in (bell,tadpole,kite,stamp,inkstone,seal,master): yield build()
