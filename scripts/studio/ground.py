"""Masons' plans for the thirteen terraces. All measurements are metres.
Tiles and fissures are solids and leave the shaft contours open.
"""
from math import cos, sin, pi, tau, floor
from random import Random

from fittings import Batch, V, ZERO, GOLD, BRASS, DARK, COPPER, LIGHT, INK, WOOD, SLATE, BLUE, ring, xy

# Natural cleavage in the wood contrasts with the cut glass on the central way.
STONE = {
    'Grove': ('345754','3d5c65','36535b','3f6968','35585b','3c5c55','3b5959'),
    'Bower': ('497675','51787c','648780','417277','497273','446876','426f70'),
    'Hunt': ('474950','4e4551','3b3e4c','434c58','413e47','454957','4a4a56'),
    'Mirror': ('252540','312c50','3a3761','344169','303756','353c68','403862'),
    'Crown': ('37324d','45415c','433c55','453c55','3c435c','404969','524967'),
    'Spire': ('70474c','795254','69484c','7e5451','6d4849','68474c','804c4c'),
    'Crypt': ('494651','444656','554e57','464758','5b535c','525365','555160'),
    'Chapel': ('4a4a52','544453','57474a','5a474c','674944','524047','58464c'),
    'Furnace': ('44373c','473540','543948','4e373e','4b3839','51353e','523844'),
    'Docks': ('3a565d','385968','3a5063','335663','415967','3b5e6d','355264'),
    'Haven': ('5d5a65','62555c','68626a','645c5e','595668','5c5d69','635860'),
    'Hollow': ('614634','6b513e','5d4439','594036','62423e','543939','61423c'),
    'Steps': ('465365','49586a','425564','4e5966','485360','464f5f','425369'),
}

def local_stones(name,outline,clip,dice):
    # Clip a jittered set of cells against the chamber. A gap between adjacent
    # stones reveals the dark substrate under the garden.
    pitch={'Grove':2.51,'Hunt':3.21,'Bower':1.89}[name]
    seeds=[]
    cols, rows = (9,8) if name=='Hunt' else (10,7) if name=='Grove' else (8,7)
    for j in range(-rows, rows+1):
        for i in range(-cols, cols+1):
            seeds.append(((i+(j%2)*.5+dice.uniform(-.39,.39))*pitch,
                          (j+dice.uniform(-.431,.431))*pitch*.866))
    for x,y in seeds:
        if name=='Bower' and (abs(x)>18.7 or abs(y)>15): continue
        tile=outline
        for u,v in seeds:
            dx,dy=u-x,v-y
            if dx==dy==0 or dx*dx+dy*dy>pitch*pitch*13: continue
            a=x+dx*.492,y+dy*.492
            tile=clip(tile,a,(a[0]-dy,a[1]+dx))
            if len(tile)<3:break
        if len(tile)>2:
            yield tile, dice.choice(STONE[name])

def sawn_stones(name,outline,clip,dice):
    yaw,width,height={
      'Mirror': (pi/4,2.83,2.83), 'Crown':(pi/4,2.06,2.06),
      'Chapel':(pi/2,3.85,1.17), 'Spire':(pi/2,4.21,.95),
      'Crypt':(0,1.461,2.843), 'Furnace':(0,2.58,2.58),
      'Hollow':(-pi/6,2.75,1.59),'Haven':(pi/4,1.58,1.58)
    }.get(name,(0,2.98,1.834))
    regular=name in ('Mirror','Crown','Crypt','Furnace','Haven')
    split=name=='Mirror'
    def rotate(x,y):return (x*cos(yaw)-y*sin(yaw),x*sin(yaw)+y*cos(yaw))
    for row in range(-int(22/height)-1,int(22/height)+1):
        y=row*height
        x=-width*(int(23/width)+1)+(.5*width if not regular and row%2 else 0)
        while x<22:
            w=width if regular else width*dice.uniform(.642,1.243)
            l,r=x+.016,x+w-.014
            t,b=y+.015,y+height-.016
            x+=w
            c1,c2,c3,c4=[.018+dice.random()**3*(.061 if split else .166) for i in range(4)]
            poly=[(l+c1,t),(r-c2,t),(r,t+c2),(r,b-c3),(r-c3,b),(l+c4,b),(l,b-c4),(l,t+c1)]
            chunks=[poly]
            if split and dice.random()<.73:
                chunks=[clip(poly,(l,t+.016),(r,b+.016)),clip(poly,(r,b-.016),(l,t-.016))]
            for piece in chunks:
                piece=[rotate(u,v) for u,v in piece]
                for a,d in zip(outline,outline[1:]+outline[:1]):
                    piece=clip(piece,a,d)
                    if len(piece)<3:break
                if len(piece)<3: continue
                col=dice.choice(STONE[name])
                if name=='Crown' and (row+round(x/width))%2==1:
                    col=dice.choice(('575674','54516d','53516c','514d60'))
                yield piece,col

def pave(b,name,area,holes,clip,cutout,extrude):
    dice=Random('Embernight/stone/'+name)
    sampler=local_stones if name in ('Hunt','Grove','Bower') else sawn_stones
    for poly,col in sampler(name,area['edge'],clip,dice):
        parts=[poly]
        for (cx,cy,r),hole in zip(area.get('pits',[]),holes):
            if (min(u for u,v in poly)<cx+r and max(u for u,v in poly)>cx-r and
                min(v for u,v in poly)<cy+r and max(v for u,v in poly)>cy-r):
                parts=[slab for piece in parts for slab in cutout(piece,hole)]
        z=-.014*dice.random()
        for piece in parts:extrude(b,piece,-.118,z,col)

def adorn(b,root,name,area):
    dice=Random('Embernight/detail/'+name)
    fn=treatments.get(name)
    if fn: fn(b,root,area,dice)

treatments={}

# Negative Y on the game plan points toward the altar. In Sculta that is +Y.
# Relief is deliberately shallow. Only props on the plan may obstruct movement.
def band(b,p,theta,start,end,w,col,z=.011):
    with b.at(p,(0,0,theta)):
        b.box(((start+end)*.5,0,z-.014),(end-start,w,.028),col)

def lozenge(b,p,a,h,w,col,z=.021):
    with b.at(p,(0,0,a)):
        b.plate([(-w,0),(0,-h),(w,0),(0,h)],z-.029,z,col)

def medal(b,p,col='a98550',size=.14):
    with b.at(p):
        b.disk((0,0,.023),size,.034,col,8)
        b.disk((0,0,.043),.51*size,.016,'544041',4)

def carpet(b,span,y0,y1,col,trim,dice):
    w=span*.5
    b.box((0,(y0+y1)*.5,-.019),(span,y1-y0,.06),col)
    for sign in (-1,1):
        for offset,weight in ((.081,.038),(.15,.022),(.45,.048)):
            x=sign*(w-offset)
            band(b,(x,0,0),pi/2,y0,y1,weight,trim,.017 if offset<.42 else .019)
        n=max(3,round((y1-y0)/.63))
        pitch=(y1-y0)/n
        for i in range(n):
            y=y0+pitch*(i+.5)
            lozenge(b,(sign*(w-.297),y,0),0,.21,.087,trim)
        y=y0 if sign<0 else y1
        for i in range(19):
            x=span*.911*(i/18-.5)
            band(b,(x,y,0),sign*pi/2,0,dice.uniform(.09,.314),dice.uniform(.067,.137),dice.choice([col,trim,col]))
        band(b,(0,y-sign*.07,0),0,.168-w,w-.168,.041,trim,.027)

def wick(b,x,y,h,ice=False):
    b.disk((x,y,h*.5),.079,h,'cea672' if not ice else '587d88',6)
    b.rod((x,y,h),(x+.023,y,h+.212),.072,'ffb958' if not ice else '73f2df',6,r2=.008,glow=.99)

def steps(b,root,area,dice):
    # Procession carpet with the central metalwork exposed.
    for start,end in [(-9.61,-3.188),(3.188,10.462)]:
        carpet(b,3.74,start,end,'722f3b','c59563',dice)
        for y in [start+.71,end-.71]:
            for dx in [-.51,0,.51]:
                lozenge(b,(dx,y,0),0,.298-abs(dx)*.21,.117,'ca9460')
                lozenge(b,(dx,y,0),0,.153,.069,'773b37',.031)
        for i in range(22):
            y=dice.uniform(start+.29,end-.29)
            band(b,(dice.uniform(-1.23,.86),y,0),.134,0,dice.uniform(.13,.39),.026,'843f3e',.018)
    for s in (-1,1):
        for u in (-1,1):
            for i in range(5):
                x,y=s*(3.76+.702*i),u*(7.594-.314*i)
                for k in range(3):
                    wick(b,x+dice.uniform(-.25,.21),y+dice.uniform(-.27,.26),dice.uniform(.123,.429))

def docks(b,root,area,dice):
    for sign in (-1,1):
        with b.at((sign*6.85,.397,.044),(0,0,-.14*sign)):
            for k in range(-5,6):
                x=k*.42
                r=dice.uniform(2.19,2.73)
                b.box((x,0,-.034),(.407,2*r,.089),dice.choice(('6b4a3d','65483c','715043','80553b')))
                for side in (-1,1):
                    b.disk((x,side*1.97,.016),.048,.024,'aa8250',7)
                for j in range(3):
                    band(b,(x+dice.uniform(-.136,.135),0,0),pi*.5,dice.uniform(-r,-.2),dice.uniform(.27,r),.014,'46363a',.014)
            for side in (-1,1): band(b,(0,side*1.792,0),0,-2.28,2.28,.084,'3e373e',.019)
            with b.at((.83*sign,1.056,.031)):
                for j in range(3):
                    b.hoop((j*.042,0,.069+j*.047),.438+.128*j,.062,'a17d4c',17,6)
                b.tube([(-.19,.55,.071),(-.711,.382,.064),(-.56,-.33,.041),(-.281,-1.02,.039),(-.42,-1.329,.038),(-1.695,-1.88,.072)],.064,'90744c')
        for k in range(4):
            with b.at((sign*(2.19+k*.387),-4.67+.634*k,0),(0,0,sign*.494)):
                for offset in (-.08,.08):
                    band(b,(offset,0,0),pi*.5,0,.442,.089,'7a9290')

def market(b,root,area,dice):
    carpet(b,6.96,-2.215,4.812,'783c43','bd875c',dice)
    for i in (-1,1):
        for j in (-1,1):
            with b.at((i*2.297,1.272+j*2.182,0)):
                for a in ring(6):lozenge(b,xy(a,.382),a+pi*.5,.353,.137,'c27d47')
                b.disk((0,0,.021),.111,.029,'e4ac64',9)
    for n in range(8):
        with b.at(((-1)**n*dice.uniform(4.58,5.861),dice.uniform(-5.13,5.1),0), (0,0,dice.random()*pi)):
            b.box((0,0,.021),(.237,.62,.028),'ad9973')
            for i in range(4):
                b.box((0,-.143+.083*i,.037),(.121,.023,.018),'62413d')

def chapel(b,root,area,dice):
    for a in (0,pi/2,pi,pi*1.5):
        with b.at(rot=(0,0,a)):
            band(b,(4.5,0,0),pi/2,-4.498,4.498,.049,'a98868')
            band(b,(0,4.34,0),0,-4.34,4.34,.092,'c99c56',.014)
            lozenge(b,(0,4.316,0),pi/2,.442,.171,'cd9556')
            for k in (-3.3,-2.1,2.1,3.3):
                b.disk((k,4.344,.022),.074,.023,'ead59f',8)
    for j in (-1,1):
        for k in range(4):
            with b.at((j*5.721,-1.6+k*.921,0)):
                b.box((0,0,.028),(1.241,.872,.093),'855e43',.022)
                for x in (-.49,.49):
                    band(b,(x,0,0),pi/2,-.429,.429,.077,'b88c58',.089)

def hollow(b,root,area,dice):
    for x,y,r,kind in area['props']:
        for j in range(32):
            a=dice.random()*tau
            pt=xy(a,r+dice.random()**2*1.343,.007+dice.random()*.021)
            medal(b,pt+V((x,-y,.003*j)),dice.choice(['a96e37','b37b41','d28d39','c08136']),dice.uniform(.099,.213))
    for i,a in enumerate(ring(11)):
        with b.at(rot=(0,0,a)):
            b.sector(ZERO,3.444,3.51,.04,.501,-.018,.011,'ae814b',8)
            b.sector(ZERO,3.718,3.755,.034,.511,-.018,.012,'ae814b',8)
            medal(b,xy(.287,3.61),size=.205)
    for i in range(25):
        a=dice.random()*tau
        medal(b,xy(a,dice.uniform(3.79,7.42)),dice.choice(['997343','b37c39','d09447']),size=.112)

treatments.update(Steps=steps,Docks=docks,Chapel=chapel,Hollow=hollow,Haven=market)


def spray(b,p,tone,seed,far):
    # Scalloped fans rather than spheres. Broad tips catch the moonlight.
    dice=Random('foliage/'+str(seed))
    leaves=[
        ('22435a','24586a','2d6974','478879','6ab2a8','8ccaa2'),
        ('583038','742e38','993831','bb5137','e57c3b','efa844'),
        ('253e5d','2d5169','457789','478d8e','6bb1a6','a3d7b1')
    ][tone]
    with b.at(p,(0,0,dice.random()*tau)):
        for index in range(3):
            a=index*tau/3+.49
            with b.at(xy(a,.49 if index!=2 else .187,index*.241),(0,0,a)):
                span=1.09 if index<2 else .963
                border=[xy(t,span*dice.uniform(.773,1.183)*(.878+.098*(-1)**j)) for j,t in enumerate(ring(14))]
                layers=[[(v[0]*sx,v[1]*sy,z) for v in border]
                      for z,sx,sy in [(-.217,.32,.316),(-.019,.961,.947),(.077,1,.941),(.311,.483,.572)]]
                b.loft(layers,leaves[index+1])
                for k in range(3 if far else 7):
                    a=dice.uniform(0,tau)
                    pos=xy(a,dice.uniform(.19,.639),dice.uniform(.207,.298))
                    with b.at(pos,(dice.uniform(-.43,-.114),dice.uniform(-.12,.15),a-pi/2)):
                        w,h=dice.uniform(.097,.231),dice.uniform(.351,.723)
                        b.plate([(-w,h*.71),(-.041,0),(.062,.018),(w,h*.741),(.062,h),(-.038,h*.867)],
                                -.02,.019,leaves[dice.choice([index+2,index+3])])
                if not far:
                    for k in range(4):
                        a=dice.uniform(-1.47,1.41)
                        pos=xy(a,.947,.039)
                        with b.at(pos,(dice.uniform(-1.224,-.684),.04,a-pi/2)):
                            h=dice.uniform(.439,.931)
                            b.plate([(-.106,.24),(-.049,-.173),(.062,-.106),(.102,.271),(.01,h)],
                                    -.022,.012,leaves[dice.choice([1,3,4])])
                if not far and index==2:
                    for k in range(4):
                        q=xy(dice.random()*tau,dice.uniform(.17,.754),.353)
                        b.ball(q,(.052,.073,.082),dice.choice(['f8bd73','d0ebcb','efd9a0']),6,4,glow=.258)

def blossom(b,x,y,scale,dice,tone='accfba'):
    with b.at((x,y,.013),(0,0,dice.random()*tau),scale=(scale,scale,1)):
        for a in ring(5):
            with b.at(rot=(0,0,a)):
                b.plate([(-.088,.257),(-.033,.051),(.033,.051),(.101,.267),(.022,.316)],-.019,.034,tone)
        b.disk((0,0,.034),.067,.053,'f7ae60',7,glow=.31)

def wood(b,root,area,dice):
    name=root.name
    forest=name!='Hunt'
    if forest:
        for a in ring(7 if name=='Bower' else 3):
            with b.at(rot=(0,0,a)):
                b.sector((0,1.803,0),.991,1.041,-1.543,4.646,-.039,.019,'6d9382',29)
                lozenge(b,(0,1.92,0),0,.868,.111,'82aa91',.021)
        blossom(b,0,0,2.482,dice,'aaba8b')
        for i in (-1,1):
            with b.at((i*4.37,-.41,0),(0,0,i*.73)):
                for j in range(3):
                    b.sector(ZERO,2.238+j*.24,2.274+j*.24,1.324,2.727,-.027,.014+j*.002,'659392',23)
    else:
        # Brass fangs disappearing into claw grooves.
        for a in ring(3):
            with b.at(rot=(0,0,a+.281)):
                for u in (-1,1):
                    with b.at((u*1.092,5.69,0),(0,0,-u*.32)):
                        b.plate([(-.16,.49),(0,-1.477),(.13,.44),(0,.822)],-.023,.024,'c09866')
                for i in range(3):
                    x=.404*(i-1)
                    with b.at((x,6.91,0),(0,0,.23)):
                        h=1.886-.376*abs(i-1)
                        b.plate([(-.117,.023),(.011,-h),(.081,0),(-.04,h)],-.019,.026,'151f32')
                        b.plate([(-.132,.026),(-.019,-h),(-.062,.014),(-.081,.926)],-.012,.032,'884842')
    for i in range(18):
        a=dice.random()*tau
        r=dice.uniform(3.65,7.812)
        x,y=cos(a)*r,sin(a)*r
        for j in range(dice.randint(4,9)):
            u=x+dice.uniform(-1.212,1.291);v=y+dice.uniform(-.927,1.145)
            if any((u-px)**2+(v+py)**2<(size+.676)**2 for px,py,size in area.get('pits',[])):continue
            if j==0 and forest:
                blossom(b,u,v,dice.uniform(.48,1.213),dice,'b5ddc5' if dice.random()>.36 else 'e7a2a8')
            else:
                col=dice.choice(['98733e','81a17d','5c8982','38625b','99b680'] if forest else ['834041','bc6531','b9985c','815845'])
                lozenge(b,(u,v,0),dice.random()*pi,dice.uniform(.086,.231),.062,col,.013+dice.random()*.013)
    for x,y,r,kind in area['props']:
        if kind not in ('tree','stump','post'): continue
        for j in range(11):
            a=dice.uniform(0,tau)
            pos=V((x,-y,.005))+xy(a,r*dice.uniform(1.092,1.477))
            with b.at(pos,rot=(.76,.18,a-pi/2)):
                for k in (-1,0,1):
                    with b.at(rot=(0,0,k*.63)):
                        lozenge(b,(0,.292,0),0,dice.uniform(.293,.532),.095,
                            dice.choice(['385550','49886b','799269'] if forest else ['99583d','61403d','865550']))
    if forest:
        for x,y,r in area.get('pits',[]):
            for k in range(14):
                a=dice.random()*tau
                p=xy(a,r+dice.uniform(.27,.76))
                wick(b,x+p[0],-y+p[1],dice.uniform(.073,.293),True)

def furnace(b,root,area,dice):
    # Paths from the crucibles reach the centres of the vents, below their rims.
    for x,y,r in area['jets']:
        cx,cy,rad=min(area['pits'],key=lambda p:(p[0]-x)**2+(p[1]-y)**2)
        length=((cx-x)**2+(cy-y)**2)**.5
        from math import atan2
        with b.at((x,-y,0),(0,0,atan2(y-cy,cx-x))):
            band(b,ZERO,0,r*.966,length-rad+.026,.572,'242233')
            for s in (-1,1):
                band(b,(0,s*.233,0),0,r*.964,length-rad,.072,'ab6940',.04)
            for j in range(2):
                band(b,(0,(j-.5)*.122,0),0,r,length-rad,.047,'f2833a',.028)
            for j in range(1,round((length-rad-r)/.816)):
                band(b,(r+j*.816,0,0),pi/2,-.292,.292,.056,'654434',.051)
    for x,y,r in area.get('pits',[])+area.get('jets',[]):
        for j,a in enumerate(ring(16)):
            p=V((x,-y,0))
            with b.at(p,(0,0,a)):
                band(b,ZERO,0,r+.22,r+(.76 if j%4==0 else .493),.097,'ac6b3e',.013)
                if j%4==0:
                    b.disk((r+.731,0,.025),.089,.073,'513b3e',6)
                    b.disk((r+.731,0,.068),.041,.02,'bd7a42',6)
    for s in (-1,1):
        y=s*7.55
        for side in (-1,1):
            band(b,(0,y+.392*side,0),0,-6.79,6.79,.117,'ae6944')
            band(b,(0,y+.29*side,0),0,-6.77,6.77,.047,'b68859')
        for j in range(-15,16):
            x=j*.436
            band(b,(x,y,0),pi/2,-.332,.331,.316,'262332')
            for sign in (-1,1):
                band(b,(x+sign*.106,y,0),pi/2,-.306,.305,.021,'ab4c29',.02)
    for i in range(8):
        with b.at(rot=(0,0,pi*.25*i)):
            b.plate([(.369,.087),(1.481,.093),(1.138,.483),(.548,.333)],-.021,.016,'805446')
            b.sector(ZERO,1.532,1.675,.032,.753,-.02,.014,'b27447',6)
    b.disk((0,0,.013),.242,.034,'c98944',8)
    for x,y,r,k in area['props']:
        for j in range(11):
            p=V((x,-y,.043))+xy(dice.random()*tau,r+dice.uniform(.096,.731))
            b.rod(p,p+V((.018,.017,dice.uniform(.075,.272))),.153,dice.choice(['211c2a','372638','5c3736']),5,r2=.052)

treatments.update(Grove=wood,Bower=wood,Hunt=wood,Furnace=furnace)


def plumage(b,root,area,dice):
    # The inlaid bird, seen best when the player first crests the south stair.
    for sign in (-1,1):
        for j in range(8):
            with b.at((sign*(1.027+.53*j),1.191+.293*j,0),(0,0,sign*(.72+j*.044))):
                length=2.612+j*.245
                col=['b57955','b47e4d','9e5a46'][j%3]
                b.plate([(-.221,0),(-.243,-1.131),(0,-length),(.134,-.661),(.104,.663)],
                        -.016,.011+j*.003,col)
                band(b,(0,0,0),-pi/2,-.25,length*.81,.034,'e2b370',.043)
        for j in range(4):
            with b.at((sign*(1.44+j*.413),-2.071,0),(0,0,-sign*(.289+j*.11))):
                lozenge(b,(0,-.96,0),0,1.851,.169,'b77848')
    for j in range(13):
        with b.at(rot=(0,0,tau*j/13)):
            lozenge(b,(0,1.65,0),0,.467,.071,'b87449',.055)
    b.disk((0,0,.016),1.173,.061,'8c3e3a',28)
    b.sector(ZERO,1.103,1.192,0,tau,-.01,.058,'dfac64',40)
    b.sector(ZERO,.787,.826,0,tau,.017,.052,'dc9c55',28)
    lozenge(b,ZERO,0,.642,.316,'bd7142',.052)
    for j in range(44):
        a=dice.random()*tau; q=xy(a,dice.uniform(4.381,9.2))
        if any((q[0]-x)**2+(q[1]+y)**2<(r+.32)**2 for x,y,r in area.get('jets',[])): continue
        with b.at(q,(0,0,a+.734)):
            lozenge(b,ZERO,0,.324,.068,dice.choice(['d18764','c78156','dfa16f']))

def tombs(b,root,area,dice):
    for s in (-1,1):
        for j in range(-2,3):
            with b.at((3.36*s,2.669*j,0),(0,0,-s*pi*.5)):
                b.box((0,0,.019),(2.285,3.19,.078),'302f44',.033)
                for i in (-1,1):
                    band(b,(0,i*1.405,0),0,-.938,.938,.042,'a58d77',.065)
                    band(b,(i*.941,0,0),pi/2,-1.407,1.407,.041,'897665',.068)
                    for k in (-1,1):
                        lozenge(b,(i*.921,k*1.371,0),0,.157,.108,'ae906e',.077)
                for k in range(5):
                    span=dice.uniform(.274,.661)
                    band(b,(0,-.871+k*.238,0),0,-span,span,.044,'897565',.071)
                b.sector((0,.779,0),.327,.383,0,tau,.054,.078,'af957a',20)
                lozenge(b,(0,.779,0),0,.243,.124,'cba879',.076)
                for u in (-1,1):
                    wick(b,u*.636,1.01,dice.uniform(.11,.266),True)
    for k in range(11):
        lozenge(b,(0,-6.92+k*1.32,0),0,.56,.133,'ac977f')
        b.disk((0,-6.92+k*1.32,.023),.084,.052,'736776',6)

def gallery(b,root,area,dice):
    # A split reflection. In the mirror hall everything has a second edge.
    for a in ring(4):
        with b.at(rot=(0,0,a+pi/4)):
            for size in (3.02,3.162,3.782):
                band(b,(size,0,0),pi/2,.053-size,size-.06,.044,'8989aa',.015)
            for h in [0,.41,-.41]:
                lozenge(b,(3.478,h,0),.0,.155,.123,'ccb3ae' if not h else '747691')
            for i in [-1,1]:
                band(b,(1.046*i,0,0),pi/2,-.909,.914,.034,'aaa0ae',.022)
                lozenge(b,(i*1.822,.0,0),0,.472,.172,'898eac',.036)
            b.plate([(-.63,1.29),(.69,1.26),(1.543,2.623)],-.023,.017,'545486')
    for x,y,r in area['pits']:
        with b.at((x,-y,0)):
            for i,a in enumerate(ring(12)):
                b.sector(ZERO,r+.413,r+.472,a+.023,a+.491,-.024,.017,'6798b0',6)
                lozenge(b,xy(a,r+.599),a,.081,.21,'8291b8')
    for sign in (-1,1):
        for j in range(37):
            y=dice.uniform(-4.8,4.78)
            x=sign*dice.uniform(8.801,12.517)
            with b.at((x,y,0),(0,0,dice.uniform(0,pi))):
                b.plate([(0,-.141),(.131,-.217),(.017,dice.uniform(.271,.779))],
                     -.019,.019,dice.choice(['8294ae','7b7fab','565881','596098']))

def clock(b,root,area,dice):
    for j,a in enumerate(ring(12)):
        with b.at(rot=(0,0,a)):
            b.plate([(-.233,7.011),(0,6.1),(.233,7.011),(0,7.894)],-.022,.017,'aa8454')
            b.plate([(-.119,7.011),(0,6.732),(.119,7.011),(0,7.544)],-.024,.029,'594560')
            b.sector(ZERO,8.576,8.695,.01,.51,-.027,.01,'816458',9)
            b.sector(ZERO,8.817,8.846,.011,.512,-.013,.012,'9b7959',9)
            for k in range(1,5):
                with b.at(rot=(0,0,k*tau/60)):
                    band(b,ZERO,pi/2,7.654,8.109,.067,'a78660')
            # Narrow lancets around a clock face.
            for u in (-1,1):
                with b.at((u*2.72,9.86,0),(0,0,-u*.263)):
                    lozenge(b,ZERO,0,1.083,.303,'64546b')
                    lozenge(b,ZERO,0,.714,.18,'94735d',.036)
                    lozenge(b,ZERO,0,.5,.107,'534660',.042)
            if j in (0,6):
                for u in (-1,1):
                    for i in range(8):
                        wick(b,u*(1.441+i*.285),9.251+dice.uniform(-.394,.53),dice.uniform(.121,.641))
    for h,name,size,top in ((0,'VigilHour',4.541,.084),(1,'VigilMinute',7.514,.135)):
        g=Batch(name,root)
        g.plate([(-.116,-1.571),(.116,-1.571),(.091,size*.732),(.324,size*.751),
                 (0,size),(-.324,size*.751),(-.091,size*.732)],top-.037,top,'b69260',rough=.653)
        g.plate([(-.028,-1.251),(.028,-1.251),(.036,size*.771),(0,size*.938),(-.036,size*.771)],
                top-.009,top+.009,'3f3249')
        g.sector((0,-1.581,0),.188,.291,0,tau,top-.037,top,'b69367',16)
    b.disk((0,0,.091),.511,.162,'a87f50',18)
    b.disk((0,0,.174),.36,.083,'4d3c51',18)
    b.disk((0,0,.223),.182,.041,'d8be8a',8)

treatments.update(Spire=plumage,Crypt=tombs,Mirror=gallery,Crown=clock)
