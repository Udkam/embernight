"""Sediment, pharmacy hall, and a planted drying ridge. The art reads the
same metres and elevation control points as the movement solver."""
from pottery import *
from pathlib import Path
from math import hypot
import json

src=Path(__file__).resolve().parents[2]/'src/game'
plan=json.loads((src/'plan.js').read_text(encoding='utf8').split('export const plan = ',1)[1].strip().rstrip(';'))
survey=json.loads((src/'tide/wharf-survey.js').read_text(encoding='utf8').split('export const wharfPassages = ',1)[1].split(';',1)[0])

SLATE='52636a'
DRAIN='3d4c55'
WET='354852'
STONE='586c70'
VEIN='687b76'
LIME='8e9384'
TILE='364f55'
EDGE='796e5b'
WALL='56594f'
DARK='313c43'
ROOF='58626c'
TIMBER='6f5144'
FERN='596d5f'
GOLD='c4aa76'
BRONZE='86775e'
WHITE='d8cdb0'
FERRO='373a3d'

def location(x,y,z=0):return (x,-y,z)

def berth():
    root=Group('WharfDeck97')
    b=Batch('WharfStoneFoundation97',root)
    a=plan['areas']['Docks']
    b.plate([location(a['x']+x,a['y']+y)[:2] for x,y in a['edge']],-.221,-.014,SLATE)
    # Broad stone cutting follows north access without floor symbols.
    walk=[(-3.19,63.0),(-4.49,59.5),(-3.76,56.07),(-3.19,52.07),(-2.27,46.12),
          (2.12,46.12),(3.02,52.52),(3.61,56.1),(4.11,60.15),(3.32,63.02)]
    b.plate([location(x,y)[:2] for x,y in walk],-.018,.023,STONE)
    for sign in (-1,1):
        a=[location(sign*x,y,.033) for x,y in [(3.18,62.72),(3.95,60.09),(3.75,57.91),(3.53,55.45),
                                                (3.24,52.2),(2.68,49.52),(2.12,46.45)]]
        b.tube(a,.053,VEIN,7)
        b.tube([V(i)+V((sign*.38,-.117,-.043)) for i in a],.031,DRAIN,7)
    # A few large joined flags, not several overlapping orthogonal grids.
    for j,y in enumerate([49.35,53.37,57.42,61.31]):
        b.tube([location(x,y+.16*sin(k*1.3+j),.031) for k,x in enumerate([-3.045,-1.05,.78,3.033])],.031,
               '4f6266' if j!=1 else '435561',6)
        b.tube([location(.82+(-1)**j*.91,y-1.31,.027),location(.78+(-1)**j*.98,y+.03,.026)],.021,DRAIN,6)
    # Muddy repair wedges off the walked line. Old title/movie keeps its authored stage.
    for j,(x,y,a) in enumerate([(-11.4,59.8,.24),(-8.65,54.4,-.61),(10.3,52.77,-.3),
                                 (8.83,62.2,.17),(12.35,55.9,.14),(-6.37,62.41,-.4)]):
        with b.at(location(x,y),(0,0,a)):
            b.plate([(-.92,-.43),(.32,-.56),(.94,-.115),(.702,.438),(-.66,.589)],-.018,.015,
                    WET if j%2 else DRAIN)
            b.tube([(-.802,.044,.02),(-.411,.189,.021),(.173,.087,.022),(.564,.253,.022)],.032,VEIN,7)
    # Preserve the actual tree footprint even if branches read paler off to the side.
    for i,ang in enumerate(ring(13)):
        b.sector(location(6.5,50,.008),1.17,1.48,ang+.018,ang+.42,-.018,.038,
                 LIME if i%6==0 else DRAIN,4)
    # Same refuge footprint with quiet wood until the practice is operated.
    pad=Batch('WharfQuietRefuge97',root,location(-7,54.96))
    pad.plate([(-1.79,-1.108),(1.75,-1.118),(1.763,.994),(1.682,1.112),(-1.78,1.106)],
              -.078,.028,'675c4e')
    for j,x in enumerate([-1.34,-.78,-.193,.356,.913,1.425]):
        pad.tube([(x,-1.033,.032),(x+.012,-.43,.036),(x-.004,.41,.032),(x+.012,1.034,.034)],.016,'4f4844',6)
        if j%2==0:
            pad.ball((x,-.673,.043),(.044,.043,.029),BRONZE,8,5)
    pad.tube([(-1.704,-.997,.047),(-.271,-1.026,.047),(1.698,-1.019,.048)],.034,LIME,7)
    return root

def ribbons(name,way):
    root=Group(name)
    b=Batch(name+'Stone',root)
    w=way['width']/2
    main=name=='WharfTerrace97'
    pts=way['points']
    for i,(a,z) in enumerate(zip(pts,pts[1:])):
        ax,ay,az=location(*a);bx,by,bz=location(*z);dx=bx-ax;dy=by-ay
        span=hypot(dx,dy);g=atan2(bz-az,span);yaw=atan2(dy,dx)
        full=hypot(span,bz-az)
        # No repeated floating bridge boards: floor reaches old faces, earth
        # and lime courses carry each incline to below water.
        with b.at(((ax+bx)/2,(ay+by)/2,(az+bz)/2),(0,-g,yaw)):
            k=full*.515
            b.plate([(-k,-w),(-k*.53,-w-.077),(k*.51,-w-.035),(k,-w),(k,w),
                     (k*.29,w+.028),(-k*.51,w+.073),(-k,w)],-.225,.014,
                    STONE if main else WET)
            for sign in [-1,1]:
                b.tube([(-k,sign*w,.056),(-k*.4,sign*(w+.019),.059),(k*.52,sign*w,.058),(k,sign*w,.055)],
                       .068,VEIN if main else LIME,7)
                if main:
                    b.tube([(-k*.99,sign*(w-.084),-.22),(0,sign*w,-.271),(k*.99,sign*(w-.028),-.239)],.063,DRAIN,7)
            if i%2 or main:
                b.tube([(-k*.54,-w*.86,.023),(-k*.43,-w*.35,.027),(-k*.55,w*.41,.023),(-k*.51,w*.85,.025)],
                       .03,DRAIN,7)
        if i in [0,1,2] and main or i in [0,8] and not main:continue
        with b.at(((ax+bx)/2,(ay+by)/2,0),rot=(0,0,yaw)):
            k=span*.51
            b.loft([[(-k-.05,-w-.19,-1.21),(k+.048,-w-.49,-1.21),(k+.078,w+.3,-1.21),(-k-.11,w+.49,-1.21)],
                    [(-k,-w,-.08),(k,-w,-.08),(k,w,-.08),(-k,w,-.08)]],EDGE if i%3==0 else DRAIN)
    for j,(x,y,z) in enumerate(pts[1:-1]):
        b.disk(location(x,y,z-.091),w-.028,.167,WET if j%2 else STONE,15,.019)
    return root,b

def terrace():
    root,b=ribbons('WharfTerrace97',survey['terrace'])
    ridge=[(-24.6,66.82),(-24.18,72.58),(-21.08,75.02),(-17.21,75.73),(-13.29,73.35),(-10.78,69.32),(-14.19,65.39),
           (-16.35,65.62),(-20.1,64.04)]
    b.loft([[location(x,y,-3.18) for x,y in ridge],[location(.97*x,.98*y,0.07) for x,y in ridge],
      [location(.93*x,.956*y,.68) for x,y in ridge]],EDGE)
    b.tube([location(x,y,z) for x,y,z in [(-22.76,71.52,1.24),(-21.21,72.11,1.31),(-18.53,73.03,1.49),(-16.0,72.31,1.46),
             (-13.37,71.02,1.02),(-11.84,69.51,.67)]],.21,LIME,8)
    b.tube([location(x,y,z) for x,y,z in [(-22.83,72.15,.91),(-20.88,73.1,.92),(-18.41,73.67,1.09),(-15.8,72.93,.97),
             (-12.87,71.24,.62)]],.113,VEIN,7)
    # Two fractured shelves below walking height, not one featureless face.
    for j,rows in enumerate([
      [(-23.83,70.0),(-23.26,72.74),(-21.81,73.96),(-19.64,74.57),(-17.48,74.87),(-14.87,73.24),(-13.18,71.87)],
      [(-23.46,69.45),(-22.79,71.72),(-21.54,73.07),(-19.37,73.7),(-17.33,74.16),(-15.0,72.54),(-13.73,71.59)]
    ]):
      for i,((x,y),(u,v)) in enumerate(zip(rows,rows[1:])):
        angle=atan2(y-v,u-x);length=hypot(u-x,v-y)
        with b.at(location((x+u)/2,(y+v)/2,-.78+j*.62),rot=(0,0,angle)):
          b.plate([(-length*.56,-.49),(length*.29,-.611),(length*.569,-.29),(length*.51,.47),(-length*.48,.43)],
                  -.285,.046,DRAIN if j==0 else (VEIN if i%3==0 else WALL))
          if i in (1,3,4):
             b.tube([(-length*.48,-.36,.058),(-length*.13,-.496,.059),(length*.17,-.473,.051),
                     (length*.37,-.21,.049)],.037,LIME,7)
    for j,(x,y) in enumerate([(-21.36,72.21),(-20.53,73.6),(-17.89,73.68),(-16.57,72.71),(-12.91,71.19)]):
        for k in [-2,-1,0,1,2]:
            b.rod(location(x+.19*k,y,.72),location(x+k*.153+.28*sin(k),y+.41+.08*cos(k),1.08+.084*j+.13*cos(k)),
                  .051,FERN,6,.018)
    # A working rope rack is only one readable silhouette, outside the elevated turn.
    with b.at(location(-18.47,72.18,1.225),rot=(0,0,-.21)):
      for j in [-1,1]:
        b.rod((j*1.29,.03,0),(j*1.28,0,2.34),.141,TIMBER,8,.11)
        b.rod((j*1.6,.47,.07),(j*1.28,.014,.98),.087,BRONZE,7)
        b.hoop((j*1.28,0,.18),.142,.025,LIME,12,5)
      b.rod((-1.57,0,2.211),(1.57,0,2.239),.105,TIMBER,8)
      for j,x in enumerate([-.81,-.14,.56]):
        b.tube([(x,.012,2.35),(x-.276,-.074,1.7),(x-.144,-.082,1.081),(x+.212,-.059,1.186),
                (x+.267,-.021,1.79),(x+.081,.033,2.21)],.036+.005*j,GOLD,8)
    b.plate([location(x,y)[:2] for x,y in [(-19.56,69.48),(-18.81,69.42),(-18.53,69.61),(-18.655,69.83),(-19.53,69.82)]],
            1.674,1.747,TIMBER)
    b.rod(location(-19.44,69.65,1.758),location(-18.95,69.51,1.761),.025,WHITE,8)
    b.rod(location(-19.28,69.79,1.758),location(-18.75,69.66,1.767),.023,GOLD,8)
    return root

def gallery():
    root,b=ribbons('WharfHall97',survey['gallery'])
    # Intentional alternating stone piers and shallow wood windows. The
    # continuous passage is between them, not across their bases.
    for sign in (-1,1):
      for j,x in enumerate([15.14,17.61,20.09,22.42]):
        yy=58.19+sign*2.491+(.38 if j==3 else 0)
        b.turn(location(x,yy),[(-.018,.29),(.141,.349),(.298,.329),(.36,.176),(2.77,.17),(2.86,.228)],
               LIME if j==0 else WALL,10)
        b.hoop(location(x,yy,2.686),.174,.026,BRONZE,12,5)
        b.rod(location(x,yy,2.251),location(x+.64,yy+sign*.011,2.776),.091,TIMBER,7,.064)
      b.rod(location(14.61,58.19+sign*2.481,2.799),location(22.73,58.31+sign*2.481,2.814),.118,TIMBER,8)
    with b.at(location(21.9,60.54),rot=(0,0,.19)):
        b.rod((.515,-.401,.017),(.515,-.402,1.285),.083,TIMBER,9)
        b.rod((-.515,-.401,.017),(-.515,-.402,1.264),.086,TIMBER,9)
        b.rod((-.71,-.402,1.302),(.713,-.402,1.309),.065,LIME,8)
        # The physical tide ruler runs in a legible contrasting piece, laid
        # beside the floor and the near face not hidden behind a label.
        b.box((.08,-.418,.863),(1.15,.093,.682),TIMBER,.029)
        for j in range(5):
            b.rod((-.362,-.474,.631+j*.109),(-.167+.041*j,-.477,.631+j*.109),.011,WHITE,6)
        b.tube([(-.275,-.481,.746),(-.106,-.474,.763),(.096,-.478,.759),(.432,-.479,.793)],.023,LIME,7)
    return root

def hall_roof():
    root=Group('WharfHallRoof97')
    b=Batch('WharfHallRidge97',root)
    z0=2.863
    y=-58.18
    b.loft([[(14.59,y-2.634,z0),(22.86,y-2.61,z0),(23.14,y+2.646,z0),(14.4,y+2.646,z0)],
            [(15.02,y-.448,4.152),(22.44,y-.481,4.152),(22.63,y+.486,4.152),(14.96,y+.5,4.152)]],
           ROOF)
    b.tube([(14.76,y,4.22),(16.96,y,4.236),(19.94,y,4.25),(22.65,y,4.24)],.109,LIME,9)
    for side in [-1,1]:
        for j in range(5):
            u=j/5
            yy=y+side*(.486+2.111*u)
            z=4.118-1.198*u
            b.tube([(14.88-.33*u,yy,z),(16.727,yy-.011,z+.015),
                    (20.619,yy+.018,z+.016),(22.48+.287*u,yy,z)],.052,TILE,7)
        b.tube([(14.52,y+side*2.64,2.787),(16.802,y+side*2.635,2.791),
              (20.41,y+side*2.624,2.796),(23.096,y+side*2.637,2.817)],.124,LIME,8)
    return root

def models():
    yield berth()
    yield gallery()
    yield hall_roof()
    yield terrace()
