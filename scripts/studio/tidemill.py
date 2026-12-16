"""Side quays, submerged homes and the ferry. Generate Sculta source and previews.

Run with --out ABSOLUTE_BUILD and --cli ABSOLUTE_SCULTA. Logical positions are
metres east and south. Child joints are local and must be unique in the GLB.
"""
import argparse
import json
from math import hypot, cos, sin, pi
from pathlib import Path
from delta import *
from forge import run

HERE = Path(__file__).resolve().parent
from city import quays as ROUTES, areas, inlets, avenues

def brim(path_id,points):
    # Use the same street polygon as the floor and the navigation probe.
    # The survey includes a little dry land for pathfinding. The brasswork
    # should end where it meets the stone, without cutting across the floor.
    spec=ROUTES[path_id]
    data = list(points)
    def shorten(a,b,street):
        x,y = a
        dx,dy = b[0]-x,b[1]-y
        area = inlets.get(street) or areas[street]
        edge = area['edge']
        for left,right in zip(edge,edge[1:]+edge[:1]):
            ax,ay = left[0]+area['x']-x,left[1]+area['y']-y
            ex,ey = right[0]-left[0],right[1]-left[1]
            det = dx*ey-dy*ex
            if abs(det)<1e-6:continue
            t,u = (ax*ey-ay*ex)/det,(ax*dy-ay*dx)/det
            if 0<t<1 and 0<=u<=1:
                f = max(t-.491/hypot(dx,dy),0.)
                return x+dx*f,y+dy*f
        return a
    if path_id not in ('Loft','Basin','Lintel'):data[0]=shorten(data[0],data[1],spec['street'])
    if path_id!='Reed':data[-1]=shorten(data[-1],data[-2],spec.get('end','Haven'))
    return data


def runways():
    root = Group('Promenades')
    for key,way in ROUTES.items():
        if key in avenues:continue
        pts=brim(key,way['points']); w=way['width']*.5
        b=Batch('Pier'+key,root)
        timber = key in ('Reed','Basin','Track')
        tint = {'Loom':'ff579b','Ink':PEARL}.get(way.get('end'),
            {'Loft':JADE,'Dyke':'89c3ff'}.get(key,GLOW))
        for j,((ax,ay),(cx,cy)) in enumerate(zip(pts,pts[1:])):
            length=hypot(cx-ax,cy-ay)
            turn=atan2(ay-cy,cx-ax)
            with b.at(((ax+cx)*.5,-(ay+cy)*.5,0),rot=(0,0,turn)):
                b.box((0,0,-.414),(length+.021,w*2,.624),OIL,.052)
                count=max(3,round(length/(.43 if timber else .91)))
                span=length/count
                for i in range(count):
                    x=(i+.5)*span-length*.5
                    b.box((x,0,-.143-.006*j),(span-.017,2*w-.024,.265),R.choice(
                        [WOOD,'794339','875744','975937'] if timber else
                        [SLATE,'416171','476578','3c5868']),.026)
                    for side in (-1,1):
                        if timber and not i%3:b.disk((x,side*(w-.289),.006),.047,.024,BRASS,7)
                for k in (-1,1):
                    # Short fillets meet the round cap at each change of heading.
                    left=min(length*.275,.862) if j else .104
                    right=min(length*.275,.862) if j<len(pts)-2 else .104
                    span=length-left-right
                    b.box(((left-right)*.5,k*(w-.063),-.083),(span,.123,.219),BRASS,.024)
                    b.box(((left-right)*.5,k*(w-.338),-.035),(span,.053,.081),tint,glow=.681)
                    joint=(key=='Reed' and j==2 and k>0) or (key=='Loft' and j==2 and k<0)
                    if length>4 and not joint:
                        b.rod((-length*.41,w*k,-.576),(length*.41,w*k,-.576),.152,BRASS,8)
                        for i in range(2):
                            b.box(((i-.5)*length*.341,k*w,.261),(.142,.151,.572),WOOD,.012)
                        b.box((0,k*w,.546),(length*.403,.116,.086),GOLD,.018)
                if key=='Dyke':
                    for k in (-1,1):
                        b.box(((left-right)*.5,k*.82,.009),(span,.061,.038),COPPER)
        for i,(x,y) in enumerate(pts[1:-1]):
            with b.at((x,-y,0)):
                b.disk((0,0,-.331),w+.02,.631,OIL,16)
                b.disk((0,0,-.074),w-.062,.133,WOOD if timber else SLATE,16,.017)
                b.sector(ZERO,w-.171,w-.073,0,tau,-.06,.039,BRASS,20)
                b.sector(ZERO,w-.31,w-.269,0,tau,-.02,.038,tint,20,glow=.584)
                b.disk((0,0,.012),.526,.028,BRASS,12)
                b.disk((0,0,.033),.447,.022,OIL,12)
                for j in range(8):
                    a=j*pi/4
                    with b.at(rot=(0,0,a)):
                        b.plate([(-.063,.136),(.063,.136),(0,.397 if not j%2 else .26)],.047,.061,
                                GOLD if j%2 else tint,glow=.32)
                b.disk((0,0,.052),.091,.043,GOLD,8)
                b.turn((0,0,-10),[(0,.877),(7.3,.696),(9,1.521),(9.6,1.79)],DARK,10)
                for z in (-2.69,-1.481,-.957):
                    b.disk((0,0,z),1.84+z*.354,.125,COPPER,10)
                # A raised outside post, never in the middle of the turn.
                prev, after = pts[i],pts[i+2]
                a=atan2(prev[1]-after[1],after[0]-prev[0])
                with b.at(rot=(0,0,a)):
                    for k in (-1,1):
                        b.disk((0,k*(w+.066),.263),.147,.584,OIL,8)
                        b.disk((0,k*(w+.066),.622),.154,.127,GOLD,8)
                        b.disk((0,k*(w+.066),.771),.121,.212,tint,8,glow=.91)
        if key=='Loft':
            # Two elevated cages mark the turn from the canal.
            for x,y in ((24.189,-18.841),(24.189,-24.65)):
                b.disk((x,y,-1.611),.284,5.034,OIL,9)
                b.disk((x,y,.771),.337,.158,COPPER,9)
                lamp(b,(x,y,1.247),1.07)

            # Deep windcatcher, fed by a pipe from the elevated waterworks.
            pipe(b,[(23.52,-26.1,-1.25),(24.56,-25.46,-1.24),
                    (24.56,-17.41,-1.23),(20.18,-11,-1.26)],.367)
    return root


def loft(b,p,width,depth,levels,blue=False,rot=0):
    with b.at(p,(0,0,rot)):
        color='193752' if blue else '332c44'
        for j in range(levels):
            z=j*2.464
            b.box((0,0,z),(2*width,depth,2.417),color,.068)
            b.box((0,0,z-1.104),(2*width+.27,depth+.203,.179),BRICK)
            for sign in (-1,1):
                b.box((sign*(width-.101),-depth*.5-.053,z),(.169,.233,2.48),BRASS)
                for k in range(2):
                    x=sign*width*(.247+.383*k)
                    b.box((x,-depth*.5-.067,z+.021),(width*.284,.124,1.304),OIL,.051)
                    if R.random()>.242:
                        b.box((x,-depth*.5-.151,z+.105),(width*.21,.092,1.066),
                              R.choice([JADE,'427fba','92f2f0'] if blue else ['fe7543',GLOW,'ffa35e']),
                              glow=R.uniform(.33,.756))
                        b.box((x,-depth*.5-.224,z+.292),(width*.282,.092,.061),OIL)
                        b.box((x,-depth*.5-.215,z),(.047,.081,1.149),BRICK)
            if j==levels-1:
                b.box((0,-depth*.5-.328,z-.898),(width*2+.29,1.016,.14),OIL)
                b.box((0,-depth*.5-.821,z-.237),(width*2+.26,.103,.097),BRASS)
                for k in (-1,0,1):
                    b.box((k*width,-depth*.5-.822,z-.606),(.096,.108,.71),BRICK)
        gable(b,(0,0,z+1.253),width*1.11,.56*depth,1.138,'335e72' if blue else '54324a')
        for j in (-1,1):
            lamp(b,(j*(width-.219),-depth*.5-.498,z+.626),.735)
        if blue:
            b.box((width+.207,-depth*.5-.306,z),(.66,.464,3.117),INK,.061)
            for i in range(4):
                with b.at((width+.214,-depth*.5-.544,z+1.115-.693*i),(0,pi/4,0)):
                    b.box(ZERO,(.358,.085,.366),'ee58ab' if i%2 else JADE,.037,glow=.87)
            b.box((0,-depth*.5-.417,z+1.03),(2*width,.078,.087),JADE,glow=.728)


def workshops():
    root=Group('Tidemill')
    b=Batch('NightWall',root)
    # The quarters on the outside of both banks. Their windows continue down
    # below street level and can be read through the open side of the stair.
    for x,y,w,d,n,r in [(15,39,2.79,3.9,4,-.49),(20,39.6,2.64,4.24,5,-.3),
          (24.5,36,2.59,4.58,4,-.52),(27.6,31.84,2.448,5.13,3,-1.052),
          (27.18,26.93,2.273,4.15,5,-1.57),(27.38,16.51,2.113,4.612,6,-1.46),
          (21.88,9.12,2.77,4.71,4,-1.064),(17.71,4.15,2.487,4.783,5,-1.281),
          (-16.64,22.42,2.384,3.456,4,.394),(-11.43,18.38,2.418,5.174,3,.461),
          (-7.26,14.4,2.38,4.202,5,.124),(6.44,13.41,2.246,3.23,4,-.34),
          (10.91,13.05,2.222,3.41,3,-.171)]:
        loft(b,(x,-y,-7.71),w,d,n,True,r)
    # Suspended mains, pulse strips and cooling fins. Leave a gap for the boat.
    for sign in (-1,1):
        x=sign*14.51
        b.turn((x,-33.7,-7.117),[(0,1.77),(4.52,1.563),(5.1,1.356),(7.84,1.341),(8.5,1.04)],OIL,12)
        for i in range(12):
            b.disk((x,-33.7,-2.14+i*.284),1.483,.083,JADE if i%4==0 else BRASS,12,glow=.689 if i%4==0 else 0)
    for j in range(3):
        pipe(b,[(-16.44,-21.67,-j*.5-1.35),(-13.58,-18.96,-j*.5-1.35),
                (-9.27,-15.081,-j*.5-1.35),(-2.63,-14.46,-j*.5-1.35)],.208)
        pipe(b,[(4.58,-39.84-j*.568,-.64),(7.825,-39.84-j*.568,-.64),
                (12.46,-35.582-j*.568,-.64),(14.481,-35.43-j*.568,-.64)],.189)
    # A fixed landing projects over the lower passage. Its height and berth
    # match the jump at the end of the first crossing.
    for j in range(7):
        b.box((-5.928+j*.393,-35.62,-.054),(.369,2.006,.213),[BRICK,WOOD,WOOD][j%3],.018)
    for j in (-1,1):
        x=-4.759+j*1.285
        b.rod((x,-34.69,-6.93),(x,-34.69,.443),.13,COPPER,10)
        b.disk((x,-34.69,.423),.167,.081,GOLD,10)
        b.rod((x,-35.21,-2.141),(x,-34.69,-.241),.147,BRICK,8)
        b.box((x,-35.659,-.151),(.186,2.05,.213),BRASS,.025)
        for h in (-2.52,-1.87,-.71,-.311):
            b.disk((x,-34.69,h),.177,.134,BRASS,10)
    b.box((-4.759,-34.671,-.165),(2.977,.117,.154),GOLD,.018)
    wheel('CanalPinion',root,(8.73,-37.117,-1.179),2.542,21)
    wheel('CanalFan',root,(12.56,-34.992,-.216),1.697,18)
    wheel('CanalRatchet',root,(-15.28,-22.677,-1.292),2.174,19)
    return root

def box_cargo(b,p,wide=1,color=WOOD):
    with b.at(p,scale=(wide,wide,wide)):
        b.box((0,0,.442),(1.12,.881,.849),color,.038)
        for k in (-1,1):
            b.box((k*.335,0,.451),(.116,.921,.9),DARK,.026)
            b.box((0,k*.147,.879),(1.084,.231,.054),'a2694b',.017)
        b.box((0,-.451,.472),(.431,.069,.314),PORCELAIN,.019)
        with b.at((0,-.504,.476),(0,pi*.23,0)):
            b.ball(ZERO,(.086,.027,.139),CANAL,8,4)
            b.box(ZERO,(.022,.064,.202),PORCELAIN)


def figure(b,p,color,cap):
    # A small rain cape, one hand against the rail. Same ceramic mask as the courier.
    with b.at(p):
        b.turn((0,0,0),[(.09,.295),(.17,.271),(.59,.191),(.69,.087)],color,10)
        b.disk((0,0,.164),.301,.047,GOLD,10)
        b.ball((0,0,.762),(.266,.253,.297),PORCELAIN,12,7)
        b.ball((0,-.193,.755),(.214,.132,.145),INK,10,6)
        for k in (-1,1):
            b.ball((k*.089,-.31,.749),(.026,.033,.062),LIGHT,7,4,glow=.86)
            b.ball((k*.119,-.084,.088),(.084,.139,.096),INK,7,4)
            b.rod((k*.119,0,.589),(k*.303,-.23,.407),.063,color,7)
            b.ball((k*.303,-.235,.408),.078,INK,7,4)
        b.turn((0,0,.882),[(0,.31),(.084,.269),(.194,.163),(.237,.061)],cap,12)
        b.disk((0,0,.895),.332,.04,GOLD,12)
        b.ball((0,0,1.156),.077,LIGHT,8,4)


def boat():
    root=Group('Barge')
    b=Batch('Hull',root)
    b.box((0,0,.055),(3.866,1.727,.232),WOOD,.076)
    for j in range(-4,5):
        b.box((j*.397,0,.181),(.375,1.5,.081),R.choice(['985a47','844030','b47844']),.023)
    for k in (-1,1):
        b.box((0,k*.819,.245),(4.13,.157,.654),'542837',.062)
        b.box((0,k*.823,.566),(4.137,.193,.108),GOLD,.025)
        for i in range(9):
            b.ball(((i-4)*.46,k*.893,.26),.043,BRASS,7,4)
        with b.at((k*1.983,0,.197),(0,-k*.619,0)):
            b.box(ZERO,(.92,1.723,.268),BRICK,.086)
            b.box((k*.39,0,.221),(.116,1.734,.421),BRASS,.034)
        b.rod((k*1.551,.429,.054),(k*1.551,.429,1.86),.069,BRICK)
        b.box((k*1.553,.284,1.821),(.134,.834,.102),GOLD,.026)
        lamp(b,(k*1.553,-.074,1.327),.83,.123)
    b.tube([(-1.55,.43,1.83),(-.74,.45,1.72),(.67,.53,1.72),(1.554,.429,1.83)],.033,BRASS)
    # Travelling lock cradle, vented floor and four rams entering the water.
    for x in (-1.411,1.411):
        b.box((x,0,-.174),(.6,2.067,.217),OIL,.051)
        for y in (-.683,.683):
            b.rod((x,y,-4.93),(x,y,-.116),.172,BRICK,10)
            for j in range(7):
                b.disk((x,y,-j*.46-.34),.23,.118,BRASS if j!=1 else JADE,10,glow=.52 if j==1 else 0)
        b.box((x,-1.031,-.167),(.524,.087,.123),GOLD,.013)
    for y in (-.756,.756):
        b.rod((-1.411,y,-.286),(1.411,y,-.286),.086,BRASS,10)
    box_cargo(b,(.819,.013,.227),.768,'9c5942')
    for j in range(3):
        y=(j-1)*.417
        b.rod((-1.447,y,.365),(-.931,y,.372),.141,DARK,8)
    for i in range(2):
        f=Batch('Child'+str(i),root,(-.586+i*.644,-.164,.229))
        figure(f,ZERO,[JADE,'c23b38'][i],[BLUE,BRICK][i])
    return root


def bowls(b,p,w=1):
    with b.at(p,scale=(w,w,w)):
        b.turn(ZERO,[(0,.132),(.063,.143),(.157,.241),(.254,.277)],PORCELAIN,14)
        b.disk((0,0,.263),.247,.029,'bf6132',16)
        b.hoop((0,0,.185),.253,.017,BLUE,15,5)
        for k in (-1,1): b.rod((-.261,k*.071,.299),(.417,k*.031,.286),.017,BRASS,6)


def harbor():
    root=Group('Wharf')
    b=Batch('Houseboats',root)
    # Warm open windows at the waterline and darker rafters leave the centre still.
    for x,y,w,d,n,a in [(-14.12,44.53,2.21,3.01,3,.104),(-9.41,43.45,2.271,3.118,4,.168),
          (19.67,46.19,2.98,4.21,5,-.41),(20.65,51.318,2.397,3.476,4,-1.628),
          (-28.14,43.416,2.74,4.67,5,1.349),(-25.443,40.321,1.71,3.61,4,1.372),
          (-26.775,56.831,2.374,3.37,3,1.261),(-25.624,62.131,2.75,4.41,4,1.094)]:
        loft(b,(x,-y,-7.23),w,d,n,False,a)
    for side in (-1,1):
        with b.at((side*17.388,-53.1,-.573)):
            b.rod((0,0,-7.32),(0,0,5.04),.296,BRICK)
            b.rod((0,-.119,3.191),(.68*side,1.438,4.683),.17,COPPER)
            b.rod((0,-1.352,4.616),(.81*side,2.61,4.883),.221,WOOD)
            for z in (0,.363,3.523,4.787):
                b.disk((0,0,z),.373,.086,GOLD,10)
            lamp(b,(0,-1.114,2.24),1.648,1.011)
            b.tube([(0,0,3.57),(.916*side,2.217,2.741),(1.03*side,4.26,2.482),
                    (.721*side,7.342,3.029)],.042,INK)
            for i in range(1,6):
                with b.at((.78*side,i*1.122,2.023+.061*(i-3)**2),(0,-.27,.934)):
                    b.box(ZERO,(.529,.073,.991),CRIMSON if i%3 else PEARL,.031)
                    b.box((0,-.046,-.349),(.502,.025,.049),GOLD)
    # Empty nets drying beside the west route.
    for n in range(3):
        x=-20.01+n*.53
        b.rod((x,-51.1,-6),(x,-51.1,3.99-n*.631),.139,WOOD)
        b.rod((x,-44.8,-6),(x,-44.8,3.99-n*.631),.139,WOOD)
        for j in range(5):
            h=3.79-n*.631-j*.464
            b.tube([(x,-51.1,h),(x+.206,-49.8,h-.42),(x+.278,-47.64,h-.574),
                    (x+.131,-46.3,h-.388),(x,-44.8,h)],.029,PATINA if j else BRASS)
        for j in range(13):
            y=j*.49
            z=3.79-n*.631-.513*sin(pi*y/6.3)
            b.rod((x+.171,y-51.1,z),(x+.197,y-51.11,z-1.838),.021,'7b8d85',5)
    for i in range(6):
        with b.at((-16.741+R.uniform(-1.51,.74),-56.46+R.uniform(-.804,1.426),-.515),
                  (R.uniform(-.081,.331),R.uniform(-.088,.136),R.uniform(-.3,.36))):
            box_cargo(b,ZERO,.848,WOOD)
    # The family's shutter, rollaway bowl and upper street lamp are separate joints.
    w=Batch('LowerHouse',root,(4.99,-65.471,-1.421))
    w.box((0,.376,-.366),(7.832,1.86,2.259),OIL,.055)
    w.box((0,-.75,.603),(7.661,.719,.153),BRASS,.032)
    for k in range(-3,4):
        w.box((k*.976,-.569,-.171),(.893,.176,1.277),DARK,.018)
        w.box((k*.976,-.704,-.123),(.111,.258,1.459),BRASS)
    pane=Batch('BelowWindow',root,(4.99,-66.304,-1.573))
    for k in range(-3,4):
        for j in (-1,1):
            pane.box((k*.978+j*.211,0,.046),(.274,.109,1.018),GLOW,.038,glow=.958)
    bowl=Batch('RollBowl',root,(4.63,-66.32,-.776))
    bowl.turn(ZERO,[(0,.174),(.031,.183),(.069,.179),(.111,.272),(.229,.34),(.335,.371)],PORCELAIN,24)
    bowl.disk((0,0,.34),.339,.024,'627b8a',19)
    bowl.hoop((0,0,.352),.361,.02,BLUE,24,7)
    bowl.hoop((0,0,.101),.269,.017,BLUE,19,6)
    for a in ring(10):
        bowl.ball(xy(a,.337,.218),(.043,.04,.051),BLUE,8,5)
        bowl.ball(xy(a,.357,.301),.021,BRASS,6,4)
    shop=Batch('ShutterHouse',root,(7.83,-44.506,-.12))
    shop.box((0,.631,-.631),(4.9,2.021,6.57),OIL,.11)
    gable(shop,(0,0,2.36),2.898,1.986,1.346)
    for k in (-1,1):
        shop.disk((k*2.109,-.418,.287),.123,4.17,BRICK,8)
        lamp(shop,(k*1.989,-.831,1.08),1.23,.536)
    z=Batch('UpperLight',root,(7.83,-45.183,1.106))
    z.box(ZERO,(3.453,.074,2.158),LIGHT,.018,glow=.89)
    for k in range(-4,5): z.box((k*.392,-.092,0),(.083,.092,2.147),WOOD)
    a=Batch('RollingShutter',root,(7.83,-45.344,2.225))
    for i in range(9):
        a.box((0,0,-.107-i*.252),(3.834,.146,.247),SLATE,.042)
        a.box((0,-.079,-.164-i*.252),(3.835,.033,.03),BRASS)
    return root


def fair():
    root=Group('Market')
    b=Batch('SilkRow',root)
    for sign in (-1,1):
        for j in range(3):
            y=13.81+j*1.694
            loft(b,(sign*(9.47+j*4.991),y,-5.973),2.53,4.91,3+j%2,False,-sign*.243)
        for i in range(2):
            x=sign*(13.85+i*3.642)
            if sign<0:
                # The west row recedes behind the embankment. No eave crosses a rail.
                x=-13.682-i*2.175
            loft(b,(x,7.595-i*1.436 if sign>0 else 10.478+i*2.936,-7.62),2.163,4.419,3,False,-sign*.414)
    for i in range(3):
        start,end=-9.64+i*.45,10.149
        y=8.61+.651*i
        pts=[]
        for j in range(22):
            x=start+(end-start)*j/21
            z=3.741+i*.628+.022*x*x
            pts.append((x,y,z))
            if not (i+j)%2:
                lamp(b,(x,y,z-.43),.992)
        b.tube(pts,.029,BRASS)
    # Local table geometry sits inside the existing keeper collision circle.
    stand=Batch('Broth',root,(0,1.32,0))
    stand.box((0,.197,.423),(2.371,.863,.821),BRICK,.061)
    stand.box((0,.115,.933),(2.713,1.141,.181),WOOD,.039)
    stand.box((0,-.429,.873),(2.738,.091,.079),GOLD)
    for i in range(3): bowls(stand,(-.938+i*.616,-.15,1.044),.923)
    for k in (-1,1):
        stand.rod((k*1.215,.441,.227),(k*1.215,.441,2.719),.072,COPPER,8)
        stand.disk((k*1.222,.43,2.076),.141,.191,BRASS,8)
    # Embroidered apron, hinged shutters and a lacquered shelter for the cook.
    # Stools stay within the counter footprint. The fabric can be furled
    # independently when the courier comes round behind the counter.
    for i in range(5):
        x=(i-2)*.464
        c=CRIMSON if i%2 else WINE
        stand.box((x,-.322,.493),(.441,.044,.627),c,.014)
        stand.box((x,-.352,.211),(.412,.016,.036),GOLD)
        with stand.at((x,-.349,.547),(pi*.5,0,0)):
            stand.sector(ZERO,.078,.144,0,tau,0,.026,GOLD,10)
            stand.disk((0,0,.039),.046,.037,GLOW,7,glow=.53)
    for k in (-1,1):
        for z in (1.121,1.236,1.754,2.341,2.779):
            stand.disk((k*1.216,.452,z),.098,.086,GOLD,8)
        stand.rod((k*.958,.446,2.704),(k*1.214,.443,2.416),.041,GOLD,7)
        stand.rod((k*1.216,.446,2.704),(k*1.604,.45,2.737),.069,BRASS,8)
        lamp(stand,(k*1.612,.45,2.145),.834,.258)
    stand.rod((-1.517,.46,2.751),(1.517,.46,2.751),.074,BRASS,9)
    tassel=Batch('TeaVeil',root,(0,1.779,2.741))
    for j in range(-3,4):
        x=j*.381
        d=.58 if j==0 else .449+.146*abs(j)
        tassel.box((x,0,-d*.5),(.364,.057,d),WINE if j%2 else CRIMSON,.015)
        for z in (-.055,.041-d):
            tassel.box((x,-.031,z),(.357,.029,.029),GOLD)
        with tassel.at((x,-.041,-d*.47),(pi*.5,0,0)):
            tassel.plate([(-.121,0),(0,-.173),(.121,0),(0,.173)],0,.023,GLOW,glow=.28)
            tassel.disk((0,0,.036),.053,.034,WINE,7)
    # Enamelware teapot with a coal grille.
    stand.turn((.871,.317,1.027),[(0,.243),(.202,.251),(.229,.185),(.358,.277),(.627,.192)],OIL,13)
    stand.disk((.871,.317,1.644),.214,.074,GOLD,12)
    with stand.at((.871,.317,1.783),(pi*.5,0,0)):
        stand.hoop(ZERO,.202,.019,BRASS,14,5)
    stand.rod((.67,.284,1.424),(.435,.186,1.682),.089,BRASS,8,r2=.043)
    for j in range(-2,3):
        stand.box((.87+.051*j,.069+.007*j*j,1.136),(.023,.042,.121),GLOW,glow=.82)
    # A lit secondary trade in the shadows at the north edge of the court.
    for k in (-1,1):
        for i in range(3):
            x=k*(3.671+i*1.642)
            with b.at((x,8.627+i*.12,0),rot=(0,0,-k*.254)):
                figure(b,(0,-.289,.029),[CANAL,CRIMSON,WOOD][i],GLOW if i%2 else JADE)
                for j in (-1,1):
                    b.disk((.47*j,-.636,.192),.243,.384,OIL,9)
                    b.disk((.47*j,-.636,.381),.273,.04,BRASS,9)
                    bowls(b,(.47*j,-.636,.406),.812)
        x=k*11.68
        with b.at((x,5.464,-.228),rot=(0,0,k*.332)):
            box_cargo(b,(0,0,.196),1.177)
            b.rod((0,0,.714),(0,0,3.262),.079,COPPER,9)
            for i in range(3):
                b.disk((0,0,1.58+.594*i),.321,.447,[CANAL,CRIMSON,OIL][i],10)
                b.disk((0,0,1.78+.594*i),.33,.046,GLOW,10,glow=.764)
            b.turn((0,0,3.017),[(0,.644),(.093,.533),(.212,.232),(.381,.064)],BRASS,10)
    receipt=Batch('Receipt',root,(.936,1.18,1.039))
    receipt.box(ZERO,(.419,.541,.047),PEARL,.021)
    for i in range(4):
        receipt.box((i*.074-.12,.062,.026),(.022,.289,.019),BLUE)
    receipt.disk((.064,-.145,.027),.071,.021,CRIMSON,9)
    return root

def hanging_gardens():
    root=Group('Garden')
    b=Batch('BrushCliffs',root,(-36,-19,0))
    # Receding limestone folds and a pale moon beyond the western parapet.
    with b.at((-18.71,12.18,5.41),(pi/2,0,.433)):
        b.disk(ZERO,5.16,.286,'f5dfaa',48,glow=.582)
        b.hoop((0,0,.01),5.346,.023,PEARL,56,5,glow=.403)
        b.sector(ZERO,5.79,5.92,.46,4.773,.015,.171,GOLD,48)
        for j in range(7):
            y=R.uniform(-3,4)
            b.box((R.uniform(-3,3),y,.18),(R.uniform(.77,2.442),.042,.124),CHALK)
    for i in range(33):
        x=-21.3-R.uniform(0,7.538)
        y=12.5-i*.892
        h=R.uniform(1.334,5.039)+(3.9 if i%4==0 else 0)-y*.113
        q=R.uniform(.874,1.654)
        if y<1 or x<-23.6:continue
        tone=R.choice(['172531','152731','233e44','2a4753','3e6263'])
        with b.at((x,y,-7),(R.uniform(-.172,.149),R.uniform(-.244,.141),0)):
            b.turn(ZERO,[(0,q*1.713),(5.83,q*1.42),(h+5.3,q*1.04),(h+7,q*.77),
                    (h+7.37,q*.41)],tone,6)
            b.rod((q*.943,-.43,h+5.33),(q*.617,-.391,h+7.14),.099,PATINA,5,r2=.023)
    # Windswept ink pines, with upturned joints and small, flat pads of needles.
    for i,(x,y,sz) in enumerate([(-19.64,4.89,1.301),(-15.878,10.21,1.147),
                  (-11.7,12.659,.935),(8.14,12.425,1.348),(-17.88,-10.87,.888)]):
        with b.at((x,y,-1.46),scale=(sz,sz,sz)):
            pts=[(0,0,0),(.21,-.276,1.389),(-.414,.121,2.487),(-.117,.37,3.54),
                 (1.06,.38,4.043),(1.543,.49,5.019),(2.794,.584,5.438)]
            for j,(p,q) in enumerate(zip(pts,pts[1:])):
                b.rod(p,q,.321-.038*j,INK,8,r2=.306-.043*j)
                b.ball(q,.319-.049*j,INK,8,5)
            for j in range(12):
                sign=(-1)**j
                v=pts[2+j//3]
                end=(v[0]+sign*R.uniform(1.31,2.19),v[1]+R.uniform(-1.69,1.73),v[2]+R.uniform(-.231,.426))
                high=(end[0]+sign*.427,end[1]+.068,end[2]+.743)
                b.rod(v,end,.107,INK,6,r2=.077)
                b.rod(end,high,.082,INK,6,r2=.031)
                for z in range(3):
                    tint=['173a3b','275554','49817a'][z]
                    b.ball((high[0]+.187*z,high[1],high[2]+.137*z),
                         (1.633-.343*z,.776-.119*z,.187),tint,9,4)
            # The prayer strips spring from the branches, clear of the player's head.
            for k in range(4):
                l=R.uniform(.528,1.192)
                with b.at((.692*k-.81,-.186,3.421-l*.5),(0,.2,0)):
                    b.box(ZERO,(.133,.05,l),PORCELAIN if k%2 else WINE)
                    b.box((0,-.039,-.129),(.057,.031,l*.459),BRASS)
    # Inside the playable room the stone offering dish and wilted grass trace
    # the actual pit and stump locations. Nothing here adds a second hitbox.
    t=Batch('FallenMoon',root,(-45,-24.89,0))
    for i in range(14):
        a=i*tau/14+.14
        with t.at(rot=(0,0,a)):
            t.plate([(1.1,-.103),(1.73,0),(1.1,.103),(.904,0)],.024,.052,PEARL if i%2 else GOLD)
            t.box((1.28,0,.062),(.477,.034,.021),JADE,glow=.79)
    return root


def locks():
    root=Group('Locks')
    # Bind the last drain handle to an actual wheel on the lower east wall.
    b=Batch('DrainBody',root,(3.482,-27.442,-3.584))
    b.box((0,.291,.761),(1.244,.416,1.747),INK,.092)
    b.box((0,.038,.849),(.861,.228,1.38),BRASS,.046)
    b.box((0,-.09,.934),(.663,.052,1.024),OIL)
    b.disk((0,0,1.631),.197,.173,JADE,10,glow=.836)
    wheel('DrainHandle',root,(3.482,-27.659,-2.684),.536,11)
    # The high dam crank is accessible from either side of the causeway.
    b=Batch('DykeBody',root,(-25.997,13.204,.061))
    b.turn(ZERO,[(0,.589),(.177,.597),(.277,.358),(1.119,.337),
                  (1.39,.431),(1.493,.226)],OIL,10)
    for z in (.164,.476,1.363):
        b.disk((0,0,z),.461,.067,GOLD,10)
    b.disk((0,0,1.531),.183,.197,JADE,10,glow=.87)
    wheel('DykeHandle',root,(-25.997,12.918,.951),.613,14)
    b=Batch('Ointment',root,(-2.913,-36.026,.105))
    box_cargo(b,ZERO,.884,'566b61')
    # Portable letter on the east pier and a bronze striker at the beast gate.
    tag=Batch('RationSeal',root,(7.3,-57.947,1.318))
    tag.box(ZERO,(.393,.079,.613),PEARL,.028)
    tag.box((0,-.044,.044),(.061,.028,.338),BRICK)
    tag.ball((0,-.041,-.203),(.098,.061,.097),CRIMSON,9,6)
    tag.rod((0,0,.301),(0,.07,.698),.029,GOLD,6)
    altar=Batch('GateKnocker',root,(-43,13.74,.043))
    altar.turn(ZERO,[(0,.673),(.113,.631),(.179,.467),(.291,.389),(.348,.211),(.516,.171)],OIL,12)
    for z,r in [(.11,.673),(.227,.474),(.51,.207)]:
        altar.disk((0,0,z),r,.043,GOLD,12)
    with altar.at((0,0,1.103),(pi/2-.154,0,0)):
        altar.hoop(ZERO,.529,.077,BRASS,22,7)
        altar.hoop((0,0,.077),.411,.019,GLOW,22,7,glow=.91)
        altar.rod((0,.544,0),(0,.196,0),.035,BRASS,9)
        altar.ball((0,.029,0),(.183,.181,.194),GLOW,12,8,glow=.976)
    l=Batch('TideWick',root,(0,0,0))
    l.rod((0,0,0),(0,0,-.166),.018,GOLD,7)
    l.turn((0,0,-.51),[(0,.091),(.071,.144),(.251,.116),(.319,.082)],GLOW,8,glow=.973)
    for h,r in [(-.171,.168),(-.478,.144),(-.538,.061)]:
        l.disk((0,0,h),r,.053,BRASS,10)
    for i in range(4):
        x,y=.122*cos(i*pi*.5),.122*sin(i*pi*.5)
        l.rod((x,y,-.177),(x,y,-.484),.016,COPPER,6)
    l.rod((0,0,-.546),(.053,0,-.678),.017,CRIMSON,6)
    p=Batch('ServiceLamp',root,(0,0,0))
    p.rod(ZERO,(0,0,-.14),.023,BRASS,7)
    p.disk((0,0,-.267),.173,.233,JADE,8,glow=.98)
    for z in (-.146,-.249,-.394):p.disk((0,0,z),.193,.042,OIL,8)
    for i in range(4):
        x,y=.168*cos(i*pi*.5),.168*sin(i*pi*.5)
        p.rod((x,y,-.121),(x,y,-.401),.02,GOLD,6)
    p.rod((0,0,-.436),(0,0,-.607),.036,JADE,6,glow=.85)
    return root

def build(out,cli,name,procedure):
    R.seed('Embernight/Tide/'+name)
    g=procedure()
    assert g.name==name
    src=out/(name+'.sculta')
    g.pipe.write(src)
    glb=out/(name+'.glb')
    run([cli,'eval','--strict','--no-fs','--scene','--pivot','origin',
         '--render',out/(name+'.png'),'--size','800','--view','iso','--out',glb,src],out/(name+'.log'))
    report=out/(name+'-inspect.json')
    run([cli,'inspect','--unit','m','--json',glb],report)
    q=json.loads(report.read_text(encoding='utf-8'))
    print(name,len(g.pipe.parts),q['invariants']['tris'],q['invariants']['watertight'],flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--out',required=True,type=Path)
    p.add_argument('--cli',required=True,type=Path)
    p.add_argument('--only',nargs='+')
    args=p.parse_args()
    if not args.out.is_absolute() or not args.cli.is_absolute(): p.error('Absolute paths required')
    args.out.mkdir(parents=True,exist_ok=True)
    parts={'Promenades':runways,'Tidemill':workshops,'Garden':hanging_gardens,'Locks':locks,'Wharf':harbor,'Market':fair,'Barge':boat}
    for name in args.only or parts:
        build(args.out,args.cli,name,parts[name])
