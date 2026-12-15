"""Emit standalone Sculta Pipe scenes. This module never makes a triangle.
All sweeps, booleans, bevels, lathes, normals and pivots belong to Sculta.
Coordinates are metres, Z up. Euler angles at the layout boundary are radians.
"""
from contextlib import contextmanager
from math import sin, cos, pi, tau, sqrt, acos, atan2, radians, degrees
from pathlib import Path
from random import Random

R = Random(14211)
INK = '18202d'
DARK = '243344'
BRASS = 'bd7436'
GOLD = 'edaf56'
LIGHT = 'ffe1a0'
COPPER = 'a9512b'
PATINA = '427976'
BLUE = '1a4579'
PORCELAIN = 'f5e2b9'
WHITE = 'fff6dc'
RED = 'df3223'
COAL = '531f26'
FIRE = 'ff7024'
SEA = '2af7e1'
STEEL = '607b80'
WOOD = '874632'
SLATE = '385464'
ZERO=(0,0,0)

def surface(col):
    if col in (GOLD, BRASS, COPPER, LIGHT): return .29
    if col in (PORCELAIN, WHITE, BLUE): return .37
    if col in (RED, COAL): return .70
    return .85

class V(tuple):
    def __add__(self,other): return V(a+b for a,b in zip(self,other))
    def __sub__(self,other): return V(a-b for a,b in zip(self,other))
    def __mul__(self,n): return V(a*n for a in self)
    __rmul__=__mul__
    @property
    def length(self): return sqrt(sum(a*a for a in self))
    def normalized(self): return self*(1/self.length)

def ring(n):
    return [tau*i/n for i in range(n)]

def xy(a,r,z=0):
    return V((cos(a)*r,sin(a)*r,z))

def notation(p):
    if isinstance(p,(list,tuple)):
        left,right=('(',')') if isinstance(p,tuple) else ('[',']')
        return left+','.join(map(notation,p))+right
    return '0' if abs(p)<.0000005 else f'{p:.7f}'.rstrip('0').rstrip('.')

def placing(pos=ZERO,rot=ZERO,scale=(1,1,1)):
    k=''
    if scale!=(1,1,1): k+=' | scale'+notation(scale)
    if rot!=ZERO: k+=' | rot'+notation(tuple(map(degrees,rot)))
    if pos!=ZERO: k+=' | move'+notation(pos)
    return k

class Pipe:
    def __init__(self):
        self.parts=[]
        self.mats={}
        self.groups={}
    def material(self,c,glow,rough):
        ident='glaze_'+c+'_'+str(round(rough*1000))+'_'+str(round(glow*1000))
        rgb=tuple(int(c[i:i+2],16)/255 for i in (0,2,4))
        if ident not in self.mats:
            self.mats[ident]=f'{ident} = {notation(rgb)}'
        return f'mat("{ident}",color={ident},roughness={rough},metallic={.65 if rough<=.3 else .02}'+(
            ',emissive='+notation(tuple(v*glow for v in rgb)) if glow else '')+')'
    def write(self,dest):
        profiles=Path(__file__).with_name('stoneware.sculta').read_text(encoding='utf-8')
        points=[f'group("{path}",[],pivot={notation(point)})' for path,point in self.groups.items()]
        text='\n'.join([profiles,'# Pigments',*self.mats.values(),'','# Solids',*self.parts,'','# Animation joints and room origins',*points])
        dest.write_text(text+'\n',encoding='utf-8')

class Group:
    def __init__(self,name,parent=None,loc=ZERO):
        self.path=(parent.path+'/' if parent else '')+name
        self.name=name
        self.pos=V(loc)+parent.pos if parent else V(loc)
        self.pipe=parent.pipe if parent else Pipe()
        self.pipe.groups[self.path]=self.pos

empty=Group

class Batch:
    def __init__(self,name,parent,loc=ZERO):
        self.node=Group(name,parent,loc)
        self.placement=placing(self.node.pos)

    @contextmanager
    def at(self,pos=ZERO,rot=ZERO,scale=(1,1,1)):
        previous=self.placement
        self.placement=placing(pos,rot,scale)+previous
        try: yield
        finally: self.placement=previous

    def solid(self,expr,col,p=ZERO,glow=0,rough=None,smooth=False):
        doc=self.node.pipe
        fn=doc.material(col,glow,surface(col) if rough is None else rough)
        if smooth: expr+=' | smooth(57)'
        name=self.node.name+'_'+str(len(doc.parts)).zfill(5)
        doc.parts.append(f'{name} = {expr}{placing(p)}{self.placement} | {fn} | group("{self.node.path}")')

    def finish(self):
        return self.node

    def loft(self,layers,col,**spec):
        levels=[(sum(p[2] for p in row)/len(row),[(x,y) for x,y,z in row]) for row in layers]
        self.solid('loft('+notation(levels)+')',col,**spec)

    def turn(self,p,profile,col,n=24,**spec):
        outline=[(0,profile[0][0])]+[(r,z) for z,r in profile]+[(0,profile[-1][0])]
        self.solid('revolve('+notation(outline)+f',segs={n})',col,p,**spec)

    def disk(self,p,r,h,col,n=24,bevel=0,**spec):
        b=min(bevel,r*.42,h*.46)
        if b:
            self.turn(p,[(-h/2,r-b),(-h/2+b,r),(h/2-b,r),(h/2,r-b)],col,n,**spec)
        else:
            self.solid('cyl'+notation((r,h,n)),col,p,**spec)

    def ball(self,p,size,col,n=14,v=8,**spec):
        if isinstance(size,(float,int)): size=(size,)*3
        with self.at(p,scale=size):
            self.solid(f'sphere(1,segs={n},rings={v})',col,smooth=True,**spec)

    def box(self,p,size,col,b=0,**spec):
        expr='casting'+notation((*size,min(b,min(size)*.318))) if b else 'box'+notation(size)
        self.solid(expr,col,p,**spec)

    def rod(self,a,b,r,col,n=9,r2=None,**spec):
        start,end=V(a),V(b)
        d=end-start
        if d.length<.0001: return
        rot=(0,acos(max(-1,min(1,d[2]/d.length))),atan2(d[1],d[0]))
        with self.at((start+end)*.5,rot):
            self.solid('cone'+notation((r,r2 or r,d.length,n)),col,**spec)

    def tube(self,pts,r,col,n=6,closed=False,**spec):
        profile=[(cos(q)*r,sin(q)*r) for q in ring(n)]
        path=notation(list(map(tuple,pts)))
        self.solid('sweep('+notation(profile)+','+path+(',closed=true' if closed else '')+')',col,**spec)

    def hoop(self,p,r,t,col,n=28,m=6,**spec):
        self.solid(f'torus({notation(r)},{notation(t)},segs={n},rings={m})',col,p,**spec)

    def sector(self,p,inner,outer,a,b,z0,z1,col,n=10,**spec):
        if abs(b-a-tau)<1e-5:
            self.solid(f'pipe({outer},{inner},{z1-z0},segs={n})',col,V(p)+V((0,0,(z0+z1)/2)),**spec)
            return
        angles=[a+(b-a)*i/n for i in range(n+1)]
        outline=[xy(t,outer)[:2] for t in angles]+[xy(t,inner)[:2] for t in reversed(angles)]
        with self.at(p): self.plate(outline,z0,z1,col,**spec)

    def plate(self,points,low,high,col,**spec):
        self.solid('extrude2d'+notation((points,low,high)),col,**spec)

    def facade(self,p,r,depth,col,n=20,**spec):
        with self.at(p,(pi/2,0,0)):
            self.disk((0,0,0),r,depth,col,n,**spec)
