"""Three optional waterfront stages. Coordinates are local to each inlet."""
from tidemill import build, loft, box_cargo
from city import inlets, clip, edgePairs, extrude, on_quay
from ground import local_stones
from delta import *
from math import hypot
from pathlib import Path
import argparse

MULBERRY='5b214e'
ROSE='fa458e'
INDIGO='272648'
PAPER='acd2be'
BLEED='1c4240'
AZURE='729aff'
ELECTRIC='5df2eb'
FLAX='cf9d63'

def floor(b,key):
    site=inlets[key]
    outline=site['edge']
    tint={'Ink':'708a81','Keel':'352325','Loom':'111225'}[key]
    extrude(b,outline,-6,-.11,DARK)
    extrude(b,outline,-.281,-.036,tint)
    if key=='Ink':
        for tile,col in local_stones('Grove',outline,clip,R):
            extrude(b,tile,-.051,R.uniform(-.021,-.005),R.choice([
                '9fac9c','abc2aa','a6bba8','99ada2','93aea6','b2c3af','b7c4a5']))
    else:
        wood=key=='Keel'
        h=.761 if wood else 2.468
        yaw=.12 if wood else pi/4
        def pos(u,v):
            return (u*cos(yaw)-v*sin(yaw),u*sin(yaw)+v*cos(yaw))
        for row in range(-int(22/h),int(22/h)+1):
            a=-24-R.uniform(0,6) if wood else -10*h
            while a<22:
                f=a+(R.uniform(3.316,6.583) if wood else h*2)
                tile=[pos(x,y) for x,y in [(a+.033,row*h+.014),(f-.03,row*h+.014),
                    (f-.03,(row+1)*h-.014),(a+.033,(row+1)*h-.014)]]
                for p,q in edgePairs(outline):
                    tile=clip(tile,p,q)
                palette=['704739','774837','784c41','70493c','67423b','6f4635'] if wood else [
                    '322f54','272c50','2b3151','2c2850','393859','293353']
                if len(tile)>2:extrude(b,tile,-.066,R.uniform(-.019,-.008),R.choice(palette))
                a=f
    accent={'Ink':'a8583b','Keel':GOLD,'Loom':ELECTRIC}[key]
    for i,((x,y),(u,v)) in enumerate(edgePairs(outline)):
        a=atan2(y-v,u-x)
        length=hypot(u-x,v-y)
        x,y=(x+u)*.5,-(y+v)*.5
        with b.at((x,y,0),rot=(0,0,a)):
            b.box((0,.09,-.45),(length+.12,.28,.671),OIL)
            for z in [-.32,-1.78,-3.1]:
                b.box((0,.167,z),(length+.088,.18,.108),accent)
            steps=round(length/1.14)
            width=length/steps
            for j in range(steps):
                q=(j-(steps-1)*.5)*width
                pos=x+cos(a)*q,y+sin(a)*q
                mouth=on_quay(site,pos,width*.63)
                b.box((q,0,-.083),(width-.01,.447,.171 if mouth else .392),
                    BRASS if key=='Keel' else SLATE if key=='Ink' else INDIGO,.034)
                if not mouth:
                    b.box((q,0,.126),(width-.038,.067,.065),accent,glow=.348)
                    if i%2==0 and j==steps//2:
                        b.disk((q,0,.332),.148,.582,tint,8)
                        b.disk((q,0,.787),.13,.342,accent,8,glow=.951)
                        b.disk((q,0,1.014),.184,.079,BRASS,8)
            for j in [-1,1]:
                xx=j*(length*.5-.26)
                b.rod((xx,.27,-8),(xx,.27,-.591),.438,DARK,8,.269)
                b.rod((xx,.35,-3.33),(xx*.42,.36,-.698),.146,BRASS,7)
    for i,(x,y,r,_) in enumerate(site['props']):
        pillar=Batch(key+'Stud'+str(i),b.node,(x,-y,0))
        if key=='Keel':
            pillar.turn(ZERO,[(0,r),(.25,r),(.384,.657),(1.028,.664),(1.159,.861),(1.437,.81)],OIL,12)
            for z in (.412,.648,.857):pillar.hoop((0,0,z),.686,.111,FLAX,14)
            pillar.disk((0,0,1.423),.768,.172,BRASS,12,.043)
            sun(pillar,(0,0,1.518),.492,True)
        elif key=='Ink':
            pillar.disk((0,0,.094),r,.252,BLEED,10)
            pillar.turn(ZERO,[(.183,1.011),(.462,.663),(1.67,.502),(2.263,.286)],INK,7)
            pillar.tube([(0,-.66,.44),(.25,-.583,.728),(.043,-.53,1.005),
                (.224,-.478,1.271),(.061,-.38,1.714)],.033,GOLD,5)
            pillar.hoop((0,0,1.68),.517,.053,BRASS)
            pillar.ball((0,0,2.402),(.211,.211,.262),CRIMSON)
        else:
            pillar.turn(ZERO,[(0,r),(.311,r),(.565,.462),(1.82,.462),(1.882,.743),(2.07,.761)],INDIGO,8)
            for j in range(6):
                pillar.hoop((0,0,.715+.158*j),.487,.051,ROSE if i==1 else ELECTRIC,12,5,glow=.7)
            pillar.disk((0,0,2.094),.634,.186,BRASS,9,.051)
            pillar.disk((0,0,2.184),.404,.124,ROSE if i==1 else ELECTRIC,8,glow=.74)
    # An inlaid roundel is still visible after its bell has sunk.
    for r in [1.469,1.691,3.817]:
        b.sector(ZERO,r,r+.05,0,tau,-.012,.013,accent,64)
    for i in range(16):
        a=i*pi/8
        with b.at(rot=(0,0,a)):
            b.box((1.83,0,.013),(.396 if i%4==0 else .182,.065,.019),accent)
    bell=Batch(key+'Summon',b.node)
    bell.turn(ZERO,[(0,.79),(.163,.726),(.216,.593),(.627,.438),(.71,.332)],tint,12)
    bell.disk((0,0,.584),.55,.089,BRASS,12)
    with bell.at((0,0,1.426),(pi/2,0,0)):
        bell.hoop(ZERO,.676,.092,GOLD,26)
        bell.hoop(ZERO,.511,.016,accent,24,glow=.83)
    bell.rod((0,0,2.062),(0,0,1.447),.038,BRASS)
    bell.ball((0,0,1.326),(.174,.19,.271),LIGHT,10,6,glow=.619)
    bell.rod((0,0,1.218),(.32,-.114,.976),.037,RED,6)

def drydock(root,b):
    # Rails for rolling a hull into the ochre tide.
    for side in (-1,1):
        for offset in (-.161,.161):
            b.box((side*(4.8+offset),.19,.005),(.095,20.33,.043),BRASS)
        for j in range(15):
            y=-9.26+j*1.338
            b.box((side*4.79,y,.026),(.974,.146,.048),INK)
            for k in (-1,1):
                b.disk((side*4.79+.362*k,y,.063),.057,.073,GOLD,7)
        for j in range(7):
            y=R.uniform(-6.75,7)
            with b.at((side*R.uniform(5.4,10.71),y,.011),rot=(0,0,-.12)):
                for i in range(3):
                    b.box((i*.25,i*.098,.011),(.66,.031,.022),FLAX)
    for i in range(3):
        r=3.05+.233*i
        b.sector(ZERO,r,r+.046,.27,pi-.27,.006,.023,FLAX,21)
        b.sector(ZERO,r,r+.046,pi+.27,tau-.27,.006,.023,FLAX,21)
    b=Batch('KeelBuildings',root)
    # A second ferry is suspended from two working cranes.
    hull=Batch('UnfinishedHull',root,(0,15.264,1.593))
    for j in range(6):
        w=5.86+.766*j
        h=.566*j
        hull.loft([[(k*w,s*(1.6+.127*j),h) for k,s in [(-1,-1),(1,-1),(1,1),(-1,1)]],
                    [(k*(w+.821),s*(1.797+.127*j),h+.552) for k,s in [(-1,-1),(1,-1),(1,1),(-1,1)]]],
                  [INK,BRICK,BRASS,WOOD,BRICK,CRIMSON][j])
    for i in range(-6,7):
        x=i*1.27
        hull.rod((x*.729,-1.62,.213),(x,-2.521,3.481),.13,BRASS,7)
        if i%2: continue
        hull.box((x*.96,-2.437,2.69),(.856,.32,.592),OIL,.07)
        hull.box((x*.96,-2.621,2.71),(.692,.066,.387),GLOW,glow=.797)
    # A working deck, also seen from above when the player hugs the north edge.
    hull.box((0,0,3.347),(20.92,5.14,.292),OIL,.089)
    for j in range(-5,6):
        hull.box((0,.448*j,3.517),(20.64,.421,.067),['914836','783f31','88422c'][(j+2)%3])
    for i in range(-5,6):
        hull.box((1.835*i,0,3.595),(.132,4.964,.133),'442938')
        for j in [-1,1]:
            hull.disk((1.835*i,2.263*j,3.683),.095,.046,GOLD,8)
    for j in [-1,1]:
        hull.box((0,2.487*j,3.591),(20.86,.147,.214),GOLD)
        hull.box((0,2.307*j,3.624),(20.76,.041,.032),FLAX)
        for x in [-8.36,-5.46,-2.01,2.01,5.46,8.36]:
            hull.rod((x,2.424*j,3.443),(x,2.424*j,4.271),.081,'183446',7)
        hull.rod((-8.45,2.424*j,4.17),(8.45,2.424*j,4.17),.053,BRASS,7)
        for i in range(3):
            box_cargo(hull,((6.521+i*.966)*j,.717 if i%2 else -.11,3.55),.881,WOOD)
        hull.rod((j*5.336,0,3.563),(j*5.336,0,5.416),.133,'183446',10)
        for i in range(4):
            hull.hoop((j*5.336,0,3.78+i*.176),.556-i*.101,.102,FLAX,18,6)
    hull.disk((0,0,3.646),1.673,.092,'183446',26)
    hull.hoop((0,0,3.72),1.487,.061,GOLD,28,6)
    for q in ring(12):
        with hull.at((0,0,3.723),rot=(0,0,q)):
            hull.plate([(.231,0),(1.179,-.117),(1.437,0),(1.149,.104)],-.007,.034,GOLD)
    hull.disk((0,0,3.76),.474,.066,BRICK,16)
    for side in (-1,1):
        with b.at((side*10.467,10.69,-.018)):
            b.turn((0,0,-8),[(0,1.565),(7.7,1.189),(8.42,1.361),(13.92,.817),(14.55,1)],OIL,8)
            for i in range(3):
                h=i*2.33
                b.disk((0,0,h),1.257-i*.13,.211,BRASS,9)
                b.rod((0,0,h+.23),(-side*2.4,2.443,h+2.91),.179,BRICK)
            b.rod((-1.48*side,-.733,4.419),(-side*4.464,3.689,9.718),.36,FLAX)
            b.rod((0,0,6.609),(-side*4.671,3.783,9.916),.39,WOOD)
            b.rod((0,0,5.23),(-side*4.748,3.795,9.53),.139,GOLD)
            chain(b,(-side*4.223,3.691,9.614),5.426,.119)
            for i in range(4):
                box_cargo(b,(side*(i-1.2)*1.45,-.093,-.344 if i%2==0 else -.26),.8)
            lamp(b,(0,-.952,4.245),1.73)
        wheel('Davit'+('E' if side>0 else 'W'),root,(side*10.497,9.33,4.036),2.32,21)
        for j in range(4):
            # Leave the upper end and both bends of Track to the walker.
            # The west row follows the outer bank, past the turn to Gauge.
            x,y=((-22.65-j*3.884,5.71-j*4.67) if side<0 else (13.41+j*2.34,7.44+j*4.311))
            loft(b,(x,y,-6.275),2.823,4.266,4+j%3,rot=side*.66)

def storm(root,b):
    # Parallel pairs fan outward along the inlaid shuttle tracks.
    for i in range(12):
        with b.at(rot=(0,0,pi*i/6)):
            hue=ROSE if i%3==1 else ELECTRIC
            for j in range(3):
                r=2.17+j*.483
                b.sector(ZERO,r,r+.043,.037,.456,.007,.028,hue,7,glow=.269)
            x=R.uniform(4.89,6.328)
            for j in range(2):
                y=j*.182+.263
                b.tube([(4.024,y,.026),(x,y,.027),(x+.514,y+.525,.027),
                        (8.53+j*.88,y+.525,.027)],.026,hue if j==0 else AZURE,5,glow=.326)
                b.hoop((8.615+j*.88,y+.523,.031),.13,.021,AZURE,9,4)
        if i%2:
            with b.at(rot=(0,0,pi*i/6)):
                b.box((7.6,-.21,.011),(6.61,.155,.038),MULBERRY)
                b.box((8.45,-.236,.021),(4.31,.045,.037),ROSE,glow=.347)
    b=Batch('LoomBuildings',root)
    for j in range(19):
        a=pi*(-.13+j*.069)
        r=R.uniform(18.88,23.87)
        x,y=r*cos(a)*1.12,r*sin(a)
        w=R.uniform(1.42,2.768)
        z=R.uniform(3.76,15.78)
        if x<-14 and abs(y)<6.64: continue
        with b.at((x,y,-3.87),(0,0,a-pi*.5)):
            b.box((0,0,0),(2*w,4.7,2*z),R.choice([INDIGO,OIL,'24263b']),.086)
            for k in range(int(z*.76)):
                h=z-1.18-k*1.35
                b.box((0,-2.41,h), (w*1.8,.172,.59),INK)
                if k%2==0:
                    b.box((0,-2.586,h),(1.7*w,.144,.18),R.choice([AZURE,ROSE,ELECTRIC]),glow=.49)
                b.box((0,-2.67,h-.433),(w*1.982,.61,.146),SLATE)
            b.rod((w*.69,0,z),(w*.69,0,z+2.41),.071,INDIGO)
            b.ball((w*.69,0,z+2.526),.104,ROSE,glow=.931)
    # Suspended neon 雨. Every stroke has its own recessed tube.
    for side in (-1,1):
        with b.at((side*10.965,9.846,4.126),(pi/2,0,side*.353)):
            b.box(ZERO,(4.211,8.751,.79),INK,.161)
            for s in (-1,1):
                b.box((s*1.947,0,.554),(.117,8.352,.115),AZURE,glow=.887)
                b.box((0,s*4.211,.501),(3.982,.113,.115),ROSE,glow=.51)
            strokes=[(-1.271,1.89,1.271,1.89),(-1.09,.993,1.1,.993),
                     (-1.142,.984,-1.142,-1.426),(1.156,.951,1.156,-1.47),
                     (1.156,-1.47,.867,-1.304),(0,1.79,0,-1.373)]
            for u in [-.619,.583]:
                for v in [.483,-.417]:strokes.append((u-.141,v,u+.158,v-.286))
            for u,v,g,h in strokes:b.rod((u,v,.586),(g,h,.586),.077,ELECTRIC,8,glow=1.34)
            for j in range(5):b.box((-1.13+.57*j,-3.21,.5),(.17,R.uniform(.4,1.26),.174),ROSE,glow=.785)
    wheel=Batch('CloudShuttle',root,(0,15.181,3.543))
    with wheel.at(rot=(pi/2,0,0)):
        for i in range(17):
            a=tau*i/17
            wheel.sector(ZERO,6.473,6.837,a,a+.29,-.16,.17,INDIGO,4)
            wheel.sector(ZERO,6.53,6.589,a,a+.271,.143,.26,ELECTRIC,4,glow=.88)
            wheel.rod(xy(a,1.382),xy(a,6.466),.112,MULBERRY,6)
            wheel.rod(xy(a+.048,3.34,.182),xy(a+.048,6.018,.182),.027,ROSE,5,glow=.819)
            wheel.ball(xy(a,4.32,.133),.181,ROSE,9,5,glow=1.17)
        wheel.disk((0,0,.2),1.432,.741,INDIGO,24,.132)
        wheel.hoop((0,0,.572),1.147,.087,ELECTRIC,32,6,glow=.937)
        sun(wheel,(0,0,.603),.831,True,ROSE)

def inkstone(root,b):
    # A tapered enso, dry on the return. The tails split into bristles.
    for j in range(4):
        for i in range(43):
            a=.21+tau*i/48
            r=6.08+.323*cos(3*a)+.123*sin(5*a)+.151*j
            w=(.211 if j==0 else .086)*(.298+.598*sin(a/2))
            if j and R.random()<.186:continue
            b.sector(ZERO,r-w,r+w,a-.004,a+tau/48,-.011,.003+.003*j, [BLEED,'668378','73907d',BLEED][j],3)
    for i in range(104):
        a=R.uniform(.43,4.29)
        d=R.uniform(4.801,7.88)
        w=R.uniform(.008,.126)
        b.disk(xy(a,d,.017),w,.017,BLEED,6)
    for j in range(4):
        x,y=[(-6.12,-4.327),(8.31,3.1),(6.99,-5.064),(-4.41,7.926)][j]
        with b.at((x,y,.007),rot=(0,0,-.527)):
            for i in range(4):
                b.plate([(-R.uniform(.68,1.71),.132*i),(.012,.136*i-.046),(R.uniform(.88,2.45),.144*i),
                    (.314,.14*i+.051)],0,.008, '5c8075')
    b=Batch('InkBuildings',root)
    moon=Batch('InkMoon',root,(-3.226,16.379,5.76))
    with moon.at(rot=(1.4,0,.187)):
        moon.disk(ZERO,5.191,.247,'ec5536',64,glow=.747)
        moon.hoop(ZERO,5.341,.031,FLAX,72,5,glow=.39)
        for i in range(22):
            y=R.uniform(-3.85,3.86)
            x=R.uniform(-2,2)
            moon.box((x,y,.153),(R.uniform(.31,3.11),R.uniform(.021,.078),.069),R.choice(['f78855',CRIMSON]))
    for i in range(39):
        x=R.uniform(-24,22)
        y=R.uniform(14.829,26.63)
        h=R.uniform(4,13)+abs(x)*.342
        r=R.uniform(1.361,3.631)
        tone='799e93' if y>20 else '365553'
        with b.at((x,y,-5.261),(0,R.uniform(-.131,.11),0)):
            b.turn(ZERO,[(0,r*1.1),(h*.416,r),(h*.58,r*.726),(h*.691,r*.51),(h*.761,r*.486),(h,r*.13)],tone,6)
            for j in range(3):
                b.rod((j*.321,-r*.889,h*.387),(j*.117,-.121,h),.099,BLEED,6,r2=.018)
    # Black pines, distinct split branches, flattened pads and orange seedpods.
    for i,(x,y,k) in enumerate([(-14.2,6.76,1.529),(10.664,10.81,1.311),
              (-8.64,13.48,.924),(-16.746,-4.47,.928),(15.28,7.375,.717)]):
        with b.at((x,y,-.63),(0,0,.2*i),scale=(k,k,k)):
            b.turn((0,0,-6.41),[(0,1.693),(3.663,1.241),(6.07,.761),(6.542,.431)],INK,7)
            path=[(0,0,0),(-.711,.178,1.581),(-.831,.414,2.663),(.556,.244,3.322),
                  (1.524,-.08,4.625),(.877,.713,5.225),(1.25,.676,5.764)]
            for j,(p,q) in enumerate(zip(path,path[1:])):
                b.rod(p,q,.316-j*.046,INK,7,r2=.291-j*.046)
                if not j: continue
                side=(-1)**j
                end=(q[0]+1.334*side,q[1]-.723,q[2]+.413)
                b.rod(q,end,.12,INK,7,r2=.041)
                for n in range(7):
                    v=R.uniform(-.33,.33)
                    tx,ty,tz=(end[0]+(n-2)*.414*side,end[1]+v,end[2]+v*.69+.1*n)
                    b.ball((tx,ty,tz),(.89,.683,R.uniform(.144,.292)),R.choice([INK,'234340','30544f']),9,4)
                    if n%3==1:b.rod(end,(tx,ty,tz),.056,INK,6,r2=.032)
                    if n%4==1:b.ball((tx,ty-.25,tz-.242),.117,CRIMSON,7,5)
    # A little vermilion seal in the paving.
    with b.at((5.78,-3.5,.035),rot=(0,0,.265)):
        for i in range(4):
            with b.at(rot=(0,0,i*pi/2)):
                b.box((0,.491,0),(1.038,.068,.021),CRIMSON)
                b.box((.271,.154,0),(.086,.561,.024),CRIMSON)
                b.box((.172,.136,.011),(.172,.077,.018),CRIMSON)

def terrace(key):
    root=Group(key)
    b=Batch(key+'Floor',root)
    floor(b,key)
    {'Keel':drydock,'Ink':inkstone,'Loom':storm}[key](Group(key+'Front',root),b)
    return root

def run(parts):
    p=argparse.ArgumentParser()
    p.add_argument('--out',required=True,type=Path)
    p.add_argument('--cli',required=True,type=Path)
    p.add_argument('--only',nargs='+',choices=list(parts))
    args=p.parse_args()
    if not args.out.is_absolute() or not args.cli.is_absolute():p.error('Absolute paths required')
    args.out.mkdir(parents=True,exist_ok=True)
    for key in args.only or parts:
        build(args.out,args.cli,key,parts[key])

if __name__=='__main__':
    run({key:(lambda k=key:terrace(k)) for key in inlets})
