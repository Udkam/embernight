"""Static and animated set pieces for the six submerged wards.
At runtime a terrain survey keeps floors and road centres physically identical.
"""
from lacquer_actors import *

def pole(b,x,y,h,paper=LIGHT,reed=BRASS,wide=.17):
    b.disk((x,y,h*.31),wide*.381,h*.62,reed,8)
    b.disk((x,y,.101),wide*1.36,.214,INK,8)
    b.turn((x,y,h*.827),[(-.28*h,wide*.721),(-.13*h,wide*1.106),
        (.063*h,wide*1.139),(.151*h,wide*.761)],paper,8,glow=.83)
    b.disk((x,y,h*.564),wide*.961,h*.066,reed,8)
    b.turn((x,y,h*.951),[(-.022*h,wide*1.36),(.033*h,wide*1.33),(.113*h,.033)],reed,8)
def vessel(b,p,w,c):
    with b.at(p,scale=(w,w,w)):
        b.turn(ZERO,[(0,.222),(.161,.271),(.579,.451),(.76,.362),(.837,.22),
            (.926,.247),(.977,.242)],c,12)
        band(b,(0,0,.667),.437,.056,BLUE,12)
        band(b,(0,0,.943),.263,.041,GOLD,12)
        b.disk((0,0,.987),.173,.021,INK,12)
def stage(name):
    r=Group(name);b=Batch(name+'Paint',r)
    return r,b
def timber(b,p,h=.612,w=1,c=BRASS):
    with b.at(p,scale=(w,w,1)):
        b.turn(ZERO,[(0,.481),(.463*h,.479),(.482*h,.371),(.787*h,.33),(h,.262)],c,8)
        band(b,(0,0,.378*h),.499,.123,INK,8)
def shrine(b,w=3.7,h=3.5,c=RED,top=INK):
    for j in [-1,1]:
        b.box((w*.4*j,0,h*.46),(.271,.375,h*.927),c,.038)
        b.box((w*.4*j,0,h*.823),(.626,.661,.276),BRASS,.042)
        timber(b,(w*.4*j,0,0),.731,.951,INK)
        b.rod((w*.401*j,.12,h*.614),(w*.23*j,.12,h*.86),.157,c,6)
        b.rod((w*.412*j,0,h*.951),(w*.664*j,0,h*1.073),.168,top,7,.077)
        b.rod((w*.501*j,-.287,h*.984),(w*.543*j,-.321,h*.634),.035,GOLD,7)
        with b.at((w*.543*j,-.331,h*.712)):profile(b,ZERO,.479)
    b.box((0,0,h*.828),(w*1.13,.453,.287),c,.032)
    b.box((0,0,h*.942),(w*1.184,.861,.333),top,.051)
    b.box((0,-.396,h*.946),(w*1.121,.09,.134),GOLD)
    b.box((0,-.246,h*.835),(w*.213,.215,.861),INK,.043)
    for k in range(3):gem(b,(0,-.368,h*.835-.22+k*.213),.062)
def canopy(b,p,w,h,c,edge):
    with b.at(p,scale=(w,w*.79,h)):
        b.turn(ZERO,[(0,1.027),(.054,1.07),(.202,.644),(.347,.411),(.596,.149)],c,8)
        b.turn((0,0,.127),[(0,.873),(.054,.899),(.291,.29)],edge,8)
        for a in ring(8):
            b.rod(xy(a,.51,.332),xy(a,1.171,.097),.032,c,5,.024)
            b.rod(xy(a,1.164,.084),xy(a,1.299,.257),.04,edge,6,.011)
def cypress(b,p,s,foliage,wood=INK,white=False):
    with b.at(p,scale=(s,s,s)):
        knots=[(0,0,0),(-.24,.12,.911),(.142,.347,1.842),(-.345,.112,2.684),(-.172,.126,3.63)]
        for n in range(4):b.rod(knots[n],knots[n+1],.231-.037*n,wood,8,.191-.036*n)
        for j in range(6):
            a=j*2.37;tip=xy(a,1.387-.101*j,2.102+.268*j)
            b.rod(knots[min(3,j//2+1)],tip,.134-j*.011,wood,7,.06)
            b.rod(tip,tip+V((.09,.081,.421)),.069,wood,6,.016)
            for q in [-1,1]:
                leaf=tip+V((.347*q,.127*q,.372))
                b.ball(leaf,(.909,.66,.252),foliage if q==1 else ('74907a' if not white else '82b0c3'),7,4)
                if white:b.ball(leaf+V((0,0,.142)),(.803,.56,.173),CHALK,7,4)
        for j in range(4):
            a=j*1.519
            b.rod((0,0,.324),xy(a,.779,.008),.118,wood,7,.047)

def landscape():
    r,b=stage('XuanGate')
    b.box((0,0,.121),(6.124,2.681,.456),JADE,.08)
    shrine(b,5.301,4.921,'5e3d30',SOOT)
    for k in [-1,1]:
        for j in range(4):
            x=k*(.333+j*.456)
            h=2.547-.47*cos(j*1.325+k)
            b.box((x,.113,3.898-h*.51),(.431,.125,h),PAPER,.024)
            for v in range(3+j%2):
                b.box((x,.027,3.29-v*.429),(.079+.051*((v+j)%2),.071,.151),SOOT)
            b.box((x,.012,3.992-h),(.447,.135,.123),CIN)
    cypress(b,(3.424,.7,.042),1.287,'345752')
    cypress(b,(-4.112,1.179,.101),.863,'50706b')
    for j in range(4):
        with b.at((j*.718-1.133,-.838,.313),(0,.11*sin(j),0)):
            vessel(b,ZERO,.883+.21*sin(j),PAPER)
    yield r
    r,b=stage('XuanCliff')
    for j in range(7):
        h=4.757+1.77*cos(j*1.633)+j*.411
        with b.at((j*1.102-3.16,.531*sin(j),-.45),(.032,-.071,.611*j)):
            b.turn(ZERO,[(0,1.572),(.46*h,1.108),(.78*h,.781),(h,.297)],['41635b','59736c','365454'][j%3],7)
            b.turn((0,0,.731*h),[(0,.844),(.12*h,.569),(.262*h,.351)],'98b0a6',7)
            if j%2:cypress(b,(0,0,h),.367,'21453c')
    for j in range(4):
        with b.at((-3.13+.324*j,-.942,.111),(0,.13*j,.278*j)):
            b.rod(ZERO,(0,0,3.413+j*.529),.089,'66835d',7,.048)
            for i in range(3):
                b.rod((0,0,1.71+i*.537),(i*.31-.317,-.276,1.973+i*.537),.117,'43604b',5,.014)
    yield r
    r,b=stage('XuanStone')
    b.turn(ZERO,[(0,.741),(.19,.779),(.986,.617),(1.156,.537)],JADE,9)
    band(b,(0,0,1.123),.615,.056,INK,12)
    with b.at((0,0,1.243),(0,1.464,.491)):scroll(b,length=1.371)
    pole(b,-.44,.05,1.789,EMERALD,SOOT,.181)
    yield r
def theatre():
    r,b=stage('SilkStage')
    b.box((0,0,.113),(7.46,3.01,.607),BRASS,.066)
    b.box((0,.55,2.757),(6.921,.233,4.893),'a84149',.031)
    b.box((0,.409,2.717),(5.575,.129,3.681),'feb46a',.041,glow=.467)
    for i,k in pair():
        b.rod((i*3.305,-.962,.356),(i*3.305,-.962,5.104),.194,RED,10)
        for j in range(4):
            x=i*(2.157+j*.301)
            b.rod((x,-.967,4.88),(x+.49*i,-1.174,.366),.268,[VELVET,'af2147'][j%2],8,.211)
        b.rod((i*2.177,-1.35,2.556),(i*3.727,-1.351,2.517),.091,GOLD,9)
        # Articulated silhouette cutouts against the glowing silk.
        a=Batch(r.name+'Doll'+k,r,(i*1.037,.296,2.327))
        a.rod((0,0,-.893),(0,0,.356),.438,SOOT,8,.168)
        a.ball((0,0,.607),(.261,.108,.254),SOOT,8,6)
        a.rod((0,0,.029),(-.614*i,-.065,.322),.102,SOOT,7,.046)
        a.rod((-.611*i,-.065,.314),(-.491*i,-.056,.94),.049,SOOT,6,.018)
    canopy(b,(0,0,4.902),4.3,3.412,'3f2039',BRASS)
    for i in range(7):b.ball(((i-3)*.781,-1.703,4.217),(.283,.271,.364),RED,10,6,glow=.681)
    yield r
    r,b=stage('SilkGate')
    shrine(b,4.17,5.04,RED,PLUM)
    for i,k in pair():
        for j in range(3):
            pole(b,(2.101+.698*j)*i,-j*.193,2.524+j*.641,PINK,BRASS,.341)
        for j in range(6):
            b.rod((i*.15,.2,1.22),((.616+j*.259)*i,.2,2.96-.209*j),.081,VELVET,6,.21)
    yield r
    r,b=stage('SilkLight')
    timber(b,ZERO,.841,1.229,RED)
    b.ball((0,0,1.07),(.658,.657,.722),RED,12,6,glow=.441)
    band(b,(0,0,1.771),.41,.142,GOLD,8)
    for a in ring(8):
        b.rod(xy(a,.387,1.614),xy(a,.674,1.127),.023,GOLD,6)
        b.rod(xy(a,.674,1.127),xy(a,.405,.514),.024,GOLD,6)
    yield r
def fire():
    r,b=stage('CobaltKiln')
    for i in [-1,0,1]:
        x,y,s=i*2.717,abs(i)*.508,1-abs(i)*.337
        with b.at((x,y,0),scale=(s,s,s)):
            b.turn(ZERO,[(-.5,2.157),(1.862,2.007),(2.531,1.577),(3.104,.789),(6.44,.521)],'a34d2c',12)
            for z,rad in [(.458,2.176),(1.572,2.062),(2.38,1.743),(3.24,.82),(4.5,.723),(6.31,.671)]:
                band(b,(0,0,z),rad,.154,IRON,12)
            for j in range(3):
                b.box((j*.659-.65,-1.951,1.101),(.422,.292,.998),FLAME,.047,glow=.857)
            for j in range(6):
                b.box(((j-2.5)*.194,-.686,4.341),(.091,.158,1.116),BRASS)
            b.disk((0,0,6.434),.461,.056,FLAME,12,glow=.921)
    yield r
    r,b=stage('CobaltRack')
    for i in [-1,1]:
        b.box((i*2.992,0,2.501),(.373,1.237,5.188),IRON,.026)
    for j in range(4):
        b.box((0,0,j*1.297+.181),(6.372,1.599,.209),BRASS,.032)
        for i in range(5):
            vessel(b,((i-2)*1.17,.063,j*1.297+.318),1.117-.193*((i+j)%3),[PAPER,AZURE,'dfa487'][j%3])
    yield r
    r,b=stage('CobaltJar')
    vessel(b,ZERO,1.88,'c6dfe6')
    for i in [-1,1]:vessel(b,(.511*i,-.477,0),.759,BLUE)
    yield r
def cold():
    r,b=stage('FrostPine')
    for i,(x,y,s) in enumerate([(-1.83,1.46,1.328),(1.136,-.533,1.576),(3.127,.651,.919),(-3.012,-.021,.774)]):
        cypress(b,(x,y,-.04),s,'638d93',IRON,True)
        b.ball((x,y,.079),(1.661,.931,.339),ICE,8,5)
    for i in range(5):
        b.rod((i*.45-1,-.257,0),(i*.522-1.02,-.88,1.22+.537*sin(i)),.327,AZURE,5,.032)
    yield r
    r,b=stage('FrostBoat')
    with b.at((0,0,1.279),(.196,-.221,0)):
        b.loft([[xy(a,1,z)*1+V((2.514*cos(a),0,0)) for a in ring(10)] for z in [-.622,.621]],'385c70')
        for i,k in pair():
            b.rod((0,0,.524),(4.533*i,0,1.221),.357,CERULEAN,6,.126)
            b.ball((3.776*i,0,1.209),(.743,.424,.227),ICE,8,5)
            pole(b,i*2.071,-.593,2.14,RED,BRASS,.25)
        b.rod(ZERO,(0,0,5.673),.161,BRASS,8,.079)
        b.rod((-2.001,0,4.408),(2.001,0,4.408),.075,BRASS,7)
        for i in range(3):b.box((0,.225,1.991+i*.923),(3.099+.337*i,.13,.857),[SALT,CHALK,ICE][i],.023)
        for i,k in pair():b.rod((0,0,5.408),(3.446*i,0,.744),.036,BRASS,6)
    yield r
    r,b=stage('FrostLamp')
    for j in range(6):
        a=j*pi/3
        b.rod(xy(a,.232,.038),xy(a,.789,.615+(j%3)*.42),.244,[AZURE,ICE][j%2],5,.021)
    pole(b,0,0,1.986,RED,INK,.294)
    yield r
def machinery():
    r,b=stage('BronzeLock')
    for i,k in pair():
        with b.at((i*2.87,.869,.099)):
            b.turn(ZERO,[(0,.831),(3.841,.751),(4.32,.436),(6.146,.402)],IRON,10)
            for z in [.52,2.068,3.394,4.047]:band(b,(0,0,z),.824,.145,BRASS,10)
            b.turn((0,0,6.112),[(0,.543),(.21,.621),(.432,.297)],GOLD,8)
        b.rod((i*3.027,.669,5.257),(0,.179,2.207),.142,IRON,8)
    for j,(x,z,w) in enumerate([(0,2.778,1.884),(-2.327,1.517,.771),(2.214,4.207,.744)]):
        a=Batch(r.name+'Cog'+str(j),r,(x,-.184,z))
        gear(a,ZERO,w,.461,12,[BRASS,GOLD,GOLD][j],1)
    yield r
    r,b=stage('BronzeMill')
    for i in [-1,1]:
        b.box((i*2.372,.821,2.797),(.844,1.071,5.727),PATINA,.039)
        b.rod((i*2.43,.884,.663),(0,-.15,2.993),.18,IRON,7)
    a=Batch(r.name+'Cog0',r,(0,-.271,2.951))
    gear(a,ZERO,2.349,.454,16,'79543f',1)
    for j in range(16):
        t=j*pi/8
        with a.at((cos(t)*2.471,0,sin(t)*2.471),(0,-t,0)):
            a.box(ZERO,(.396,1.384,.142),PATINA,.023)
            a.box((0,-.713,0),(.383,.066,.144),GOLD)
    yield r
    r,b=stage('BronzeHub')
    timber(b,ZERO,1.292,1.37,IRON)
    band(b,(0,0,1.249),.638,.103,GOLD)
    a=Batch(r.name+'Cog3',r,(0,0,1.432))
    gear(a,ZERO,.716,.181,10,BRASS)
    gem(b,(0,0,1.622),.172,SEA)
    yield r
def orrery():
    r,b=stage('GiltArc')
    b.turn(ZERO,[(-.326,2.621),(.479,2.431),(.812,2.001)],NIGHT,12)
    for i,k in pair():
        b.rod((i*2.813,0,.047),(i*2.813,0,3.721),.227,BRASS,9)
        gem(b,(i*2.813,0,3.762),.251,ICE)
    for j in range(3):
        a=Batch(r.name+'Ring'+str(j),r,(0,0,3.35))
        with a.at(rot=(.52+.623*j,.161*j,.238*j)):
            a.hoop(ZERO,2.57-j*.36,.086,BRASS if j!=1 else GOLD,32,6)
            for k in range(5):
                gem(a,xy(k*1.257,2.57-j*.36),.094+.022*k,[IRIS,LIGHT,ICE][j])
    b.ball((0,0,3.35),1.007,'9072bd',16,9,glow=.527)
    yield r
    r,b=stage('GiltSpire')
    for j in range(3):
        with b.at((j*2.714-2.714,0,.074),scale=(1,1,[.641,1,.774][j])):
            b.turn(ZERO,[(0,1.349),(.857,1.341),(1.411,.881),(5.067,.621),(6.873,.242),(8.532,.049)],NIGHT,6)
            for v in [.824,3.177,5.091]:band(b,(0,0,v),1.417-.113*v,.17,BRASS,6)
            for v in range(3):b.box((0,-.736,1.933+v*1.156),(.418,.277,.722),ICE,glow=.616)
            gem(b,(0,0,8.367),.194,IRIS)
    yield r
    r,b=stage('GiltLens')
    timber(b,ZERO,.986,1.318,NIGHT)
    with b.at((0,0,1.267),(-.366,.231,.571)):
        b.hoop(ZERO,.711,.06,GOLD,20,6)
        b.ball(ZERO,(.572,.568,.235),IRIS,12,7,glow=.717)
        for a in ring(4):gem(b,xy(a,.693),.094,ICE)
    yield r
def hollow():
    r,b=stage('DrownedTower')
    b.turn(ZERO,[(-.577,3.615),(.481,3.51),(.887,2.477)],IRON,8)
    for j in range(3):
        with b.at((0,0,.891+3.237*j),scale=(1-j*.124,1-j*.124,1)):
            b.turn(ZERO,[(0,2.113),(2.176,2.081),(2.397,2.427)],'335564',8)
            for a in ring(8):
                b.rod(xy(a,2.091),xy(a,2.091,2.57),.117,BRASS,7)
                b.rod(xy(a+pi/8,1.961,.293),xy(a+pi/8,1.961,1.87),.189,LIGHT,7,glow=.641)
            canopy(b,(0,0,2.391),3.168,2.23,SOOT,GOLD)
    b.rod((0,0,10.417),(0,0,12.92),.164,BRASS,8,.064)
    for j in range(3):band(b,(0,0,10.972+.418*j),.611-.125*j,.137,GOLD,10)
    yield r
    r,b=stage('DrownedChime')
    shrine(b,6.523,6.538,'37655c',INK)
    a=Batch(r.name+'Tongue',r,(0,0,5.237))
    profile(a,(0,0,-1.899),3.425,GOLD,JADE)
    yield r
    r,b=stage('DrownedCairn')
    timber(b,ZERO,1.29,1.361,INK)
    profile(b,(0,0,1.288),.923)
    yield r
def models():
    for fn in [landscape,theatre,fire,cold,machinery,orrery,hollow]:
        yield from fn()
