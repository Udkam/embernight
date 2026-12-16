"""The flooded reliquary. Each playable terrace has its own cut stone plan."""
from pathlib import Path
import json
from random import Random

HERE = Path(__file__).resolve().parent
from fittings import *

plan = json.loads((HERE.parents[1]/'src/game/plan.js').read_text(encoding='utf-8').split('export const plan = ',1)[1].strip().rstrip(';'))
areas = plan['areas']
quays = json.loads((HERE.parents[1]/'src/game/tide/paths.js').read_text(
    encoding='utf-8').split('export const quays = ')[1].strip().rstrip(';'))


survey=(HERE.parents[1]/'src/game/tide/inlets.js').read_text(encoding='utf-8')
inlets=json.loads(survey.split('export const inlets = ',1)[1].split(';',1)[0])
ferries=json.loads(survey.split('export const ferries = ',1)[1].split(';',1)[0])
quays.update(ferries)
streets=(HERE.parents[1]/'src/game/tide/wards.js').read_text(encoding='utf-8')
wards=json.loads(streets.split('export const wards = ',1)[1].split(';',1)[0])
avenues=json.loads(streets.split('export const avenues = ',1)[1].split(';',1)[0])
quays.update(avenues)

def on_quay(area,local,extra):
    # Include the whole stone coping at shallow crossings, not just the
    # distance from the last surveyed point. Sculta uses north-positive Y.
    x,y = area['x']+local[0],area['y']-local[1]
    for path in quays.values():
        reach = path['width']*.5 + extra
        points = path['points']
        for (ax,ay),(bx,by) in zip(points,points[1:]):
            dx,dy = bx-ax,by-ay
            ratio = max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
            if (x-ax-dx*ratio)**2+(y-ay-dy*ratio)**2 < reach**2:
                return True
    return False

SLABS = [
    ['384e62','41576b','3c5565','405f6b','485f6a','385765','37505e'],
    ['465365','49586a','425564','4e5966','485360','464f5f','425369'],
    ['335966','385868','365c6e','325264','345d66','365168','354f65'],
    ['544550','5b4951','564250','514653','584550','614d55','524b59'],
    ['424665','505572','494d69','424b69','464565','4e5270','494d67'],
]
BONE='ead7ad'
BURN='ec7330'
TEAL='70f8f3'
REED='82745c'
BRICK='35344a'
ASH='222636'
LACQUER='99282c'
SEAM='97744e'
ABYSS='121b2d'
LAVENDER='9988dd'

def cross(p,a,b):return (p[0]-a[0])*(a[1]-b[1])+(p[1]-a[1])*(b[0]-a[0])

def clip(points,a,b,sign=1):
    if len(points)<3:return []
    res=[]
    for i,c in enumerate(points):
        d=points[(i+1)%len(points)]
        u=sign*cross(c,a,b)
        v=sign*cross(d,a,b)
        if u>=0:res.append(c)
        if u*v<0:
            t=u/(u-v)
            res.append((c[0]+(d[0]-c[0])*t,c[1]+(d[1]-c[1])*t))
    return res

def edgePairs(points):
    return zip(points,points[1:]+points[:1])

def cutout(points,outline):
    for a,b in edgePairs(outline):
        yield clip(points,a,b,-1)
        points=clip(points,a,b)
        if len(points)<3:break

def extrude(b,poly,z,h,col):
    # Reject slivers made when a chipped corner coincides with a well or abutment.
    clean=[]
    for p in poly:
        if not clean or (V(p)-V(clean[-1])).length>.012:clean.append(p)
    if len(clean)>2 and (V(clean[0])-V(clean[-1])).length<.012:clean.pop()
    for _ in range(5):
        if len(clean)<3:return
        small=next((i for i,v in enumerate(clean) if abs(cross(v,clean[i-1],clean[(i+1)%len(clean)]))<1.e-5),None)
        if small is None:break
        clean.pop(small)
    if len(clean)<3 or abs(sum(a[0]*c[1]-a[1]*c[0] for a,c in edgePairs(clean)))<.012:return
    b.plate([(float(x),float(-y)) for x,y in reversed(clean)],z,h,col)

def terrace(b,name,area):
    tone=area['tone']
    edge=area['edge']
    holes=[[(x+r*cos(a),y+r*sin(a)) for a in ring(16)] for x,y,r in area.get('pits',[])]
    # Individual stones, offset courses, variable-sized chips and an independent,
    # deep foundation. Shafts are carved out of both the paving and substrate.
    parts=[edge]
    for hole in holes:
        parts=[slab for poly in parts for slab in cutout(poly,hole)]
    for poly in parts:extrude(b,poly,-1.19,-.084,ABYSS)
    from ground import pave
    pave(b,name,area,holes,clip,cutout,extrude)
    for x,y,r in area.get('pits',[]):
        p=(x,-y,0)
        with b.at(p):
            b.sector(ZERO,r-.07,r+.23,0,tau,-2.38,.053,ASH,32)
            b.sector(ZERO,r-.083,r-.021,0,tau,-.12,.068,SEAM,32)
            for j,a in enumerate(ring(14)):
                b.sector(ZERO,r-.01,r+.218,a+.044,a+.42,.02,.067,SLATE if j%2 else REED,3)
                if j%2==0:b.disk(xy(a+.201,r+.1,.091),.066,.056,GOLD,7)
            b.disk((0,0,-2.3),r,.13,'cc3218' if tone==3 else '137992',24,glow=.68)
            b.hoop((0,0,-.142),r-.092,.051,'fd8023' if tone==3 else TEAL,28,6,glow=.93)
    for x,y,r in area.get('jets',[]):
        with b.at((x,-y,.026)):
            b.disk(ZERO,r*.88,.076,INK,24)
            b.hoop(ZERO,r*.932,.076,BRASS,24,6)
            b.hoop(ZERO,r*.66,.044,BURN,24,6,glow=.667)
            for i in range(-3,4):
                b.box((i*.187*r,0,.049),(.071,2*r*sqrt(.7-(i*.187)**2),.086),COPPER,.01)

def foundation(b,name,area,roads):
    points=area['edge']
    portals=[]
    for link in roads:
        if name not in (link['a'],link['b']):continue
        if name in ('Docks','Haven','Grove','Hunt') and link['id'] not in (0,3,5,8,10):continue
        end=link['from' if name==link['a'] else 'to']
        portals.append((V((end['x']-area['x'],area['y']-end['y'])),link['width']/2+.95))
    for index,((x,y),(x2,y2)) in enumerate(edgePairs(points)):
        left=V((x,-y));right=V((x2,-y2))
        d=right-left;angle=atan2(d[1],d[0])
        total=max(2,round(d.length/1.48));dx=d.length/total
        with b.at((x,-y,0),(0,0,angle)):
            b.box((d.length*.5,0,-1.66),(d.length+.28,.57,.39),BRASS)
            b.box((d.length*.5,0,-.643),(d.length+.24,.71,1.09),BRICK)
            for i in range(total):
                a=(i+.5)*dx
                at=left+d*(a/d.length)
                mouth=any((at-p).length<r for p,r in portals) or on_quay(area,at,dx*.53)
                height=.106 if mouth else R.uniform(.24,.41)
                b.box((a,0,height*.5-.168),(dx-.021,.491,height),R.choice(['766450','696469','676072','515467']),.041)
                b.box((a,.245,-.574),(dx-.05,.196,.593),R.choice([DARK,SLATE,'404654']))
                if mouth:continue
                if i%3==1:
                    b.box((a,.14,-.85),(.273,.6,1.862),BRASS,.036)
                    b.box((a,.15,.091),(.368,.627,.159),SEAM,.031)
                    b.disk((a,.153,.214),.091,.121,GOLD,8)
            for j in range(1+round(d.length/4.18)):
                a=(j+.376)*d.length/(1+round(d.length/4.18))
                depth=R.uniform(4.71,9.567)
                b.rod((a,.19,-depth),(a,.19,-1.124),.39,ASH,7,r2=.719)
                b.disk((a,.19,-2.094),.722,.35,BRASS,8)
                b.rod((a,.1,-3.57),(a+min(1.876,d.length*.34),.1,-1.05),.191,SLATE,7,r2=.304)
                if j%2==0:
                    b.rod((a,.848,-1.052),(a,.848,-2.877),.068,BURN,5,glow=.8)
        if not on_quay(area,left,.714) and not any((left-p).length<r+.5 for p,r in portals):
            with b.at((x,-y,0),(0,0,angle)):
                b.turn(ZERO,[(-1.781,.457),(-.21,.536),(.24,.531),(.38,.32),(.5,.23)],ASH,8)
                b.disk((0,0,.315),.487,.172,BRASS,8)
                if index%2==0:lamp(b,(0,0,.797),.954)
                else:b.disk((0,0,.509),.25,.081,GOLD,8)
    # Crumbling islands hanging at different depths below the course.
    for i,a in enumerate(ring(11)):
        pos=xy(a,R.uniform(9.4,13.5),R.uniform(-4.5,-3.11))
        b.rod(pos+V((0,0,-R.uniform(4.8,9))),pos,R.uniform(.52,1.6),R.choice([DARK,ASH,BRICK]),6,r2=R.uniform(1.7,4.71))
        if i%2==0:
            p=xy(a,R.uniform(13.1,15.9),R.uniform(-4.87,-2.47))
            b.rod(p+V((0,0,-6.91)),p,.6,BRICK,7,r2=1.185)
            b.disk(p,1.276,.35,SLATE,7)
            b.disk(p+V((0,0,.22)),.879,.217,BRASS,7)

def arches(b,r,thick,shade):
    with b.at(rot=(pi/2,0,0)):
        b.sector(ZERO,r,r+thick,0,pi,-.383,.383,shade,28)
        b.sector(ZERO,r+.013,r+.09,0,pi,.368,.435,SEAM,30)
        for i in range(13):
            a=i*pi/13
            b.sector(ZERO,r+.15,r+thick+.108,a+.012,a+pi/13-.012,-.03,.402,BRICK if i%2 else SLATE,3)
        b.sector(ZERO,r-.12,r+thick+.36,pi*.464,pi*.536,.25,.63,BRASS,5)

def tower(b,p,r,h,warm=True):
    with b.at(p):
        b.turn(ZERO,[(-13,r*1.2),(h*.6,r),(h*.61,r*1.16),(h*.64,r*1.16),(h*.65,r),(h,r*.9)],DARK,8)
        for a in ring(8):
            with b.at(rot=(0,0,a)):
                b.box((0,r*.85,h*.826),(r*.48,r*.27,h*.22),INK)
                b.box((0,r*.996,h*.816),(r*.12,r*.056,h*.19),'ff9b45' if warm else '5ac0bf',glow=.77)
                b.box((.37*r,r*.88,h*.531),(.131*r,.192*r,h*.92),SLATE)
        b.disk((0,0,h),r*1.18,.38,BRASS,8)
        b.turn((0,0,h),[(.18,r*1.34),(.4,r*1.09),(r+.44,r*.385),(2.3*r+.61,.04)],'273d4e',8)
        b.ball((0,0,h+2*r+.4),.116*r,GOLD,7,4)

def cedar(b,p,r,tone=0):
    from ground import spray
    with b.at(p,scale=(r,)*3):
        stem=[ZERO,(-.21,0,1.348),(.055,0,2.57),(-.38,.15,3.7)]
        for k,(a,c) in enumerate(zip(stem,stem[1:])):
            b.rod(a,c,.412-.098*k,'472e36',8,r2=.33-.105*k)
        for i,a in enumerate(ring(6)):
            b.rod((-.089,.02,.68),xy(a,.97,.055),.26,'523636',7,r2=.074)
            pt=xy(a,R.uniform(.87,1.65),R.uniform(2.152,3.69))
            mid=pt*.65+V((0,0,.171))
            b.rod(stem[1],mid,.184,'563039',7,r2=.129)
            b.rod(mid,pt,.122,'563039',7,r2=.063)
            spray(b,pt,tone,(p,r,i),abs(p[1])>8)
            if i in (2,4):lamp(b,pt+V((0,-.1,-.934)),.67,.948)

def cathedral(b,loc,w,h,theme='nave'):
    with b.at(loc):
        for sign in (-1,1):
            a=sign*(w+.23)
            b.box((a,0,h*.5-2),(.92,1.44,h+4),SLATE,.073)
            for z in (-1,.62,h-.359,h+.193):b.box((a,-.11,z),(1.319,1.721,.271),SEAM,.036)
            b.rod((a,-.7,-.6),(a,-.7,h+.161),.247,DARK,9)
            tower(b,(sign*(w+2.411),1,-1.324),1.443,h+sign*.651+1.53,theme!='nave')
            with b.at((a,-.819,h-.574)):
                lamp(b,(0,0,-1.26),1.47,.617)
            if theme in ('nave','prayer'):
                # Long forked banners slightly out of plumb.
                with b.at((sign*(w+1.33),-.66,h+.7),(pi/2,0,.032*sign)):
                    b.plate([(-.63,0),(-.72,-4.62),(.05,-3.986),(.621,-4.48),(.62,0)],-.067,.061,LACQUER)
                    b.rod((0,-.341,.072),(.02,-3.68,.072),.032,GOLD,5)
                    b.hoop((0,-1.31,.09),.364,.045,GOLD,16,5)
        with b.at((0,0,h)):arches(b,w,.832,SLATE)
        if theme in ('nave','prayer'):
            with b.at((0,.523,h-.423),(pi/2,0,0)):
                b.hoop(ZERO,w*.933,.18,BRASS,40,7)
                b.hoop(ZERO,w*.748,.077,GOLD,40,6)
                for k,a in enumerate(ring(16)):
                    t=w*.45
                    with b.at(rot=(0,0,a)):
                        b.plate([(-t*.144,t*1.48),(0,t*.59),(t*.144,t*1.48),(0,t*1.83)],-.1,.062,'ec9958' if k%2 else '3d97aa',glow=.77)
                        b.box((0,w*.579,.116),(.054,w*.69,.081),GOLD)
                b.disk(ZERO,w*.302,.14,'48ebde',24,glow=.91)
                b.hoop((0,0,.12),w*.337,.112,BRASS,20,6)
                sun(b,(0,-.24,.119),w*.246,False)
        if theme=='fire':
            b.box((0,.944,1),(2*w,1.32,5.03),COAL)
            for i in range(-5,6):
                z=2.4+.8*cos(i)
                b.box((i*w*.171,-.164,z/2-.23),(w*.125,.56,z),FIRE,glow=.98)
            for i in range(-4,5):
                b.box((i*w*.224,-.73,1.69),(.19,.281,4.648),INK,.026)
            for j in (-1,1):
                pipe(b,[(j*(w+.83),0,4.052),(j*(w-.3),-.46,3.26),(j*(w-.54),-.53,.16),(j*(w-.09),-.77,-1.3)],.24)

def anchor(b,p,s=1):
    with b.at(p,(.11,-.28,0),scale=(s,)*3):
        b.rod(ZERO,(0,0,2.72),.113,BRASS,9,r2=.085)
        b.rod((-.7,0,2.079),(.7,0,2.079),.085,SLATE,8)
        with b.at((0,0,2.72),(pi/2,0,0)):b.hoop(ZERO,.206,.067,BRASS,16,7)
        for sign in (-1,1):
            b.tube([(0,0,.14),(.35*sign,0,.211),(.69*sign,0,.46),(.918*sign,0,.921)],.145,SLATE,6)
            b.rod((sign*.913,0,.86),(sign*1.01,0,1.318),.24,SEAM,4,r2=.019)

def ferry(b,p):
    with b.at(p,(0,0,.316)):
        outline=[(-5.3,0),(-3.67,-1.223),(1.817,-1.477),(4,-1),(5.111,0),(4,1.11),(-3.51,1.11)]
        for z,r,c in [(-1.3,.81,BRICK),(-.72,.93,'643737'),(-.174,1,BRASS),(0,.95,'5c3234')]:
            b.plate([(x*r,y*r) for x,y in outline],z-.53,z,c)
        for i in range(-6,7): b.box((i*.55,0,.07),(.51,1.921,.16),R.choice([WOOD,'845034','673339']))
        for sign in (-1,1):
            for k in (-2.6,2.1):
                b.rod((k,sign*.91,0),(k,sign*.91,2.076),.086,COPPER,8)
                b.rod((k,sign*.91,1.579),(k+(.579 if k<0 else -.579),sign*.91,2.018),.056,WOOD,7)
                lamp(b,(k,sign*1.05,1.329),.79,.181)
            b.rod((-3,sign*1.14,.614),(3.46,sign*1.14,.614),.053,BRASS,6)
            b.rod((3.46,sign*1.14,.614),(5.111,0,1.233),.054,GOLD,6)
            b.rod((-3,sign*1.14,.614),(-5.223,0,1.027),.054,GOLD,6)
        for i in range(-5,6):
            b.box((i*.471-.194,0,2.04+.17*(abs(i)/5)**3),(.52,2.583,.13),'8c2b26',.037,rough=.51)
        for side in (-1,1):
            b.rod((-2.88,side*1.187,1.934),(2.417,side*1.187,1.934),.074,BRASS,8)
        b.rod((-3.7,0,.26),(-3.7,0,4.32),.057,BRASS,7)
        with b.at((-3.7,-.074,4.281),(pi/2,0,0)):
            b.plate([(0,0),(0,-.711),(-2.142,-1.114),(-1.732,-.726),(-2.47,-.615)],-.04,.055,LACQUER)
            b.hoop((-.37,-.424,.071),.165,.021,GOLD,14)
        b.tube([(-3.7,0,4.3),(-4.71,.1,3.83),(-5.39,.43,3.92),(-6.48,.56,3.17)],.064,RED)
        anchor(b,(3.591,-.74,-.6),.792)

def awning(b,p,w):
    with b.at(p):
        for k in (-1,1):
            b.rod((k*w,0,-.06),(k*w,0,3.67),.139,'543144',9,r2=.097)
            lamp(b,(k*w,-.644,2.27),1.24,.366)
        b.rod((-w-.3,0,3.4),(w+.3,0,3.4),.181,BRASS,9)
        for i in range(11):
            x=(i-5)*w*.204
            with b.at((x,0,3.115+.237*(x/w)**2),(.21,0,0)):
                b.box((0,0,0),(w*.208,2.71,.13),['ae3e32','d88b4a'][i%2],.014)
                b.box((0,-1.28,-.25),(w*.204,.064,.49),['802325','b74c31'][i%2],.016)
                b.box((0,-1.29,-.48),(w*.204,.063,.078),GOLD)
            b.turn((x,-.19,.12),[(0,.151),(.13,.249),(.36,.258),(.423,.113),(.53,.129)],PORCELAIN,9)

def landmarks(parent,area,roads):
    name=parent.name
    b=Batch(name+'Fresco',parent)
    if name=='Docks':
        ferry(b,(14.34,10.9,-1.384))
        anchor(b,(-14.79,4.53,.202),.97)
        for s in [-1,1]:
            a=5.24*s
            b.rod((a,9.84,-8),(a,9.84,5.31),.31,WOOD,8)
            b.rod((a,9.83,3.2),(a-1.97*s,9.8,4.73),.168,BRASS,8)
            b.rod((a-2.33*s,9.82,4.644),(a+.79*s,9.82,4.955),.182,WOOD,8)
            lamp(b,(a-1.553*s,9.77,3.072),1.463,.68)
            if s<0:wheel('Winch',parent,(-5.854,9.75,1.713),1.74,19)
        # Keep the new west stair and the underside of the turntable clear.
        for i in range(4):tower(b,(-17.47-1.4*cos(i),7.3-i*3.72,-6.3),1.49,4+i*.74)
    elif name=='Steps':
        for j in (-1,1):
            x=j*7.74
            cathedral(b,(x,11.2,-.5),2.534,3.264,'arcade')
            for i in range(5):lamp(b,(x+(i-2)*.904,10.2,2.808-.95*cos(i*.94)),.898,.53)
    elif name in ('Chapel','Crypt'):
        cathedral(b,(8.83 if name=='Chapel' else 0,11.5,-.2),3.827,4.07,'prayer' if name=='Chapel' else 'arcade')
        if name=='Crypt':
            for i in (-1,1):
                b.rod((i*2.67,10.7,-.1),(i*2.67,10.8,6.173),.28,BRASS,6,r2=.062)
                chain(b,(i*1.61,10.26,6.8),4.457,.171)
            b.turn((0,10.32,.94),[(0,2.8),(.47,2.6),(1.07,2.18),(1.364,2.45)],'49485e',8)
            sun(b,(0,10.4,2.35),1.414,True)
    elif name in ('Grove','Bower','Hunt'):
        for j in range(9):
            x=R.uniform(-11,11)
            if name!='Bower' and abs(x-(2 if name=='Hunt' else -1.6))<5.23: x=4.76+j*.966 if name=='Grove' else -4.8-j*.847
            p=(x,R.uniform(17.54,21.89) if name=='Hunt' else R.uniform(12.83,16.881),R.uniform(-3.7,-.748))
            cedar(b,p,R.uniform(1.19,2.096),2 if name!='Hunt' else 1)
        if name=='Hunt':
            for k in [0,1,2,3,9,10]:
                with b.at((-11+k*2.13,16.81,-.3),(.217,R.uniform(-.32,.32),0)):
                    b.rod(ZERO,(0,0,R.uniform(1.5,4.1)),.48,REED,7,r2=.047)
        else:
            for i in (-1,1):
                b.rod((i*5.6,11.5,-5),(i*5.6,11.5,4.58),.169,BRASS,8)
                lamp(b,(i*5.6,11.5,4.551),1.733)
            b.tube([(-4,11.5,4),(-2,11.5,3.5),(0,11.5,3.3),(2,11.5,3.5),(4,11.5,4)],.044,GOLD,6)
            for i in range(-3,4):
                b.box((i*1.064,11.51,2.866+.066*i*i),(.31,.083,.841),WHITE if i%2 else RED)
    elif name in ('Furnace','Hollow'):
        cathedral(b,(-6.6,11.83,0),3.99,3.119,'fire')
        wheel(name+'Wheel',parent,(-6.6,11.48,4.937),1.896)
        for j in (0,1,2):
            x=7.33+2.653*j
            tower(b,(x,12.79,-2),1.513,5+j*.94)
            chain(b,(x,10.4,6.741),5.706,.186)
    elif name=='Haven':
        awning(b,(-5.27,9.5,-.14),2.74)
        awning(b,(5.27,9.21,-.14),2.65)

        # Counterweights and winding drums for the submerged northern crossing.
        for k in (-1,1):
            x=k*3.918
            b.turn((x,12.18,-5.08),[(0,.817),(4.832,.812),(5.027,.708),(8.91,.54),(9.296,.784),(9.792,.36)],DARK,8)
            for z in [-1,.523,3.834,4.092]:
                b.disk((x,12.18,z),.766,.142,SEAM,8)
            b.box((x,12.18,4.681),(1.036,1.083,.618),BRASS,.067)
            b.rod((x,12.18,5.023),(x,12.18,5.85),.474,BRASS,8,r2=.044)
            wheel('WindDrum'+('West' if k<0 else 'East'),parent,(x,11.516,1.642),1.1,14)
            chain(b,(k*3.391,12.113,3.871),8.316,.118)
            lamp(b,(x,10.48,3.733),1.12,.435)
            for i in range(4):
                lamp(b,(k*(3.427+i*1.036),8.774,4.071+.728*cos(i*1.321)),.882)
    elif name=='Mirror':
        for j in (-1,1):
            cathedral(b,(j*8.4,11.572,-.611),3.718,3.991,'nave')
            chain(b,(j*6.4,10.98,7),6.767,.224)
    elif name=='Spire':
        for i in (-1,1):
            for j in range(3):
                x=i*(7.353+j*3.36)
                tower(b,(x,11.826-j*2.1,-1),1.137,8-j*1.2)
                with b.at((x,10.55-j*2.1,5.6-j*1.219),(pi/2,0,0)):
                    b.plate([(-.67,0),(-.62,-4),(.712,-4.602),(.651,0)],0,.117,RED)
                    sun(b,(0,-1.78,.13),.624)
    elif name=='Crown':
        cathedral(b,(0,15.8,-.681),5.93,6.157,'nave')
        # Six metres of swinging porcelain, with its own live clapper.
        support=Group('Throne',parent,(0,9.39,1.185))
        bell(support)
        for s in (-1,1):
            for j in (0,1):
                chain(b,(s*(2.33+j*1.78),14.26-j*.34,10.611),9.813,.259-j*.093)
                wheel('NaveWheel'+str(s+1)+str(j),parent,(s*(6.348+j*4.171),13.54-j*2.588,1.79),2.752-j*.46,18)

def inlay(b,area):
    name=area['role']
    n={'landing':8,'hound':3,'heron':6,'gauntlet':4,'crown':12,'spring':5,'dojo':4}.get(name,8)
    rad={'crown':4.84,'hound':4.226,'heron':4.027,'gauntlet':3.8,'dojo':3.82}.get(name,2.65)
    if area.get('jets'):rad=1.811
    shade=['738b85','92826a','6c9b96','ae7352','98827b'][area['tone']]
    with b.at((0,0,.013),scale=(rad,rad,1)):
        b.sector(ZERO,.902,.942,0,tau,-.04,.014,shade,64)
        b.sector(ZERO,1.032,1.049,0,tau,-.04,.014,shade,64)
        for j in range(n):
            a=tau*j/n
            with b.at(rot=(0,0,a)):
                b.plate([(-.048,.961),(0,.802),(.048,.961),(0,1.12)],-.036,.022,GOLD if j%2==0 else REED)
                b.sector(ZERO,.963,1.018,.092,tau/n-.092,-.039,.012,SEAM,6)
        if name=='landing':
            b.sector(ZERO,.355,.405,pi-.37,tau+.38,-.061,.024,shade,32)
            b.sector((0,.429,0),.139,.174,0,tau,-.043,.023,shade,18)
            b.box((0,-.092,0),(.062,.812,.047),shade)
            b.box((0,.163,0),(.6,.063,.044),shade)
        elif name in ('crown','forge','gauntlet','battle'):
            with b.at((0,-.197,.022)):sun(b,ZERO,.599,name=='crown',shade)
        else:
            for a in ring(n):
                with b.at(rot=(0,0,a)):
                    b.plate([(-.094,.24),(0,.062),(.094,.24),(0,.726)],-.011,.017,shade)
        if name in ('crown','gauntlet','hound','heron'):
            for i in range(32):
                a=tau*i/32
                with b.at(rot=(0,0,a)):
                    b.box((0,1.23 if i%4==0 else 1.18,0),(.019,.188 if i%4==0 else .084,.047),shade)
            b.sector(ZERO,1.695,1.71,0,tau,-.048,.013,shade,88)

def details(b,area):
    # Lodged between seams at the edges, out of the combat silhouette.
    for a,c in edgePairs(area['edge']):
        for _ in range(7):
            t=R.random()
            s=R.uniform(.817,.986)
            x=(a[0]*(1-t)+c[0]*t)*s
            y=-(a[1]*(1-t)+c[1]*t)*s
            if R.random()<.56:
                b.rod((x,y,-.042),(x,y,R.uniform(.048,.163)),R.uniform(.044,.24),R.choice(['526276',BRICK,SLATE,REED]),5,r2=.039)
            elif area['tone'] in (0,2,4):
                with b.at((x,y,0),(0,0,R.random()*tau)):
                    for k in (-1,0,1):
                        b.rod((k*.112,0,-.022),(k*.28,.1,R.uniform(.17,.58)),.082,R.choice(['387273','3e5559','9f7955']),4,r2=.005)
    for x,y,r,kind in area['props']:
        for j,a in enumerate(ring(8)):
            p=xy(a,r*1.107,.011)+V((x,-y,0))
            b.rod(p,p+xy(a,.071,R.uniform(.05,.273)),R.uniform(.043,.183),R.choice([SLATE,REED,DARK]),6,r2=.046)
            if j%3==0:
                b.disk(p+V((0,0,.104)),.071,.253,BONE,7)
                b.ball(p+V((0,0,.291)),(.045,.045,.101),'ffbe56',7,4,glow=.98)

def prop(parent,name,x,y,r,kind):
    if kind=='post':
        column(parent,name,x,-y,r*1.253)
        return
    b=Batch(name,parent,(x,-y,0))
    with b.at(scale=(r,)*3):
        if kind=='tree':
            cedar(b,ZERO,.971,1 if parent.name in ('Docks','Haven') else 2)
            return
        b.disk((0,0,.102),.974,.249,BRICK,12,.06)
        b.disk((0,0,.273),.856,.112,SEAM,12,.036)
        if kind=='bell':
            b.turn((0,0,.281),[(0,.68),(.099,.832),(.22,.78),(.41,.65),(.912,.502),(1.25,.47),(1.51,.221)],PORCELAIN,18)
            for z,c,t in [(.421,GOLD,.822),(.612,BLUE,.711),(.685,BLUE,.668),(1.299,BLUE,.501),(1.507,GOLD,.477)]:
                b.hoop((0,0,z),t,.038,c,18,5)
            with b.at((0,0,1.924),(pi/2,0,0)):b.hoop(ZERO,.218,.072,BRASS,12,6)
            for j,a in enumerate(ring(12)):
                b.ball(xy(a,.607,1),(.071,.078,.192),BLUE,7,4)
        elif kind=='lantern':
            b.turn(ZERO,[(.31,.66),(.581,.61),(.831,.349),(1.43,.336),(1.727,.746),(1.949,.746)],DARK,8)
            b.disk((0,0,1.91),.81,.118,BRASS,8,.026)
            b.disk((0,0,2.32),.574,.76,'ff8e31',8,glow=.96)
            for a in ring(8):b.rod(xy(a,.586,1.94),xy(a,.586,2.782),.071,INK,6)
            b.turn((0,0,2.747),[(0,.856),(.133,.817),(.361,.369),(.685,.161)],BRICK,8)
            b.disk((0,0,2.801),.917,.086,BRASS,8)
            b.ball((0,0,3.461),.14,GOLD,8,5)
        else:
            for i,a in enumerate(ring(9)):
                z=R.uniform(.33,.941)
                b.rod(xy(a,.49,.216),xy(a,.49,z),.271,SLATE,6)
            b.disk((0,0,.573),.317,.651,DARK,8)
            b.disk((0,0,.418),.804,.135,BRASS,10)

def environment(name,roads):
    area=areas[name]
    root=Group(name)
    b=Batch(name+'Stone',root)
    R.seed('Embernight/fixtures/'+name)
    terrace(b,name,area)
    if name not in {'Haven','Grove','Spire','Mirror','Furnace','Crypt','Bower'}:inlay(b,area)
    details(b,area)
    from ground import adorn
    adorn(b,root,name,area)
    foundation(Batch(name+'Foundation',root),name,area,roads)
    landmarks(root,area,roads)
    if name=='Hunt':
        from delta import shrine
        shrine(root)
    for j,(x,y,r,kind) in enumerate(area['props']):
        if name=='Hunt' and kind=='post':
            # The independently animated lamp and its jaw-height socket use this exact post.
            from delta import plinth
            plinth(root,j,x,-y,r)
        else:
            prop(root,name+'Prop'+str(j),x,y,r,kind)
    return root

def ways(roads):
    R.seed('Embernight/bridges')
    root=Group('Crossings')
    for link in roads:
        # Terminate the piers outside the new stone banks at y=40.78 and 17.22.
        original=link['center']
        if link['id'] in (0,5):
            y0,y1=(45.99,40.91) if link['id']==0 else (17.07,9.75)
            link={**link,'center':{'x':0,'y':(y0+y1)/2},'length':y0-y1}
        c=link['center']
        b=Batch('Way'+str(link['id']),root,(original['x'],-original['y'],0))
        w=link['width']/2
        half=link['length']/2
        wooden=link['id'] in (0,1,2,6,10,14,15)
        with b.at((c['x']-original['x'],original['y']-c['y'],0),rot=(0,0,-link['yaw'])):
            b.box((0,0,-.424),(half*2+6.42,w*2,.488),WOOD if wooden else DARK)
            length=half*2+6.47
            n=round(length/(.632 if wooden else 1.343))
            dx=length/n
            for i in range(n):
                a=(i+.5)*dx-length*.5
                if wooden:
                    b.box((a,0,-.149),(dx-.03,2*w+R.uniform(-.034,.182),.231),R.choice(['6d4943','885746','804b35','74504a']),.039)
                    for j in (-1,1):b.disk((a,j*(w-.395),-.029),.046,.053,BRASS,6)
                else:
                    for j in (1,-1):
                        b.box((a,j*w*.493,-.147),(dx-.021,w*.976,.233),R.choice(SLABS[1]),.026)
                    if i%3==1:
                        b.box((a,0,-.036),(.123,2*w,.034),SEAM)
                if i>2 and i<n-3 and i%3==0:
                    b.box((a,0,-.617),(.336,w*2+.534,.433),BRASS if wooden else SLATE)
            if link['a']=='Haven' and link['b']=='Mirror':
                for j in (-1,1):
                    b.box((0,j*.573,-.038),(half*2,.081,.077),BRASS)
                for i in range(-3,4):
                    with b.at((i*1.173,0,0),rot=(0,0,pi/4)):
                        b.box(ZERO,(.411,.411,.056),'54978b')
                        b.box((0,0,.041),(.181,.181,.055),GOLD,glow=.33)
            for j in (-1,1):
                y=j*(w+.103)
                b.box((0,y,-.412),(length,.35,.61),BRICK)
                b.box((0,y,-.153),(2*half+.211,.35,.477),SEAM)
                step=round(half/1.944)
                for k in range(step+1):
                    a=(half-.245)*(2*k/step-1)
                    b.rod((a,y,-1.84),(a,y,.977),.173,WOOD if wooden else DARK,7)
                    b.disk((a,y,.936),.217,.184,BRASS,7)
                    b.rod((a,y,-2.763),(a+(.971 if k<=step/2 else -.971),y,-.569),.13,COPPER,6)
                    if k in (0,step):
                        b.rod((a,y,-8.731),(a,y,-.49),.608,BRICK,7,r2=.472)
                        lamp(b,(a,y,1.403),.946)
                    if k!=step:
                        nextA=(half-.245)*(2*(k+1)/step-1)
                        b.tube([(a,y,.746),((a+nextA)*.5,y,.4),(nextA,y,.746)],.049,BRASS,6)
                if link['id']==18:
                    for s in (-1,1):
                        b.rod((half*s,y,-1),(half*s,y,4.1),.178,BRASS,7)
                        b.rod((half*s,y,4.21),(half*s,y,5.774),.27,GOLD,7,r2=.021)
                    b.tube([(-half,y,4.15),(-half*.6,y,2.99),(0,y,2.29),(half*.6,y,2.99),(half,y,4.15)],.09,SEAM,7)
                    lamp(b,(0,y,1.73),1.33,.251)
    return root

def vista():
    R.seed('Embernight/vista')
    root=Group('Vista')
    b=Batch('Silhouette',root)
    for j in range(6):
        tower(b,((j-3)*2.174,R.uniform(-2,2),-9.1),R.uniform(.86,1.624),R.uniform(3.8,9.313),j%2)
    for j in range(4):
        x=(j-2)*3.31
        b.rod((x,1,-21),(x,1,-4.86),.821,ABYSS,7)
        with b.at((x+1.65,1,-5.741),(pi/2,0,0)):
            b.sector(ZERO,1.462,2.13,0,pi,-.622,.625,BRICK,12)
    return root

def relics():
    root=Group('Keepsakes')
    b=Batch('Pitcher',root,(-2,0,0))
    b.turn(ZERO,[(0,.218),(.133,.396),(.33,.442),(.58,.402),(.763,.262),(.864,.278)],'ad422c',12)
    b.disk((0,0,.859),.286,.112,GOLD,14)
    b.disk((0,0,.911),.219,.035,INK,12)
    for a in ring(7):
        b.rod(xy(a,.436,.261),xy(a,.392,.558),.04,FIRE,6,glow=.86)
    b.hoop((0,0,.237),.423,.025,BRASS,12)
    b.hoop((0,0,.636),.372,.039,BRASS,12)
    b=Batch('Altar',root,(1,0,0))
    for z,r,col in [(.07,.9,BRICK),(.23,.728,SEAM),(.37,.641,DARK),(.61,.509,DARK),(.827,.659,BRASS),(.982,.721,GOLD)]:
        b.disk((0,0,z),r,.202,col,8,.038)
    for a in ring(8):
        b.rod(xy(a,.473,.27),xy(a,.527,.79),.131,STEEL,7)
        b.rod(xy(a,.49,.983),xy(a,.662,1.633),.121,BRASS,5,r2=.024)
    b.ball((0,0,1.36),(.434,.434,.586),TEAL,10,7,glow=1)
    b=Batch('Seal',root,(3,0,1.3))
    with b.at(rot=(pi/2,0,0)):
        b.hoop(ZERO,.612,.062,GOLD,20)
        b.hoop(ZERO,.437,.037,FIRE,18,6,glow=.76)
        for a in ring(6):b.ball(xy(a,.607),.079,WHITE,6,4,glow=.94)
        b.plate([(-.159,0),(0,-.373),(.159,0),(0,.391)],-.128,.128,BONE,glow=.59)
    return root
