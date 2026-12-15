"""Seven suspended boroughs. Coordinates come from the collision map itself."""
import json
from rooms import *

source = Path(__file__).resolve().parents[2] / 'src/prologue/atlas.js'
plan = json.loads(source.read_text(encoding='utf-8').split('export const atlas = ')[1].rstrip(';\r\n'))
areas = plan['areas']
W,H,D,L = (plan[k] for k in ('hw','hh','chamfer','lane'))
slabs = {
    'Kitchen':['45616c','455f69','526973','3c5763','516772','526370'],
    'Garden':['486967','4d7571','415e62','3b6463','486567','526d65'],
    'Rain':['3e5d72','46667d','3e5d68','45667b','405c71','476379'],
    'Works':['5a595d','5d5555','505660','53565b','5c5961','4e5056'],
    'Atrium':['586773','536c78','4a5f68','536876','526f7a','556c76'],
    'Quay':['45576b','4f5f77','485870','3b5367','42576a','405566'],
    'Tower':stones,
}
hulls = [(-W+D,-H),(W-D,-H),(W,-H+D),(W,H-D),(W-D,H),(-W+D,H),(-W,H-D),(-W,-H+D)]

def paths():
    for n,(a,c,cross) in enumerate(plan['bridges']):
        p,q=areas[a],areas[c]
        east=p['x']!=q['x']
        x=(p['x']+q['x'])/2+(0 if east else cross)
        y=-(p['y']+q['y'])/2-(cross if east else 0)
        length=q['x']-p['x']-2*W if east else q['y']-p['y']-2*H
        yield n,a,c,east,x,y,length

def gaps(name):
    for _,a,c,east,x,y,length in paths():
        if name not in (a,c): continue
        point=areas[name]
        if east: yield W if name==a else -W,y+point['y'],0 if name==a else pi
        else: yield x-point['x'],-H if name==a else H,-pi/2 if name==a else pi/2

def inlaid(b,origin,angle,colour):
    # The four-part feather points towards the bridge, visible in both directions.
    with b.at(origin,(0,0,angle)):
        for s in (-1,1):
            b.box((-2.68,s*1.96,.019),(5.325,.049,.014),BRASS)
            for j in range(4):
                b.plate([(-1.44-j*.66,.35*s),(-1-j*.66,.35*s),(-1.63-j*.66,s*1.316),(-1.88-j*.66,s*1.316)],.012,.03,colour)
        b.disk((-.872,0,.026),.202,.03,BRASS,10)
        b.hoop((-.872,0,.044),.284,.028,colour,14,5)
        b.plate([(-.54,-.134),(-.15,0),(-.54,.134)],.014,.041,GOLD)

def spool(b,p,s=1):
    with b.at(p,scale=(s,s,s)):
        b.turn(ZERO,[(0,.58),(.23,.58),(.3,.44),(.72,.44),(.76,.568),(.877,.52)],WOOD,12)
        for i in range(5):
            b.hoop((0,0,.322+i*.09),.431,.058,'f1be7e' if i%3 else COPPER,12,5)
        b.disk((0,0,.946),.14,.3,BRASS,9)
        b.hoop((0,0,.868),.483,.035,GOLD,12,5)

def foundations(root):
    name=root.name
    b=Batch(name+'Foundation',root)
    b.plate(hulls,-.913,-.168,INK)
    b.plate([(x*1.008,y*1.013) for x,y in hulls],-.758,-.624,BRASS)
    b.plate([(x*.964,y*.954) for x,y in hulls],-9.22,-.73,'192934')
    gates=list(gaps(name))
    # Broken courses are offset per row. Keep grit in the glaze instead of noisy geometry.
    n=18
    h=2*H/n
    for j in range(n):
        y=-H+h*(j+.5)
        hi=min(W,W+H-D-abs(y)-.31)
        x=-hi
        while hi-x>.001:
            w=R.uniform(1.38,2.265)
            if x+w>hi-.747: w=hi-x
            b.box((x+w/2,y,R.uniform(-.103,-.099)),(w-.012,h-.012,.201),R.choice(slabs[name]),.025)
            if R.random()<.123:
                p=V((x+.245,y-h/2,.004))
                b.tube([p,p+V((.18,.126,.001)),p+V((.21,.275,0)),p+V((.51,.396,0))],.011,'384852',4)
            x+=w
    for k,(x,y) in enumerate(hulls):
        x2,y2=hulls[(k+1)%8]
        d=V((x2-x,y2-y))
        count=round(d.length/1.18)
        with b.at((x,y,0),rot=(0,0,atan2(d[1],d[0]))):
            for i in range(count):
                ratio=(i+.5)/count
                if any((x+d[0]*ratio-gx)**2+(y+d[1]*ratio-gy)**2<(L+.49)**2 for gx,gy,r in gates): continue
                b.box((ratio*d.length,0,.064),(d.length/count-.017,.389,.289),R.choice(stones),.044)
                b.box((ratio*d.length,-.168,-.016),(d.length/count-.017,.093,.063),BRASS)
            if not k%2:
                count=round(d.length/4.3)
                span=d.length/count
                for i in range(count):
                    u=span*(i+.5)
                    with b.at((u,.247,-5.75)):
                        arch(b,(0,.235,0),span*.5-.487,2.598,.82,False,i%3==0)
                        b.box((span*.5,-.315,2.4),(.546,.484,4.98),R.choice(brick),.062)
                        b.box((span*.5,-.27,3.146),(.667,.621,.273),BRASS,.034)
                        if i%2==1:
                            b.facade((0,.178,1.72),1.48,.552,DARK,15)
                            for j in ring(10):
                                with b.at((0,-.148,1.72),(0,j,0)):
                                    b.box((0,0,1.17),(.37,.304,.76),COPPER)
                            b.facade((0,-.103,1.72),.922,.28,BRASS,16)
    for x,y,r in gates:
        inlaid(b,(x,y,0),r,'c7985c')
    if name=='Kitchen':
        bouquet(b,(-8,-4.8,0),1.815,True)
        spool(b,(7,-5.6,0),1.34)
        sun(b,(0,-2.75,.015),1.468,True,BRASS)
    elif name=='Works':
        for x,y,s in ((-10.2,-4.8,1.15),(8.1,4.5,.96)):
            b.turn((x,y,0),[(0,s),(.18,s),(.97,.74*s),(1.16,.81*s)],DARK,10)
            b.disk((x,y,1.194),.73*s,.04,FIRE,12,glow=.81)
            b.hoop((x,y,1.19),s*.805,.05,GOLD,14,5)
            for a in ring(10):
                with b.at((x,y,0),(0,0,a)):
                    b.rod((.97*s,0,.15),(.747*s,0,1.12),.05,BRASS,5)
                    b.rod((.466*s,0,1.18),(.246*s,0,R.uniform(1.31,1.75)),.177,GOLD,6,r2=.012,glow=.71)
    b.finish()

def bridges(root):
    for n,a,c,east,x,y,length in paths():
        b=Batch('Span'+str(n),root,(x,y,0))
        with b.at(rot=(0,0,0 if east else -pi/2)):
            b.box((0,0,-.396),(length+.44,2*L,.558),INK,.042)
            count=round(length/.447)
            for j in range(count):
                xx=length*((j+.5)/count-.5)
                b.box((xx,0,-.08),(length/count-.021,2*L,.177),R.choice(['8c563a','875335','925b36','92613c']),.027)
                if j%3==1:
                    for s in (-1,1): b.disk((xx,s*(L-.48),.021),.057,.04,BRASS,7)
            for side in (-1,1):
                Y=side*L
                b.box((0,Y,-.173),(length+.365,.31,.983),DARK,.048)
                b.box((0,Y,.276),(length+.356,.34,.12),GOLD,.031)
                b.box((0,Y,.69),(length+.051,.096,.111),BRASS,.024)
                b.box((0,Y*.542,.016),(length,.034,.016),BRASS)
                for j in range(5):
                    X=length*(.25*j-.5)
                    b.box((X,Y,.09),(.223,.257,1.288),WOOD,.03)
                    b.disk((X,Y,.739),.203,.184,GOLD,8,.027)
                    if j in (0,4):
                        lamp(b,(X,Y,1.296),.923)
                for j in range(2):
                    b.rod((-.5*length+j*length,Y,-3.755),(0,Y,-.48),.217,BRASS,7)
                with b.at((0,Y,-.644),(pi/2,0,0)):
                    b.hoop(ZERO,.628,.107,GOLD,20,5)
                    b.hoop(ZERO,.873,.043,BRASS,20,5)
            if c=='Tower':
                fence=Batch('Gate',root,(x-length/2+.487,y,0))
                for i in range(-5,6):
                    fence.box((0,i*.504,1.081),(.118,.148,2.16),INK,.029)
                    fence.rod((0,i*.504,2.079),(0,i*.504,2.485),.164,GOLD,6,r2=.009)
                for z in (.169,1.992): fence.box((0,0,z),(.192,5.444,.151),BRASS,.038)
                with fence.at(rot=(pi/2,0,pi/2)):
                    fence.disk((0,1.064,0),.789,.284,BLUE,28,.041)
                    for z in (-.166,.166): sun(fence,(0,1.064,z),.579,True)
                fence.finish()
        b.finish()

layouts={'Tower':tower,'Kitchen':kitchen,'Works':foundry,'Bridges':bridges}

def maple(root,name,x,y,s):
    b=Batch(name,root,(x,y,0))
    with b.at(scale=(s,s,s)):
        b.turn(ZERO,[(0,1.48),(.191,1.48),(.372,1.254),(.637,1.27),(.772,1.401)],DARK,12)
        b.disk((0,0,.81),1.183,.123,'603734',16)
        b.hoop((0,0,.771),1.326,.076,GOLD,12)
        b.hoop((0,0,.322),1.366,.059,BRASS,12)
        trunk=[(0,0,.452),(-.327,0,1.331),(.094,.113,2.214),(.173,.05,3.27),(-.419,.039,4.135)]
        for i in range(4):
            b.rod(trunk[i],trunk[i+1],.414-i*.074,'512d2e',9,r2=.363-i*.07)
            b.ball(trunk[i],(.45-i*.076,)*3,'643935',8,5)
        for i,a in enumerate(ring(9)):
            b.rod((0,0,1.159),xy(a,1.124,.848),.22,'61302b',7,r2=.053)
            p=xy(a,R.uniform(1.35,2.18),R.uniform(2.523,4.086))
            p1=p*.73+V((0,0,.25))
            b.rod(trunk[2],p1,.214,'472b31',7,r2=.151)
            b.rod(p1,p,.162,'61282e',7,r2=.064)
            for j in range(3):
                t=p+xy(j*2.17,.735,.25+R.random()*.46)
                b.rod(p,t,.083,WOOD,6,r2=.023)
                b.ball(t,(R.uniform(.63,1.33),R.uniform(.628,1.036),.375),R.choice(['b73f25','dc5022','982c24','952f31']),8,4)
                for k in range(3):
                    f=t+xy(j+k*2.074,R.uniform(.146,.775),R.uniform(.093,.37))
                    with b.at(f,(.36,R.random()*.462,a+k)):
                        b.ball(ZERO,(.542,.392,.244),R.choice(['faaf3f','f76929','f3842e','c23325','df3e17']),7,4)
            if i in (0,3,5,6,8):
                b.rod(p,p-V((0,0,.825)),.023,RED,5)
                with b.at(p-V((0,0,1.05)),(.163,.33,a)):
                    b.box(ZERO,(.224,.038,.657),PORCELAIN,.012)
                    b.box((0,0,-.231),(.178,.05,.084),RED)
        for j in range(32):
            with b.at(xy(R.random()*tau,R.uniform(1.53,3.471),.026),(0,0,R.random()*pi)):
                b.plate([(-.118,0),(-.01,.066),(.142,0),(.016,-.062)],-.014,.011,R.choice([GOLD,'cd5026','f28341']))
    b.finish()

def strings(b,x1,x2,y,z,sag):
    path=[(x1+(x2-x1)*k/16,y+.2*sin(pi*k/16),z-sag*sin(pi*k/16)) for k in range(17)]
    b.tube(path,.027,BRASS,5)
    for i,(x,v,w) in enumerate(path[1:16]):
        with b.at((x,v,w),(R.uniform(-.61,-.194),R.uniform(-.178,.28),R.uniform(-.18,.18))):
            b.box((0,0,-.403),(.354,.038,.819),[RED,PORCELAIN,BLUE,WOOD][i%4],.009)
            b.box((0,0,-.163),(.257,.042,.061),GOLD)
            b.box((0,0,-.667),(.257,.042,.031),GOLD)

def garden(root):
    maple(root,'Maple',-7.8,4.8,1.025)
    maple(root,'MapleChild',6.8,-4.4,.834)
    b=Batch('Wishes',root)
    for x in (-8.5,8.5):
        b.turn((x,9.213,0),[(0,.512),(.83,.388),(1,.189),(5.792,.094)],WOOD,10)
        b.ball((x,9.213,5.873),.16,GOLD,10,6)
    strings(b,-8.47,8.47,9.2,5.3,1.572)
    strings(b,-8.47,8.47,9.2,3.22,1.72)
    for x in (-4.69,0,4.69):
        with b.at((x,9.357,0)):
            arch(b,ZERO,1.592,1.45,.78,True)
            lamp(b,(0,-.148,1.234),1.599,.992)
            for j in range(5):
                b.box((0,0,3.502+j*.093),(4.883-.38*j,1.589-.116*j,.11),COPPER if j%2 else BLUE,.017)
    for x,y,r in areas['Garden']['solids'][2:]: spool(b,(x,-y,0),1.27)
    for i,(x,y) in enumerate(areas['Garden']['targets']):
        # Lanterns fly free when the red bow is cut.
        b.hoop((x,-y,.069),.51,.046,BRASS,16)
        b.disk((x,-y,.036),.379,.067,'33434c',16)
        knot=Batch('Knot'+str(i),root,(x,-y,0))
        knot.rod(ZERO,(0,0,1.85),.037,BRASS,7)
        for sign in (-1,1):
            with knot.at((sign*.267,0,.743),(1.22,0,.45*sign)):
                knot.hoop(ZERO,.244,.074,RED,14,6)
            knot.rod((0,0,.721),(sign*.261,.154,.208),.072,RED,5,r2=.099)
        knot.ball((0,0,.772),.112,LIGHT,8,4,glow=.8)
        knot.finish()
        wing=Batch('Kite'+str(i),root,(x,-y,1.689))
        with wing.at(rot=(1.058,-.28,.43)):
            wing.plate([(-.778,0),(0,.562),(.778,0),(0,-.951)],-.032,0,RED)
            for sign in (-1,1):
                wing.plate([(0,.511),(sign*.71,.021),(0,.022)],.001,.031,PORCELAIN)
                wing.plate([(.125*sign,-.16),(.412*sign,-.077),(.068*sign,-.756)],.001,.033,GOLD)
                wing.disk((.225*sign,.139,.044),.076,.031,INK,9)
            wing.rod((0,.558,.067),(0,-.958,.067),.026,WOOD,6)
            wing.rod((-.779,0,.068),(.779,0,.068),.027,GOLD,6)
            wing.tube([(0,-.928,0),(.206,-1.244,-.074),(.451,-1.41,-.304),(.312,-1.78,-.674)],.047,RED,5)
        wing.finish()
    b.finish()

def pond(b,x,y,r):
    with b.at((x,y,0),scale=(r,r,r)):
        b.turn(ZERO,[(0,1),(.194,1),(.369,.927),(.395,.934)],SLATE,16)
        b.hoop((0,0,.387),.903,.041,BRASS,16,5)
        b.disk((0,0,.408),.823,.046,'1c828e',22,glow=.083)
        for j in range(13):
            angle=j*2.42
            p=xy(angle,R.uniform(.24,.676),.438+j*.0028)
            b.sector(p,.005,R.uniform(.114,.21),angle+.45,angle+5.969,0,.022,R.choice(['538253','84ad4b','91af55','37937c']),11)
            if j%4==0:
                for k in ring(6):
                    with b.at(p+xy(k,.067,.082),(.7,.6,k)):
                        b.ball(ZERO,(.102,.052,.047),'fea892' if j%3 else WHITE,7,4)
                b.ball(p+V((0,0,.105)),.047,GOLD,8,4)
        for a in ring(5):
            b.rod(xy(a,.71,.455),xy(a+.111,.854,1.073),.012,'95bd65',5)
            b.rod(xy(a+.111,.854,.998),xy(a+.14,.895,1.201),.043,COPPER,6)

def rain(root):
    b=Batch('Aqueduct',root)
    for x,y,r in areas['Rain']['solids'][:2]: pond(b,x,-y,r)
    for x,y,r in areas['Rain']['solids'][2:]: bouquet(b,(x,-y,0),1.32,True)
    for i in range(5):
        x=(i-2)*3.74
        arch(b,(x,9.453,-.724),1.415,2.824,1.093,True,i in (0,4))
    for j in (-1,1):
        b.box((0,9.414+j*.646,4.007),(18.963,.315,.812),DARK,.041)
        b.box((0,9.414+j*.646,4.471),(19.127,.34,.112),GOLD,.037)
        lamp(b,(j*4.246,8.342,2.446),1.113,1.633)
        b.box((j*2.649,7.971,1.776),(.457,.686,3.552),DARK,.05)
        b.box((j*2.649,7.968,3.46),(.572,.848,.284),GOLD,.053)
    b.box((0,9.408,4.175),(18.7,1.026,.062),'36899b',glow=.272)
    b.facade((0,7.762,2.772),.477,3.649,WOOD,16)
    mill=Batch('Mill',root,(0,7.782,2.772))
    with mill.at(rot=(pi/2,0,0)):
        for z in (-.593,.593):
            mill.hoop((0,0,z),2.29,.172,WOOD,40,6)
            mill.hoop((0,0,z),1.992,.078,BRASS,40,5)
            mill.hoop((0,0,z),2.312,.037,GOLD,40,5)
            mill.disk((0,0,z),.492,.676,WOOD,14)
            mill.hoop((0,0,z*1.52),.416,.065,GOLD,14,5)
            for a in ring(10):
                with mill.at((0,0,z),(0,0,a)):
                    mill.box((1.306,0,0),(1.924,.171,.231),WOOD,.037)
                    mill.disk((2.261,0,.121),.068,.139,GOLD,7)
        for a in ring(20):
            with mill.at(rot=(0,0,a)):
                with mill.at((2.49,0,0),(0,0,-.32)):
                    mill.box(ZERO,(.636,.113,1.421),'ab6738',.03)
                    mill.box((.266,0,0),(.117,.149,1.513),BRASS,.029)
        mill.disk((0,0,1.884),.357,.088,GOLD,8)
        mill.ball((0,0,1.949),(.149,.149,.083),SEA,12,6,glow=.726)
    mill.finish()
    for i,(x,y) in enumerate(areas['Rain']['targets']):
        p=Batch('Chalice'+str(i),root,(x,-y,0))
        p.disk((0,0,.056),.771,.115,BLUE,18,.034)
        p.hoop((0,0,.102),.766,.044,GOLD,24,6)
        p.turn(ZERO,[(.085,.49),(.226,.45),(.303,.235),(.636,.154),(.754,.193)],BRASS,10)
        bowl(p,(0,0,.736),1.29,False)
        p.disk((0,0,1.124),.395,.054,SEA,22,glow=.63)
        for a in ring(7):
            with p.at(xy(a,.345,.868),(0,.762,a)):
                p.ball(ZERO,(.115,.085,.196),BLUE,7,4)
        p.finish()
    b.finish()


def awning(b,x,y,n,c):
    with b.at((x,y,0)):
        for s in (-1,1):
            for v in (-1,1):
                b.rod((s*n*.462,v*.616,0),(s*n*.462,v*.616,3.111),.103,WOOD,8)
                b.disk((s*n*.462,v*.616,2.652),.178,.106,BRASS,9)
            b.rod((s*n*.462,-.741,2.681),(s*n*.462,0,3.681),.071,BRASS)
            b.rod((s*n*.462,.741,2.681),(s*n*.462,0,3.681),.071,BRASS)
        b.box((0,0,.734),(n,1.514,1.468),WOOD,.05)
        b.box((0,0,1.46),(n+.142,1.713,.112),'c18242',.04)
        for j in range(9):
            xj=(j-4)*n/9
            col=c if j%2==0 else 'ffd59d'
            for s in (-1,1):
                with b.at((xj,s*.523,3.3),(-s*.635,0,0)):
                    b.box(ZERO,(n/9,1.312,.116),col,.028)
            b.box((xj,-1.027,2.768),(n/9,.106,.344),col,.024)
            b.ball((xj,-1.027,2.609),(n/18,.065,.212),col,8,4)
            if j in (1,7): lamp(b,(xj,-1.103,2.064),.841,.392)
            else:
                bowl(b,(xj,-.276,1.517),.709,j%2==0)
                if j%2:
                    b.ball((xj,-.267,1.796),(.168,.179,.215),'7aad58',8,5)
        b.box((0,-.746,.848),(n+.04,.089,.133),GOLD,.025)

def atrium(root):
    b=Batch('Bazaar',root)
    for x,y,r in areas['Atrium']['solids']:
        column(root,'BazaarPier'+str(areas['Atrium']['solids'].index([x,y,r])),x,-y,r*1.21)
    for s in (-1,1):
        awning(b,s*5.716,8.619,5.51,'b43d2a' if s<0 else PATINA)
    strings(b,-8.562,8.562,9.644,5.713,1.532)
    arch(b,(0,9.32,0),2.059,2.391,.769)
    b.facade((0,9.348,2.389),1.963,.492,BLUE,44)
    with b.at((0,8.995,2.389),(pi/2,0,0)):
        sun(b,ZERO,1.383,True)
        b.hoop(ZERO,1.854,.094,BRASS,40)
    sun(b,(0,0,.013),2.263,True,BRASS)
    for a in ring(4):
        with b.at(rot=(0,0,a)):
            for i in range(4):
                b.plate([(-.28,3.83+i),(.28,3.83+i),(0,4.171+i)],.011,.035,BRASS)
    nested=Batch('Orbit',root,(0,0,.861))
    with nested.at(rot=(.924,.477,.171)):
        nested.hoop(ZERO,.885,.046,GOLD,32)
        nested.hoop(ZERO,.729,.017,GOLD,32)
        for i,a in enumerate(ring(9)):
            nested.ball(xy(a,.882),.091 if i%2 else .07,BRASS if i%2 else LIGHT,9,5)
    with nested.at(rot=(1.513,0,.818)):
        nested.hoop(ZERO,.791,.052,BRASS)
    nested.ball(ZERO,.301,LIGHT,14,8,glow=.8)
    nested.finish()
    b.finish()

def quay(root):
    b=Batch('FishMarket',root)
    awning(b,0,8.677,6.574,'1e4e78')
    for x,y,r in areas['Quay']['solids']:
        if r<1.25: spool(b,(x,-y,0),r*1.62)
        else: pond(b,x,-y,r)
    for sign in (-1,1):
        with b.at((sign*6.23,9,0)):
            arch(b,ZERO,.987,1.714,.571)
            lamp(b,(0,-.194,1.379),1.229,1.027)
    for j in range(13):
        b.box((8.614+.543*j,-.62,.034),(.534,4.593,.117),R.choice(['86503a','9b5d33','894e31']),.031)
        for s in (-1,1): b.disk((8.614+.543*j,-.62+s*1.926,.11),.063,.048,BRASS,6)
    for s in (-1,1):
        for i in range(3):
            x=10.5+i*2.317
            b.disk((x,-.62+s*2.391,.363),.218,.777,WOOD,8)
            b.hoop((x,-.62+s*2.391,.659),.241,.042,GOLD,9,5)
        lamp(b,(10.5,-.62+s*2.391,1.185),.875)
    b.finish()
    boat=Batch('Skiff',root,(17.92,-.62,-.578))
    # A brass-ribbed ferry with a folded sail. It travels across the bay in Act III.
    def hull(scale,z):
        return [(x*scale,y*scale,z) for x,y in [(0,4.239),(1.292,2.466),(1.64,.787),(1.524,-1.831),(1.006,-3.477),(-1.006,-3.477),(-1.524,-1.831),(-1.64,.787),(-1.292,2.466)]]
    boat.loft([hull(.571,-1.662),hull(.885,-.73),hull(1,.326)],'6e372b')
    boat.loft([hull(.998,.24),hull(1.02,.387)],GOLD)
    boat.loft([hull(.945,.36),hull(.96,.453)],'b17148')
    for s in (-1,1):
        for i in range(9):
            x=s*(1.53-.136*max(0,abs(i-4)-1))
            y=(i-4)*.642
            boat.rod((x*.811,y*.813,-.892),(x,y,.533),.073,BRASS,6)
        boat.rod((s*.972,-1.67,.383),(s*1.789,-4.13,.126),.059,GOLD,6)
        boat.ball((s*1.803,-4.24,.114),(.154,.631,.117),BRASS,9,5)
    boat.rod((0,.997,.342),(0,.997,5.471),.134,WOOD,10,r2=.082)
    boat.rod((0,3.927,.41),(0,.997,5.263),.032,BRASS,5)
    for j in range(7):
        height=4.934-j*.416
        w=.541+j*.164
        with boat.at((.076,.562-.356*sin(pi*j/7),height),(.048+.228*cos(pi*j/7),.042,.132)):
            boat.box(ZERO,(w*2,.065,.452),RED if j in (1,2,5) else PORCELAIN,.018)
            boat.rod((-w-.141,0,.184),(w+.141,0,.184),.041,WOOD,6)
    boat.ball((0,.997,5.53),.162,GOLD)
    lamp(boat,(0,-2.373,.954),.8)
    boat.finish()

layouts.update(Garden=garden,Rain=rain,Atrium=atrium,Quay=quay)

def engrave(root):
    # Shallow, worn mosaics keep the walkable surface level. Each ward has a
    # compass language of its own. No raised wall or railing across a bridge.
    name=root.name
    b=Batch(name+'Mosaic',root)
    colour={'Kitchen':'aa7446','Rain':'72bbbe','Garden':'cf8f4c','Works':'ae6a45',
            'Quay':'8198bf','Atrium':'c29c62','Tower':'c28848'}[name]
    if name=='Garden':
        for j in range(6):
            a=tau*j/6+.162
            with b.at((0,0,.008),rot=(0,0,a)):
                b.sector(ZERO,4.616,4.664,.056,.96,.008,.019,colour,13)
                b.sector(ZERO,5.452,5.498,.131,.975,.008,.019,colour,13)
                for k in range(5):
                    with b.at(xy(.24+k*.116,5.037,.006),rot=(0,0,.5+.131*k)):
                        b.plate([(-.265,.023),(.071,-.137),(.296,.051),(.122,.146)],.007,.019,colour)
                with b.at((1.034,0,.009),rot=(0,0,.648)):
                    b.plate([(0,0),(1.223,.292),(2.953,.13),(1.117,.073)],.007,.019,colour)
                    b.plate([(0,-.066),(1.035,-.092),(2.592,-.027),(1.326,-.369)],.007,.019,BRASS)
        for x,y in ((-9,-1.78),(1,6.35),(10,1.127),(-3,-5.972)):
            for j in range(13):
                with b.at((x+R.uniform(-1.885,1.71),y+R.uniform(-1.306,1.22),.016),(0,.067,R.random()*pi)):
                    b.plate([(-.157,0),(.026,-.063),(.154,0),(.043,.067)],-.013,.017,R.choice([COPPER,RED,GOLD]))
    if name=='Rain':
        for rad in (2.5,3.516,5.51,7.274):
            for i in range(13):
                a=tau*i/13+.343
                b.sector(ZERO,rad,rad+.042,a,a+.418,.009,.021,colour,6)
        for side in (-1,1):
            for k in range(7):
                for j in range(2):
                    shift=.271*sin(k)
                    x=side*(9.672+2*sin((k+.15)*.87))
                    y=k*1.183-3.549
                    b.sector((x,y+shift,0),.592+j*.119,.639+j*.119,0,pi,.01,.019,'6fa4b3',11)
    if name=='Works':
        for x,y in [(-3.15,2.665),(3.15,-2.665)]:
            for a in ring(12):
                with b.at((x,y,.012),(0,0,a)):
                    b.plate([(.918,-.043),(1.628,-.132),(1.366,.144),(.932,.035)],.007,.026,colour)
                    b.sector(ZERO,1.78,1.832,0,.444,.008,.018,BRASS,3)
        for side in (-1,1):
            for j in range(11):
                for v in (-1,1):
                    with b.at(((j+2)*side,v*4.556,.012),(0,0,.627*v)):
                        b.box(ZERO,(.253,.772,.02),'ab8149')
    if name=='Kitchen':
        for k in range(2):
            for j in range(41):
                t=(j-20)/20
                y=-2.742+t*t*5
                x=7.49*t-1.74*max(0,abs(t)-.691)
                b.box((x,y+k*.223,.019),(.231,.042,.018),colour)
    if name=='Quay':
        for j in range(5):
            for i in range(8):
                x=i*1.763+.86*(j%2)-7.027
                y=j*1.22-3.454
                for r in range(3):
                    b.sector((x,y,0),.736-r*.114,.773-r*.114,0,pi,.007,.019,colour,12)
    for s in (-1,1):
        for v in (-1,1):
            x,y=13.987*s,7.28*v
            if any(abs(xx-x)<3.4 and abs(yy-y)<3.6 for xx,yy,r in gaps(name)):continue
            with b.at((x,y,0)):
                for t in ring(8):
                    with b.at(rot=(0,0,t)):
                        b.plate([(.514,-.083),(.764,0),(.514,.083),(.262,0)],.011,.027,colour)
                b.hoop((0,0,.017),.922,.032,colour,20,4)
    for sign in (-1,1):
        for j in range(4):
            px=(13.947-j*5.233)*sign
            py=10.571*sign
            if any(abs(xx-px)<3.76 and abs(yy-py)<1.6 for xx,yy,r in gaps(name)):continue
            b.disk((px,py,-.17),.292,1.461,WOOD,9)
            b.disk((px,py,.486),.342,.123,BRASS,9)
            lamp(b,(px,py,.948),.743)
    b.finish()
