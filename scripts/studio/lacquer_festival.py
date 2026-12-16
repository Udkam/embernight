"""Six itinerant theatre roles: the text is cut in silk and articulated by hand."""
from lacquer_streets import *

def creature(id,height):
    r=Group(id)
    return r,Batch(id+'Body',r,(0,0,height))
def limb(r,b,key,at):
    return Batch(r.name+key,b.node,at)
def spool(b,p,s=1,c=PINK):
    with b.at(p,scale=(s,s,s)):
        b.turn(ZERO,[(-.31,.084),(-.263,.139),(-.151,.107),(.094,.088),(.113,.12),(.162,.074)],c,9)
        band(b,(0,0,.085),.103,.046,GOLD,9)
        b.ball((0,0,.188),.069,GOLD,8,5)
def fan(b,p,s,c,w,flip=0):
    with b.at(p,(pi*.5,.16,flip),(s,s,s)):
        for j in range(8):
            a=.33+j*.31
            b.sector(ZERO,.158,.865,a,a+.309,.021*(j%2),.046+.021*(j%2),c if j%2==0 else w,3)
            b.rod(ZERO,xy(a,.887,.076),.016,GOLD,5)
            b.sector(ZERO,.683,.743,a,a+.309,.075,.095,BRASS,3)
        b.rod(ZERO,xy(.33+8*.31,.887,.076),.022,GOLD,5)
        b.ball(ZERO,.081,SOOT,10,5)
def hem(b,p,h,w,c,border=PAPER):
    with b.at(p,scale=(w,w,h)):
        b.turn(ZERO,[(0,.92),(.086,1),(.559,.78),(.891,.694),(1,.641)],c,14)
        band(b,(0,0,.078),1.013,.066,border,14)
        band(b,(0,0,.166),.967,.032,GOLD,14)
def stilt():
    r,b=creature('Stilt',.991)
    b.turn(ZERO,[(-.268,.31),(-.055,.212),(.184,.251),(.264,.141)],RED,10)
    band(b,(0,0,-.138),.262,.069,INK)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.149,0,-.136))
        f.rod(ZERO,(i*.136,-.054,-.831),.053,WOOD,7,.034)
        f.rod((0,0,-.117),(.031*i,-.01,-.291),.098,VELVET,7)
        f.box((i*.129,-.064,-.799),(.123,.219,.084),GOLD)
        arm=limb(r,b,'Arm'+k,(i*.173,0,.119))
        arm.rod(ZERO,(i*.368,-.227,.208*i),.093,RED,7,.134)
        arm.rod((i*.36,-.22,.206*i),(i*.511,-.302,.296*i),.087,PAPER,7,.044)
        arm.rod((i*.472,-.279,.24*i),(i*.84,.063,.262*i),.028,GOLD,6)
        spool(arm,(i*.83,.061,.262*i-.089),.563)
    h=limb(r,b,'Head',(0,0,.207))
    visor(h,(0,-.062,.093),.201)
    band(h,(0,0,.259),.211,.073,INK,8)
    for i,k in pair():
        h.rod((i*.123,0,.273),(i*.343,.173,.587),.097,VELVET,6,.028)
        gem(h,(i*.336,.166,.587),.066)
    return r
def tassel():
    r,b=creature('Tassel',.967)
    b.turn(ZERO,[(-.297,.182),(-.176,.314),(.164,.312),(.291,.18)],PINK,10,glow=.43)
    for a in ring(10):
        b.rod(xy(a,.193,-.286),xy(a,.332,-.108),.021,BRASS,6)
        b.rod(xy(a,.332,-.108),xy(a,.323,.167),.02,BRASS,6)
        b.rod(xy(a,.323,.167),xy(a,.183,.287),.019,BRASS,6)
    for s,k in pair():
        band(b,(0,0,.283*s),.217,.068,SOOT,10)
        w=limb(r,b,'Wing'+k,(s*.196,0,.074))
        w.rod(ZERO,(s*.387,.216,.249),.101,PAPER,6,.022)
        w.rod(ZERO,(s*.348,.286,.081),.071,RED,6,.015)
        gem(b,(s*.117,-.293,-.024),.064)
    t=limb(r,b,'Tail',(0,0,-.299))
    for j in range(3):
        x=(j-1)*.133
        t.rod((x,0,0),(x,.121,-.317+abs(x)),.024,RED,5)
        spool(t,(x,.13,-.362+abs(x)),.88,RED)
    with b.at((0,0,.362),(pi/2,0,0)):b.hoop(ZERO,.089,.026,GOLD,12)
    return r
def drifter():
    r,b=creature('Drifter',.528)
    hem(b,(0,0,-.363),.542,.357,SOOT,PINK)
    b.rod((0,.032,0),(0,.127,.612),.038,GOLD,6)
    for i,k in pair():
        a=limb(r,b,'Arm'+k,(i*.222,0,.134))
        a.rod(ZERO,(i*.106,-.278,-.136),.075,VELVET,9,.099)
        a.rod((i*.09,-.243,-.112),(i*.026,-.534,.152),.062,SOOT,6,.009)
        t=limb(r,b,'Tail'+k,(i*.096,0,.221))
        t.rod(ZERO,(i*.232,.456,.341),.107,VELVET,5,.147)
        t.rod((i*.232,.456,.32),(i*.538,.872,.206),.143,SOOT,5,.026)
        f=limb(r,b,'Leg'+k,(i*.162,0,-.311))
        f.box((0,-.079,-.116),(.133,.266,.167),PINK,.017)
    h=limb(r,b,'Head',(0,0,.163))
    visor(h,(0,-.113,.102),.237,VELVET,SOOT,PINK)
    with h.at((0,0,.287),(0,.32,0)):
        h.turn(ZERO,[(0,.424),(.047,.418),(.144,.128),(.267,.076)],SOOT,8)
        band(h,(0,0,.039),.43,.031,PINK,8)
    return r
def dancer():
    r,b=creature('Dancer',.532)
    hem(b,(0,0,-.447),.63,.371,'824078',PINK)
    band(b,(0,0,-.03),.291,.119,RED)
    for i,k in pair():
        arm=limb(r,b,'Arm'+k,(i*.192,0,.12))
        arm.rod(ZERO,(i*.236,-.221,-.162),.066,PINK,8,.124)
        fan(arm,(i*.224,-.311,-.133),.543,RED if i<0 else IRIS,PAPER,i*.152)
        foot=limb(r,b,'Leg'+k,(i*.134,0,-.33))
        foot.box((0,-.042,-.128),(.123,.266,.12),SOOT,.018)
    h=limb(r,b,'Head',(0,0,.205))
    visor(h,(0,-.107,.106),.225,PAPER,VELVET,PINK)
    with h.at((0,.063,.086),(0,0,pi)):visor(h,ZERO,.205,SOOT,VELVET,RED)
    for i,k in pair():
        h.ball((i*.199,.012,.249),.094,SOOT,8,5)
        h.rod((i*.193,0,.225),(i*.318,.04,.431),.018,GOLD,6)
        gem(h,(i*.317,.04,.46),.044,PINK)
    return r
def judge():
    r,b=creature('ShadowCourt',1.241)
    hem(b,(0,0,-1.118),1.441,.862,VELVET,SOOT)
    band(b,(0,0,-.061),.654,.182,SOOT,12)
    band(b,(0,0,-.023),.663,.041,GOLD,12)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.387,0,-.936))
        f.box((0,-.171,-.182),(.422,.744,.236),INK,.037)
        b.rod((i*.379,-.341,.369),(-i*.186,-.621,-.067),.128,PAPER,6,.053)
        a=limb(r,b,'Arm'+k,(i*.417,-.048,.281))
        col=CIN if i<0 else SOOT
        a.rod(ZERO,(i*.587,-.46,-.397),.244,col,12,.463)
        a.rod((i*.489,-.392,-.321),(i*.689,-.583,-.447),.503,BRASS,12,.418)
        a.ball((i*.736,-.639,-.384),.183,PAPER,10,6)
        if i==1:
            a.rod((.689,-.591,-.71),(.947,-.802,.635),.075,WOOD,9)
            a.rod((.629,-.784,.589),(1.313,-.904,.587),.22,VELVET,10)
            for x in [.662,1.238]:a.rod((x,-.792,.59),(x+.069,-.813,.59),.256,GOLD,10)
        else:
            with a.at((-.774,-.671,.076),(.157,-.069,-.288)):
                a.box(ZERO,(.459,.116,1.323),PAPER,.023)
                for j in range(5):a.box((-.069*(j%2),-.068,.466-j*.174),(.214,.048,.063),CIN)
    h=limb(r,b,'Head',(0,0,.463))
    visor(h,(0,-.147,.174),.413,PAPER,VELVET,RED)
    for i,k in pair():
        h.rod((i*.141,-.474,.048),(i*.412,-.419,-.398),.116,SOOT,6,.022)
        h.rod((i*.138,0,.714),(i*.911,.167,.967),.186,SOOT,6,.036)
        h.rod((i*.358,0,.456),(i*.943,.15,.47),.048,GOLD,7)
        spool(h,(i*.946,.15,.279),.98,RED)
    h.box((0,0,.574),(.953,.769,.469),SOOT,.086)
    h.box((0,0,.811),(1.124,.819,.096),BRASS,.023)
    h.ball((0,-.421,.562),.142,RED,8,6)
    return r
def puppeteer():
    r,b=creature('Strings',1.135)
    hem(b,(0,0,-1),1.525,.817,IRIS,GOLD)
    for i,k in pair():
        f=limb(r,b,'Leg'+k,(i*.362,0,-.866))
        f.box((0,-.122,-.147),(.299,.58,.216),SOOT,.028)
        b.rod((i*.312,-.224,.576),(-i*.247,-.591,-.489),.124,PINK,6,.069)
        for j in range(3):
            with b.at((i*(.442+.063*j),.431,.353),(0,i*(.396+.224*j),0)):
                b.rod(ZERO,(0,0,1.434),.06,SOOT,6,.026)
                spool(b,(0,0,1.417),1.176,PINK if j!=1 else RED)
        a=limb(r,b,'Arm'+k,(i*.342,-.063,.392))
        a.rod(ZERO,(i*.248,-.332,.081),.216,'e75c82',9,.144)
        a.rod((i*.248,-.332,.081),(i*.694,-.609,.44),.157,VELVET,8,.238)
        a.ball((i*.737,-.658,.482),.167,PAPER,10,6)
        a.rod((i*.343,-.663,.514),(i*1.211,-.663,.514),.059,GOLD,7)
        a.rod((i*.738,-.336,.516),(i*.738,-.946,.516),.046,WOOD,6)
        for j in [-1,0,1]:
            x=.739*i+.357*j
            a.rod((x,-.662,.488),(x,-.741,-.57 if j else -.279),.013,LIGHT,5,glow=.21)
        with a.at((i*.743,-.736,-.543)):
            visor(a,(0,0,.17),.129,PAPER)
            hem(a,(0,0,-.324),.426,.203,RED if i<0 else SOOT)
            for j in [-1,1]:
                a.rod((j*.116,0,0),(j*.359,0,-.052),.041,GOLD,6)
                a.rod((j*.068,0,-.253),(j*.151,-.026,-.529),.047,INK,6)
    h=limb(r,b,'Head',(0,0,.611))
    visor(h,(0,-.112,.118),.306,PAPER,VELVET,PINK)
    h.ball((0,.028,.379),(.34,.298,.328),SOOT,14,8)
    fan(h,(0,.219,.341),.861,IRIS,PINK)
    for i,k in pair():
        h.rod((.164*i,-.173,.266),(.523*i,-.079,.379),.033,GOLD,6)
        gem(h,(.514*i,-.083,.373),.091,PINK)
        spool(h,(.424*i,-.081,.143),1,PINK)
    return r
def models():
    for build in (stilt,tassel,drifter,dancer,judge,puppeteer): yield build()
