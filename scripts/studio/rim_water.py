"""Porcelain pots and the copper breathing ship. The whale has operable
ribs, orbital flywheel, twin flippers, a transverse tail fork and a cutaway."""
from lacquer_actors import *
FERN='447c57';MINT='a9bd60';CLAY='aa4b31';RUSSET='9c6436';AQUA='5dbed0';LIME='cadd82'
def tea(b,p,s=1,colour=FERN):
    with b.at(p,scale=(s,s,s)):
        b.turn(ZERO,[(-.249,.194),(-.194,.283),(-.107,.323),(.119,.323),(.2,.262),(.226,.217)],colour,12)
        band(b,(0,0,-.217),.271,.059,GOLD,12)
        band(b,(0,0,.219),.282,.043,INK,12)
        b.turn((0,0,.226),[(0,.276),(.083,.126),(.086,.061)],MINT,12)
        b.ball((0,0,.363),.067,GOLD,9,6)
        pts=[(.179,0,-.098),(.379,0,-.092),(.47,0,.04),(.53,0,.182),(.61,0,.22)]
        for j,(a,c) in enumerate(zip(pts,pts[1:])):b.rod(a,c,.102-.014*j,colour,8,.088-.014*j)
        b.rod((.531,0,.176),(.619,0,.226),.061,GOLD,8,.078)
        with b.at((-.299,0,.017),(pi/2,0,0)):b.hoop(ZERO,.164,.041,BRASS,12,5)

def frog():
    r=Group('LeafFrog')
    b=Batch(r.name+'Body',r,(0,0,.331))
    b.ball(ZERO,(.391,.442,.276),FERN)
    b.ball((0,-.165,-.117),(.342,.375,.158),LIGHT)
    h=Batch(r.name+'Head',b.node,(0,-.323,.057))
    h.ball(ZERO,(.468,.312,.247),MINT)
    h.rod((-.29,-.25,-.061),(.29,-.25,-.061),.021,INK,6)
    for i,k in pair():
        h.ball((i*.268,-.053,.179),.159,FERN,10,6)
        h.facade((i*.268,-.202,.196),.107,.074,INK,8)
        gem(h,(i*.282,-.245,.199),.053)
        leg=Batch(r.name+'Leg'+k,b.node,(i*.309,.162,.031))
        leg.ball((i*.123,.064,.004),(.212,.321,.219),FERN,10,7)
        leg.rod((i*.247,.041,.018),(i*.323,.381,-.217),.117,MINT,8,.061)
        for y in [0,.122,.241]:
            leg.rod((i*.323,.382,-.21),(i*(.387+y),.604-y*.341,-.253),.044,LIME,6,.016)
        a=Batch(r.name+'Arm'+k,b.node,(i*.249,-.211,-.038))
        a.rod(ZERO,(i*.197,-.143,-.204),.074,FERN,6,.042)
        a.ball((i*.197,-.146,-.2),(.109,.161,.042),GOLD,9,6)
    leaf=Batch(r.name+'Plate',b.node,(0,.132,.268))
    leaf.rod(ZERO,(.099,0,.241),.032,FERN,7)
    with leaf.at((.104,0,.242),(.221,.348,0)):
        leaf.sector(ZERO,.046,.426,.231,tau-.156,0,.037,FERN,16)
        for a in ring(7):leaf.rod((0,0,.045),xy(a,.406,.046),.019,MINT,5,.008)
        gem(leaf,(-.153,-.137,.09),.071,WHITE)
    return r

def teahouse(chief):
    r=Group('Brewer' if chief else 'TeaLady')
    b=Batch(r.name+'Body',r,(0,0,.936 if chief else .664))
    if chief:
        b.turn(ZERO,[(-.736,.546),(-.612,.781),(-.312,.971),(.232,.926),(.457,.612),(.493,.469)],FERN,16)
        for r0,z in [(.61,-.683),(.978,-.196),(.951,.185),(.593,.438)]:band(b,(0,0,z),r0,.053,GOLD)
        for j,a in enumerate(ring(16)):
            b.rod(xy(a,.968,-.247),xy(a,.939,.223),.036,LIME if j%2 else INK,6)
            if j%2==0:gem(b,xy(a,.989,.025),.06)
        with b.at((0,.173,.493),(pi/2,0,0)):
            b.sector(ZERO,1.112,1.196,-.189,pi+.189,-.053,.053,BRASS,23)
            b.sector(ZERO,1.115,1.194,.941,2.217,-.091,.091,WOOD,12)
    else:
        b.turn(ZERO,[(-.516,.435),(-.443,.48),(.029,.269),(.24,.317),(.305,.179)],CLAY,12)
        band(b,(0,0,-.405),.477,.068,GOLD)
        band(b,(0,0,.04),.329,.07,MINT)
        b.box((0,.292,.219),(.62,.42,.71),RUSSET,.071)
        for j in [-1,0,1]:b.rod((j*.177,.493,-.025),(j*.177,.493,.503),.028,MINT,6)
    h=Batch(r.name+'Head',b.node,(0,-.246,.644 if chief else .446))
    visor(h,ZERO,.427 if chief else .232,CHALK,FERN,SUN)
    if chief:
        h.turn((0,0,.323),[(0,.649),(.066,.656),(.155,.464),(.271,.117)],MINT,16)
        h.ball((0,0,.624),.127,BRASS)
        h.rod((-.174,-.289,-.234),(-.058,-.484,-.763),.177,WHITE,8,.017)
    else:
        h.disk((0,0,.236),.377,.073,MINT,11,.02)
        h.ball((0,.023,.293),(.263,.272,.104),FERN,10,6)
    for i,k in pair():
        arm=Batch(r.name+'Arm'+k,b.node,(i*(.784 if chief else .262),-.051,.211))
        if chief and i>0:
            path=[(0,0,0),(.416,-.111,.04),(.692,-.37,.366),(.831,-.62,.506),(.957,-.733,.519)]
            for j,(u,v) in enumerate(zip(path,path[1:])):
                arm.rod(u,v,.253-.033*j,FERN if j<3 else GOLD,11,.22-.033*j)
            arm.rod(path[-1],(1.013,-.762,.531),.14,INK,10)
        elif chief:
            arm.rod(ZERO,(-.263,-.23,-.582),.219,CLAY,10,.141)
            arm.rod((-.268,-.29,-.749),(-.36,-.576,.564),.073,WOOD,8)
            arm.ball((-.361,-.58,.68),(.298,.136,.341),GOLD)
            arm.ball((-.36,-.69,.698),(.212,.071,.251),RUSSET)
        else:
            arm.rod(ZERO,(i*.172,-.296,-.299),.107,CLAY,7,.156)
            arm.ball((i*.17,-.305,-.311),.106,PORCELAIN,9,6)
            if i>0:tea(arm,(.209,-.352,-.146),.643)
            else:arm.box((-.204,-.336,-.18),(.137,.252,.433),MINT,.041)
        leg=Batch(r.name+'Leg'+k,b.node,(i*(.417 if chief else .22),0,-.481 if chief else -.393))
        leg.box((0,-.093,-.28 if chief else -.136),(.258,.421,.227),INK,.049)
    return r

def crab():
    r=Group('CaseCrab')
    b=Batch(r.name+'Body',r,(0,0,.395))
    b.ball((0,-.08,0),(.531,.364,.278),COPPER)
    b.box((0,.048,.291),(.874,.734,.546),BLUE,.072)
    b.box((0,.048,.526),(.911,.755,.105),IRON,.022)
    for i,k in pair():
        b.box((i*.282,.048,.306),(.082,.776,.564),GOLD,.018)
        b.rod((i*.191,-.239,.089),(i*.286,-.357,.339),.054,BRASS,7)
        gem(b,(i*.286,-.389,.344),.079,SEA)
        leg=Batch(r.name+'Leg'+k,b.node,(i*.31,0,-.05))
        for j in range(3):
            y=(j-1)*.231
            leg.rod((0,y,0),(i*.301,y*1.43,.049),.059,BRASS,6)
            leg.rod((i*.301,y*1.43,.049),(i*.477,y*1.72,-.267),.067,COPPER,7,.023)
        arm=Batch(r.name+'Arm'+k,b.node,(i*.31,-.172,.019))
        arm.rod(ZERO,(i*.418,-.265,.096),.093,IRON,7)
        arm.ball((i*.44,-.292,.108),(.187,.173,.183),COPPER,9,6)
        for sign in [-1,1]:
            arm.rod((i*.454,-.363,.095+sign*.091),(i*.316,-.579,.099+sign*.036),.089,GOLD,7,.019)
    return r

def cetacean(whale):
    r=Group('BrassWhale' if whale else 'GlowShark')
    b=Batch(r.name+'Body',r,(0,0,.922 if whale else .023))
    width=.894 if whale else .321
    with b.at(ZERO,(pi/2,0,0)):
        sections=[(-1.753,.123),(-1.412,.206),(-.734,.428),(0,.892),(.941,.87),(1.284,.691),(1.428,.29)] if whale else [
            (-.91,.081),(-.461,.214),(.02,.347),(.464,.294),(.847,.062)]
        b.turn(ZERO,sections,BLUE if whale else STEEL,16)
        if whale:
            for z,rad in [(-.633,.528),(-.279,.739),(.079,.887),(.395,.907),(.721,.899),(1.087,.829)]:
                band(b,(0,0,z),rad+.036,.083,GOLD)
            b.disk((0,0,1.419),.376,.084,BRASS,14)
            b.disk((0,0,1.465),.304,.051,INK,12)
            for x in [-.171,-.057,.057,.171]:b.box((x,0,1.511),(.038,.42,.071),LIGHT,.014)
    if whale:
        b.box((0,-.412,.869),(.711,.927,.254),WOOD,.063)
        b.box((0,-.417,1.106),(.633,.724,.353),COPPER,.033)
        for x in [-.186,0,.186]:b.facade((x,-.789,1.128),.067,.033,LIGHT,9,glow=.712)
        for x in [-.176,.176]:
            b.disk((x,-.023,1.281),.132,.564,INK,10)
            band(b,(x,-.023,1.573),.166,.074,GOLD,10)
        fly=Batch(r.name+'Wheel',b.node,(0,.511,.77))
        gear(fly,ZERO,.413,.114,11,BRASS,1)
    else:
        b.rod((0,.046,.235),(0,.29,.693),.18,AQUA,6,.012)
        b.rod((0,-.247,-.261),(0,-.697,-.113),.078,CHALK,7,.023)
    for i,k in pair():
        if whale:
            b.ball((i*.706,-.963,.227),.196,INK,11,7)
            gem(b,(i*.783,-1.067,.231),.113,SEA)
            ribs=Batch(r.name+'Gill'+k,b.node,(i*.629,-.166,.32))
            for j in range(5):
                y=j*.2-.487
                ribs.rod((i*.124,y,.268),(i*.339,y,.056),.052,BRASS,7)
                ribs.rod((i*.339,y,.055),(i*.293,y+.027,-.647),.048,LIGHT,7,.029)
        else:
            gem(b,(i*.216,-.527,.098),.061,SEA)
            for j in range(4):b.rod((i*.296,-.334+j*.093,.129),(i*.314,-.281+j*.094,-.121),.019,SEA,6)
        fin=Batch(r.name+'Arm'+k,b.node,(i*width*.79,-.175,-.12))
        length=1.336 if whale else .466
        fin.rod(ZERO,(i*length,length*.458,-.237),width*.29,BRASS if whale else AQUA,6,.036)
        fin.rod((i*.059,.112,0),(i*length*.771,length*.66,-.204),width*.191,BLUE,6,.027)
    tail=Batch(r.name+'Tail',b.node,(0,1.653 if whale else .881,.067))
    if whale:
        for i,k in pair():
            tail.rod(ZERO,(i*1.056,.479,.153),.168,BRASS,8,.057)
            tail.rod((i*.083,.041,0),(i*.957,.171,.17),.136,BLUE,6,.046)
    else:
        for z in [1,-1]:tail.rod(ZERO,(0,.348,z*.43),.12,AQUA,7,.016)
    return r

def models():return [frog(),teahouse(False),teahouse(True),crab(),cetacean(False),cetacean(True)]
