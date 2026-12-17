"""Layered rain-cut slate for the existing northern lip of Ascending Falls."""
from math import sin,cos,pi,hypot
from pathlib import Path
from random import Random
import json,re
from pottery import *

SLATE='41565c'; HARD='354750'; DARK='253c44'; FACE='5b696c'
PATINA='617363'; WET='314b52'; RUST='8b7965'; MOSS='63836a'; PINE='314c42'
PAPER='8ca7a0'

def channels():
 path=Path(__file__).resolve().parents[2]/'src/game/tide/falls-survey.js'
 return json.loads(re.search(r'export const channels=(\[[\s\S]*?\n\]);',path.read_text(encoding='utf8'))[1])

def ledge(b,center,rx,ry,high,seed,face=FACE):
 # Shape the whole fracture. Undercuts pull the north foot in; hard slips
 # lean out again and the shoulders finish at different heights.
 x,y,z=center
 r=Random(seed)
 skew=[r.uniform(.72,1.19) for _ in range(9)]
 shift=r.uniform(-.48,.52)
 theta=r.uniform(-.23,.32)
 levels=[(0,.88,-.18,-.39),(.17,1,.1,-.11),(.41,.88,-.08,-.18),
         (.61,.91,.13,-.27),(.81,.72,.28,-.05),(1,.56,.45,.12)]
 rings=[]
 for k,(h,w,g,u) in enumerate(levels):
  row=[]
  for j in range(9):
   a=j*2*pi/9+theta
   pinch=skew[j]*(1+.102*sin(seed*.2+j*2+k))
   row.append((x+rx*w*pinch*cos(a)+rx*g*shift,
               y+ry*w*pinch*sin(a)+u*ry,z+h*high))
  rings.append(row)
 # Lower and upper joints retain a visible fracture, not uniform boxes.
 b.loft(rings[:4],DARK)
 b.loft(rings[3:],face)
 # Weathered surface stratum with an irregular tidal seep. Not a glow strip.
 b.loft([[(xx,yy,zz-.048) for xx,yy,zz in rings[4]],
         [(xx,yy,zz+.032) for xx,yy,zz in rings[4]]],PATINA)
 return rings

def pine(b,pos,d,side):
 with b.at(pos,scale=(d,d,d)):
  b.tube([(0,0,0),(-.15*side,.09,.78),(.222*side,.02,1.61),(.419*side,-.09,2.02)],
   .11,RUST,9)
  for i,(x,y,z) in enumerate([(.53,-.044,1.224),(-.56,.194,1.491),(.59,.085,1.682),(.2,-.035,1.981)]):
   a=(-.103*side,0,z-.254);q=(x*side,y,z)
   b.tube([a,(x*.62*side,y+.12,z+.043),q],.043,RUST,7)
   b.ball(q,(.66,.441,.132),PINE if i%2 else MOSS,8,5)
   b.ball((q[0]+.16*side,q[1]+.065,q[2]+.093),(.395,.327,.095),MOSS,7,4)

def ravine():
 root=Group('FallsRavine58')
 bank=Batch('FallsSplitCliff58',root)
 for i,(x,y,z,rx,ry,h) in enumerate([
  (-11.61,17.6,-3.7,4.59,3.37,16.11),(-8.44,18.15,-3.11,3.92,3.39,14.22),
  (-12.02,13.95,-5.16,3.13,2.23,12.21),(-7.28,16.08,-3.14,2.79,2.42,12.06),
  (-5.43,16.0,-3.61,2.21,2.05,11.19),(-3.49,16.68,-3.44,3.14,2.49,14.09),
  (-.99,17.9,-4.67,2.87,2.94,14.7),(1.98,16.83,-5.06,2.35,2.01,11.44),
  (3.02,20.63,-4.95,3.24,2.79,14.67),(-10.88,18.92,-3.43,2.28,2.11,19.32),
 ]):
  ledge(bank,(x,y,z),rx,ry,h,31+i*23,[FACE,HARD,SLATE][i%3])
 seep=Batch('FallsWaterStones58',root)
 for i,path in enumerate(channels()):
  for j,(x,y,z,w) in enumerate(path):
   # Fluid is drawn in front of the wet faces from these same anchors.
   # No ledges above the walking platform in the map's actual north exit.
   hh=.413+(j%3)*.114
   ledge(seep,(x,-y+.66,z-.71),w*(1.46+(j%2)*.34),.674,hh,381+i*17+j*31,WET)
   if j%2==0:
    for k in (-1,1):
     seep.tube([(x+k*w*1.12,-y+.45,z-.1),
                (x+k*w*.876,-y+.612,z+.105),
                (x+k*w*.56,-y+.887,z+.052)],.022,PAPER,7)
 base=Batch('FallsPlungeBasins58',root)
 for i,(x,y,z,rx,ry) in enumerate([(-4.242,13.11,-.6,1.39,.9),(.47,13.51,-.71,1.045,.721)]):
  # Split terraces cradle the plunge instead of painted rings across a path.
  for j in range(4):
   t=pi*(.11+j*.44)
   ledge(base,(x+rx*cos(t),y+.68*ry*sin(t),z),.732,.371,.464,819+i*17+j*31,[FACE,SLATE,WET,MOSS][j])
  base.plate([(x+rx*(.95+.16*sin(j))*cos(j*pi/6),y+ry*(.917+.09*cos(j))*sin(j*pi/6))
              for j in range(12)],z-.11,z-.054,'2c5a5a')
 leaves=Batch('FallsWeatherPines58',root)
 for i,(x,y,z,k) in enumerate([(-12.48,17.04,8.61,1.17),(-8.25,17.42,10.51,.92),
                (-3.41,16.17,9.68,.84),(-11.98,14.76,5.09,.72),(1.76,17.34,4.09,.68)]):
  pine(leaves,(x,y,z),k,1 if i%2 else -1)
 return root

def models():return [ravine()]
