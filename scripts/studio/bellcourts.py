"""Original stone and verdigris gate for A Bell Without A Name.
Named posts and the shutter can be lowered independently. All solids are
built at metre scale; real positions/collision live in ebb/courts.js.
"""
from pottery import *

MOSS='507b77'
STONE='19313d'
BRONZE='9a704a'
PATINA='4c988b'
CARBON='2a404e'
GLASS='efba62'

def echoes():
    root=Group('EchoPier')
    b=Batch('pier',root)
    # A bearing stone, a taper from the pump house, and a crowned axle.
    b.disk((0,0,.015),.654,.206,STONE,n=12,bevel=.035)
    b.turn((0,0,0),[(.178,.489),(.392,.462),(1.214,.29),(1.685,.242),(1.966,.364),(2.031,.31)],CARBON,n=12)
    b.disk((0,0,1.568),.304,.081,BRONZE,n=12,bevel=.025)
    b.disk((0,0,2.086),.355,.183,MOSS,n=12,bevel=.034)
    b.disk((0,0,2.243),.288,.109,GLASS,n=12,bevel=.023,glow=.36)
    for i in range(4):
        a=(i+.5)*pi/2
        x,y=.356*cos(a),.356*sin(a)
        b.rod((x,y,.455),(.64*x,.64*y,1.563),.041,PATINA,n=6)
    return root

def shutter():
    root=Group('EchoShutter')
    b=Batch('sash',root)
    for z,w in ((.153,3.168),(1.359,3.14)):
        b.box((0,0,z),(w,.171,.143),BRONZE,b=.024)
    for i in range(9):
        x=(i-4)*.331
        b.box((x,.016,.777),(.118,.123,1.187),PATINA,b=.014)
    for d in (-1,1):
        b.rod((.147*d,.11,1.241),(1.498*d,.11,.27),.052,BRONZE,n=8)
        b.rod((.144*d,-.11,.267),(1.498*d,-.11,1.24),.037,MOSS,n=8)
    b.hoop((0,0,.797),.242,.028,GLASS,n=14,m=6,glow=.25)
    return root

def models():
    return [echoes(),shutter()]

