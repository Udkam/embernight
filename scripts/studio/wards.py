"""A street is a continuous platform with individual rooflines and shop fronts.
All geometry is produced by Sculta. The same survey drives foot tests and maps.
"""
from inlets import *
from city import wards, areas, avenues
from ground import sawn_stones
from tidemill import figure, bowls
from streets import fringes

CHERRY='e35449'
PINE='203837'
SILK='f8c384'
BROWN='663628'
MOSS='71c282'
SAPPHIRE='235995'
CLAY='984637'
ORCHID='ed91dd'
COBALT='174573'
palette={
    'north':(SLATE,BRICK,GOLD,'db7256',DARK),
    'south':('854634',BRASS,GLOW,'fbe695',OIL),
    'west':('435e59',BLEED,PAPER,PEARL,PINE),
    'east':(INDIGO,MULBERRY,ELECTRIC,ROSE,'19263a'),
}

def end_of_walk(points,key,rev=False):
    if key=='Viaduct':return
    area=wards.get(key) or inlets.get(key) or areas[key]
    # Trim a boardwalk just under the lip of the receiving terrace.
    i,j=(-1,-2) if rev else (0,1)
    x,y=points[i]
    dx,dy=points[j][0]-x,points[j][1]-y
    for a,c in edgePairs(area['edge']):
        ux,uy=a[0]+area['x']-x,a[1]+area['y']-y
        vx,vy=c[0]-a[0],c[1]-a[1]
        det=dx*vy-dy*vx
        if abs(det)<1e-6:continue
        t,q=(ux*vy-uy*vx)/det,(ux*dy-uy*dx)/det
        if 0<t<1 and 0<=q<=1:
            z=max(t-.581/hypot(dx,dy),0.)
            points[i]=[x+z*dx,y+z*dy]
            return

def avenues_mesh():
    root=Group('Avenues')
    for name,way in avenues.items():
        ward=(wards.get(way['street']) or wards[way['end']])['ward']
        face,trim,hue,light,base=palette[ward]
        pts=list(way['points'])
        end_of_walk(pts,way['street'])
        end_of_walk(pts,way['end'],True)
        b=Batch('Road'+name,root)
        r=way['width']*.5
        for k,((x,y),(u,v)) in enumerate(zip(pts,pts[1:])):
            a=atan2(y-v,u-x)
            length=hypot(u-x,v-y)
            with b.at(((x+u)/2,-(y+v)/2,0),(0,0,a)):
                b.box((0,0,-.413),(length,2*r,.676),base,.064)
                count=max(4,round(length/(.61 if ward=='south' else 1.034)))
                size=length/count
                for j in range(count):
                    step=(j-(count-1)/2)*size
                    b.box((step,0,-.129),(size-.016,r*2-.043,.207),R.choice([
                        face,'3b5058' if ward in ('north','west') else face,face]),.024)
                    if not j%4:
                        b.box((step,0,-.029),(.051,r*1.73,.052),BRASS)
                for m in [-1,1]:
                    b.box((0,m*(r-.14),-.087),(length,.32,.216),trim,.042)
                    b.box((0,m*(r-.334),-.013),(length,.063,.041),hue,glow=.372)
                    # Rails start back from a bend. The outer corners of
                    # junctions are entirely walkable.
                    if length>4.343:
                        n=max(1,round(length/4.318))
                        for j in range(n):
                            d=length/n
                            xx=(j-(n-1)/2)*d
                            b.box((xx,m*r,.53),(d*.641,.119,.156),hue,.027)
                            for side in [-1,1]:
                                xx2=xx+side*d*.267
                                b.disk((xx2,m*r,.264),.109,.863,trim,7)
                            if (j+k+m)%2==0 and j and length>10:
                                b.disk((xx,m*r,-2.261),.238,8.76,base,9)
                                b.disk((xx,m*r,2.13),.268,.211,trim,9)
                                b.turn((xx,m*r,2.219),[(0,.16),(.421,.314),(.887,.171)],light,7,glow=.689)
                                b.disk((xx,m*r,3.161),.332,.113,base,8)
                    if r>3.45:
                        b.box((0,m*r*.733,-.018),(length,.279,.048),base,.024)
                        b.box((0,m*r*.721,.011),(length,.041,.017),light,glow=.247)
                if name in ('Cloud','Crest','Highwalk','Bight') and length>7.6:
                    b.rod((-length*.43,0,-.82),(length*.43,0,-.82),.286,BRASS,9)
                    for s in (-1,1):
                        b.rod((-length*.37,s*r*.81,-4.62),(length*.05,s*r*.81,-.51),.142,trim,7)
                        b.rod((length*.37,s*r*.81,-4.62),(-length*.05,s*r*.81,-.51),.142,trim,7)
        for x,y in pts[1:-1]:
            b.turn((x,-y,-7),[(0,r*.588),(5.551,r*.651),(6.513,r),(6.951,r),(6.992,r*.98)],base,16)
            b.disk((x,-y,-.051),r*.943,.098,face,16)
            b.hoop((x,-y,.002),r*.713,.043,hue,22,5)
            b.disk((x,-y,.029),.268,.058,trim,8)
    return root

def pavement(key,b):
    site=wards[key]
    zone=site['ward']
    face,trim,hue,light,base=palette[zone]
    shape=site['edge']
    extrude(b,shape,-7,-.073,base)
    extrude(b,shape,-.095,-.031,trim if zone=='west' else INK)
    palette_name={'north':'Crown','south':'Chapel','west':'Grove','east':'Furnace'}[zone]
    if key in ('Radio','Drums','Pharmacy','Tram','Kiln'):palette_name='Mirror'
    if key in ('School','ReedHall'):palette_name='Haven'
    stones=local_stones if palette_name=='Grove' else sawn_stones
    for slab,c in stones(palette_name,shape,clip,R):
        if key in ('Bamboo','ReedHall','Scribe'): c=R.choice(['60857b','738f7c','86997d','5d827b'])
        if key in ('Beacon','Ferry'):c=R.choice(['684344','774539','744335','6b463b'])
        if key=='Kiln':c=R.choice(['673431','643838','6a4646','663a36'])
        if key=='Glass':c=R.choice(['295157','36635d','375b55','32645b'])
        if key=='Opera':c=R.choice(['644747','4e383e','63413e','73433e'])
        if key=='Drums':c=R.choice(['55383e','604346','70382e','713f32'])
        if key in ('Signs','Radio','Tram'):c=R.choice(['2c3653','263455','2b2747','2f384b'])
        extrude(b,slab,-.063,R.uniform(-.022,-.004),c)
    for i,((x,y),(u,v)) in enumerate(edgePairs(shape)):
        a=atan2(y-v,u-x)
        length=hypot(u-x,v-y)
        x,y=(x+u)*.5,-(y+v)*.5
        with b.at((x,y,0),rot=(0,0,a)):
            b.box((0,.012,-.338),(length+.074,.294,.351),trim,.032)
            b.box((0,.087,-2.471),(length+.017,.328,.189),BRASS)
            n=max(1,round(length/2.365))
            d=length/n
            for j in range(n):
                q=(j-(n-1)/2)*d
                dry=not on_quay(site,(x+cos(a)*q,y+sin(a)*q),d*.54)
                b.box((q,0,-.095),(d-.024,.428,.411 if dry else .191),face,.04)
                if dry:
                    b.box((q,0,.119),(d-.052,.054,.052),hue,glow=.24)
                    if (j+i)%4==0:
                        b.disk((q,0,.517),.156,.93,trim,7)
                        b.disk((q,0,.944),.143,.396,light,8,glow=.86)
                        b.disk((q,0,1.204),.181,.178,base,7)
                    b.rod((q,.073,-4.88),(q,.072,-.552),.341,base,7,.236)
    for j in range(4):
        a=j*pi/2
        b.sector(ZERO,1.28,1.34,a+.131,a+1.44,.001,.023,hue,10)
        with b.at(rot=(0,0,a)):
            b.plate([(1.162,0),(1.414,-.131),(1.802,0),(1.414,.131)],0,.025,light)
    for x,y,r,kind in site['props']:
        with b.at((x,-y,0),scale=(r,r,r)):
            post(b,kind,zone)

def post(b,kind,zone):
    face,trim,hue,light,base=palette[zone]
    if kind in ('glass','rock'):
        for j in range(7):
            x,y=R.uniform(-.47,.47),R.uniform(-.43,.43)
            h=R.uniform(.74,2.568)
            with b.at((x,y,0),(.29*x,.363*y,0)):
                b.turn(ZERO,[(0,.383),(.676*h,.312),(h,.032)],
                    R.choice([MOSS,JADE,PEARL]) if kind=='glass' else R.choice([SLATE,INK,STEEL]),5,
                    glow=.264 if kind=='glass' else 0)
        return
    if kind=='reed':
        for i in range(5):
            with b.at((R.uniform(-.64,.64),R.uniform(-.62,.62),0),(.078*i-.223,.12-.063*i,0)):
                h=R.uniform(2.436,4.651)
                b.disk((0,0,h/2),.103,h,PINE,6)
                for j in range(3):
                    z=(.187+j*.346)*h
                    b.disk((0,0,z),.123,.056,FLAX,6)
                    b.rod((0,0,z),((-1)**j*.407,0,z+.366),.039,BLEED,6)
                    b.ball(((-1)**j*.421,0,z+.396),(.37,.211,.093),BLEED,7,4)
        return
    if kind=='kiln':
        b.turn(ZERO,[(0,1),(.54,.976),(1.019,.691),(1.136,.421),(1.816,.297)],CLAY,12)
        for z,r in [(.16,1),(.53,.984),(1.15,.433),(1.8,.366)]:b.disk((0,0,z),r,.096,BRASS,12)
        b.box((0,-.927,.424),(.687,.19,.462),INK,.086)
        b.box((0,-1.036,.418),(.541,.076,.316),FIRE,glow=.978)
        b.disk((0,0,1.897),.263,.029,GLOW,9,glow=.924)
        return
    if kind=='drum':
        b.turn(ZERO,[(0,.641),(.231,.939),(.861,1),(1.227,.884)],RED,16)
        b.disk((0,0,1.239),.898,.081,FLAX,16)
        for a in ring(10):b.ball(xy(a,.911,1.091),.061,GOLD,7,5)
        b.hoop((0,0,1.277),.663,.029,BRICK)
        return
    b.turn(ZERO,[(0,.936),(.27,.931),(.451,.448),(1.249,.426),(1.411,.711),(1.567,.723)],base,9)
    for h,r in [(.279,.876),(1.36,.718),(1.6,.692)]:
        b.disk((0,0,h),r,.077,BRASS,10)
    if kind=='capstan':
        for i in range(4):b.hoop((0,0,.49+i*.209),.491,.109,FLAX,12)
    elif kind=='spool':
        for i in range(5):b.disk((0,0,.456+.17*i),.474,.064,light,9,glow=.649)
    else:
        b.disk((0,0,1.994),.364,.764,light,8,glow=.781)
        b.turn((0,0,2.312),[(0,.64),(.186,.4),(.39,.269),(.613,.064)],trim,7)

def pedestal(root,key):
    area=wards[key]
    ward=area['ward']
    face,trim,hue,light,base=palette[ward]
    m=Batch(key+'Latch',root)
    m.disk((0,0,.039),.653,.073,BRASS,14)
    m.disk((0,0,.089),.557,.087,base,12)
    if key in ('School','Scribe','Pharmacy','ReedHall','Opera','Ferry'):
        with m.at((.14,.067,.14),scale=(1.5,1.5,1.5)):
            figure(m,ZERO,{'School':JADE,'Scribe':INK,'Opera':CHERRY,'Ferry':SAPPHIRE}.get(key,CHERRY),trim)
        if key in ('School','Scribe'):
            with m.at((-.34,-.312,.77),rot=(.56,0,.32)):
                m.box(ZERO,(.55,.396,.084),WOOD,.037)
                m.box((0,0,.068),(.521,.374,.067),WHITE)
                for j in range(4):m.box((j*.118-.18,.03,.109),(.021,.19,.013),INK)
                m.box((.206,-.097,.113),(.061,.061,.024),RED)
        elif key=='Pharmacy':
            with m.at((-.273,-.341,.622),rot=(.34,0,.281)):
                m.turn(ZERO,[(0,.146),(.14,.192),(.341,.108),(.488,.081)],PORCELAIN)
                m.hoop((0,0,.163),.201,.027,BLUE,14,6)
                m.disk((0,0,.502),.071,.093,BRICK,8)
        elif key=='Opera':
            with m.at((-.404,-.347,1.445),rot=(pi/2,.28,-.16)):
                m.sector(ZERO,.115,.518,.11,2.431,-.035,.054,CHERRY,11)
                for j in range(7):m.rod((0,0,.065),xy(.11+.378*j,.51,.066),.018,FLAX,6)
        elif key=='Ferry':
            m.rod((-.612,.06,.104),(-.28,.084,2.46),.051,FLAX,7)
            m.ball((-.622,.12,.294),(.146,.11,.431),WOOD,8,5)
    elif key=='Drums':
        post(m,'drum',ward)
        for k in [-1,1]:m.rod((k*.89,.153,1.396),(k*.289,-.117,1.313),.061,FLAX)
    elif key=='Kiln':
        with m.at(scale=(.71,.71,.8)):post(m,'kiln',ward)
        m.turn((0,0,1.561),[(0,.194),(.218,.319),(.627,.122),(.712,.19)],PORCELAIN,17)
        m.hoop((0,0,1.896),.273,.028,BLUE)
    elif key=='Glass':
        with m.at(scale=(.65,.65,.758)):post(m,'glass',ward)
        for a in ring(5):m.ball(xy(a,.335,1.261),(.23,.189,.316),ORCHID,8,5,glow=.275)
    else:
        m.turn(ZERO,[(0,.537),(.366,.489),(.771,.297),(.824,.481)],base,10)
        m.disk((0,0,.842),.452,.097,BRASS,10)
        if key in ('Falls','Sluices','Tram','Signs'):
            with m.at((0,-.042,1.245),(1.06,0,0)):
                m.hoop(ZERO,.471,.069,BRASS)
                for a in ring(6):
                    m.rod(ZERO,xy(a,.451),.036,face)
                    m.rod(xy(a,.463),xy(a,.463,.149),.041,hue)
                m.disk(ZERO,.169,.176,light,7,glow=.632)
        else:
            m.disk((0,0,1.34),.273,.852,hue,8,glow=.79)
            m.turn((0,0,1.768),[(0,.456),(.208,.291),(.363,.081)],trim,9)
            for a in ring(5):m.rod(xy(a,.361,.874),xy(a,.361,1.788),.027,BRASS)

def front(b,pos,w,h,hue=GLOW,sign=CRIMSON,depth=4):
    with b.at(pos):
        b.box((0,depth*.5,-.87),(w*2,depth,h*2+2.138),OIL,.111)
        b.box((0,-.043,1.761),(w*2,.119,2.433),hue,glow=.34)
        n=max(3,round(w*1.14))
        for i in range(-n,n+1):
            x=w*i/n
            b.box((x,-.232,1.77),(.091,.173,2.842),BRICK)
        for i in range(5):b.box((0,-.267,.583+i*.562),(w*2,.197,.082),WOOD)
        for k in (-1,1):
            b.disk((k*w,-.239,h*.5),.221,h,sign,10)
            for z in (.35,2.98):b.disk((k*w,-.239,z),.287,.184,GOLD,10)
        gable(b,(0,depth*.5,h),w*1.123,depth*.71,1.541,SLATE)
        for i in [-1,1]:
            lamp(b,(i*w*.825,-.731,2.392),1.04)

def wind(b,key,p,r,stem):
    with b.at(p):
        for x,y in [(-r,0),(r,0)]:
            b.disk((x,0,0),.216,10,stem,8)
            b.disk((x,0,4.845),.331,.151,GOLD,9)
        b.rod((-r,0,4.411),(r,0,4.411),.151,stem,8)
        for i in range(-6,7):
            x=i*r/7
            d=1.132+.472*cos(x*1.241)
            b.rod((x,0,4.47),(x,0,4.47-d),.021,GOLD,5)
            b.turn((x,0,4.1-d),[(0,.221),(.19,.157),(.28,.09)],GOLD,8)
            b.box((x,0,3.657-d),(.153,.05,.843),RED if i%3 else WHITE)
            b.box((x,0,3.602-d),(.174,.052,.058),GOLD)

def west(root,key,b):
    if key=='Bamboo':
        for i in range(4):
            side=1 if i%2 else -1
            for j in range(14):
                x=side*R.uniform(4.8,13.55)
                y=(1 if i<2 else -1)*R.uniform(10.961,14.361)
                if on_quay(wards[key],(x,y),1.632):continue
                h=R.uniform(3.28,8.61)
                if y<0:h*=.4
                with b.at((x,y,-2),(R.uniform(-.092,.09),R.uniform(-.188,.166),0)):
                    b.disk((0,0,h*.5),.153,h+4,PINE,7)
                    for j in range(4):
                        z=(.11+j*.25)*h
                        b.disk((0,0,z),.171,.074,OLIVE,7)
                        if j%2:
                            b.rod((0,0,z),(side*.891,0,z+.407),.041,BLEED,7)
                            for k in (-1,1):b.ball((side*(.866+.312*k),.139*k,z+.396),(.611,.198,.138),PINE,7,4)
        wind(b,key,(-8.467,10.964,0),2.216,BLEED)
        for j in range(54):
            with b.at((R.uniform(-9,9),R.uniform(-8,7),.019),rot=(0,0,R.uniform(.13,.79))):
                b.plate([(-.417,0),(.01,-.072),(.386,.09),(-.07,.04)],0,.014,R.choice([PINE,OLIVE,BLEED]))
    elif key=='Scribe':
        front(b,(0,12.761,0),6.121,4.145)
        for k in (-1,1):front(b,(k*10.788,11.232,0),3.694,3.556,LIGHT,BLEED)
        for j in range(9):
            x=-5.569+j*1.37
            for i in range(3):
                b.box((x,11.448,.358+.643*i),(1.21,.939,.584),WOOD,.046)
                b.box((x,10.967,.398+.636*i),(.934,.046,.376),FLAX,.035)
                b.ball((x,10.875,.376+.636*i),.074,BRASS,8,5)
        for j in range(39):
            with b.at((R.uniform(-6.764,7.638),R.uniform(-7.4,7.18),.018+.002*j),(0,0,.344+j*.328)):
                b.box(ZERO,(.281,.464,.017),PORCELAIN)
                b.box((0,.028,.016),(.027,.214,.017),INK)
                b.box((.074,-.116,.016),(.057,.057,.017),CRIMSON)
    elif key=='Falls':
        for i in range(24):
            x=R.uniform(-13.6,14.691)
            y=R.uniform(13.426,18.354)
            if on_quay(wards[key],(x,y),2.21):continue
            h=R.uniform(6.25,15.71)
            r=R.uniform(1.177,2.591)
            b.turn((x,y,-5),[(0,r),(h*.87,r*.784),(h,.714*r)],R.choice([INK,SLATE,BLEED]),6)
            b.disk((x,y,h-4.939),r*.683,.184,OLIVE,7)
        for j in range(7):
            x=-3.668+j*.871
            b.box((x,13.421,2.97),(.887,.327,14.964),R.choice([CANAL,PATINA,'359192']),.051)
            b.rod((x,13.192,-2.44),(x,13.192,9.66),.036,PEARL,5,glow=.364)
        for j in range(8):
            x=R.uniform(-7.6,7.62)
            y=R.uniform(-5.678,6.122)
            r=R.uniform(.4,1.62)
            for k in range(2):b.hoop((x,y,.019),r+k*.187,.018,PAPER,22,4)
    elif key=='ReedHall':
        front(b,(-9.2,10.373,0),3.24,4.321,PEARL,BLEED)
        front(b,(8.5,10.973,0),4.019,5.174,PEARL,BLEED)
        for x in [-5.192,4.98]:
            b.turn((x,10.13,-5.361),[(0,.728),(3,.48),(9,.491),(14,.217)],CRIMSON,8)
            b.disk((x,10.13,7.127),.507,.197,BRASS,9)
        b.box((0,10.13,7.21),(13.812,.721,.763),CHERRY)
        gable(b,(0,10.13,7.476),7.181,1.38,1.472)
        # Inlaid wedge of geese. Ceramic wings catch light at different angles.
        for j in range(8):
            x=(j-3.5)*1.68
            y=5.483-abs(x)*.67
            with b.at((x,y,.049),rot=(0,0,.078*j)):
                for sign in (-1,1):
                    b.rod((0,.247,0),(sign*.35,.553,0),.061,PAPER,6)
                    b.rod((sign*.32,.553,0),(sign*.927,.073,0),.07,PAPER,6,r2=.01)

OLIVE='567a4d'

def south(root,key,b):
    if key=='Beacon':
        # The tower and the light are separate mechanical assemblies.
        x,y=-2.14,14.452
        b.turn((x,y,-5.283),[(0,4.276),(4.744,3.94),(5.667,3.15),(11.824,2.16),(12.617,2.758)],DARK,14)
        for i in range(5):
            b.disk((x,y,.426+i*1.344),3.177-.189*i,.254,BRASS,14,.073)
        for i in range(12):
            a=tau*i/12
            with b.at((x,y,0),rot=(0,0,a)):
                b.rod((3.094,0,.482),(2.25,0,6.011),.068,COPPER,6)
                b.rod((2.464,0,7.237),(2.464,0,10.61),.152,BRASS,8)
        b.disk((x,y,7.32),3.145,.447,INK,16)
        b.turn((x,y,10.116),[(0,3.486),(.328,3.762),(1.384,1.47),(2.612,.527)],BRICK,14)
        b.disk((x,y,10.37),3.878,.141,GOLD,18)
        b.rod((x,y,11.42),(x,y,14.598),.198,BRASS,8,.041)
        beam=Batch('BeaconGlass',root,(x,y,8.921))
        beam.turn((0,0,-1.479),[(0,1.269),(.594,1.531),(2.34,1.53),(2.799,1.227)],GLOW,18,glow=.813)
        for side in (-1,1):
            for j in range(7):
                a=(.851+j*.242)*side
                beam.rod(xy(a,1.677,-1.519),xy(a,1.677,1.36),.247,OIL,8)
        for j in range(9):beam.hoop((0,0,-1.213+j*.281),1.528,.039,LIGHT,22,5,glow=.494)
        for k in range(3):
            r=3.178+k*.58
            b.hoop((0,0,.01),r,.043,BRASS,43,5)
        for i in range(24):
            for r in [5.7,7.8]:
                with b.at(rot=(0,0,i*pi/12)):
                    b.plate([(r,-.16),(r+.857 if i%2==0 else r+.341,0),(r,.16)],-.017,.019,FLAX)
        for side in (-1,1):
            wheel('BeaconGear'+str(side+1),root,(x+side*5.941,13.12,1.26),2.69,15)
    elif key=='Kiln':
        for j in range(-2,3):
            x=j*6.18
            y=15.61-abs(j)*.491
            if j==-1:continue
            s=1.47+.345*(2-abs(j))
            with b.at((x,y,-2.936),scale=(s,s,s)):
                b.turn(ZERO,[(0,1.628),(2.646,1.461),(3.371,1.044),(3.985,.698),(6.147,.561)],CLAY,14)
                for h,r in [(1.67,1.61),(2.442,1.581),(3.639,1.024),(4.013,.744),(5.86,.649),(6.226,.711)]:
                    b.disk((0,0,h),r,.132,BRICK if h==3.639 else BRASS,14)
                b.disk((0,0,6.301),.526,.088,GLOW,12,glow=.96)
                b.facade((0,-1.328,1.994),.821,.626,BRASS)
                b.facade((0,-1.69,2.03),.731,.212,INK)
                b.facade((0,-1.827,2.03),.623,.098,FIRE,glow=.897)
                for k in range(5):
                    b.box(((k-2)*.234,-1.916,2.098),(.08,.093,1.177),DARK)
        # Trays of glazed bowls waiting for the courier.
        for i in [-1,1]:
            with b.at((i*10.77,11.69,.184),(0,0,i*.269)):
                for j in range(3):
                    b.box((0,0,j*.879),(4.815,1.317,.12),BROWN)
                    for k in range(7):
                        x=(k-3)*.621
                        b.turn((x,0,j*.879+.072),[(0,.158),(.08,.166),(.25,.247),(.386,.301)],PORCELAIN,9)
                        b.hoop((x,0,j*.879+.334),.269,.023,BLUE,9,5)
                for k in [-1,1]:b.box((k*2.338,0,1),(.149,.846,2.47),BRICK)
        for i in range(7):
            with b.at((R.uniform(-8,7),R.uniform(-6,7),.019),(0,0,i*.773)):
                for j in range(5):
                    a=j*1.256
                    b.plate([(.193*cos(a),.193*sin(a)),(.44*cos(a-.4),.44*sin(a-.4)),(.357*cos(a+.414),.357*sin(a+.414))],0,.02,PORCELAIN)
    elif key=='School':
        front(b,(1.497,11.463,-.731),6.946,4.931,GLOW,RED,3.1)
        # Schoolroom under the eaves. Bead racks, a slate and two short stools.
        b.box((1.47,10.612,2.131),(6.021,.216,2.816),BRASS,.094)
        b.box((1.47,10.43,2.131),(5.77,.161,2.579),PINE,.049)
        for x in [-.017,1.29,2.762]:
            with b.at((x,10.291,2.062),rot=(pi/2,0,0)):
                b.box((0,.747,.01),(.912,.079,.081),PAPER)
                for k in (-1,0,1):
                    b.box((k*.33,.063,.012),(.049,.793+.214*(k==0),.048),PAPER)
                    b.box((k*.227,-.467,.018),(.037,.312,.093),PAPER)
        for k in [-1,1]:
            x=1.584+k*4.384
            b.box((x,10.411,.531),(2.13,.839,.147),BRICK,.053)
            for i in range(6):
                b.disk((x+(i-2.5)*.271,10.328,1.61),.045,1.73,GOLD,7)
                for j in range(4):
                    b.ball((x+(i-2.5)*.271,10.327,.834+j*.189+.516*(j==3 and i%2)),(.124,.118,.086),RED if j==3 else JADE,9,5)
        for i in range(8):
            x=(i%4-.5)*1.209
            y=(i//4)*1.218+2.448
            b.box((x,y,.011),(1.213,.057,.046),PAPER)
            b.box((x-.598,y-.59,.01),(.057,1.246,.046),PAPER)
            with b.at((x,y-.561,.022),rot=(0,0,i*.13)):
                b.plate([(-.239,-.121),(.069,.307),(.298,-.151)],0,.021,CHERRY if i%3==0 else PAPER)
        for side in (-1,1):
            with b.at((side*8.748,9.966,.016),rot=(0,0,side*.293)):
                b.rod((-3,0,0),(-3,0,4.37),.121,BRICK,7)
                b.rod((3,0,0),(3,0,4.37),.121,BRICK,7)
                for j in range(10):
                    x=(j-4.5)*.593
                    z=3.217+.081*x*x
                    b.rod((x-.31,0,z-.043*x),(x+.31,0,z+.043*x),.026,GOLD,6)
                    with b.at((x,0,z),(pi/2,0,0)):
                        b.plate([(-.263,0),(.098,-.666),(.24,0)],-.022,.036,[BLUE,SILK,RED][j%3])
    else:
        # The bay is cut against the berth, with a shallow ferry under way.
        for j in range(2):
            x=-9+15*j
            front(b,(x,13.139,-.517),3.657,3.261,JADE if j else GLOW,BRICK)
        for side in [-1,1]:
            x=side*12.89
            b.rod((x,8.46,-4.6),(x,8.46,6.271),.274,BROWN,8)
            for z in [.3,.58,5.91]:b.disk((x,8.46,z),.341,.24,BRASS,9)
            b.rod((x,8.46,4.94),(x-side*3.263,9.274,6.53),.108,WOOD)
            lamp(b,(x-side*3.205,9.22,4.84),1.49)
        barge=Batch('CrossingBoat',root,(1.806,-17.61,-2.53))
        for j in range(4):
            w=4.312+.37*j
            h=1.052+.152*j
            barge.plate([(-w,0),(-w+.795,-h),(w-.655,-h),(w,0),(w-.993,h),(-w+1.245,h)],
                .261*j,.261*j+.26,[INK,COPPER,BRICK,FLAX][j])
        for i in (-1,1):
            for j in (-1,1):
                barge.disk((i*2.388,j*.924,2.021),.091,1.995,BRASS,8)
            lamp(barge,(i*2.377,-1.41,2.394),.832)
        gable(barge,(0,0,2.91),3.022,1.38,1.116,COBALT)
        figure(barge,(-3.911,0,1.082),RED,OIL)
        barge.rod((-4.281,.317,2.624),(-5.98,-1.78,-.021),.049,WOOD)
        for j in [-1,1]:
            for i in range(10):
                x=3.31*j
                b.box((x,9.13-i*1.681,.011),(.049,.881,.018),FLAX)

def tower(b,pos,r,h,accent,offset=0):
    with b.at(pos,(0,0,offset)):
        b.box((0,0,h*.5-3),(r*2,r*1.677,h+6),INDIGO,.098)
        b.box((0,-.227,h-.093),(2*r+.718,1.87*r,.388),OIL)
        for i in range(max(1,int(h/1.116))):
            z=h-i*1.121-.891
            b.box((0,-.873*r,z),(r*1.899,.188,.722),INK,.042)
            if R.random()<.687:
                b.box((0,-.927*r,z),(.897*r,.164,.328),accent,glow=.557)
            b.box((.141*r,-.984*r,z),(.092,.09,.711),SLATE)
        b.box((.871*r,-r*.923,h*.511),(.166,.187,h*.971),ROSE,glow=.764)
        b.rod((0,0,h),(0,0,h+3.35),.083,SLATE,6,.032)
        b.ball((0,0,h+3.477),.118,ROSE,7,4,glow=1.024)

def car(root):
    # The physical cabin carries the traveller east-west across the roofs.
    b=Batch('LineCab',root)
    b.box((0,0,-.167),(3.816,2.514,.269),INDIGO,.092)
    for j in range(11):
        b.box(((j-5)*.318,0,-.04),(.31,2.389,.081),SLATE)
    for k in (-1,1):
        for l in (-1,1):
            b.box((1.791*k,l*1.124,1.116),(.108,.174,2.45),BRASS,.027)
            b.rod((1.791*k,l*1.124,2.351),(.343*k,0,3.119),.076,INDIGO,6)
            b.box((k*1.956,l*.733,.402),(.087,.488,.238),ELECTRIC,.024,glow=.898)
        b.box((1.788*k,0,.381),(.21,2.427,.779),CRIMSON,.066)
        b.box((0,1.136*k,.282),(3.401,.16,.526),CHERRY)
        b.box((0,1.171*k,.629),(3.519,.091,.085),GOLD)
        b.box((0,1.224*k,.136),(3.601,.081,.093),ROSE,glow=.594)
    b.box((0,0,3.176),(1.226,.493,.17),SLATE,.038)
    for k in (-1,1):
        b.facade((k*.443,0,3.416),.226,.266,INK,12)
        b.facade((k*.443,-.161,3.416),.164,.076,GOLD,10)

def east(root,key,b):
    if key=='Signs':
        for side in (-1,1):
            for j in range(6):
                y=13.697-j*5.47
                if on_quay(wards[key],(13.46*side,y),2.93):continue
                with b.at((13.824*side,y,0),(0,0,-side*pi/2)):
                    tower(b,(0,1.321,0),2.621,R.uniform(5.1,11.221),AZURE if j%2 else ORCHID)
                    b.box((0,-1.221,2.729),(4.988,1.921,.44),MULBERRY,.09)
                    b.box((0,-2.196,2.788),(4.791,.146,.085),ROSE,glow=.89)
                    b.box((-1.17,-1.846,3.704),(1.04,1.112,5.617),INK,.091)
                    for i in range(4):
                        with b.at((-1.166,-2.481,1.931+i*1.182),(pi/2,0,0)):
                            b.hoop(ZERO,.377,.047,ROSE if j%2 else ELECTRIC,8,5,glow=.987)
                            b.box(ZERO,(.417,.063,.078),SILK,glow=.72)
                            b.box((0,-.131,.011),(.074,.561,.071),GLOW,glow=.891)
                    lamp(b,(1.46,-1.77,2.041),1.061)
        for i in range(12):
            for k in [-1,1]:
                u=i*2.279-12.22
                b.box((k*3.281,u,.019),(.097,1.729,.035),ROSE if k==1 else ELECTRIC,glow=.51)
                b.box((k*4.126,u,.019),(.045,2.117,.027),AZURE)
                with b.at((k*3.864,u,.012),rot=(0,0,.712*k)):
                    b.box(ZERO,(.317,.051,.021),WHITE)
        for j in range(9):
            a=pi*j/4.5
            b.sector(ZERO,2.581,2.633,a,a+.451,.001,.027,ROSE,6,glow=.459)
    elif key=='Tram':
        # Covered platform, conductor's booths and the moving cable shoe.
        front(b,(-5.249,11.91,-.984),4.612,4.814,ELECTRIC,MULBERRY)
        front(b,(9.461,11.416,-1.06),3.633,5.126,ROSE,OIL)
        for sign in (-1,1):
            x=sign*9.69
            b.box((x,8.18,3.218),(.496,.844,7.174),OIL)
            b.rod((x,8.18,4.21),(x-2*sign,8.18,6.692),.156,BRASS)
            b.box((x,7.692,3.683),(.093,.101,3.411),ELECTRIC,glow=.759)
        b.box((0,8.18,6.827),(20.72,1.28,.651),INDIGO,.081)
        for side in [-1,1]:
            b.box((0,8.08+side*.569,6.649),(20.12,.223,.113),ROSE,glow=.762)
        for i in range(29):
            x=(i-14)*.724
            for s in [-1,1]:
                b.box((x,4*s,.007),(.347,.206,.036),GOLD)
                b.box((x,2.371*s,.005),(.667,.092,.048),ELECTRIC,glow=.334)
        for k in range(4):
            y=1.25-.871*k
            b.box((0,y,.004),(24.11,.068,.032),STEEL)
        car(root)
    elif key=='Glass':
        # Pointed greenhouse ribs. The open nave admits light to the walkway.
        for side in (-1,1):
            for j in range(6):
                x=side*(6.581+j*.91)
                theta=j*pi*.081
                z=5.291*cos(theta)
                b.rod((x,8.32,-3),(x,8.32,z),.089,STEEL)
                b.rod((x,8.32,z),(side*.26,11.228,z+1.27),.061,JADE)
            for j in range(13):
                x=R.uniform(2.5,10.863)*side
                y=R.uniform(10.44,12.614)
                if on_quay(wards[key],(x,y),1.39):continue
                h=R.uniform(1.281,3.284)
                b.disk((x,y,h*.5),.492,h,BLUE,9)
                b.hoop((x,y,h),.526,.051,BRASS,11)
                for a in ring(4):
                    b.rod((x,y,h),(x+.721*cos(a),y+.721*sin(a),h+.694),.194,R.choice([MOSS,JADE,PATINA]),5,.029)
                b.ball((x,y,h+.48),(.322,.343,.616),ORCHID,10,7,glow=.581)
        for a in ring(12):
            r=R.uniform(3.326,7.8)
            with b.at(xy(a,r,.052),rot=(0,0,a)):
                for k in [-1,1]:
                    b.plate([(-.77,0),(-.431,k*.327),(.236,k*.316),(.766,0),(.131,.052*k)],0,.029,MOSS)
                b.rod((-.82,0,0),(.746,0,0),.032,JADE)
    else:
        for i in range(-2,3):
            x=i*4.403
            y=15.62-abs(i)*2.107
            if on_quay(wards[key],(x,y),1.992):continue
            h=15.718-3.473*abs(i)
            with b.at((x,y,0)):
                b.turn((0,0,-7.138),[(0,1.332),(8,1.217),(8+h*.375,.381),(7.64+h,.022)],INDIGO,8)
                for j in range(9):
                    z=h*(.137+.079*j)
                    r=(1.072-.073*j)
                    b.disk((0,0,z),r,.234,BRASS,12)
                    b.hoop((0,0,z+.169),r,.046,ROSE if j%2 else ELECTRIC,12,5,glow=.851)
                b.ball((0,0,h+.896),.265,ORCHID,glow=.94)
                for s in [-1,1]:
                    b.rod((0,0,h*.77),(1.72*s,0,1.1),.054,STEEL,6)
        dish=Batch('RadioSweep',root,(.941,10.661,5.241))
        with dish.at(rot=(1.122,0,0)):
            dish.disk(ZERO,1.33,.331,INDIGO,14)
            for j in range(13):
                u=j*.232
                dish.hoop((0,0,u*u*.214),u+.461,.047,ELECTRIC if j in (3,8,12) else STEEL,24,4,glow=.393)
            for a in ring(12):
                dish.rod(xy(a,.781),xy(a,3.13,1.621),.058,INDIGO,5)
                if int(a*5)%3==0:dish.rod(xy(a,3.066,1.62),(0,0,3.92),.046,AZURE,5)
            dish.ball((0,0,3.972),(.271,.263,.478),ROSE,glow=.812)
        for i in range(10):
            a=i*pi/5
            b.sector(ZERO,5.719,5.833,a,a+.492,.011,.043,ELECTRIC,9,glow=.526)
            b.rod(xy(a,2.327,.023),xy(a,5.455,.023),.023,STEEL,6)

def stage_screen(root,b):
    # A cut-paper stage filled with ochre silk. Cutouts are solids with
    # independent pivots for the marionettes, the pulley and the sunken house.
    wind(b,'Opera',(-13.878,8.741,0),2.639,BROWN)
    wind(b,'Opera',(12.118,9.841,0),2.023,BROWN)
    with b.at((0,12.741,0)):
        b.box((0,0,3.986),(18.691,2.471,8.494),INK,.189)
        b.box((0,-1.316,4.283),(16.442,.229,6.732),GLOW,.124,glow=.83)
        b.box((0,-1.471,4.283),(15.818,.184,6.183),PORCELAIN,glow=.767)
        for side in (-1,1):
            x=side*8.832
            b.disk((x,-1.166,3.941),.564,9.18,RED,14)
            for z in (.422,1.076,7.684,8.183):
                b.disk((x,-1.166,z),.656,.224,BRASS,15)
            for j in range(6):
                b.box((x+side*(.08-.29*j),-2.624,4.63),(.311,.314,7.323),
                    [COAL,CRIMSON,RED][j%3],.104)
            for j in range(5):
                b.hoop((x+side*(1.121+.741*j),-1.006,4.641),.687+.151*j,.074,GOLD,20)
            lamp(b,(x,-3.134,4.826),2.035)
        gable(b,(0,0,8.381),10.726,2.919,2.618,WINE)
        sun(b,(0,-2.526,8.948),1.127)
        b.box((0,-2.723,.792),(20.541,3.147,.456),CRIMSON,.116)
        for j in range(4): b.box((0,-3.584-j*.51,.639-j*.213),(11.337+j*.85,.571,.268),BRICK)
        for j in range(31):
            x=(j-15)*.442
            b.box((x,-1.687,7.028),(.328,.289,.323),COAL)
            b.disk((x,-1.689,6.826),.061,.296,COAL,6)
    # Shadow planes face the audience. Front-facing profile for the masked
    # keeper, two rigid rods, an actual suspended chain and a rocking skiff.
    paper='40202c'
    arm=Batch('PuppetArm',root,(-3.393,10.507,3.047))
    with arm.at(rot=(pi/2,0,0)):
        arm.plate([(-.24,-.21),(.46,-.27),(1.17,.14),(1.22,.443),(.521,.253),(-.18,.294)],0,.077,paper)
        arm.plate([(.97,.163),(1.841,.014),(1.925,.219),(1.423,.424),(1.046,.481)],0,.074,CRIMSON)
        arm.disk((1.767,.14,.133),.208,.134,paper,9)
        arm.rod((1.73,.103,.127),(1.573,1.576,.124),.041,COAL)
        arm.rod((.788,.139,.132),(1.29,-2.336,.12),.024,INK,5)
    gate=Batch('PuppetHome',root,(3.672,10.742,2.962))
    with gate.at(rot=(pi/2,0,0)):
        gate.box(ZERO,(3.641,1.786,.091),paper)
        for i in [-1,1]:
            gate.box((i*1.481,-.918,.021),(.169,2.346,.081),paper)
        for j in range(6):
            gate.box(((j-2.5)*.518,.084,.066),(.272,.811,.078),GLOW,glow=.851)
        gate.plate([(-2.364,.711),(-2.961,1.683),(-1.682,1.419),(0,2.139),(1.739,1.447),
                    (2.891,1.722),(2.28,.711)],0,.104,paper)
        for j in [-1,1]:
            gate.box((j*1.604,2.77,0),(.057,3.924,.042),COAL)
    boat=Batch('PuppetSkiff',root,(-3.66,10.712,2.16))
    with boat.at(rot=(pi/2,0,0)):
        boat.plate([(-2.686,.092),(-1.726,-.616),(1.61,-.618),(2.636,.338),
                    (1.774,.116),(-1.874,.033)],0,.138,paper)
        boat.plate([(-.773,.041),(.726,.048),(.269,1.124),(-.183,1.41),(-.55,.951)],0,.061,paper)
        boat.disk((-.071,1.826,.017),.575,.104,paper,19)
        boat.plate([(-.932,1.997),(-.064,2.664),(.992,2.087)],0,.121,CRIMSON)
        boat.disk((.311,1.821,.083),.097,.087,LIGHT,9,glow=.888)
        boat.rod((-1.14,1.62,.122),(-.269,1.245,.135),.087,RED)
        boat.rod((-.203,1.472,.122),(-2.114,.655,.071),.117,RED)
    with b.at((0,10.217,1.502),rot=(pi/2,0,0)):
        for j in range(5):
            for i in range(4):
                x=(i-1.5)*3.282
                b.box((x+.626*cos(j),j*.162,.062),(.961+R.random()*2.501,.056,.072),paper)
        b.rod((-1.867,4.317,0),(2.563,4.317,0),.049,paper)
        for x in (-1.574,2.166):
            b.disk((x,4.287,.061),.373,.072,paper,16)
            b.disk((x,4.287,.112),.149,.067,FLAX,10)
    for i in [-1,1]:
        for j in range(12):
            with b.at((i*(2.619+j*.718),R.uniform(-8.4,-3.3),.024),(0,0,.57*j)):
                b.plate([(-.317,0),(0,.158),(.283,.049),(.18,-.16),(-.143,-.074)],0,.018,CHERRY)

def north(root,key,b):
    if key=='Opera':
        stage_screen(root,b)
    elif key=='Pharmacy':
        front(b,(0,10.917,-.111),6.651,4.877,GLOW,BLEED,4.443)
        for j in range(4):
            for i in range(-5,6):
                with b.at((i*1.022,10.363,.41+j*.879)):
                    b.box(ZERO,(.983,.86,.817),BROWN,.046)
                    b.box((0,-.493,0),(.871,.161,.68),BRICK,.029)
                    b.box((0,-.597,.151),(.494,.093,.228),PORCELAIN)
                    b.box((0,-.65,.113),(.243,.041,.064),INK)
                    b.disk((0,-.61,-.152),.083,.137,BRASS,7)
        for x in (-8.719,8.247):
            lamp(b,(x,9.54,2.6),1.626)
            for j in range(9):
                with b.at((x+(j%3)*.612,9-(j//3)*.545,.03)):
                    b.turn(ZERO,[(0,.214),(.247,.292),(.532,.278),(.639,.196)],PORCELAIN if j%3 else PATINA,9)
                    b.disk((0,0,.673),.197,.06,BRICK,9)
        for j in range(4):
            with b.at(rot=(0,0,j*pi/2+.771)):
                for i in range(5):
                    b.plate([(2.617+i*.576,-.062),(3.024+i*.576,.521),(2.783+i*.576,.076)],0,.021,FLAX)
    elif key=='Drums':
        gable(b,(0,13.27,6.123),9.561,3.06,2.13,COBALT)
        for side in (-1,1):
            b.disk((side*7.637,12.74,1.337),.551,10.613,CRIMSON,11)
            lamp(b,(side*7.637,10.817,4.344),1.76)
        for j in range(5):
            x=(j-2)*2.844
            r=[.87,1.19,2.326,1.19,.87][j]
            h=1.76+r*.562
            with b.at((x,12.336,h),(pi/2,0,0),scale=(r,r,r)):
                b.disk(ZERO,1,1.372,COAL,22,.172)
                b.disk((0,0,.677),.931,.113,FLAX,22,.051)
                b.hoop((0,0,.73),.889,.031,GOLD,24,5)
                for a in ring(16):b.ball(xy(a,.873,.807),.053,RED,6,4)
                sun(b,(0,0,.761),.579,True,CRIMSON)
        for side in [-1,1]:
            stick=Batch('DrumStick'+str(side+1),root,(side*2.213,10.362,.227))
            stick.rod(ZERO,(-side*1.541,0,3.221),.103,BRICK,7)
            stick.ball((-side*1.541,0,3.303),.256,RED)
        for i in range(24):
            a=i*pi/12
            b.sector(ZERO,3.63,4.569,a+.057,a+.179,.001,.031,GOLD if i%3==0 else BROWN,4)
    else:
        # Weight exchange. A row of upper and lower houses shares a crank.
        for k in [-1,1]:
            x=k*6.626
            b.turn((x,14.768,-6.33),[(0,1.314),(8,1),(15,.696),(17,.847)],OIL,9)
            for j in range(7):b.disk((x,14.768,1.373*j),1.04,.218,BRASS,10)
        b.box((0,14.599,10.746),(16.676,2.1,.734),BRASS,.071)
        for j in range(2):
            x=(j-.5)*5.352
            c=Batch('CounterHome'+str(j),root,(x,15.921,-3.194 if j else 2.217))
            front(c,(0,0,-.037),2.103,3.291,JADE if j else SILK,BLUE,3.331)
            for side in (-1,1):c.rod((side*1.822,-.046,3.413),(side*1.822,-.046,14.686),.069,GOLD,6)
            wheel('CounterWheel'+str(j),root,(x,12.732,7.923),2.712,17)
        for k in [-1,1]:
            for j in range(3):
                b.box((k*(2.382+j*.372),.735,.008),(.058,18.264,.026),BRASS if j else JADE)

def plot(key):
    root=Group(key)
    b=Batch(key+'Square',root)
    pavement(key,b)
    pedestal(root,key)
    front=Group(key+'Front',root)
    wall=Batch(key+'Buildings',front)
    globals()[wards[key]['ward']](front,key,wall)
    fringes(key,front,wall)
    return root

if __name__=='__main__':
    run({'Avenues':avenues_mesh, **{key:(lambda k=key:plot(k)) for key in wards}})
