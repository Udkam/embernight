"""Physical architecture, room-level articulation, and workbench props."""
from fittings import *

stones = ['45606b','415963','536975','3c555f','4a6670','4a5f68']
brick = ['263e4a','314653','344958','354756','2d4650']
def arch(b,p,r,h,depth,trim=True,lit=False):
    with b.at(p):
        for side in [-1,1]:
            for j in range(3):
                b.box((side*(r+.215),0,h*(j+.5)/3),(.433,depth,h/3-.017),R.choice(brick),.042)
            if trim:
                for z in (.16,h-.05):
                    b.box((side*(r+.213),-.037,z),(.54,depth+.15,.135),BRASS,.03)
        with b.at((0,0,h),(pi/2,0,0)):
            count = 15 if r>1.2 else 9
            for k in range(count):
                key = k==count//2
                a0,a1 = k*pi/count,(k+1)*pi/count
                b.sector((0,0,0),r-(.085 if key else 0),r+.425+R.uniform(-.041,.03),
                         a0+.003,a1-.003,-depth*.5,depth*.5+(.115 if key else R.uniform(0,.046)),
                         BRASS if key and trim else R.choice(stones if lit else brick),2)
                if trim:
                    b.sector((0,0,0),r-.01,r+.078,a0,a1,depth*.5+.053,depth*.5+.065,GOLD,2)
        if lit:
            b.box((0,.226,h/2),(2*r,.18,h+.008),FIRE,glow=.82)
            with b.at((0,.21,h),(pi/2,0,0)):
                b.sector((0,0,0),.015,r,0,pi,-.1,.1,'e64f24',20,glow=.75)

def backdrop(root, name):
    b=Batch(name+'Vault',root)
    b.box((0,6.24,1.215),(18.34,1,9.42),INK)
    for row in range(7):
        for i in range(12):
            x = (i-5.79+.5*(row%2))*1.54
            b.box((x,5.79,.415+row*.84),(1.515,.46,.812),R.choice(brick),.071)
    for side in (-1,1):
        with b.at((7.97*side,4.25,0),(0,0,-side*pi/4)):
            b.box((0,0,1.53),(2.62,.6,3.06),DARK,.06)
            arch(b,(0,-.47,0),.756,1.42,.6,True,True)
            for i in (-1,0,1):
                b.box((i*.42,-.731,1),(.093,.15,2),INK,.022)
        for y in (3.11,3.97):
            b.box((8.66*side,y,1.14),(.64,.84,2.27),R.choice(brick),.062)
            b.box((8.66*side,y,2.258),(.69,.87,.21),BRASS,.04)
        for x in (2.76,7.11):
            x*=side
            b.turn((x,4.94,0),[(0,.445),(.336,.426),(.55,.364),(3.56,.304),(3.83,.413),(5.1,.438)],R.choice(brick),10)
            for h,r in ((.2,.487),(.54,.397),(3.495,.439),(3.87,.48)):
                b.disk((x,4.94,h),r,.118,BRASS,10,.018)
    return b

def bell_forge(root,b):
    # A recessed coal bed. The pierced front shutter drops before a strike.
    kiln=Random(20031)
    b.box((0,5.392,1.347),(4.68,.187,2.704),'602731',.023)
    b.box((0,5.242,.568),(4.58,.115,1.13),'f36c22',glow=.65)
    for i in range(-6,7):
        h=kiln.uniform(.247,.923)
        x=.355*i
        b.rod((x,5.097,.745),(x+kiln.uniform(-.17,.17),5.09,.942+h),.169,
              kiln.choice(['b0401c','da4821','ec6222']),6,r2=.012,glow=.51)
    with b.at((0,4.96,-.04),(pi/2,0,0)):
        for r,c in [(1.67,COPPER),(1.804,'472f32'),(2.06,BRASS)]:
            b.sector(ZERO,r,r+.071,0,pi,-.107,.07,c,28)
        for j in range(19):
            a=(j+.5)*pi/19
            b.sector(ZERO,1.817,2.043,a-.073,a+.073,0,.104,kiln.choice([DARK,INK,COAL]),3)
            b.disk(xy(a,1.935,.119),.047,.055,GOLD,7)
    for side in (-1,1):
        b.box((side*2.253,4.908,1.15),(.209,.61,2.3),DARK,.04)
        b.box((side*2.254,4.9,.318),(.32,.684,.192),BRASS,.028)
        b.box((side*2.245,4.912,1.687),(.297,.674,.149),COPPER,.023)
        b.box((side*1.548,4.36,6.463),(.395,.52,.394),GOLD,.08)
    b.box((0,4.561,6.677),(4.6,.549,.28),DARK,.05)
    b.box((0,4.721,5.281),(3.71,.515,.422),BRASS,.047)
    b.box((0,4.433,5.264),(3.49,.115,.217),DARK,.033)
    for x in [-1.48,-.91,0,.91,1.48]:
        b.ball((x,4.35,5.266),.085,GOLD,9,5)
    grate=Batch('FireShutter',root,(0,4.819,0))
    for i in range(-5,6):
        x=i*.35
        h=1.76-.035*i*i
        grate.box((x,0,(h-.1)*.5),(.081,.112,h+.1),INK,.013)
        grate.box((x,-.061,.252),(.116,.118,.187),COPPER,.016)
        grate.rod((x,0,h-.037),(x,0,h+.21),.118,BRASS,5,r2=.009)
    grate.box((0,0,.596),(4.21,.157,.08),DARK,.014)
    grate.finish()
    b.box((0,4.291,.089),(4.497,.679,.185),INK,.041)
    b.box((0,3.972,.128),(4.428,.19,.104),COPPER,.021)
    for i in range(37):
        x=kiln.uniform(-2.047,2.047)
        b.ball((x,kiln.uniform(4.012,4.56),kiln.uniform(.179,.278)),
               (kiln.uniform(.066,.257),.111,kiln.uniform(.062,.178)),
               kiln.choice([COAL,'dd4622','ff9b2c','e95e18','812e2b']),7,4,glow=.539)

def tower(root):
    wall=Group('BelfryWall',root,(0,3.6,0))
    b=backdrop(wall,'Tower')
    arch(b,(0,5.02,0),2.34,2.36,.87)
    bell_forge(wall,b)
    for side in (-1,1):
        arch(b,(4.92*side,5.17,0),1.564,1.41,.51,True)
        wheel('Drive'+str(side+1),wall,(4.91*side,4.82,1.335),1.37,16)
        chain(b,(1.52*side,4.27,6.51),3.586,.178)
        lamp(b,(6.34*side,4.065,1.96),1.28,2.59)
    b.finish()
    b=Batch('Meridian',root)
    sun(b,(0,0,.015),1.36,True,BRASS)
    for index in range(12):
        petal=Batch('HourKey'+str(index),root,(0,0,.017))
        with petal.at(rot=(0,0,-index*pi/6)):
            petal.solid('sun_key()',BRASS)
            petal.solid('sun_key_stone()',BLUE)
            petal.ball((0,1.945,.061),(.032,.07,.018),GOLD,8,4)
        petal.finish()
    hand=Batch('SunHand',root,(0,0,.068))
    hand.solid('hour_hand()',GOLD)
    hand.disk((0,0,.038),.094,.053,BRASS,14)
    hand.ball((0,0,.071),(.06,.06,.033),SEA,10,5,glow=.47)
    hand.finish()
    for side in (-1,1):
        for y in (-.15,.15):
            b.box((5.11*side,y,.016),(5.52,.025,.012),BRASS)
    b.finish()
    bell(wall)
    column(root,'WestPier',-4.99,1.78)
    column(root,'EastPier',4.99,-1.78)

def foundry(root):
    wall=Group('KilnWall',root,(0,3.6,0))
    b = backdrop(wall,'Works')
    # Slanted conveyor, central fire grate and a pair of offset flywheels.
    arch(b,(-.215,5.082,.09),1.602,1.493,.81,True,True)
    for k in range(7):
        x=(k-3)*.42-.19
        b.rod((x,4.726,.21),(x,4.726,2.55-.136*abs(k-3)),.085,INK,7)
        b.disk((x,4.726,.48),.126,.166,BRASS,8)
    wheel('WorksFlywheel',wall,(-4.75,4.91,2),2.08,20)
    wheel('WorksPinion',wall,(5.53,5.00,1.305),1.188,11)
    for i in range(3):
        x = 3.18+.423*i
        pipe(b,[(x,4.567,.057),(x,4.567,2.18+i*.46),(x+.15,4.567,2.4+i*.46),
                (x+.393,4.567,2.5+i*.46),(7.21,4.567,2.5+i*.46)],.13)
    pipe(b,[(-7.31,4.53,.052),(-7.31,4.53,3.95),(-7.12,4.53,4.19),(-6.78,4.53,4.32),
            (1.71,4.53,4.32),(1.97,4.53,4.21),(2.25,4.53,3.93),(2.25,4.53,.14)],.183)
    for x,s in [(-6.31,.91),(-3.58,1.24),(6.73,.91),(1.58,.72)]:
        lamp(b,(x,3.938,2.413+sin(x)*.75),s,2.63)
    b.finish()
    b=Batch('Rails',root)
    for side in (-1,1):
        for i in range(8):
            z=.026
            x=side*(.9+i*1.05)
            b.box((x,0,z),(1,.926,.035),DARK,.016)
            for k in (-1,1):
                b.box((x,.405*k,z+.02),(1.023,.05,.016),BRASS)
                b.disk((x-.428,.309*k,z+.024),.046,.02,GOLD,8)
        pad=Batch('SealWest' if side<0 else 'SealEast',root,(side*3.15,side*-2.665,.018))
        pad.solid('porcelain_inset()',DARK)
        pad.solid('sun_turns()',BRASS,(0,0,.033))
        for a in ring(12):
            with pad.at((0,0,.071),rot=(0,0,a)):
                pad.solid('sun_leaf()',GOLD)
        sun(pad,(0,0,.08),.53,True)
        pad.finish()
    b.finish()
    column(root,'WorksLeft',-3.52,1.76,.92)
    column(root,'WorksRight',3.52,-1.76,.92)

def bowl(b,p,s=1,full=True):
    with b.at(p,scale=(s,s,s)):
        b.solid('soup_bowl()',PORCELAIN)
        b.hoop((0,0,.35),.39,.023,BLUE,20,5)
        b.hoop((0,0,.073),.234,.013,BLUE,18,5)
        if full:
            b.disk((0,0,.348),.366,.019,'ed862b',22,glow=.22)
            for j in range(6):
                b.ball(xy(j*2.28,.056+j*.041,.364),(.055,.038,.013),R.choice(['72a04d',LIGHT,RED]),6,4)
        for a in ring(8):
            with b.at(xy(a,.361,.218),(2.,0,a+pi/2)):
                b.ball((0,0,0),(.037,.079,.028),BLUE,6,4)

def bouquet(b,p,s,flowers):
    with b.at(p,scale=(s,s,s)):
        b.turn((0,0,0),[(0,.237),(.067,.288),(.311,.37),(.65,.24),(.67,.263)],PORCELAIN,16,smooth=True)
        for z,r in ((.084,.3),(.55,.294),(.674,.254)):
            b.hoop((0,0,z),r,.021,BLUE,14,5)
        for i,a in enumerate(ring(11)):
            tip=xy(a,R.uniform(.263,.627),R.uniform(.76,1.36))
            b.rod((0,0,.51),tip,.019,'4a672f',5)
            with b.at(tip,(R.uniform(-.57,.57),-.42,a)):
                b.ball((0,0,0),(.286,.114,.046),R.choice(['668341','94a348','48705c']),7,4)
            if flowers and i%2:
                with b.at(tip+V((0,0,.13)),(1.2,0,.24*sin(a))):
                    blossom(b,(0,0,0),.126,WHITE)

def kitchen(root):
    root=Group('ShopHouse',root,(0,3.6,0))
    b = backdrop(root,'Kitchen')
    # Fireplace at the far wall, steam pipe and glazed jars.
    arch(b,(-1.061,4.72,.416),1.351,.823,1.054,True,True)
    for j in range(17):
        with b.at((-1.049+R.uniform(-1,1),4.33+R.uniform(-.16,.08),.63+R.uniform(-.021,.31)),(0,R.uniform(-.52,.52),.16)):
            b.rod((-.25,0,0),(.25,0,0),.118,R.choice([WOOD,COAL,FIRE]),8,glow=.14)
    b.box((-1.063,4.31,.305),(3.873,1.326,.54),WOOD,.107)
    b.box((-1.063,4.31,.58),(3.984,1.39,.123),COPPER,.045)
    pipe(b,[(-6.56,4.81,.42),(-6.56,4.81,3.582),(-6.4,4.81,3.862),(-6.11,4.81,4.016),
            (3.76,4.81,4.016),(4.08,4.81,3.86),(4.19,4.81,3.58),(4.19,4.81,1.345)],.157)
    pipe(b,[(6.8,4.41,4.14),(6.8,4.41,2.714),(6.591,4.41,2.482),(6.394,4.41,2.37),(4.9,4.41,2.37),(4.73,4.41,2.087),(4.73,4.41,.216)],.134)
    for x,y,z,l in [(-4.6,4.58,1.26,3.06),(-4.348,4.58,2.38,2.632),(5.489,4.5,1.318,2.904),(1.83,4.58,1.14,2.06)]:
        b.box((x,y,z),(l,.844,.169),WOOD,.054)
        b.box((x,y-.392,z),(l,.097,.064),BRASS)
        for i in range(int(l/.791)):
            for j in range(1+i%3):
                bowl(b,(x-l*.5+.451+.785*i,y,z+.084+.152*j),.843,False)
    for x,y,z,s in ((-6.72,3.36,1.89,1.08),(-3.21,3.726,2.895,.94),(.702,3.49,2.98,.88),(5.983,3.889,3.109,1.16)):
        lamp(b,(x,y,z),s,2.8)
    for x,y,s in [(-6.7,3.289,1.161),(-4.94,3.39,.82),(6.72,2.924,1.16),(5.85,2.27,.811)]:
        bouquet(b,(x,y,0),s,True)
    for x in (-6.09,6.6,1.48):
        for j in range(9):
            z=4.7-j*.242
            k=x+sin(j*.6)*.177
            b.rod((k,4.164,z),(k+.12,4.16,z-.31),.024,'517235',5)
            with b.at((k+(-1)**j*.121,4.08,z-.119),(1.17,.36,j*1.12)):
                b.ball((0,0,0),(.211,.124,.061),R.choice(['719353','4e7c57','a4a647']),7,4)
    b.finish()
    wood=Batch('Counter',root,(2.12,1.893,0))
    # Curved planks, scalloped bronze trim and half sun inlay.
    def pos(x,y=0): return y+.041*x*x
    for i in range(21):
        x=(i-10)*.366
        with wood.at((x,pos(x),0),(0,0,atan2(x*.082,1))):
            wood.box((0,0,.699),(.378,1.465,1.374),R.choice(['75412b','683225','874933','763c29']),.027)
            wood.box((0,0,1.442),(.393,1.722,.227),'b26837',.032)
            for z in (.186,1.268,1.436):
                wood.box((0,-.775 if z<1.4 else -.862,z),(.392,.092,.085),BRASS,.012)
            if i%4==0:
                wood.box((0,-.866,.673),(.144,.131,1.09),BRASS,.021)
                for z in (.31,1.126):
                    wood.ball((0,-.956,z),.064,GOLD,7,4)
    for x in (-2.931,-1.47,0,1.47,2.931):
        with wood.at((x,pos(x,-.823),.532),(pi/2,0,atan2(x*.082,1))):
            sun(wood,(0,0,0),.545)
    bouquet(wood,(-3.24,.58,1.56),.76,False)
    wood.turn((2.825,.36,1.56),[(0,.362),(.097,.523),(.392,.615),(.714,.54),(.81,.646)],COPPER,20,smooth=True)
    wood.disk((2.825,.36,2.349),.587,.049,FIRE,20,glow=.377)
    wood.hoop((2.825,.36,2.372),.619,.05,GOLD)
    for side in (-1,1):
        wood.hoop((2.825+side*.644,.36,2.09),.174,.041,BRASS,12,5)
    wood.finish()
    for i,x in enumerate((.728,3.51)):
        seat=Batch('Seat'+str(i),root,(x,.075,0))
        for a in ring(4):
            seat.rod(xy(a+.724,.438,.01),xy(a+.724,.269,.876),.078,WOOD,8,r2=.113)
        seat.hoop((0,0,.359),.362,.042,BRASS,16,6)
        seat.disk((0,0,.91),.548,.212,'a75e35',24,.04)
        seat.hoop((0,0,.869),.547,.029,BRASS)
        for a in ring(6): seat.disk(xy(a,.442,1.022),.028,.019,GOLD,7)
        seat.finish()
        soup=Batch('Serving'+str(i),root,(x,1.517,1.579))
        bowl(soup,(0,0,0),1.105)
        soup.finish()
    # A station clock, stowed firewood and crooked firebox irons.
    extra=Batch('TavernClock',root)
    extra.facade((-4.694,4.947,3.467),.764,.319,INK,24)
    extra.facade((-4.694,4.728,3.467),.703,.134,GOLD,24)
    extra.facade((-4.694,4.644,3.467),.601,.061,PORCELAIN,24)
    for k in ring(12):
        with extra.at((-4.694,4.583,3.467),(0,k,0)):
            extra.box((0,0,.525),(.047,.066,.087),BLUE)
    for k in (4.18,2.66):
        with extra.at((-4.694,4.561,3.467),(0,k,0)):
            extra.box((0,0,.193),(.04,.053,.417),INK)
    for i in range(29):
        x=R.uniform(-2.1,.04)
        extra.rod((x,4.244,.619),(x+R.uniform(-.17,.17),4.245,R.uniform(.94,1.61)),R.uniform(.101,.224),R.choice([FIRE,LIGHT,'ed9d26']),7,r2=.017,glow=.81)
    for j in range(3):
        for k in range(4-j):
            x=-4.49+k*.347+j*.17
            extra.rod((x,2.83,.214+j*.315),(x,3.66,.214+j*.315),.179,WOOD,9)
            extra.facade((x,2.811,.214+j*.315),.122,.027,'b97035',9)
    extra.finish()
