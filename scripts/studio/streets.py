"""Moving street furniture and the coloured-glass conservatory.

Everything is local to a real district model. The tram cable is a curve
between the same two landings used by the journey. Z is height in Sculta.
"""
from inlets import *
from tidemill import figure
from city import wards
from math import tau

berry='e36b99'
ultra='2b356c'
glass=['f2b553','dd629d','57d7d0','8756c3','ed7164','2ec8bf']
lead='112830'
golden='ffeb94'

def rosette(b,center,r,n,phase=0):
    # The outer panes have their own closed solids. Inlaid brass is modelled
    # on the camera side of each coloured face, never painted into a texture.
    with b.at(center,(pi/2,0,0),scale=(r,r,r)):
        b.disk((0,0,-.065),1.034,.093,lead,n*3)
        for j in range(n):
            t=j*tau/n+phase
            a=pi/n
            q=[(.141,0),(.422*cos(a),.412*sin(a)),(.751*cos(a),.698*sin(a)),(.954,0),
               (.751*cos(a),-.698*sin(a)),(.422*cos(a),-.412*sin(a))]
            with b.at(rot=(0,0,t)):
                b.plate(q,-.023,.037,glass[j%len(glass)],glow=.497)
                for k in [-1,1]:
                    b.rod((.413*cos(a),.373*k*sin(a),.044),(.695,.112*k*sin(a),.044),.011,GOLD,5)
                    b.rod((.695,.112*k*sin(a),.044),(.918,.016*k,.044),.01,lead,5)
                b.ball((.581,0,.043),(.062,.041,.023),golden,7,4,glow=.62)
                b.plate([(.211,0),(.372,.633*sin(a)),(.522,0),(.375,-.633*sin(a))],.039,.052,PEARL,glow=.39)
                b.disk((.937,0,.047),.034,.031,BRASS,7)
        for d,th,col in [(.223,.031,BRASS),(.339,.017,GOLD),(.763,.016,lead),(.978,.028,GOLD),(1.028,.023,lead)]:
            b.hoop((0,0,.067),d,th,col,n*4,5)
        b.disk((0,0,.069),.201,.071,SILVER_LIGHT,15,glow=.891)
        b.ball((0,0,.11),(.12,.12,.116),golden,13,6,glow=.82)

SILVER_LIGHT='ecf3c7'

def conservatory(root,b):
    for side in [-1,1]:
        for j in range(4):
            x=side*(3.42+j*1.667)
            h=6.246-abs(x)*.318
            with b.at((x,10.647,h),(pi/2,0,0)):
                poly=[(-.816,-.271),(-.752,1.673),(0,2.637),(.739,1.716),(.821,-.271)]
                b.plate(poly,-.039,.021,ultra)
                b.plate([(-.68,.142),(-.626,1.573),(0,2.492),(.626,1.572),(.68,.142),
                         (0,-.087)],.022,.077,glass[(2*j+(side+1)//2)%6],glow=.26)
                for k in [-1,1]:
                    b.rod((k*.773,-.067,.127),(k*.773,1.673,.127),.061,BRASS,6)
                    b.rod((k*.773,1.673,.127),(0,2.585,.127),.061,BRASS,6)
                    b.rod((k*.774,.258,.127),(-k*.681,1.39,.127),.043,lead,6)
                b.ball((0,1.626,.115),(.169,.328,.106),PEARL,10,5,glow=.62)
            b.rod((x,10.677,h-.265),(x,10.677,h-3.024),.073,BRASS,6)
        for j in range(3):
            rosette(b,(side*(4.394+j*2.167),9.952,3.513-j*.311),1.044-j*.075,8)
        for j in range(5):
            x=side*(4.881+j*1.44)
            h=2.13+1.262*sin(j*2.263)**2
            with b.at((x,7.879,-.493)):
                b.rod(ZERO,(side*.32,0,h),.049,JADE,6)
                for k in range(4):
                    v=k*.31+h*.269
                    s=(-1)**k
                    b.rod((.137*side,0,v),(s*1.118,0,v+.407),.199,BLEED if k%2 else JADE,6,.013)
                for k in ring(5):
                    b.rod((side*.32,0,h),(.71*cos(k)+side*.32,.711*sin(k),h+.52),.226,berry,7,.049,glow=.329)
                b.ball((side*.32,0,h+.34),.232,golden,7,6,glow=.8)
    rosette(b,(0,9.99,5.321),3.791,18,.098)
    for j in range(16):
        a=tau*j/16
        with b.at((0,9.856,5.321),(pi/2,0,0)):
            b.rod(xy(a,3.888),xy(a,4.127+.472*(j%2)),.083,GOLD,6,.022)
    # Six rigid petal leaves and a silver pistil open on the floor.
    for j in range(6):
        a=tau*j/6
        leaf=Batch('PrismLeaf'+str(j),root,xy(a,.631,1.329))
        # Rest direction +X. The in-game hinge also sets its radial azimuth.
        for k in (-1,1):
            pts=[(0,0),(.62,.33*k),(1.31,.422*k),(1.776,.153*k),(2.158,0),(1,.042*k)]
            leaf.plate(pts,0,.056,glass[(j+3)%6],glow=.472)
            leaf.rod((.091,0,.064),(1.26,.279*k,.067),.018,BRASS,5)
        leaf.rod((.067,0,.073),(2.133,0,.063),.029,PEARL,6,glow=.711)

def astrolabe(root,b):
    for j,r in enumerate((3.487,2.91,2.237)):
        gear=Batch('OrbitRing'+str(j),root,(0,4.121,4.422))
        gear.hoop(ZERO,r,.088,BRASS,56,6)
        gear.hoop(ZERO,r-.16,.035,golden,48,5,glow=.243)
        for i in range(24):
            a=tau*i/24
            gear.rod(xy(a,r-.068),xy(a,r+.124+.21*(i%3==0)),.044,GOLD,6)
            if i%6==0:gear.ball(xy(a,r-.056),.163,PEARL if i else ROSE,9,5,glow=.79)
    for side in [-1,1]:
        x=3.684*side
        b.turn((x,4.107,0),[(0,.787),(.47,.663),(.519,.336),(3.86,.143),(4.335,.394)],OIL,10)
        b.ball((x,4.107,4.328),.46,BRASS)
        b.hoop((x,4.107,.747),.362,.073,GOLD)
    star=Batch('Orrery',root,(0,4.121,4.422))
    star.ball(ZERO,.884,golden,18,9,glow=.946)
    for a in ring(12):
        star.rod(xy(a,.72),xy(a,1.731),.157,BRASS,7,.021)
        star.ball(xy(a,1.317),.114,JADE,9,6,glow=.483)

def rain_line(root):
    # Cable shoe height = carriage floor + 3.416. The lifting line is
    # slightly above so the wheel rims meet the actual cable.
    a,b=wards['Tram'],wards['Drums']
    ux=b['x']-a['x']
    uy=a['y']-b['y']
    width=hypot(ux,uy)
    span=Batch('HighCable',root)
    def point(t,shift=0,rise=0):
        return (ux*t+shift*uy/width,uy*t-3.2-shift*ux/width,3.679+11.4*sin(t*pi)+rise)
    for n in [0,1]:
        for i in range(48):
            span.rod(point(i/48,0,n*.319),point((i+1)/48,0,n*.319),.047 if n else .066,BRASS if n else INK,7)
        for j in range(1,16):
            span.rod(point(j/16),point(j/16,0,.319),.044,STEEL,6)
        for shift in [-2.966,2.966]:
            cur=point(n,shift,.578)
            span.rod((cur[0],cur[1],3.62),cur,.189,ultra,8)
            span.ball(cur,.237,ELECTRIC,9,6,glow=.925)
        span.rod(point(n,-3.123,.512),point(n,3.123,.512),.142,ROSE,8,glow=.483)
        y=point(n,0,.223)
        for k in (-1,1):
            with span.at(y,(pi/2,0,atan2(uy,ux))):
                span.disk((0,0,k*.174),.521,.172,INDIGO,16)
                span.disk((0,0,k*.293),.386,.097,BRASS,12)
                span.disk((0,0,k*.361),.217,.054,glow_blue,9,glow=.631)
    for j in (5,15):
        t=j/20
        a1=point(t,2.66,.041)
        a2=point(t,-2.66,.041)
        for q in [a1,a2]:
            # Stanchions anchor outboard of each gliding shoe.
            span.rod((q[0],q[1],-5.677),q,.484,INDIGO,9,.193)
            for n in range(6):span.disk((q[0],q[1],n*1.874-.178),.57-n*.03,.14,BRASS if n%2 else ELECTRIC,9)
            span.ball(q,.269,ELECTRIC,10,6,glow=.783)
        span.rod(a1,a2,.095,STEEL,8)
        for side in [-1,1]:
            span.rod(point(t,side*2.735,-4.664),point(t,side*.521,.114),.077,STEEL,7)
            span.rod(point(t,side*2.735,-4.664),point(t,side*3.132,2.347),.064,ROSE,6,glow=.385)

glow_blue='06c1db'

def signboards(b):
    # Ranks of projecting sign blades facing the street. Their lettering
    # is raised metal. The luminous strokes reflect pink and cyan.
    for z,x in enumerate((-7.4,-4.84,-2.28,2.28,4.84,7.4)):
        h=[7.72,5.651,9.734,9.734,5.651,7.72][z]
        col=[ELECTRIC,ROSE,AZURE][z%3]
        with b.at((x,12.968,h),(pi/2,0,0)):
            b.box((0,0,0),(2.364,7.737,.547),INDIGO,.093)
            for k in (-1,1):
                b.box((k*1.006,0,.29),(.091,7.517,.162),col,glow=.99)
                b.box((0,k*3.62,.291),(2.088,.097,.172),col,glow=.969)
            for j in range(4):
                y=(j-1.5)*1.72
                b.box((0,y,.269),(1.649,1.558,.154),OIL)
                # Four river marks: rain, mountain, moon, city.
                fields=[
                    [(-.61,.581,.61,.581),(-.43,.239,.43,.239),(0,.49,0,-.544),(-.49,.217,-.543,-.581),(.48,.223,.556,-.581),(-.329,.113,-.183,-.051),(.17,-.204,.343,-.334)],
                    [(-.544,-.49,.53,-.49),(0,.615,0,-.44),(-.514,.22,-.514,-.574),(.521,.251,.521,-.521)],
                    [(-.49,-.581,-.298,-.086),(-.295,-.169,-.295,.571),(-.294,.571,.421,.571),(.421,.573,.421,-.607),(-.266,.173,.393,.173),(-.313,-.193,.364,-.193),(.102,-.474,.411,-.616)],
                    [(0,.491,0,.661),(-.59,.334,.612,.334),(0,.233,0,-.619),(-.431,.007,-.431,-.463),(.415,.009,.432,-.46),(-.476,0,.461,0)],
                ]
                for x0,z0,x1,z1 in fields[(z+j)%4]:
                    b.rod((x0,y+z0,.413),(x1,y+z1,.413),.051,col if j%2 else PEARL,6,glow=1.133)
            for k in [-1,1]:
                b.rod((k*.819,-3.418,-.112),(k*.819,-2.28,-1.48),.071,STEEL,6)
    for x in [-10.681,10.681]:
        b.box((x,13.691,4.517),(1.443,2.171,11.79),OIL,.09)
        b.box((x,12.612,4.071),(.154,.11,11.361),ROSE,glow=.748)
    for z in [4.218,8.13]:
        b.box((0,13.717,z),(22.123,.466,.619),INDIGO,.08)
        b.box((0,13.411,z),(22.031,.168,.149),AZURE,glow=.576)
    for j in range(3):
        for k in (-1,1):
            with b.at((k*(10.695-.53*j),6.264-5.51*j,0),rot=(0,0,-k*.398),scale=(1.04,j*.21+.914,1-j*.118)):
                b.box((0,0,6.166),(2.081,.269,3.188),INDIGO,.07)
                b.box((0,-.233,6.166),(1.912,.248,2.884),ROSE if k>0 else ELECTRIC,glow=.576)
                for i in range(3):
                    b.box((0,-.371,6.166+(i-1)*.634),(1.376-abs(i-1)*.32,.132,.151),INK)
                b.rod((.45*k,-.449,5.218),(.391*k,-.449,7.421),.091,INK,6)
                if j%2:b.rod((-.366*k,-.457,5.476),(-.391*k,-.457,6.912),.059,INK,6)
                b.rod((0,0,7.611),(k*3.774,.87,7.661),.081,STEEL)

def children(root,b):
    for j,k in enumerate((-1,1)):
        with b.at((k*4.361,6.533,0)):
            b.box((0,0,.681),(1.637,1.121,.133),CLAY_RED,.081)
            for m in [-1,1]:
                b.box((m*.62,0,.31),(.126,.96,.632),BRICK)
            b.box((.129,0,.768),(.61,.628,.041),PAPER)
            b.rod((-.37,-.223,.774),(.514,-.379,.783),.033,INK)
        actor=Batch('Pupil'+str(j),root,(k*4.236,7.408,.17))
        figure(actor,ZERO,BLEED if j else CRIMSON,BRASS)
        b.box((k*4.236,7.446,.128),(.734,.689,.229),BRICK)
    cat=Batch('SchoolKite',root,(.103,4.038,3.325))
    with cat.at(rot=(pi/2,0,0)):
        for k in (-1,1):
            cat.plate([(0,0),(.801*k,.183),(0,1.051)],-.032,.009,FLAX if k<0 else CRIMSON)
            cat.plate([(0,0),(.801*k,.183),(0,-1.206)],-.032,.009,CANAL if k>0 else PEARL)
        cat.box(ZERO,(.064,2.217,.067),GOLD)
        cat.tube([(0,-1.144,0),(-.326,-1.431,0),(-.261,-2.082,0),(-.583,-2.38,0)],.039,CRIMSON,5)

CLAY_RED='874628'

def wild_geese(root,b):
    for i in range(7):
        j=i-3
        with b.at((j*2.308,9.671,5.761-.148*abs(j)),(pi/2,0,0)):
            b.rod((0,0,.04),(0,1.737,.04),.031,BRASS,5)
        bird=Batch('LetterBird'+str(i),root,(j*2.308,9.641,5.617-.148*abs(j)))
        bird.plate([(-.19,.56),(-.242,-.173),(-.026,-.551),(.241,-.239),(.184,.56),(0,.27)],.034,.133,PEARL)
        bird.rod((0,-.271,0),(0,-.867,.471),.126,PAPER,6,.07)
        bird.rod((0,-.884,.471),(0,-1.207,.38),.122,GLOW,6,.011)
        for k in [-1,1]:
            wing=Batch('FolioWing'+str(i)+str(1+k),bird.node,(k*.153,0,.082))
            with wing.at(rot=(0,0,.191*k)):
                wing.plate([(0,-.31),(k*.711,-.439),(k*1.191,.417),(k*.64,.168),(k*.537,.444),(0,.237)],-.006,.047,PEARL if k>0 else PAPER)
                wing.rod((0,-.276,.049),(.714*k,-.411,.051),.036,CHERRY_RED,6)

CHERRY_RED='d65746'

def fringes(key,root,b):
    # Small signs of life behind the walkable line.
    if key=='Glass':conservatory(root,b)
    if key=='Beacon':astrolabe(root,b)
    if key=='Signs':signboards(b)
    if key=='Tram':rain_line(root)
    if key=='School':children(root,b)
    if key=='ReedHall':wild_geese(root,b)
    if key=='Pharmacy':
        for j,k in enumerate((-1,1)):
            for i in range(4):
                with b.at((k*(4.1+i*1.427),8.057,0)):
                    b.disk((0,0,.476),.539,.925,BRICK,10,.073)
                    b.disk((0,0,.94),.604,.153,BRASS,10)
                    for l in range(5):
                        x=cos(2.37*l)*.321
                        y=sin(2.37*l)*.329
                        b.rod((0,0,.85),(x,y,1.687+.282*sin(l)),.083,BLEED,5,.034)
                        b.ball((x,y,1.637+.282*sin(l)),(.192,.194,.308),JADE if k<0 else GLOW,7,4,glow=.277)
        for j in range(3):
            with b.at(((j-1)*1.742,9.522,3.922),(pi/2,0,0)):
                b.disk(ZERO,.734,.145,WINE,18)
                b.hoop((0,0,.086),.675,.036,BRASS)
                for k in (-1,1):
                    b.rod((0,0,.096),(.36*k,.293,.086),.074,JADE,7,.031,glow=.682)
                b.rod((0,-.42,.099),(0,.33,.099),.077,GLOW,7,glow=.698)
    if key=='Opera':
        for x in [-12.172,12.172]:
            for k in [-1,1]:
                y=k*3.81
                with b.at((x,y,0)):
                    b.box((0,0,.377),(1.417,.931,.247),WINE,.082)
                    b.box((0,0,.192),(.861,.831,.352),BRICK)
                    with b.at((0,0,.481),rot=(0,0,pi*.819 if x<0 else -pi*.818),scale=(1.237,)*3):
                        figure(b,ZERO,BLEED if x<0 else WINE,RED if k<0 else BLUE)
