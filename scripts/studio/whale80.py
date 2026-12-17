"""Bronchus: curved, low copper baffles for the existing whale pressure test."""
from pottery import *
from math import sin, cos

PATINA='2d5960'
OXIDE='41392e'
VALE='8e6e52'
BRIGHT='c4ad78'
BONE='dbd6b3'
FELT='29343a'
SALT='879a8c'

# In the source (x, y) is the plane, with the crest centred on +y.
# At runtime the plane is scaled by the measured radius and +z is turned
# onto the actual shockwave bearing. Height stays in metres.
def station(name, half):
    g=Group('WhaleBaffle'+name+'80')
    edge=[-half+(2*half)*i/14 for i in range(15)]
    def plan(a,r): return (sin(a)*r,cos(a)*r)
    def pt(a,r,z): return (*plan(a,r),z)
    def ring(lo,hi): return ([plan(a,hi) for a in edge]+[plan(a,lo) for a in reversed(edge)])
    base=Batch('WhaleFoot'+name+'80',g)
    base.plate(ring(.942,1.043),.014,.067,FELT)
    base.tube([pt(a,.973,.082) for a in edge],.018,OXIDE,10)
    for a in (-half*.88,half*.88):
        x,y=plan(a,1.008)
        base.turn((x,y,.068),[(0,.028),(.025,.031),(.057,.019)],VALE,11)
        base.rod(pt(a*.935,.96,.087),pt(a*1.013,1.064,.102),.014,PATINA,10)
    fin=Batch('WhaleFin'+name+'80',g)
    fin.loft([[pt(a,r,z) for a in edge]+
              [pt(a,r-.025,z-.019) for a in reversed(edge)] for r,z in (
                (.978,.075),(.989,.128),(1.006,.244),(1.002,.285)
              )],PATINA)
    fin.tube([pt(a,1.006,.293-.034*(abs(a)/half)**3) for a in edge],.021,VALE,10)
    for j in range(5):
        a=half*(j/2.5-.8)
        fin.rod(pt(a-.018,.979,.117),pt(a+.014,1.011,.271),.01,BRIGHT,8,.007)
        if j%2==0:
            fin.rod(pt(a+.02,1.013,.229),pt(a+.074,1.014,.251),.007,BONE,8)
    fin.tube([pt(a,1.018,.259-.022*(abs(a)/half)**2) for a in edge[2:-2]],.008,SALT,8)
    return g

def models():
    return [station('Open',.548),station('Tight',.414)]
