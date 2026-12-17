"""Fire, celadon, bisque. Tangible tools echo each action's reach.
The ox carries one ruined chimney; Glazier bears the other half in her sash.
"""
from lacquer_festival import *
CELADON='83c1ad'; OXIDE='a94224'; EMBER='ff4516'; OASIS='367973'; LAVA='ff9752'
def braid(b,p,w,c=BRASS,tip=GOLD):
    with b.at(p,scale=(w,w,w)):
        b.rod(ZERO,(0,.218,-.463),.061,c,7,.044)
        b.rod((0,.218,-.463),(0,.012,-.891),.043,c,7,.02)
        b.rod((0,.021,-.783),(0,.036,-1.065),.087,tip,7,.038)
def shard():
    r,b=creature('Shard',.271)
    b.ball(ZERO,(.287,.332,.195),BLUE,12,6)
    for i,k in pair():
        with b.at((i*.138,.086,.144),(.214,i*.457,0)):
            b.plate([(-.104,-.163),(.171,-.188),(.147,.208),(.057,.315),(-.12,.178)],-.052,.083,CELADON)
            b.rod((-.026,-.061,.063),(-.018,.246,.277),.105,WHITE,4,.004)
        a=limb(r,b,'Leg'+k,(i*.188,0,0))
        for j in [-1,0,1]:
            a.rod((0,.166*j,.011),(.191*i,j*.241,-.021),.053,COPPER,6,.041)
            a.rod((.188*i,j*.241,-.021),(.257*i,j*.31,-.247),.049,SOOT,5,.012)
    h=limb(r,b,'Head',(0,-.253,.027))
    visor(h,(0,-.097,0),.155,CELADON,INK,EMBER)
    for i,k in pair():h.rod((i*.078,-.18,-.062),(i*.168,-.381,.056),.063,PEARL,5,.007)
    return r
def bellow():
    r,b=creature('Bellow',.545)
    b.ball((0,.114,.051),(.388,.429,.441),OXIDE,12,7)
    for j in range(4):
        with b.at((0,-.056+j*.138,.074),(pi*.5,0,0)):
            b.hoop(ZERO,.411-.023*abs(j-1),.043,BRASS if j in [0,3] else SOOT,14,5)
    h=limb(r,b,'Head',(0,-.28,.083))
    with h.at(ZERO,(pi*.5,0,0)):
        h.turn(ZERO,[(0,.253),(.154,.117),(.262,.119),(.433,.211)],GOLD,9)
        band(h,(0,0,.448),.202,.06,INK,9)
        h.disk((0,0,.481),.127,.025,LAVA,9,glow=1)
    for i,k in pair():
        gem(h,(.192*i,-.087,.194),.081,FIRE)
        a=limb(r,b,'Leg'+k,(i*.194,0,-.277))
        a.rod(ZERO,(i*.086,-.049,-.217),.085,SOOT,7,.109)
        a.box((i*.073,-.116,-.195),(.179,.32,.103),BRASS)
        a=limb(r,b,'Arm'+k,(.293*i,.101,.172))
        a.rod(ZERO,(i*.181,.103,.327),.067,WOOD,6)
        a.rod((i*.181,.103,.327),(i*.197,-.221,.35),.074,GOLD,6)
    return r
def brick():
    r,b=creature('Brick',.676)
    b.box(ZERO,(.718,.593,.809),SOOT,.071)
    for j in range(4):
        for i in [-1,1]:
            b.box((i*.176+(-1)**j*.048,-.263,-.252+.165*j),(.349,.171,.151),OXIDE if j%2 else WOOD,.018)
    b.box((0,.17,.439),(.926,.577,.136),OASIS,.021)
    for i,k in pair():
        a=limb(r,b,'Arm'+k,(i*.322,0,.217))
        a.rod(ZERO,(i*.245,-.201,-.138),.154,STEEL,8)
        for j in range(3):
            a.box((i*.246,-.316,-.419+j*.143),(.332,.379,.147),CELADON if j==1 else COPPER,.019)
        a.box((i*.249,-.521,-.261),(.221,.046,.213),SOOT,.026)
        gem(a,(i*.248,-.554,-.261),.064,FIRE)
        f=limb(r,b,'Leg'+k,(i*.199,0,-.277))
        f.box((0,-.083,-.179),(.272,.502,.349),OASIS,.037)
    h=limb(r,b,'Head',(0,-.049,.354))
    visor(h,(0,-.178,.099),.235,INK,OXIDE,EMBER)
    h.turn(ZERO,[(.241,.316),(.32,.325),(.426,.129)],BRASS,8)
    band(h,(0,0,.399),.19,.06,SOOT,8)
    return r
def wheel():
    r,b=creature('Wheel',.483)
    a=limb(r,b,'Wheel',ZERO)
    with a.at(ZERO,(0,pi*.5,0)):
        for i,k in pair():
            a.sector((0,0,.266*i),.354,.477,0,tau,-.076,.076,OXIDE,16)
            a.hoop((0,0,.367*i),.413,.027,GOLD,16,6)
            for z in ring(6):a.rod((0,0,i*.283),xy(z,.437,i*.283),.036,WOOD,6)
        a.disk(ZERO,.084,.884,SOOT,10)
    b.box((0,-.081,.251),(.576,.613,.137),BRASS,.017)
    for j in [-1,1]:vessel(b,(0,j*.159-.012,.293),.418,CELADON)
    h=limb(r,b,'Head',(0,-.284,.268))
    visor(h,(0,-.171,.03),.18,OXIDE,SOOT,EMBER)
    b.rod((0,.19,.277),(0,.728,.521),.041,BRASS,7)
    b.box((0,.727,.509),(.518,.113,.104),WOOD,.018)
    return r
def ox():
    r,b=creature('KilnOx',1.111)
    b.ball((0,.104,.102),(.806,1.212,.767),OASIS,14,9)
    b.box((0,.238,.643),(1.388,1.634,.412),OXIDE,.142)
    for j in range(3):
        for i,k in pair():
            b.box((i*.623,-.302+.54*j,.797),(.179,.47,.336),WOOD,.049)
            gem(b,(i*.722,-.316+.543*j,.817),.066,FIRE)
    with b.at((0,.226,.652)):
        b.turn(ZERO,[(0,.579),(.491,.53),(.741,.302),(1.188,.336)],SOOT,10)
        for z,x in [(.327,.571),(.72,.371),(1.157,.397)]:band(b,(0,0,z),x,.091,BRASS,10)
        b.disk((0,0,1.181),.277,.07,FIRE,10,glow=1.04)
        for j in range(4):
            b.rod(xy(1.56*j,.135,1.173),xy(1.56*j+.55,.211,1.532-j*.037),.1,LAVA,6,.019,glow=.682)
    for i,k in pair():
        for key,y in [('Arm',-.624),('Leg',.73)]:
            f=limb(r,b,key+k,(i*.468,y,-.172))
            f.rod(ZERO,(i*.146,-.086,-.747),.262,OASIS,9,.167)
            f.turn((i*.144,-.104,-.702),[(-.213,.254),(-.073,.276),(.115,.174)],SOOT,8)
            band(f,(i*.144,-.104,-.602),.206,.104,GOLD,8)
        b.rod((i*.514,-.562,.849),(i*.763,.332,-.113),.092,GOLD,6)
    tail=limb(r,b,'Tail',(0,.958,.346))
    braid(tail,(0,.128,.081),1.22,OASIS,FIRE)
    h=limb(r,b,'Head',(0,-.793,.177))
    h.ball((0,-.362,.044),(.588,.507,.64),CELADON,14,8)
    h.ball((0,-.743,-.264),(.482,.354,.329),INK,12,6)
    for i,k in pair():
        h.rod((i*.417,-.256,.247),(i*.996,-.324,.168),.207,BRASS,9,.117)
        h.rod((i*.967,-.317,.153),(i*1.258,-.613,.73),.131,PAPER,9,.015)
        h.rod((i*.076,-.818,.282),(i*.549,-.597,.407),.096,OASIS,6,.057)
        gem(h,(i*.266,-.817,.132),.104,EMBER)
        h.ball((i*.192,-1.024,-.192),.071,LAVA,8,5,glow=.536)
    # Small salt-stained half of a real pinched bowl, only visible in the entry.
    fragment=limb(r,h,'HalfBowl63',(.022,-.613,.386))
    angles=[-.232+i*.141 for i in range(25)]
    def broken(z,outer,inner):
        border=[xy(a,outer*(1+.029*sin(i*1.914)),z) for i,a in enumerate(angles)]
        return border+[xy(a,inner,z) for a in reversed(angles)]
    fragment.loft([broken(.011,.233,.104),broken(.067,.381,.254),broken(.148,.441,.328),
                   broken(.212,.472,.391),broken(.253,.491,.434)],'cead7d')
    rim=[xy(a,.475+sin(i*2.113)*.014,.254+.021*sin(i*.9)) for i,a in enumerate(angles)]
    fragment.tube(rim,.029,'72a88d',10)
    fragment.tube([xy(a,.433,.223+.011*cos(i*.89)) for i,a in enumerate(angles)],.016,'729680',9)
    for i in range(5):
        a=.383+i*.283
        u=xy(a,.456,.162+.042*cos(i*.9))
        fragment.ball(u,(.027,.029,.018),'ae8159',8,6)
    fragment.tube([(.371,-.044,.071),(.414,-.094,.133),(.442,-.079,.215)],.015,'654d39',9)
    with h.at((0,-1.055,-.406),(pi/2,0,0)):h.hoop(ZERO,.178,.039,GOLD,12)
    return r
def glazier():
    r,b=creature('Glazier',1.098)
    # Porcelain apron. Broken faces are hand seamed in nonrepeating paths.
    b.turn(ZERO,[(-.98,.933),(-.817,1.003),(-.659,.97),(.024,.507),(.411,.547),(.607,.33)],CELADON,16)
    band(b,(0,0,-.835),1.019,.114,BLUE,16)
    band(b,(0,0,-.758),1.011,.036,GOLD,16)
    for j in range(9):
        th=tau*j/9
        pts=[xy(th,.531,-.023),xy(th+(-1)**j*.121,.721,-.289),
            xy(th+.043,.857,-.462),xy(th+.231,.992,-.693)]
        for a,z in zip(pts,pts[1:]):b.rod(a,z,.023,BRASS,6,glow=.232)
        b.rod(pts[2],xy(th-.141,.971,-.663),.021,BRASS,6,.009)
    band(b,(0,0,.018),.551,.152,OXIDE)
    gem(b,(0,-.587,.026),.097,EMBER)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.413,0,-.824))
        f.box((0,-.127,-.124),(.323,.661,.246),SOOT,.025)
        b.rod((i*.285,-.23,.598),(-i*.171,-.471,.086),.146,BLUE,8,.064)
        a=limb(r,b,'Arm'+k,(i*.438,0,.417))
        a.rod(ZERO,(i*.369,-.314,-.381),.216,BLUE,9,.298)
        a.rod((i*.29,-.243,-.311),(i*.486,-.497,-.223),.269,PAPER,9,.143)
        a.ball((i*.537,-.551,-.118),.158,OXIDE,10,7)
        if i>0:
            with a.at((.683,-.659,-.021),(0,.474,.144)):
                a.rod((0,0,-.811),(0,0,.867),.083,GOLD,8)
                a.turn(ZERO,[(.469,.097),(.566,.188),(.781,.248),(.909,.119),(1.213,.032)],SOOT,8)
                band(a,(0,0,.779),.261,.077,FIRE,8)
                gem(a,(0,0,1.241),.117,FIRE)
        else:
            with a.at((-.571,-.594,-.204),(.157,-.131,0)):
                a.turn(ZERO,[(0,.157),(.144,.268),(.389,.451)],CHALK,12)
                band(a,(0,0,.374),.459,.064,BLUE,12)
                a.disk((0,0,.397),.37,.046,FIRE,12,glow=.61)
    h=limb(r,b,'Head',(0,-.091,.542))
    visor(h,(0,-.183,.242),.322,PEARL,SOOT,LAVA)
    h.ball((0,.123,.424),(.453,.416,.478),SOOT,12,7)
    h.ball((0,.124,.793),(.242,.242,.273),SOOT,12,7)
    band(h,(0,.121,.777),.267,.09,BRASS,10)
    for i,k in pair():
        h.rod((i*.044,.071,.713),(i*.511,.192,1.001),.038,BRASS,6,.028)
        gem(h,(i*.528,.178,.997),.078,FIRE)
        braid(h,(i*.321,-.054,.392),.896,SOOT,OXIDE)
    z=limb(r,b,'Orbit',(0,0,.221))
    for j in range(5):
        with z.at(xy(tau*j/5,1.436,.389+.399*sin(j*3.61)),(.473,.156,j*1.529)):
            z.plate([(-.21,-.09),(-.061,-.212),(.216,.049),(.163,.169),(-.094,.141)],-.052,.056,CHALK)
            z.rod((-.151,.047,.051),(.191,.044,.057),.023,GOLD,6)
    return r
def models():
    for build in (shard,bellow,brick,wheel,ox,glazier): yield build()
