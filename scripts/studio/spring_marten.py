"""A-Que / Stealing Spring. Original Embernight asset, version 3.
Blender in factory background mode with --python-exit-code 1, then
--python ABSOLUTE_PATH/spring_marten.py -- ABSOLUTE_OUTPUT_FOLDER [--optix]
Default: inspection frame. --build: neutral glb, editable studio and proofs.
--export-only: write a-que.source.glb without rendering or saving the studio.
--rig-studio: save the editable neutral AQue-rig.blend with an armature.
--name CatInk: with --export-only --rig-studio, write CatInk.source.glb and CatInk.blend.
--short-haft: use the short oval ferrule behind the gripping paw.
--cat-paw: use the short haft with the tucked thumb and shallow bronze guard.
--cat-jian: use the ridged porcelain moon blade and sculpted gripping paw.
For this variant use --name CatJian --cat-jian --export-only --rig-studio
and pass the same CatJian prefix to spring-marten-pack.mjs.
For the short-haft model, export with --name CatCuff --short-haft --export-only --rig-studio.
Then run node scripts/studio/spring-marten-pack.mjs --prefix ABSOLUTE_OUTPUT_FOLDER/CatCuff
to keep the original cutting-edge quantization grid. Add --check ABSOLUTE_REFERENCE.glb
to compare the packed bytes without writing a file.
--play: silent acting test. Source coordinates in metres, +Z up, -Y forward.
All paths are resolved by the caller. Nothing here changes a saved user preference.
"""
import sys
import json
from functools import lru_cache
from math import cos, sin, atan2, acos, pi, tau, sqrt, exp, radians, floor, copysign
from pathlib import Path
from random import Random
import bpy
import bmesh
from mathutils import Vector as V, Euler, Matrix

argv=sys.argv[sys.argv.index('--')+1:]
rig_studio='--rig-studio' in argv
export_only='--export-only' in argv or rig_studio
cat_jian='--cat-jian' in argv
cat_paw=cat_jian or '--cat-paw' in argv
short_haft=cat_paw or '--short-haft' in argv
out=Path(argv[0])
assert out.is_absolute() and out.is_dir()
stem=argv[argv.index('--name')+1] if '--name' in argv else ''
assert not stem or stem.isidentifier()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.render.engine='CYCLES'
sc.cycles.device='CPU'
if not export_only and '--optix' in argv:
    devices=bpy.context.preferences.addons['cycles'].preferences
    devices.refresh_devices()
    assert any(d.type=='OPTIX' for d in devices.devices)
    devices.compute_device_type='OPTIX'
    for d in devices.devices:
        d.use=d.type=='OPTIX'
        if d.use: print('Cycles device',d.name,flush=True)
    sc.cycles.device='GPU'
sc.cycles.seed=341
sc.cycles.use_denoising=True
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=2
sc.cycles.samples=7
sc.render.film_transparent=False
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=.19
sc.view_settings.gamma=1
rng=Random(3351)
def sat(x):return max(0,min(1,x))
def ease(x):x=sat(x);return x*x*(3-2*x)
def mix(a,b,t):return a*(1-t)+b*t
def spow(a,q):return copysign(abs(a)**q,a)
def cat(points,t):
    f=sat(t)*(len(points)-1)
    k=min(int(f),len(points)-2)
    a,b,c,d=(points[min(max(0,i),len(points)-1)] for i in range(k-1,k+3))
    s=f-k
    return tuple(y+.5*s*((z-x)+s*((2*x-5*y+4*z-w)+s*(-x+3*y-3*z+w))) for x,y,z,w in zip(a,b,c,d))
def cubic(a,b,c,d,t):
    return tuple(x*(1-t)**3+3*y*t*(1-t)**2+3*z*t*t*(1-t)+w*t**3 for x,y,z,w in zip(a,b,c,d))
@lru_cache(None)
def rgb(code):
    def lin(x):return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
    return tuple(lin(int(code[j:j+2],16)/255) for j in (0,2,4))
def color(c):return rgb(c) if isinstance(c,str) else c
def blend(a,b,t):return tuple(mix(x,y,sat(t)) for x,y in zip(color(a),color(b)))
def tint(c,m):return tuple(x*m for x in color(c))
def material(name):
    m=bpy.data.materials.new(name)
    if not m.use_nodes: m.use_nodes=True
    return m,m.node_tree,m.node_tree.nodes.get('Principled BSDF')
def studio():
    # The same two UV0 channels drive lacquer response in the game. In the
    # atelier only, break up the sheen with fine crazing on the fired shell.
    m,g,bs=material('01   |   Rice glaze   •   sumi   •   pressed ginkgo')
    node=g.nodes.new
    link=g.links.new
    col=node('ShaderNodeVertexColor');col.layer_name='Pigment'
    tex=node('ShaderNodeTexCoord')
    channels=node('ShaderNodeSeparateXYZ')
    link(tex.outputs['UV'],channels.inputs[0])
    rough=channels.outputs[0]
    link(rough,bs.inputs['Roughness'])
    def math(op,x,y):
        n=node('ShaderNodeMath');n.operation=op
        for j,v in enumerate([x,y]):
            if isinstance(v,(int,float)):n.inputs[j].default_value=v
            else:link(v,n.inputs[j])
        return n.outputs[0]
    def combine(op,x,y,f=1):
        n=node('ShaderNodeMixRGB');n.blend_type=op
        if isinstance(f,(float,int)):n.inputs[0].default_value=f
        else:link(f,n.inputs[0])
        for j,v in enumerate([x,y]):
            if isinstance(v,tuple):n.inputs[j+1].default_value=(*v,1)
            else:link(v,n.inputs[j+1])
        return n.outputs[0]
    def noise(scale,detail):
        n=node('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail
        n.inputs['Roughness'].default_value=.68
        link(tex.outputs['Object'],n.inputs['Vector'])
        return n
    coarse=noise(23,2.4);fine=noise(435,2.1)
    v=node('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE'
    v.inputs['Scale'].default_value=24
    link(combine('ADD',tex.outputs['Object'],coarse.outputs['Color'],.045),v.inputs[0])
    glaze=math('MULTIPLY',math('GREATER_THAN',rough,.253),math('LESS_THAN',rough,.398))
    thread=math('MAXIMUM',math('SUBTRACT',1,math('MULTIPLY',v.outputs['Distance'],34)),0)
    crack=math('MULTIPLY',glaze,thread)
    shade=combine('MULTIPLY',col.outputs[0],(.50,.338,.27),math('MULTIPLY',crack,.64))
    mottled=combine('MULTIPLY',shade,combine('ADD',(.56,.54,.54),coarse.outputs[0]),.53)
    link(mottled,bs.inputs['Base Color'])
    link(col.outputs[0],bs.inputs['Emission Color'])
    link(math('MULTIPLY',channels.outputs[1],1.68),bs.inputs['Emission Strength'])
    link(math('MULTIPLY',glaze,.22),bs.inputs['Coat Weight'])
    bs.inputs['Coat Roughness'].default_value=.219
    link(math('MULTIPLY',math('GREATER_THAN',rough,.79),.133),bs.inputs['Sheen Weight'])
    bs.inputs['Specular IOR Level'].default_value=.29
    bump=node('ShaderNodeBump')
    bump.inputs['Distance'].default_value=.00098
    bump.inputs['Strength'].default_value=.365
    link(math('SUBTRACT',math('MULTIPLY',fine.outputs[0],rough),math('MULTIPLY',crack,.7)),bump.inputs['Height'])
    link(bump.outputs[0],bs.inputs['Normal'])
    # Leave the shader readable in the .blend.
    def columns(n,depth):
        if n.get('column',-1)>=depth:return
        n['column']=depth
        for inp in n.inputs:
            for l in inp.links:columns(l.from_node,depth+1)
    columns(g.nodes.get('Material Output'),0)
    rows={}
    for n in g.nodes:
        j=n.get('column',0);y=rows.get(j,0)
        n.location=(440-288*j,480-y)
        rows[j]=y+(540 if n.type in ('BSDF_PRINCIPLED','TEX_NOISE','TEX_VORONOI') else 265)
    return m
pigment=studio()
pivots={};pieces={}
def joint(name,par=None,centre=(0,0,0)):
    ob=bpy.data.objects.new(name,None)
    sc.collection.objects.link(ob)
    ob.empty_display_type='PLAIN_AXES';ob.empty_display_size=.044
    ob.parent=par;ob.location=V(centre)-pivots.get(par,V((0,0,0)))
    pivots[ob]=V(centre)
    pieces[name]=ob
    return ob
class Form:
    def __init__(self):
        self.v=[];self.f=[];self.paint=[];self.uv=[];self.keys={}
    def put(self,p,c,r=.8,g=0):
        self.v.append(V(p))
        self.paint.append((*color(c),1))
        self.uv.append((r,g))
        return len(self.v)-1
    def join(self,a,b,wrap=True):
        for i in range(len(a)-(0 if wrap else 1)):
            j=(i+1)%len(a)
            self.f.append((a[i],a[j],b[j],b[i]))
    def fan(self,a,k):
        for i,p in enumerate(a):self.f.append((p,a[(i+1)%len(a)],k))
    def grid(self,n,m,point,paint,r=.8,g=0,wrap=False,caps=False):
        a=None
        for j in range(m+1):
            t=j/m
            b=[]
            for i in range(n if wrap else n+1):
                u=i/n
                b.append(self.put(point(u,t),paint(u,t) if callable(paint) else paint,r,g))
            if a:self.join(a,b,wrap)
            if not j and caps:self.f.append(tuple(b[::-1]))
            a=b
        if caps:self.f.append(tuple(a))
    def tube(self,knots,c,n=10,m=None,r=.8,g=0,guide=(0,0,1),stretch=1):
        # Parallel transport minimises twist through an S-curve.
        if m is None:m=max(6,(len(knots)-1)*3)
        def path(t):return cat(knots,t)
        frame=[];u=V(guide)
        for j in range(m+1):
            t=j/m
            d=(V(path(t+.0005)[:3])-V(path(t-.0005)[:3])).normalized()
            u=u-d*d.dot(u)
            if u.length<.01:u=d.orthogonal()
            u.normalize()
            frame.append((u,d.cross(u).normalized(),path(t)))
        def point(s,t):
            u,v,p=frame[round(t*m)]
            return V(p[:3])+max(.00016,p[3])*(u*cos(tau*s)+v*sin(tau*s)*(p[4] if len(p)>4 else stretch))
        self.grid(n,m,point,c,r,g,True,True)
    def solid(self,prof,c,n=18,m=None,r=.8,g=0):
        # Horizontal loft; (x,y,z,x-radius,y-radius).
        def point(a,t):
            x,y,z,w,h=cat(prof,t)
            return (x+max(.00005,w)*cos(tau*a),y+max(.00005,h)*sin(tau*a),z)
        self.grid(n,m or (len(prof)-1)*2,point,c,r,g,True,True)
    def morph(self,label,start,points):
        assert len(points)==len(self.v)-start
        self.keys.setdefault(label,{}).update({start+i:V(p) for i,p in enumerate(points)})
    def obj(self,name,anchor,mat=pigment):
        origin=pivots.get(anchor,V((0,0,0)))
        me=bpy.data.meshes.new(name+' • surface')
        me.from_pydata([p-origin for p in self.v],[],self.f)
        me.update()
        assert not me.validate(verbose=True),name
        # Seal each solid and orient disconnected islands individually.
        bm=bmesh.new();bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(me);bm.free()
        assert len(me.vertices)==len(self.v)
        for f in me.polygons:f.use_smooth=len(f.vertices)<=4
        color_layer=me.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
        color_layer.data.foreach_set('color',[y for c in self.paint for y in c])
        uv=me.uv_layers.new(name='Lacquer')
        uv.data.foreach_set('uv',[x for l in me.loops for x in self.uv[l.vertex_index]])
        me.materials.append(mat)
        o=bpy.data.objects.new(name,me);o.parent=anchor
        sc.collection.objects.link(o)
        if self.keys:
            o.shape_key_add(name='Basis',from_mix=False)
            for label,patch in self.keys.items():
                key=o.shape_key_add(name=label,from_mix=False)
                # Standalone viewers use the exported weights before the
                # game's first pose. Keep the eyes open and the tail at rest.
                key.value=0.0
                for j,p in patch.items():key.data[j].co=p-origin
        pieces[name]=o
        return o

# The aperture shares its border with the rolled porcelain lip. Everything
# from the deepest point of the ink to the back of the head is a single shell.
milk='fff2dd';clay='e8ccb2';ivory='fff9e7';rim='cb9666'
ink='23233a';indigo='383759';warm='504966';dark='151726'
amber='efad3d';canary='ffd874';earth='a85021';honey='ffcb66'
rx,ry,rz=.573,.483,.451
cx,cy,cz=0,-.058,1.463
# The game separates fired porcelain from brass at this position in UV0.
glaze_rough=.367
window_depth=.048
def cheek(v):
    # Broad at the temples, soft cheek pads and a small tucked chin. Keep
    # the eye surface on the same mould even at the widest blink shapes.
    return 1-.029*v+.037*exp(-((v+.32)/.29)**2)-.099*ease((-v-.42)/.53)
def shell(u,v,front=1,relief=0):
    # u, v are the direction cosines in an unwarped frontal projection.
    w=sqrt(max(0,1-u*u-v*v))*front
    # The brow and the lower jowls turn into the rim. Open the back of
    # the skull gently, keeping the base of both ears embedded. Carve the
    # dark window along the viewing axis, not towards the shell centre.
    dome=.039*exp(-((v-.421)/.347)**2)
    jaw=(.027+.034*u*u)*exp(-((v+.548)/.241)**2)
    clay=(dome+jaw) if front>0 else .013
    depth=ry*w*(1-.033*v)+w*abs(w)*clay
    return V((cx+(rx+max(0,relief))*u*cheek(v),
              cy-depth-max(0,relief)*w-min(0,relief),
              cz+(rz+max(0,relief))*v))
def inside(x,z,depth=0):
    v=(z-cz)/rz
    u=x/(rx*cheek(v))
    return shell(u,v,1,depth-window_depth)
def shell_tone(u,v):
    return tint(blend('d5a984','fff5e4',.66+.42*v),.984+.014*sin(9*u+2.1*v)+.012*cos(21*v-8*u))
def face():
    a=Form()
    sides=72
    rim_contour=[]
    for i in range(sides):
        p=tau*i/sides
        x=.768*spow(cos(p),.728)
        z=-.206+.444*spow(sin(p),.786)+.013*(x/.768)**2
        rim_contour.append((x,z,atan2(z,x)))
    last=None
    def ring(pt):
        nonlocal last
        curr=[a.put(*pt(x,z,theta,i)) for i,(x,z,theta) in enumerate(rim_contour)]
        if last:a.join(last,curr)
        last=curr
    centre=a.put(shell(0,-.206,1,-window_depth),'211d24',.675)
    for k in range(1,12):
        f=k/11
        ring(lambda u,v,p,i:(shell(u*f,mix(-.206,v,f),1,-window_depth-.005*f**6),
             blend('292329','0c0b12',.24+f**3*.67+f*(v+.206)*.46),.675))
        if k==1:a.fan(last,centre)
    for scale,off,c,r in [(1.001,-.053,'140f16',.68),(1.003,-.046,'483129',.42),
            (1.008,-.025,'8a5940',.383),(1.014,-.007,'d59153',.26),
            (1.026,.001,'ffe4ae',.248),(1.045,.0031,'fff0d4',.354),
            (1.071,.001,'efdbc5',glaze_rough)]:
        ring(lambda u,v,p,i:(shell(u*scale,mix(-.206,v,scale),1,off),c,r))
    # Rear latitudes smoothly return to a uniform spacing to avoid a pole
    # behind the ear, where the artist's backlight will hit the hardest.
    for j in range(1,32):
        def surface(u,v,p,i):
            u*=1.071;v=mix(-.206,v,1.071)
            phi=atan2(v,u)
            angle=tau*i/sides
            theta=mix(phi,phi+atan2(sin(angle-phi),cos(angle-phi)),ease(j/18))
            rad=atan2(sqrt(u*u+v*v),sqrt(max(0,1-u*u-v*v)))
            r=mix(rad,pi,j/32)
            x=cos(theta)*sin(r);z=sin(theta)*sin(r)
            return (shell(x,z,1 if cos(r)>0 else -1),shell_tone(x,z),glaze_rough)
        ring(surface)
    a.fan(last,a.put(shell(0,0,-1),shell_tone(0,0),glaze_rough))
    # martenPrint's temple mark in frontal face coordinates. A rising
    # brush stroke and a separate short dash. Leave the back unpainted.
    def stroke(curve,width):
        def spot(u,t):
            x,z=cubic(*curve,t)
            a,b=cubic(*curve,t-.001)
            c,d=cubic(*curve,t+.001)
            dx,dz=c-a,d-b
            w=width*max(.003,sin(pi*t))**.81*(1.16-.33*t)*(u*2-1)
            f=w/sqrt(dx*dx+dz*dz)
            return shell(x-f*dz,z+f*dx,1,.0026)
        a.grid(2,24,spot,lambda s,t:blend('253568','475785',.14+.55*t+.13*s),glaze_rough)
    stroke(((-.883,.206),(-.698,.61),(-.493,.324),(-.278,.465)),.046)
    stroke(((-.837,.078),(-.775,.201),(-.666,.248),(-.522,.262)),.023)
    return a
def make_ear(s):
    a=Form()
    end=[]
    # Cross sections go from the dished concha over the gold-edged rim,
    # around the rounded back. The break is cut into both surfaces.
    sides=[((.119,1.729),(.16,1.951),(.36,2.115),(.482,2.156),24),
           ((.482,2.156),(.549,2.181),(.604,1.821),(.491,1.628),17),
           ((.491,1.628),(.389,1.573),(.211,1.646),(.119,1.729),11)]
    for k,(w,x,y,z,n) in enumerate(sides):
        for i in range(n):
            t=i/n
            px,pz=cubic(w,x,y,z,t)
            notch=max(0,1-abs(i-15)*.59) if k==0 and s>0 else 0
            end.append((px,pz,notch))
    ox,oz=.365,1.837
    def vertex(x,z,n,f,depth):
        bite=n*ease((f-.45)/.42)
        dx=mix(ox,x,f)+.035*bite
        dz=mix(oz,z,f)-.048*bite
        # Cup the ears outwards so that the near concha is still visible
        # as the cat turns towards the kite. The helix thins at the apex.
        taper=1-.45*ease((dz-1.939)/.23)
        return V((dx*s,-.085-.174*(dz-1.77)+.405*(dx-.37)+depth*taper,dz))
    last=[]
    centre=a.put(vertex(ox,oz,0,0,.066),'17182b',.898)
    for f,d,c,r in [(.12,.065,'181b2d',.891),(.32,.056,'22243b',.882),(.5,.031,'282b48',.904),
        (.678,-.012,'1d213a',.89),(.76,-.042,'111426',.84),(.811,-.067,'111424',.811),
        (.853,-.082,'302633',.71),(.865,-.09,'b77a41',.221),(.887,-.093,'ffda8f',.221),
        (.923,-.086,'ffeeda',.354),(.979,-.058,'f4dac0',.358),(1,-.017,'ffead2',glaze_rough),
        (.972,.03,'fcf0da',glaze_rough),(.926,.064,'fcf0db',glaze_rough),(.831,.099,'edd3b8',glaze_rough),
        (.68,.126,'e8cbb1',glaze_rough),(.489,.145,'ecd4bd',glaze_rough),(.231,.151,'f7e5cf',glaze_rough)]:
        loop=[]
        for x,z,n in end:
            gold=s>0 and n>0 and f>.78
            loop.append(a.put(vertex(x,z,n,f,d),blend(c,'d88c32',n) if gold else c,.208 if gold else r))
        if last:a.join(last,loop)
        else:a.fan(loop,centre)
        last=loop
    a.fan(last,a.put(vertex(ox,oz,0,0,.152),milk,glaze_rough))
    if s>0:
        pts=[(*vertex(*end[15],f,d),w) for f,d,w in [
          (.71,-.027,.0005),(.80,-.078,.0037),(.86,-.094,.0051),(.97,-.063,.0054),
          (1,-.013,.0055),(.93,.064,.004),(.835,.097,.0036),(.747,.114,.001)]]
        a.tube(pts,'f0ad46',6,17,.191)
    return a
def lanterns(s):
    a=Form()
    # All expressions are cut to the *same* eye surface, so cheeks never
    # carry a floating eye when looking from the side.
    def eye(state):
        f=Form()
        def pt(u,t):
            x=u*2-1;y=2*t-1
            chord=sqrt(max(.002,1-x*x))
            xo=.197*s
            arch=1-x*x
            # The intact ear leads with a lifted crescent. The notched
            # side narrows further as the acting rig raises suspicion.
            if state=='Joy':
                xx=xo+x*.101;zz=1.335+.058*arch+.008*s*x+y*.027*chord
            elif state=='Conceal':
                xx=xo+x*.102;zz=1.375+.036*s*x-.018*arch+y*.022*chord
            elif state=='Startle':
                xx=.2*s+x*.073;zz=1.368+y*.104*chord
            elif state=='Blink':
                xx=xo+x*.087;zz=1.348+.01*arch+.006*s*x+y*.0038*chord
            else:
                xx=xo+.093*x
                zz=1.344+.018*s*x+(.043-.026*s)*arch+(.052-.005*s)*y*chord
            return inside(xx,zz,.010+.005*(1-y*y)*(1-x*x))
        # Rolled edge: the second half of each ring sinks inside the mask.
        def point(u,t):
            a=tau*u
            p=pt(.5-.5*cos(pi*t),.5+.5*cos(a))
            p.y+=.007-.012*sin(a)
            return p
        f.grid(12,16,point,lambda u,t:blend('ffb94d','ffebad',.54+.41*cos(u*tau)),.42,.96,True,True)
        return f
    a=eye('Basis')
    for label in ['Joy','Conceal','Startle','Blink']:a.morph(label,0,eye(label).v)
    return a

def fur(u,t):
    # Broad cool planes carry the velvet at play distance. The extremities
    # are deliberately darker, keeping the paws clear of the gold cuffs.
    sheen=.13+.69*sin(pi*t)**.72+.135*cos(tau*u+.59-.73*t)
    return tint(blend('171931','353c64',sheen),.967+.047*cos(t*12+u*4*pi))
def body():
    a=Form()
    a.solid([(0,.038,.364,.04,.038),(0,.033,.4,.148,.129),(0,.028,.513,.225,.183),
     (0,.032,.596,.222,.189),(0,.02,.74,.194,.158),(0,-.006,.871,.223,.172),
     (0,-.025,.942,.215,.161),(0,-.031,1.053,.137,.126),(0,-.04,1.104,.09,.072)],fur,24,20,.902)
    # A simple diagonal belt with an inset edge instead of a harness.
    def strap(u,v):
        p=tau*u
        h=.68+.057*cos(p)-.019*sin(p)
        return (.214*cos(p),.021+.182*sin(p),h+.028*v)
    a.grid(32,3,lambda u,t:strap(u,t*2-1),lambda u,t:blend('533028','91633f',.4+.16*cos(t*9+u*8)),.608,0,True)
    for j in [-1,1]:
        a.tube([(*strap(i/34,j),.004) for i in range(35)],'b78950',5,34,.518)
    def clasp(u,v):
        x,y,z=strap(.785+.061*u,1.111*(v*2-1))
        return (x*1.023,y*1.032,z)
    a.grid(4,4,clasp,'88542f',.49)
    a.tube([(*clasp(i,j),.0055) for i,j in [(0,0),(.5,0),(1,0),(1,1),(.5,1),(0,1),(0,0)]],'e1b16f',6,19,.293)
    return a
def fore(s):
    a=Form()
    def nap(u,t):
        # Overhead skylight picks up the shoulder, the elbow folds into
        # shadow, and the underside of the wrist meets the darker palm.
        up=.5+.5*sin(tau*u+.17*s)
        return blend(tint(fur(u,t),.67+.2*up),'424e76',
                     (.19+.71*up)*(.52+.39*cos(2*tau*t-2.27)))
    a.tube([(s*.166,-.028,.936,.04),(s*.215,-.023,.878,.087),
           (s*.258,-.032,.794,.093),(s*.286,-.07,.71,.083),
           (s*.306,-.122,.669,.069),(s*.317,-.188,.648,.06),
           (s*.32,-.214,.644,.05)],nap,14,17,.871,0,(1,0,0),.982)
    return a

# All dimensions below are in the aligned Moonblade frame, +Z towards
# the guard, +X towards the back of the right paw. Mirror only at runtime.
# A flattened wooden grip with a spiral binding gives the middle digit
# a small flat to press against, rather than a rod through a closed fist.
grip_centre=V((.319,-.232,.636))
wrap_x,wrap_y=.0237,.0474

def clasp_profile(heel,thumb,index,t):
    # A sloping metacarpal pad sits inside the cuff. The base of the thumb
    # spreads over it, then narrows across the web to oppose the first pad.
    # In cross-section the inside stays flat on the oval. Articulation is
    # confined to the silhouette, outside the tangents used during Pass.
    curve=sin(pi*t)
    if heel:
        angle=1.58*(2*t-1)
        centre=-.009+.019*sin(angle)*curve
        width=.061+.010*curve-.005*sin(angle)
        thickness=.023+.014*curve**1.55
        fold=.20*exp(-((t-.66)/.12)**2)
    elif thumb:
        angle,centre,width,thickness=cat([
            (-.24,-.010,.034,.024),(.29,.016,.041,.032),
            (.94,.046,.039,.031),(1.58,.061,.030,.025),
            (2.10,.054,.029,.026),(2.53,.034,.024,.022),
            (2.90,.012,.026,.025),(3.21,-.004,.023,.019)],t)
        fold=.85*exp(-((t-.718)/.049)**2)+.43*exp(-((t-.42)/.065)**2)
    else:
        # The knuckles step towards the index. The little digit turns
        # sooner and curls less deeply than the two that carry the cut.
        angle=cat([(.28,),(-.24,),(-.84,),(-1.39,),(-1.74,),(-2.27,),
                   (-2.63,),(-2.99-.115*index,)],t)[0] + .092*index*curve
        centre=.047*index+.011*curve-.012*ease((t-.45)/.49)
        centre+=.004*index*ease(t)+.005*cos(pi*t)
        width=(.029-.003*abs(index))*(1-.08*ease((t-.64)/.36))
        fold=exp(-((t-.499-.027*index)/.050)**2)+.83*exp(-((t-.805)/.046)**2)
        thickness=.022+.002*index+.008*exp(-((t-.36)/.13)**2)
        thickness+=.004*exp(-((t-.653)/.11)**2)-.005*ease((t-.814)/.186)
    edge=max(.0005,curve)**(.32 if heel else .25 if thumb else .23)
    return angle,centre,width,thickness,edge,fold

def tucked_paw():
    # The palm heel receives the cuff along +X. From there the three pads
    # bend under the oval and the broad thumb clasps the index diagonally.
    # Keep the centre of pressure and the open Pass cradle on the same axis.
    a=Form()
    opened=[]
    def pad(kind,index,steps):
        heel=kind=='heel'
        thumb=kind=='thumb'
        sides=16 if heel or thumb else 12
        for j in range(steps+1):
            t=j/steps
            curve=sin(pi*t)
            if cat_jian:
                angle,centre,width,thickness,edge,fold=clasp_profile(heel,thumb,index,t)
            elif heel:
                angle=1.61*(t*2-1)
                centre=-.004+.011*sin(angle)*curve
                width=.074+.002*cos(angle)
                thickness=.032+.013*curve**2
                edge=max(.0005,curve)**.33
            elif thumb:
                # The web begins near the wrist, rises towards the guard,
                # then bears down over the middle pad on the far face.
                angle=-.054+3.414*(1-(1-t)**1.19)
                centre=cat([(.004,),(.041,),(.054,),(.041,),(.008,),(-.008,)],t)[0]
                width=.034-.006*ease((t-.59)/.41)
                thickness=.027+.004*curve-.006*ease((t-.68)/.32)
                edge=max(.0005,curve)**.32
            else:
                angle=.035-(3.025+.035*(index==0)+.107*index)*(1-(1-t)**1.156)
                centre=.045*index+.003+.007*curve-.011*ease((t-.54)/.46)
                centre+=.003*index*ease(t)
                width=.030-.003*abs(index)-.001*ease(t)
                thickness=.024+.002*curve-.002*abs(index)-.006*ease((t-.73)/.27)
                edge=max(.0005,curve)**.29
            if not cat_jian:
                fold=0 if heel else exp(-((t-(.59 if thumb else .54-.041*index))/.079)**2)
            ca,sa=cos(angle),sin(angle)
            for i in range(sides):
                u=i/sides
                c,s=cos(tau*u),sin(tau*u)
                if cat_jian:
                    c=spow(c,.83 if heel else .78)
                    s=spow(s,.82)
                # Press the inner pad flat across the winding, retaining
                # the round profile of the knuckles on the outside.
                inner=(1+c)**2.2-1 if c<0 else c
                relief=thickness*(1-.1*fold)*(1+edge*inner)
                z=centre+edge*width*s
                if cat_jian and heel:
                    # Keep the inside pad centred on the handle at full
                    # size and in Pass without shifting the visible wrist.
                    z+=.005*max(0,-c)**2*curve**2
                lift=(.00003 if heel else .00021)+.00042*sa*sa
                x=(wrap_x+lift+relief)*ca
                y=(wrap_y+lift+relief)*sa
                if heel:
                    # A sloping dorsal pad overlaps the end of the sleeve.
                    bridge=.019*max(0,c)**1.13*curve**2
                    if cat_jian:
                        bridge+=.007*max(0,c)*curve**2*(1-.69*s)
                    x+=bridge
                    release=(wrap_x+.00016+relief+.002*sa*sa+bridge,.056*sa,z)
                else:
                    # Leave the pad on the same side of the cord while the
                    # fingers unfold. The inner elbow of the last phalanx
                    # clears the ellipse even halfway to Pass.
                    far=ease((t-.55)/.45)
                    ox=wrap_x+.00024+relief*(1-.95*far)
                    oy=(.016+.090*t) if thumb else (-.016-.087*t-.003*index)
                    oz=z+.019*ease(t) if thumb else z+.004*index*ease(t)
                    release=(ox,oy,oz)
                    if ca<0:
                        # Tangent of the winding in normalized oval space.
                        # Both endpoints must be outside this half-plane.
                        qx,qy=ox/wrap_x,abs(oy)/wrap_y
                        limit=atan2(qy,qx)+acos(1.025/sqrt(qx*qx+qy*qy))
                        if abs(angle)>limit:
                            boundary=wrap_x*(1.025-y*copysign(1,angle)*sin(limit)/wrap_y)/cos(limit)
                            x=min(x,boundary-.74*relief*ease((abs(angle)-limit)/.73))
                hue='505e8d' if thumb else '424e76' if heel else '485680'
                nap=(.5+.5*c)**.63
                light=(.15+.81*nap)*(.44+.56*curve**.54)*(1-.37*fold)
                if not heel:light*=1-.42*ease((t-.85)/.15)
                shade=blend('0e1126',hue,light)
                if cat_jian:
                    # Cool fur over the raised knuckles; occlusion in
                    # each fold makes the diagonal thumb legible at range.
                    peak='5f6d92' if thumb else '404b72' if heel else '53618a'
                    sheen=(.87+.13*s)*(.46+.54*nap)*(1-.24*fold)
                    if thumb:sheen*=.47+.53*ease((t-.31)/.28)
                    shade=blend('0d1022',peak,light*sheen)
                a.put(grip_centre+V((x,-z,y)),shade,.84)
                rx,ry,rz=release
                opened.append(grip_centre+V((rx,-rz,ry)))
            row=list(range(len(a.v)-sides,len(a.v)))
            if j:a.join(last,row)
            else:a.f.append(tuple(row[::-1]))
            last=row
        a.f.append(tuple(last))
    pad('heel',0,20)
    for index in (-1,0,1):pad('digit',index,28 if cat_jian else 22)
    pad('thumb',0,28 if cat_jian else 24)
    a.morph('Pass',0,opened)
    return a

def sword_paw():
    if cat_paw:return tucked_paw()
    a=Form()
    opened=[]
    def curl(start,end,height,half,rise,rounding,steps,thumb=False,palm=False):
        def shape(u,t,loose=False):
            theta=mix(start,end,t)
            c,s=cos(theta),sin(theta)
            phi=tau*u
            edge=max(.002,sin(pi*t))**rounding
            knuckle=1-.089*exp(-((t-.55)/.081)**2)
            depth=rise*knuckle
            # Flatten the inside of the pad against the elliptical cord;
            # the back rounds into the knuckles. Pull both ends off the
            # binding so there is a real gap between thumb and fingertips.
            bump=depth*(1+edge*cos(phi))
            x=(wrap_x+bump)*c
            y=(wrap_y+bump)*s
            z=height(t)+edge*half*sin(phi)
            if loose:
                # Pass is an open cradle in the YZ plane. The tip of the
                # palm stays tangent to the handle through its entire
                # half turn around +X. Keep the wrist pad in both poses.
                x=wrap_x+.00019+bump
                if palm:
                    y=.055*s
                    x+=.0023*s*s
                else:
                    y=.019+.087*t if thumb else -.016-.096*t
                    x+=.005*ease((t-.73)/.27)
                    z+=.018*ease(t) if thumb else height(t)*.087*ease(t)
            return grip_centre+V((x,-z,y))
        def shade(u,t):
            knuckle=(.5+.5*cos(tau*u))**.58
            band=sin(pi*t)**.45*(1-.35*exp(-((t-.55)/.092)**2))
            c=blend('101328','3f4a73' if thumb else '364268',.114+.842*knuckle*band)
            return blend(c,'17172d',.49*ease((t-.86)/.14))
        a.grid(12,steps,shape,shade,.872,0,True,True)
        opened.extend(shape(i/12,j/steps,True) for j in range(steps+1) for i in range(12))
    curl(-1.29,1.29,lambda t:-.003+.003*sin(t*pi),.068,.031,.32,18,palm=True)
    for i in (-1,0,1):
        def level(t):
            return i*.046+.004*sin(pi*t)-.003*ease((t-.56)/.43)
        curl(-.18,-2.836+.039*i,level,.0227,.0226-.0013*abs(i),.22,19)
    curl(.072,2.893,lambda t:.046-.043*ease((t-.36)/.64),.025,.024,.31,18,True)
    a.morph('Pass',0,opened)
    return a

def hand(s):
    if s>0:return sword_paw()
    a=Form()
    x=.319*s
    a.tube([(x,-.157,.66,.041),(x,-.191,.651,.068),(x,-.231,.646,.075),
            (x,-.265,.637,.062),(x,-.279,.626,.022)],fur,12,9,.895,0,(1,0,0),.98)
    fingers=len(a.v)
    for i in [-1,0,1]:
        dx=x+s*.038*i
        a.tube([(dx,-.237,.661,.02),(dx+s*.008*i,-.278,.65,.029),
                (dx+s*.007*i,-.295+.008*abs(i),.622,.026),
                (dx,-.287+.009*abs(i),.597+.009*abs(i),.011),
                (dx,-.28,.59+.009*abs(i),.001)],fur,8,8,.891,0,(1,0,0),.972)
    thumb=len(a.v)
    a.tube([(x-.044*s,-.207,.66,.034),(x-.07*s,-.232,.681,.032),
            (x-.058*s,-.269,.684,.023),(x-.039*s,-.271,.666,.008)],fur,8,9,.892)
    if s<0:a.digits=(fingers,thumb)
    return a
def thigh(s):
    a=Form()
    a.tube([(.1*s,.028,.567,.056),(.126*s,.024,.501,.117),
        (.14*s,.014,.427,.13),(.154*s,-.008,.351,.118),
        (.16*s,-.03,.29,.097),(.167*s,-.028,.253,.071),
        (.17*s,-.027,.24,.045)],fur,16,14,.882,0,(1,0,0),1.24)
    return a
def hock(s):
    a=Form()
    a.tube([(.16*s,-.043,.338,.063),(.164*s,-.019,.295,.096),
        (.171*s,.018,.241,.077),(.184*s,.043,.179,.059),
        (.191*s,.03,.107,.056),(.195*s,-.021,.077,.064)],fur,14,14,.884,0,(1,0,0),1.18)
    return a
def sole(s):
    a=Form()
    x=s*.197
    a.solid([(x,-.071,.013,.064,.099),(x,-.063,.022,.091,.125),
      (x,-.055,.053,.1,.139),(x,-.047,.085,.088,.119),(x,-.014,.125,.061,.076),
      (x,.009,.143,.037,.043)],fur,16,11,.875)
    # Separate splayed toes including the row of four soft pads on the sole.
    for j in [-1,0,1]:
        dx=x+j*.059*s
        dy=-.192+.023*abs(j)-j*.006
        a.tube([(dx-j*.018*s,-.081,.059,.043),(dx-j*.01*s,dy+.039,.058,.051),
          (dx,dy,.047,.041),(dx+s*.009,dy-.014,.035,.025),
          (dx+s*.012,dy-.028,.026,.004)],fur,10,10,.916,0,(1,0,0),.932)
        a.solid([(dx,dy+.024,.007,.015,.021),(dx,dy+.024,.009,.024,.029),
          (dx,dy+.024,.023,.021,.025)],'8a645a',8,3,.698)
    a.solid([(x,-.042,.005,.034,.032),(x,-.042,.01,.057,.053),(x,-.042,.021,.049,.055)],'78555a',10,4,.715)
    return a
# Brush tail. Three genuine profile sweeps share topology. There are no
# detached hair clumps or exposed pivots at the base of the tail.
tail_paths=[
[(0,.108,.508,.064),(.103,.298,.443,.089),(.347,.49,.404,.111),
 (.71,.587,.418,.15),(1.042,.601,.545,.181),(1.2,.535,.809,.207),
 (1.136,.451,1.044,.205),(.954,.383,1.139,.151),(.804,.319,1.124,.094),
 (.733,.273,1.064,.033),(.729,.268,1.041,.002)],
[(0,.108,.508,.064),(.057,.307,.438,.089),(.112,.567,.457,.11),
 (.153,.834,.578,.15),(.156,1.113,.762,.185),(.136,1.373,.822,.202),
 (.076,1.616,.769,.199),(-.018,1.786,.685,.147),(-.071,1.908,.682,.103),
 (-.09,1.993,.728,.04),(-.094,2.008,.76,.002)],
[(0,.108,.508,.064),(.063,.322,.501,.087),(.287,.551,.57,.114),
 (.542,.708,.666,.144),(.779,.766,.87,.197),(.846,.765,1.167,.207),
 (.835,.735,1.402,.195),(.752,.643,1.597,.153),(.605,.565,1.679,.102),
 (.516,.513,1.662,.036),(.495,.501,1.637,.002)]]
def tail():
    def make(i):
        a=Form()
        def gradient(u,t):
            start=.552+.031*sin(tau*u+.15)+.009*sin(3*tau*u-.51)+.004*sin(7*tau*u)
            return blend(tint(fur(u,t),.94+.12*t),blend('e7cfb3',ivory,.44+.26*sin(u*tau)+.22*t),
                         ease((t-start)/.024))
        a.tube(tail_paths[i],gradient,24,47,.91,0,(1,0,0),1.055)
        # Round the tuft below the blossom. The resting curl opens towards
        # the outside cheek. Leave the socket and all four pivots alone.
        for row in range(9,48):
            t=row/47
            c=V(cat(tail_paths[i],t)[:3])
            radius=1+.084*sin(pi*sat((t-.19)/.695))**2+.143*ease((t-.713)/.169)
            arc=.078*ease((t-.644)/.193) if i==0 else 0
            for k in range(24*row,24*(row+1)):
                nap=sin(pi*sat((t-.364)/.63))**2
                tuft=.048*nap*sin(3*tau*k/24+4.1*t)
                a.v[k]=c+(a.v[k]-c)*(radius+tuft)
                a.v[k].x+=arc
                a.v[k].z+=.028*sin(tau*(t-.157))*sin(t*pi)**2
        return a
    a=make(0)
    a.morph('Stream',0,make(1).v)
    a.morph('Flare',0,make(2).v)
    return a
def silk_tone(u,t):
    return tint(blend('91431c','ffbe4d',.137+.846*ease(t*1.29)),1-.118*cos(4*u*pi+1.13*t)+.044*cos(u*7*pi))
def ginkgo(a,fn,veins=5,large=False):
    # A real pleated fan, tapering into a stalk with a notched, rolled hem.
    m=20 if large else 12
    n=14 if large else 10
    centre=[]
    def point(u,t,layer):
        w=(u*2-1)
        notch=.048 if large else .106
        size=1-(notch*exp(-((w+.135)**2)*54)+.103*w*w+.014*sin(6*w))*ease((t-.58)/.42)
        v=t*size
        x,e,f=fn(v)
        width=e.length
        at=V(x)+e*w+f*(width*(.343*w*w+.156*sin(5.3*w+1.7*v)+.044*cos(12*w-v)+.08*w))
        return at+f*(.0045*layer)
    def pos(u,t):return point(u,t,1)
    ids=[]
    for k in (1,-1):
        prev=None;edges=[]
        for j in range(m+1):
            row=[a.put(point(i/n,j/m,k),tint(silk_tone(i/n,j/m),1 if k==1 else .88),.714)
                 for i in range(n+1)]
            if prev:a.join(prev,row,False)
            edges.append(row);prev=row
        ids.append(edges[0]+[r[-1] for r in edges[1:]]+edges[-1][:-1][::-1]+[r[0] for r in edges[1:-1][::-1]])
    a.join(*ids)
    for j in range(veins):
        u=(j+.48)/veins
        # Hairline veins displace toward one side of each fold.
        pts=[]
        for i in range(10):
            t=.19+(.746+.043*cos(j*15))*i/9
            p=pos(u+(1-t)*.113*sin(j+2*t),t)
            pts.append((*p,.00024+.00114*sin(i*pi/10)))
        a.tube(pts,'ffc96c' if j%2 else 'd28833',4,11,.729)
    pts=[(*pos(i/(n*2),1),.0021) for i in range(n*2+1)]
    a.tube(pts,'ffdb88',5,n*2,.638)
def collar():
    a=Form()
    a.solid([(0,-.022,.907,.173,.176),(0,-.039,.943,.246,.227),
       (0,-.046,1.003,.286,.239),(0,-.052,1.054,.242,.213),
       (0,-.043,1.095,.178,.175)],lambda u,t:blend('a35422','f6a133',.365+.22*sin(tau*(t-.26*u))),30,12,.741)
    for s,z,y,theta in [(-1,1.038,-.2,1.05),(1,1.004,-.242,1.22)]:
        def plate(t):
            p=V((s*(-.208+.282*t),y-.085*sin(pi*t*.85),z-.214*t-.039*t*t))
            axis=V((sin(theta)*s,.236*s,cos(theta))).normalized()
            width=.052+.096*(sin(t*pi*.58)**1.51)
            return p,axis*width,V((-.18*s,-.96,.211))
        ginkgo(a,plate)
    # Two bands crossing behind each petal join to a folded knot in back.
    for j in range(2):
        def coil(t):
            p=tau*t;radius=.239+.027*j+.012*cos(5*p)
            return (sin(p)*radius,-.027+radius*.91*cos(p),1+.027*j+.042*sin(p+.6+pi*j),
                    .034+.004*sin(p*3+.5))
        a.tube([coil(i/34) for i in range(35)],lambda u,t:blend('7c3515','eca12c',.4+.41*cos(u*tau)),8,42,.72)
    return a
def plume_path(s,t):
    if s<0:return (-.093-.935*t,.111+.428*t+.06*sin(4.1*t),1.012-.219*t+.086*sin(6.07*t))
    return (-.068-.734*t,.131+.348*t-.033*sin(5*t),.998-.474*t+.037*sin(6.53*t))
def plume(s):
    a=Form()
    # Fan leaves trail in a different plane to the tail.
    def fork(t):
        # Both leaves grow from the bound knot. Part the hems with an
        # upward curl on the long petal and a trailing fold below it.
        p=V(plume_path(s,t))
        p.x-=.047*ease(t)
        p.z+=(.14*sin(2.79*t)+.032*ease(t)) if s<0 else .05*sin(4.76*t)
        if s<0:
            d=V((.092,.558,.829)).normalized()
            n=V((-.314,-.769,.557)).normalized()
        else:
            d=V((-.498,.177,.844)).normalized()
            n=V((-.218,-.94,.258)).normalized()
        w=.031+.03*sin(2.9*t)+(.137 if s<0 else .103)*ease((t-.398)/.602)
        return p,d*w,n
    ginkgo(a,fork,5,True)
    return a

def reed_guard(a):
    # One swept, chamfered bronze lip, the dark binding collar and the
    # tapered blade socket share a loft. Facing the viewer it is narrower
    # than the closed paw across X; its pale edge picks up the cutting line.
    rows=[
      (.239,.056,.061,'553321'),(.248,.060,.063,'80502d'),
      (.266,.057,.059,'855537'),(.275,.058,.062,'49291f'),
      (.282,.071,.085,'57372a'),(.287,.080,.105,'9a6139'),
      (.294,.082,.111,'f4c580'),(.312,.081,.111,'7f4c2f'),
      (.319,.078,.107,'ac7c48'),(.324,.059,.081,'5e3c29'),
      (.327,.047,.064,'39251f'),(.340,.047,.062,'4b3228'),
      (.391,.065,.073,'66472e'),(.403,.072,.082,'ba8349'),
      (.411,.072,.082,'e9b873'),(.418,.071,.080,'7f5437')]
    if cat_jian:
        # Rolled bronze edge on a shallow, swept ferrule. Keep the two
        # socket sections proud of the .055 m winding-only morph zone.
        rows=[
          (.239,.056,.057,'302321'),(.246,.058,.061,'c09452'),
          (.252,.057,.059,'6d442b'),(.275,.056,.057,'312023'),
          (.282,.066,.076,'51301d'),(.290,.071,.099,'92522b'),
          (.295,.073,.103,'ffdc94'),(.302,.073,.103,'bc7638'),
          (.312,.068,.098,'65402a'),(.317,.056,.072,'442521'),
          (.324,.046,.057,'1b2027'),(.341,.048,.055,'28303c'),
          (.387,.064,.071,'39414b'),(.395,.071,.079,'694226'),
          (.404,.072,.081,'e4ae5b'),(.418,.071,.080,'936234')]
    for j,(z,w,h,colour) in enumerate(rows):
        row=[]
        rim=4<=j<=9
        for k in range(20):
            angle=k*tau/20
            c,s=cos(angle),sin(angle)
            arc=.014*s*(s*s)-.005*c*c if rim else 0
            # Round the shoulder into the oval grip; flatten the socket
            # where it bears against the sides of the blade.
            exponent=.65 if j>=12 else .74 if rim else 1
            if cat_jian and rim:
                arc=.023*s**3-.006*c*c
                exponent=.92
            x=w*copysign(abs(c)**exponent,c)
            y=h*copysign(abs(s)**exponent,s)
            row.append(a.put((x,-z-arc,y),tint(colour,.9+.1*c-.10*s),.215 if j==6 else .49))
        if j:a.join(last,row)
        else:a.f.append(tuple(row[::-1]))
        last=row
    a.f.append(tuple(last))

def moon_section(a,low,high,t):
    # Tilt the ridge towards the belly below the hook, then return it to
    # centre at the tip. The old 51 paired edge samples remain the boundary
    # of this single solid, including the turned-back inner cutting edge.
    u0,h0=cat(low,t)
    u1,h1=cat(high,t)
    hollow=ease((t-.45)/.222)*(1-ease((t-.76)/.214))
    second=ease((t-.59)/.105)
    ridge=.50+.036*sin(t*5.7)-.102*hollow
    back=.881-.131*hollow
    mitre=ease((t-.028)/.085)
    # One broad ivory cutting face against a blued back. The gilt line
    # follows the spine only as far as the second bevel. No floating strips.
    stations=[
      (0,0,'fff9da',.154,.091),
      (.076,.028,'fffae8',.159,.062),
      (.104,.034,'d3bf9d',.196,.012),
      (.139,.040,'e1d4bb',.253,.009),
      (ridge-.056,.065,'f2ead7',.234,.008),
      (ridge-.016,.069,'fffbe5',.171,.048),
      (ridge+.009,.069,'abbdc2',.179,.013),
      (ridge+.045,.063,'384e63',.285,0),
      (back-.101,.041,'233446',.304,0),
      (back-.054,.039,blend('755739','2d435a',second),.283,0),
      (back-.024,.040,blend('d6a660','476075',second),.199,.007),
      (back,.041,blend('514032','99aead',second),.215,.006),
      (back+.039,.039,blend('425665','efdfbc',second),.225,.012),
      (.975,.022,blend('b59964','fffbe5',second),.182,.035),
      (1,0,blend('e6bf80','fffbea',second),.165,.063)]
    row=[]
    for k,x,c,r,g in stations+[(k,-x,c,r,g) for k,x,c,r,g in stations[-2:0:-1]]:
        # Tang and habaki meet in a dark heel that runs out diagonally.
        tone=blend('705543',c,ease((t+.041*k-.027)/.058))
        tone=tint(tone,(.87+.13*mitre)*(.942+.058*cos(10*t+2*k)))
        row.append(a.put((x*(1-.98*t**5),-mix(u0,u1,k),mix(h0,h1,k)),tone,r,g))
    return row

def billhook():
    # Edge spline in the exact same coordinate system as the in-game moon
    # sampler. Its heel, belly and tip are real edge points, even at small scale.
    a=Form()
    low=[(.404,-.07),(.531,-.106),(.734,-.123),(.931,-.082),(1.093,.001),
         (1.226,.038),(1.328,.059),(1.461,.103),(1.615,.209),(1.732,.357),(1.801,.498)]
    high=[(.404,.079),(.531,.077),(.734,.058),(.931,.086),(1.093,.169),
         (1.226,.248),(1.328,.365),(1.41,.451),(1.499,.336),(1.662,.39),(1.801,.502)]
    samples=[(0,0,'fffbe6'),(.054,.043,'fffff5'),(.38,.069,'fff1d8'),(.418,.069,'e9cfac'),
             (.841,.048,'f5debe'),(.924,.042,'b98c59'),(.995,.032,'ffe4aa'),(1,0,'c79654')]
    ring=samples+[(h,-x,c) for h,x,c in samples[-2:0:-1]]
    prev=None
    for j in range(51):
        t=j/50
        u0,h0=cat(low,t);u1,h1=cat(high,t)
        # Retain the original warm, smooth bevel on previous variants.
        row=moon_section(a,low,high,t) if cat_jian else [
             a.put((x*(1-.98*t**5),-mix(u0,u1,k),mix(h0,h1,k)),
                   tint(c,.93+.07*cos(11*t+3*k)),.173 if k<.4 else .249,.02+.111*(k<.4))
             for k,x,c in ring]
        if prev:a.join(prev,row)
        else:a.f.append(tuple(row[::-1]))
        prev=row
    if cat_jian:
        # Explicit fan: the very narrow bevels at the tip quantise to
        # collinear triples if Blender triangulates the entire cap.
        a.fan(prev,a.put((0,-low[-1][0],(low[-1][1]+high[-1][1])/2),'fff5d9',.185,.06))
    else:a.f.append(tuple(prev))
    # Preserve the winding through the centre of the paw and up to the guard.
    # On the short haft, take all the length out behind the last finger.
    def binding(u,t):
        p=tau*u
        z=mix(-.182,.249,t)
        if short_haft and z<-.076:
            z=mix(-.110,-.076,(z+.182)/.106)
        thread=(.5+.5*cos(tau*(z/.063-u)))**.49
        return z,p,thread
    def handle(u,t):
        z,p,thread=binding(u,t)
        width=.886+.114*thread
        if short_haft:width*=1-.234*ease((-.091-z)/.016)
        if cat_paw:width*=1-.31*ease((z-.21)/.029)
        return (cos(p)*wrap_x*width,-z,sin(p)*wrap_y*width)
    def wood(u,t):
        z,_,thread=binding(u,t)
        if not cat_paw:return blend('542912','b67a3d',thread)
        exposed=ease((abs(z)-.058)/.045)
        if cat_jian:
            # Retain the oval grip and give each strand a warm edge over
            # the russet core. Stop the binding just below the bronze.
            wax=ease((thread-.255)/.673)
            cord=blend('351e1a','965525',wax)
            cord=blend(cord,'d29f65',.32*ease((thread-.88)/.12))
            return tint(cord,.39+.61*exposed)
        return tint(blend('39211c','aa6630',thread),.29+.71*exposed)
    a.grid(16,48,handle,wood,.711,0,True,True)
    guard=[(-.273,.121),(-.321,.175),(-.416,.109)]
    if short_haft:
        # A half-turn carries this ferrule across the open fingertips.
        # Keep its narrow axis inside the 23.7 mm palm tangent.
        a.tube([(0,.154,0,.010),(0,.151,0,.017),(0,.146,0,.022),
                (0,.142,0,.023)],'925a2c',12,6,.58,0,(0,0,1),.64)
        ferrule=('5d3523','b37639') if cat_paw else ('91552a','e4b369')
        if cat_jian:ferrule=('29232a','d99950')
        a.tube([(0,.103,0,.038),(0,.110,0,.041),(0,.135,0,.038),
                (0,.145,0,.030)],lambda u,t:blend(*ferrule,(.10+.86*sin(t*2*pi)**4) if cat_jian else .19+.65*sin(t*pi)),
                12,6,.234,0,(0,0,1),.531)
    else:
        a.tube([(0,.27,0,.015),(0,.258,0,.033),(0,.247,0,.042),
                (0,.235,0,.043)],'925a2c',12,6,.58,0,(0,0,1),.95)
        guard.insert(0,(.21,.119))
    if cat_paw:
        reed_guard(a)
        return a
    for z,rad in guard:
        a.tube([(0,z-.044,0,rad*.78),(0,z-.028,0,rad),(0,z+.024,0,rad),(0,z+.036,0,rad*.83)],
                lambda u,t:blend('a06433','e4b369',.23+.56*sin(t*pi)),12,6,.234,0,(0,0,1),.886)
    return a
def magnolia():
    a=Form()
    a.tube([(-.016,.012,-.107,.002),(-.006,.003,-.087,.008),(0,0,-.021,.008),(0,0,.006,.01)],'895020',8,10,.648)
    for j in range(8):
        theta=2.4*j+.26
        side=V((cos(theta),sin(theta),0))
        along=V((-sin(theta),cos(theta),0))
        def petal(u,t):
            q=cos(u*tau)
            x=t*(.143-.0085*j+.022*sin(5.1*j))+.005
            w=.003+.059*sin(pi*t**1.41)**.688
            z=.004+t*t*(.086+.008*j)+sin(t*pi)*(.034+.004*j)+.47*q*q*w+.006*sin(u*tau)
            return along*x+side*(q*w)+V((0,0,z))
        a.grid(14,11,petal,lambda u,t:blend('e69861' if j>3 else 'eca48a',ivory,ease(.05+1.32*t)),.61,.112,True,True)
    for j in range(17):
        t=j*2.3999
        w=.018+.011*sin(j*7.109)
        x=w*cos(t);y=w*sin(t);z=.062+.02*cos(j*7.109)
        a.tube([(0,0,.02,.002),(x,y,z*.88,.002),(x,y,z,.005),(x,y,z+.007,.002)],'ffc15a',5,6,.58,.221)
    return a
def build():
    root=joint('Pilgrim')
    trunk=joint('Mantle',root,(0,0,.486))
    body().obj('InkCoat',trunk)
    collar().obj('FanCollar',trunk)
    neck=joint('Visor',trunk,(0,-.041,1.228))
    face().obj('RiceGlaze',neck)
    brush=joint('Brush',trunk,(0,.104,.507))
    tail().obj('WhiteTip',brush)
    for tag,s in [('L',-1),('R',1)]:
        ear=joint('Ear'+tag,neck,(s*.319,-.031,1.722))
        make_ear(s).obj('Rim'+tag,ear)
        eye=joint('Seed'+tag,neck,(s*.184,-.467,1.367))
        lanterns(s).obj('Honey'+tag,eye)
        shoulder=joint('Arm'+tag,trunk,(s*.2,-.026,.897))
        fore(s).obj('Sleeve'+tag,shoulder)
        fingers=joint('Wrist'+tag,shoulder,(s*.32,-.196,.648))
        paw=hand(s)
        paw.obj('Claw'+tag,fingers)
        if s<0:digit_starts.extend(paw.digits)
        if s==1:
            grip=joint('Moonblade',shoulder,grip_centre)
            blade=billhook()
            for p in blade.v:p+=pivots[grip]
            blade.obj('PruningHook',grip)
        hip=joint('Thigh'+tag,root,(s*.115,.021,.502))
        thigh(s).obj('Haunch'+tag,hip)
        calf=joint('Shin'+tag,hip,(s*.163,-.021,.292))
        hock(s).obj('Hock'+tag,calf)
        heel=joint('Heel'+tag,calf,(s*.195,-.003,.086))
        sole(s).obj('Paw'+tag,heel)
        silk=joint('Silk'+tag,trunk,(-.082,.131,1.016))
        plume(s).obj('Ginkgo'+tag,silk)
    bloom=joint('Blossom',brush,(1.066,.325,1.309))
    flower=magnolia()
    for p in flower.v:p+=pivots[bloom]
    flower.obj('StolenSpring',bloom)
    bpy.context.view_layer.update()
    obs=[o for o in root.children_recursive if o.type=='MESH']
    for o in obs:o.data.calc_loop_triangles()
    print('MODEL',len(obs),'meshes',sum(len(o.data.loop_triangles) for o in obs),'triangles',flush=True)
    return root

digit_starts=[]
tail_stops=(0.,.18,.37,.555,.83)
scarf_stops=(.065,.35,.65,1.)
flower_shifts=((-1.054,1.26,-.408),(-.289,.33,.426))
def tail_point(idx,t):
    return V(cat(tail_paths[idx],t)[:3])

def binding_plan():
    # The joint names are shared with the gameplay pose. Blender bone axes
    # follow the actual limbs. No negatively scaled mirrors or baked poses.
    plan={}
    def bone(name,parent,end,start=None):
        head=pivots[pieces[name]] if start is None else V(start)
        tip=pivots[pieces[end]] if isinstance(end,str) else V(end)
        plan[name]=(parent,head,tip)
    waist=(0,.027,.592);chest=(0,-.003,.805)
    bone('Pilgrim',None,(0,0,.296),(0,0,0))
    bone('Mantle','Pilgrim',waist)
    bone('Spine','Mantle',chest,waist)
    bone('Chest','Spine','Visor',chest)
    bone('Visor','Chest',(0,-.044,1.67))
    bone('Brush','Mantle',(0,.17,.504))
    for i,t in enumerate(tail_stops[:-1]):
        bone('Tail%02d'%(i+1),'Tail%02d'%i if i else 'Brush',
             tail_point(0,tail_stops[i+1]),tail_point(0,t))
    bone('Blossom','Tail04',(1.066,.325,1.415))
    for tag,s in [('L',-1),('R',1)]:
        bone('Ear'+tag,'Visor',(s*.47,-.074,2.09))
        bone('Seed'+tag,'Visor',(s*.184,-.53,1.367))
        bone('Clavicle'+tag,'Chest','Arm'+tag,(s*.03,-.017,.905))
        elbow=(s*.286,-.07,.71)
        bone('Arm'+tag,'Clavicle'+tag,elbow)
        bone('Forearm'+tag,'Arm'+tag,'Wrist'+tag,elbow)
        bone('Wrist'+tag,'Forearm'+tag,(s*.319,-.251,.642))
        bone('Thigh'+tag,'Pilgrim','Shin'+tag)
        bone('Shin'+tag,'Thigh'+tag,'Heel'+tag)
        bone('Heel'+tag,'Shin'+tag,(s*.197,-.187,.04))
        bone('Silk'+tag,'Chest',plume_path(s,scarf_stops[0]))
        for i,t in enumerate(scarf_stops[:-1]):
            bone('Scarf%s%02d'%(tag,i+1),'Scarf%s%02d'%(tag,i) if i else 'Silk'+tag,
                 plume_path(s,scarf_stops[i+1]),plume_path(s,t))
    bone('GripL','WristL',(-.319,-.286,.596),(-.319,-.238,.652))
    bone('ThumbL','WristL',(-.27,-.274,.672),(-.271,-.213,.667))
    bone('Moonblade','WristR',(.319,-.966,.513))
    return plan

def adjacent(value,labels,cuts,radius):
    for i,t in enumerate(cuts):
        if value<t-radius:return [(labels[i],1.)]
        if value<t+radius:
            w=ease((value-t+radius)/(2*radius))
            return [(labels[i],1-w),(labels[i+1],w)]
    return [(labels[-1],1.)]

def influence(name,index,p):
    if name=='InkCoat':return adjacent(p.z,('Mantle','Spine','Chest'),(.592,.805),.092)
    if name=='WhiteTip':
        # The tube has 24 vertices around each of its 48 rings. All three
        # profiles use those same rings. Transfer fully to the last bone
        # before the first ring which can carry the flower in a long stride.
        return adjacent((index//24)/47,('Tail01','Tail02','Tail03','Tail04'),(.18,.346,.435),.043)
    if name=='ClawL':
        fingers,thumb=digit_starts
        if index<fingers:return [('WristL',1.)]
        if index<thumb:
            along=((index-fingers)%((thumb-fingers)//3))//8
            return adjacent(along,('WristL','GripL'),(1.85,),1.74)
        return adjacent((index-thumb)//8,('WristL','ThumbL'),(2.25,),2.)
    tag=name[-1]
    if name.startswith('Sleeve'):
        return adjacent((index//14)/17,('Arm'+tag,'Forearm'+tag),(.5,),.147)
    # Project the hem and the seven veins with the same continuous function
    # as the cloth. An index split here would detach the embroidered lines.
    s=-1 if tag=='L' else 1
    start=V(plume_path(s,0));line=V(plume_path(s,1))-start
    u=(p-start).dot(line)/line.length_squared
    return adjacent(u,tuple('Scarf%s%02d'%(tag,i) for i in range(1,4)),scarf_stops[1:-1],.135)

def wearable(root):
    # Work on copies in memory so --build and --play retain the original
    # studio choreography, including its deliberately sheathed blade.
    plan=binding_plan()
    root.name='StudioRoot'
    data=bpy.data.armatures.new('AQue')
    rig=bpy.data.objects.new('AQue-rig',data)
    sc.collection.objects.link(rig)
    rig.show_in_front=True;data.display_type='OCTAHEDRAL'
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=rig;rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for label,(parent,head,tip) in plan.items():
        b=data.edit_bones.new(label);b.head=head;b.tail=tip
        if parent:
            b.parent=data.edit_bones[parent]
            b.use_connect=(head-b.parent.tail).length<.00001 and not label.startswith('Tail')
    bpy.ops.object.mode_set(mode='OBJECT')
    for bone in data.bones:
        label=bone.name
        collection=('Tail' if label.startswith(('Tail','Brush','Blossom')) else
          'Silk' if label.startswith(('Silk','Scarf')) else
          'Face' if label.startswith(('Ear','Visor','Seed')) else
          'Feet' if label.startswith(('Thigh','Shin','Heel')) else
          'Hands' if label.startswith(('Arm','Clavicle','Forearm','Wrist','Grip','Thumb','Moonblade')) else 'Body')
        for old in list(bone.collections):old.unassign(bone)
        (data.collections.get(collection) or data.collections.new(collection)).assign(bone)
    flexible={'InkCoat','WhiteTip','ClawL','SleeveL','SleeveR','GinkgoL','GinkgoR'}
    for name,original in pieces.items():
        if original.type!='MESH':continue
        original.name='Studio_'+name
        ob=original.copy();ob.data=original.data.copy()
        ob.name=name;sc.collection.objects.link(ob)
        anchor=original.parent
        origin=pivots[anchor]
        ob.parent=rig
        if name in flexible:
            ob.data.transform(Matrix.Translation(origin),shape_keys=True)
            ob.matrix_basis=Matrix.Identity(4)
            mod=ob.modifiers.new('Weighted motion','ARMATURE');mod.object=rig
            mod.use_vertex_groups=True;mod.use_bone_envelopes=False
            for v in ob.data.vertices:
                for label,w in influence(name,v.index,v.co):
                    if w<=0:continue
                    g=ob.vertex_groups.get(label) or ob.vertex_groups.new(name=label)
                    g.add([v.index],w,'REPLACE')
            if name=='WhiteTip':
                centres=[]
                for t in tail_stops:
                    a,b,c=[tail_point(k,t) for k in range(3)]
                    for v in (a,b-a,c-a):centres.extend((v.x,v.z,-v.y))
                ob['tailCentres']=centres
                ob['flowerShifts']=[k for x,y,z in flower_shifts for k in (x,z,-y)]
        else:
            joint_name='Chest' if name=='FanCollar' else anchor.name
            ob.parent_type='BONE';ob.parent_bone=joint_name
            bone=data.bones[joint_name]
            attachment=bone.matrix_local@Matrix.Translation((0,bone.length,0))
            ob.matrix_parent_inverse=attachment.inverted()
            ob.matrix_basis=Matrix.Translation(origin)
    bpy.context.view_layer.update()
    print('ARMATURE',len(data.bones),'bones,',len(flexible),'weighted surfaces',flush=True)
    return rig

def flower_drivers(rig):
    # Blender's pose editor and the game use the same two socket translations.
    # The flower remains a rigid object, free to turn on its own stem.
    keys=bpy.data.objects['WhiteTip'].data.shape_keys
    flower=rig.pose.bones['Blossom']
    basis=flower.bone.matrix_local.to_3x3().inverted()
    stream,flare=[basis@V(v) for v in flower_shifts]
    for i in range(3):
        driver=flower.driver_add('location',i).driver
        for label in ('Stream','Flare'):
            var=driver.variables.new();var.name=label
            target=var.targets[0];target.id_type='KEY';target.id=keys
            target.data_path=f'key_blocks["{label}"].value'
        driver.expression=f'{stream[i]}*Stream+{flare[i]}*Flare'

def export(root):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in [root,*root.children_recursive]:obj.select_set(True)
    bpy.context.view_layer.objects.active=root
    result=bpy.ops.export_scene.gltf(filepath=str(out/((stem or 'a-que')+'.source.glb')),export_format='GLB',
       use_selection=True,export_yup=True,export_apply=False,export_materials='NONE',
       export_morph=True,export_morph_normal=False,export_texcoords=True,export_normals=True,
       export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,
       export_animations=False,export_skins=True,export_def_bones=False,
       export_armature_object_remove=True,export_leaf_bone=False,export_extras=True)
    assert 'FINISHED' in result
root=build()
if export_only or '--build' in argv:
    rig=wearable(root)
    if '--export-only' in argv or '--build' in argv:export(rig)
    if rig_studio:
        for ob in [*root.children_recursive,root]:bpy.data.objects.remove(ob,do_unlink=True)
        flower_drivers(rig)
        bpy.ops.object.select_all(action='DESELECT')
        bpy.context.view_layer.objects.active=rig;rig.select_set(True)
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type=='VIEW_3D':
                    view=area.spaces.active
                    view.shading.color_type='VERTEX'
                    view.region_3d.view_location=(0,0,1.05)
                    view.region_3d.view_distance=3.75
        bpy.ops.object.mode_set(mode='POSE')
        bpy.ops.wm.save_as_mainfile(filepath=str(out/((stem or 'AQue-rig')+'.blend')),compress=True)
    if export_only:sys.exit(0)
    for ob in [*rig.children_recursive,rig]:bpy.data.objects.remove(ob,do_unlink=True)
    for name,ob in pieces.items():ob.name=name

def aim(ob,at):ob.rotation_euler=(V(at)-ob.location).to_track_quat('-Z','Y').to_euler()
def softbox(name,pos,power,size,c,at,ratio=1.0):
    src=bpy.data.lights.new(name,'AREA')
    src.energy=power;src.shape='RECTANGLE';src.size=size;src.size_y=size*ratio
    src.color=color(c);src.use_shadow=True
    lamp=bpy.data.objects.new(name,src)
    sc.collection.objects.link(lamp);lamp.location=pos;aim(lamp,at)
    return lamp
def studio_lights():
    world=bpy.data.worlds.new('River mist');sc.world=world
    if not world.use_nodes:world.use_nodes=True
    sky=world.node_tree.nodes.get('Background')
    sky.inputs[0].default_value=(*rgb('a8a8cb'),1)
    sky.inputs[1].default_value=.396
    at=(0,0,1)
    softbox('Linen',(-3.7,-4.3,5.8),394,2.95,'ffe2c3',at,1.27)
    softbox('Sky',(3.1,.4,4.9),232,3.5,'bac3ff',at,1.36)
    softbox('Morning rim',(-2.1,3.11,3.76),658,2.25,'ffcf8d',at,.548)
    softbox('Water',(0,-3.92,1.4),48,2.689,'ffdbbb',at,.24)
    data=bpy.data.cameras.new('Portrait lens');data.clip_start=.03;data.clip_end=85
    cam=bpy.data.objects.new('Camera',data);sc.collection.objects.link(cam);sc.camera=cam
    cam.location=(-.52,-7.912,2.455);data.lens=74
    aim(cam,(.128,.032,1.036))
    return cam
def paper():
    ground,g,bs=material('02   |   Chalk')
    bs.inputs['Base Color'].default_value=(*rgb('968fa2'),1)
    bs.inputs['Roughness'].default_value=.949
    bs.inputs['Emission Color'].default_value=(*rgb('bcadb7'),1)
    bs.inputs['Emission Strength'].default_value=.19
    a=Form()
    def cove(u,t):
        x=32*u-16
        if t<.5:return (x,-14+34*t,0)
        v=pi*(t-.5)
        return (x,3+3*sin(v),3*(1-cos(v))+max(t-.959,0)*201)
    a.grid(10,30,cove,'fffcef')
    return a.obj('Seamless',None,ground)
home={obj.name:(obj.location.copy(),obj.scale.copy()) for obj in pivots}
def reset():
    for ob in pivots:
        ob.location,ob.scale=home[ob.name]
        ob.rotation_euler=(0,0,0)
    for n in ('HoneyL','HoneyR','WhiteTip'):
        for b in list(pieces[n].data.shape_keys.key_blocks)[1:]:b.value=0
def rot(name,*args):
    pieces[name].rotation_euler=args
def change(name,label,value):
    pieces[name].data.shape_keys.key_blocks[label].value=value
def carry():
    # The prop stays at the hip for this little mime. Its game socket
    # always stays in the striking paw, even during a turn.
    blade=pieces['Moonblade']
    blade.parent=pieces['Mantle']
    blade.location=(-.167,-.161,.14)
    blade.rotation_euler=(1.27,0,-1.25)
    blade.scale=(.331,)*3
def secret():
    reset()
    carry()
    rot('Mantle',.152,-.097,-.141)
    rot('Visor',-.159,.366,-.055)
    rot('ArmR',1.311,.112,.36)
    rot('ArmL',1.347,-.124,-.241)
    rot('EarL',.121,-.243,.101)
    rot('EarR',-.092,.068,-.069)
    rot('SilkL',-.253,.089,.123)
    rot('SilkR',-.31,-.202,-.161)
    rot('Blossom',.866,.147,.10)
    pieces['Blossom'].scale=(1.239,)*3
    rot('HeelL',0,0,-.312)
    rot('HeelR',0,0,.177)
    for s in 'LR':change('Honey'+s,'Joy',1)
def render(stem,w,h,samples):
    bpy.context.view_layer.update()
    sc.cycles.samples=samples
    sc.render.filepath=str(out/(stem+'.png'))
    sc.render.resolution_x=w;sc.render.resolution_y=h
    bpy.ops.render.render(write_still=True)
cam=studio_lights()
floor_set=paper()
secret()
if '--build' in argv:
    render('porcelain',1800,1200,42)
elif '--play' not in argv:
    render('clay',936,624,8)

# Acting test. Solve each leg to its own planted or airborne ankle
# after the body changes weight. The original foot pivots never move.
def foot(tag,s,lift,reach,twist,tilt):
    thigh=pieces['Thigh'+tag];shin=pieces['Shin'+tag];heel=pieces['Heel'+tag]
    a=home[shin.name][0];b=home[heel.name][0]
    leg=a+b+V((0,reach,lift))
    radius=max(.128,min(leg.length,a.length+b.length-.0002))
    d=leg.normalized()
    h=(radius**2+a.length_squared-b.length_squared)/(2*radius)
    k=V((.081*s,-1,0));k=(k-d.dot(k)*d).normalized()
    knee=d*h+k*sqrt(max(0,a.length_squared-h*h))
    upper=a.rotation_difference(knee)
    lower=b.rotation_difference(d*radius-knee)
    foot=Euler((tilt,0,twist)).to_quaternion()
    for ob,q in [(thigh,upper),(shin,upper.inverted()@lower),(heel,lower.inverted()@foot)]:
        ob.rotation_mode='QUATERNION'
        ob.rotation_quaternion=q
def perform(f):
    reset()
    carry()
    def fade(start,end):return ease((f-start)/(end-start))
    def beat(a,b,c,d):return fade(a,b)*(1-fade(c,d))
    def peak(n,w):return exp(-((f-n)/w)**2)
    see=beat(4,27,46,56)
    sneak=beat(15,29,44,56)
    ear=peak(41,3.3)+.4*peak(48,1.6)
    stare=beat(44,51,77,90)
    leap=beat(54,61,64,73)
    turn=beat(48,59,75,102)
    grab=beat(43,55,71,82)
    hide=fade(75,87)
    laugh=fade(87,97)*(1-.94*beat(122,129,135,142))
    tuck=peak(54,3.5)+peak(71,4.1)
    peek=beat(119,128,132,144)
    bounce=peak(94,5)+.24*peak(103,3)
    air=sat((f-56)/13)
    jump=4*air*(1-air)
    chest=.026*sin(f*.171)
    sway=sin(f*.086)+.41*cos(f*.13)
    down=.014+.066*sneak+.088*tuck+.023*bounce-.01*leap
    pieces['Moonblade'].rotation_euler.x-=down*3.61
    root.location=(.015*sway-.082*turn+.039*see,0,.275*jump-down)
    rot('Pilgrim',0,0,-.082+.21*see-.221*turn+.071*hide+.015*sway)
    rot('Mantle',.082+.135*sneak+.075*tuck-.14*jump+.07*hide+chest,
        -.036+.086*see-.072*leap-.061*hide,-.037+.16*sneak-.15*turn-.10*hide)
    # Eyes and the near ear pick up the gardener before the paws move.
    rot('Visor',-.052-.075*see-.162*stare+.119*tuck-.096*hide+.11*peek-.02*sway,
        .034-.176*see+.084*ear-.207*turn+(.306+.069*bounce)*hide-.27*peek+.023*sway,
        .149+.641*see-.534*turn+.172*leap-.189*hide+.772*peek+.056*sway)
    for tag,s in [('L',-1),('R',1)]:
        lift=jump*(.041 if s==1 else .087)
        foot(tag,s,down+lift,jump*s*.187,s*(.19+.112*jump),jump*(-.508 if s==1 else .443))
        rot('Arm'+tag,.299+.103*s*sneak-.796*grab+1.05*hide-.061*jump+.031*sway,
            s*(.044-.59*jump+.079*hide-.22*tuck),s*(.121-.433*jump+.194*hide+.07*chest))
        rot('Wrist'+tag,-.227*grab+.13*hide,s*(.07-.222*jump),s*.096*leap)
        rot('Ear'+tag,.033+.124*hide-.395*stare+.241*jump+.199*ear*s,
            s*(.028+.067*sneak+.307*tuck+.304*jump+.449*ear*(1 if s<0 else -.34)+
              (.219 if s<0 else .041)*hide+.035*sin(.353*f+.64*s)),s*(.072+.19*peek))
        rot('Silk'+tag,-.242+.144*sin(.17*f+1.6*s)+.674*jump,
            -.032+.156*s+.082*sin(.203*f+.86*s)-.42*turn+.358*peak(73,4.5),.093*s+.279*see-.237*turn)
        blink=max(peak(v+(.41 if s>0 else 0),1.073) for v in (10,38,54,72,86,121,139))
        joy=(1-blink)*laugh
        conceal=(1-blink-joy)*(.65*peek+.86*peak(33,9))*(1 if s>0 else .33)
        for key,v in [('Joy',joy),('Startle',stare*(1-joy-blink-conceal)),('Conceal',conceal),('Blink',blink)]:
            change('Honey'+tag,key,sat(v))
    tip=beat(48,58,80,103)
    rot('Brush',.041*sin(f*.111)+.083*sneak+.127*turn,
        .298+.076*sin(f*.098)-.218*see+.154*leap-.196*hide-.045*peak(108,5.2),
        .102+.161*cos(f*.081)-.173*see+.934*tip-.07*hide)
    # Bloom is socketed into the white tip. A delayed nod keeps its petals
    # from feeling fused to the tail.
    rot('Blossom',.855+.171*cos(f*.19)-.438*peak(74,4.7),.147+.092*sway,.1-.107*cos(f*.11))
    pieces['Blossom'].scale=(1.239,)*3
    cam.location=(-1.33+1.015*fade(24,112),-8.86+.734*fade(66,139),2.801-.473*fade(26,90))
    aim(cam,(.107-.189*turn,.013,1.075+.121*jump-.057*hide))
def key_performance():
    sc.frame_start=1;sc.frame_end=156;sc.render.fps=24
    for idx,name in [(1,'Listen'),(29,'Admire'),(42,'Twitch'),(54,'Coil'),(62,'Busted'),
                     (72,'Land'),(85,'Hide'),(106,'Smile'),(129,'Peek'),(151,'Nothing here')]:
        sc.timeline_markers.new(name,frame=idx)
    for f in range(1,157):
        perform(f)
        for obj in [*pivots,cam]:
            if obj.name in ('Moonblade','SeedL','SeedR'):continue
            if obj in (cam,root):obj.keyframe_insert('location',frame=f)
            obj.keyframe_insert('rotation_quaternion' if obj.rotation_mode=='QUATERNION' else 'rotation_euler',frame=f)
        for tag in 'LR':
            for shape in list(pieces['Honey'+tag].data.shape_keys.key_blocks)[1:]:
                shape.keyframe_insert('value',frame=f)
    sc.frame_set(106)
def reel():
    key_performance()
    if '--sample' in argv:
        for f in (29,56,62,73,106,131):
            sc.frame_set(f);render('beat-%03d'%f,544,340,5)
        return
    sc.cycles.samples=16
    sc.render.resolution_x=1440;sc.render.resolution_y=900
    sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=.245
    sc.render.image_settings.compression=17
    sc.render.filepath='//frames/aq-'
    sc.render.use_overwrite=True
    # A saved file reopens on the character, lit and ready to play or pose.
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=root
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':continue
            sp=area.spaces.active
            sp.overlay.show_overlays=False
            sp.shading.color_type='VERTEX'
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=12
    sc.cycles.device='CPU'
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'AQue.blend'),compress=True)
    if '--optix' in argv:sc.cycles.device='GPU'
    if '--animate' in argv:
        (out/'frames').mkdir(exist_ok=True)
        sc.render.filepath=str(out/'frames'/'aq-')
        sc.render.use_overwrite=False
        bpy.ops.render.render(animation=True)
if '--play' in argv:reel()
