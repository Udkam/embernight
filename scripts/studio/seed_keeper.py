"""Seed carrier and garden cast, made in Blender for the existing game rig.

First run node scripts/studio/garden-fit.mjs ABSOLUTE_WORK_DIRECTORY.
Run with Blender in factory background mode, --python-exit-code 1, then
--python /absolute/seed_keeper.py -- /absolute/work. Outputs are local.
Add --turn for a 192-frame, 24fps turntable and --proof to sample it.
Opt in to process-local GPU rendering with --optix.
The pruner is drawn from the original game. The portrait uses the CC0
adult head subset declared in ASSET-CREDITS.md.
"""
import json
from math import cos, sin, pi, tau, sqrt, exp, atan2, radians
from pathlib import Path
import sys
from random import Random

import bpy
import numpy as np
from mathutils import Vector as V

work = Path(sys.argv[sys.argv.index('--') + 1])
assert work.is_absolute() and work.is_dir()
portrait_only = '--portrait' in sys.argv
mesh_only = '--mesh-only' in sys.argv
outfit_only = '--outfit' in sys.argv
cast_only = '--cast' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.context.preferences.filepaths.save_version = 0
scene.unit_settings.system = 'METRIC'
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
if '--optix' in sys.argv:
    # Background process only. Never persist a user's device preferences.
    devices=bpy.context.preferences.addons['cycles'].preferences
    devices.refresh_devices()
    assert any(d.type=='OPTIX' for d in devices.devices), 'OptiX unavailable'
    devices.compute_device_type='OPTIX'
    for d in devices.devices:
        d.use=d.type=='OPTIX'
        if d.use:print('Render device',d.name,flush=True)
    scene.cycles.device='GPU'
scene.cycles.samples = 8
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 1
scene.cycles.use_denoising = True
scene.cycles.seed = 217
scene.render.film_transparent = False
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = .25
scene.view_settings.gamma = 1.0
scene.display_settings.display_device = 'sRGB'
scene.world = bpy.data.worlds.new('Soft sky')
if not scene.world.use_nodes: scene.world.use_nodes=True
bg = scene.world.node_tree.nodes['Background']
bg.inputs[0].default_value = (.36,.5,.72,1)
bg.inputs[1].default_value = .49

def pigment(hexcode):
    if not isinstance(hexcode,str):return hexcode
    def lin(x): return (x/12.92 if x < .04045 else ((x + .055)/1.055)**2.4)
    return tuple(lin(int(hexcode[i:i+2],16)/255) for i in (0,2,4))

# Values are authored in sRGB. Vertex Color is linear and the game reads UV0
# as roughness and self-illumination. glTF reverses the V coordinate.
ink, black, cord, sea, jade = '172936','101724','314655','236e70','5ad1af'
red, darkred, coral, gold, wheat = 'd7372b','851b22','ff6740','e6a74c','ffdf88'
cream, shade, chalk = 'ffedcb','e8b683','fff9de'
mat = bpy.data.materials.new("Lacquer | Colour • Roughness • Cold bloom")
if not mat.use_nodes: mat.use_nodes=True
tree = mat.node_tree
principal = tree.nodes.get("Principled BSDF")
vc = tree.nodes.new("ShaderNodeVertexColor")
vc.layer_name = "Paint"
uv = tree.nodes.new("ShaderNodeTexCoord")
split = tree.nodes.new("ShaderNodeSeparateXYZ")
vc.location=(-510,410);uv.location=(-770,-200);split.location=(-440,10)
# Two-scale thread and pigment breakup for the studio material. The game
# shader uses local position and the same roughness weights for its grain.
broad=tree.nodes.new("ShaderNodeTexNoise")
fine=tree.nodes.new("ShaderNodeTexNoise")
tint=tree.nodes.new("ShaderNodeMixRGB")
tint.blend_type='MULTIPLY'
levels=tree.nodes.new("ShaderNodeValToRGB")
bump=tree.nodes.new("ShaderNodeBump")
for node,scale,loc in [(broad,38,(-890,920)),(fine,610,(-890,1400))]:
    node.location=loc
    node.inputs["Scale"].default_value=scale
    node.inputs["Roughness"].default_value=.629
    node.inputs["Detail"].default_value=3.1
    tree.links.new(uv.outputs["Object"],node.inputs["Vector"])
levels.location=(-554,900);bump.location=(-328,1360);tint.location=(-230,660)
levels.color_ramp.elements[0].position=.249
levels.color_ramp.elements[0].color=(.477,.435,.381,1)
levels.color_ramp.elements[1].position=.713
levels.color_ramp.elements[1].color=(1.16,1.12,1.097,1)
tree.links.new(broad.outputs['Fac'],levels.inputs[0])
tree.links.new(levels.outputs[0],tint.inputs[2])
tree.links.new(vc.outputs['Color'],tint.inputs[1])
weave=tree.nodes.new("ShaderNodeMapRange")
weave.location=(-546,692)
weave.inputs[1].default_value=.52
weave.inputs[2].default_value=.81
weave.inputs[3].default_value=.093
weave.inputs[4].default_value=.67
tree.links.new(split.outputs[0],weave.inputs[0])
tree.links.new(weave.outputs[0],tint.inputs[0])
tree.links.new(tint.outputs[0],principal.inputs["Base Color"])
bump.inputs["Distance"].default_value=.00143
bump.inputs["Strength"].default_value=.157
tree.links.new(fine.outputs["Fac"],bump.inputs["Height"])
tree.links.new(bump.outputs["Normal"],principal.inputs["Normal"])
tree.links.new(vc.outputs["Color"],principal.inputs["Emission Color"])
tree.links.new(uv.outputs["UV"],split.inputs[0])
tree.links.new(split.outputs[0],principal.inputs["Roughness"])
tree.links.new(split.outputs[1],principal.inputs["Emission Strength"])

def object_from(name, verts, faces, cols, uv, smooth=True):
    geo=bpy.data.meshes.new(name)
    geo.from_pydata(verts,[],faces)
    if geo.validate(verbose=False):
        raise ValueError("Invalid geometry "+name)
    geo.update()
    obj=bpy.data.objects.new(name,geo)
    scene.collection.objects.link(obj)
    col=geo.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
    geo.color_attributes.active_color=col
    geo.color_attributes.render_color_index=0
    for dest,src in zip(col.data,cols):
        dest.color=(*src,1)
    values=geo.uv_layers.new(name="Glaze")
    for loop in geo.loops:
        values.data[loop.index].uv=uv[loop.vertex_index]
    for face in geo.polygons:
        face.use_smooth=smooth
    geo.materials.append(mat)
    obj.visible_shadow=True
    return obj

Z=V((0,0,1))
Y=V((0,1,0))

class Surface:
    def __init__(self):
        self.v,self.f,self.c,self.uv=[],[],[],[]
    def obj(self,name):
        return object_from(name,self.v,self.f,self.c,self.uv)
    def transform(self,fn):
        self.v=[tuple(fn(V(v))) for v in self.v]
        return self
    def patch(self,u,v,fn,tint,rough=.69,glow=0,flip=False):
        before=None
        for i in range(v+1):
            t=i/v
            ids=[self.point(fn(j/u,t),tint(j/u,t) if callable(tint) else tint,rough,glow) for j in range(u+1)]
            if before:
                for j in range(u):
                    face=(before[j],before[j+1],ids[j+1],ids[j])
                    self.f.append(tuple(reversed(face)) if flip else face)
            before=ids
    def point(self,p,c,r=.5,e=0):
        self.v.append(tuple(p))
        self.uv.append((r,e))
        self.c.append(pigment(c))
        return len(self.v)-1
    def link(self,a,b):
        for j in range(len(a)):
            k=(j+1)%len(a)
            self.f.append((a[j],a[k],b[k],b[j]))
    def loft(self,rings,c,r=.5,e=0):
        prev=None
        for i,row in enumerate(rings):
            indices=[self.point(x,c(i,j) if callable(c) else c,r,e) for j,x in enumerate(row)]
            if prev is not None:self.link(prev,indices)
            else:self.f.append(tuple(reversed(indices)))
            prev=indices
        self.f.append(tuple(indices))
    def oval(self,p,size,c,n=12,m=7,r=.5,e=0,tilt=0,skew=0):
        x,y,z=p
        w,d,h=size
        def pt(a,t):
            u,v=w*cos(a)*cos(t),h*sin(t)
            return (x+u*cos(tilt)-v*sin(tilt),y+d*sin(a)*cos(t)+u*skew,z+v*cos(tilt)+u*sin(tilt))
        rings=[[pt(tau*j/n,pi*((i+.23)/(m-.54)-.5)) for j in range(n)] for i in range(m)]
        self.loft(rings,c,r,e)
    def curl(self,path,c,n=7,r=.58,e=0,flat=1.,guide=Y):
        # Parallel transport keeps sweeps continuous through the hairpin bends.
        rows=[]
        pts=[V(a[:3]) for a in path]
        for i,p in enumerate(pts):
            t=(pts[min(i+1,len(path)-1)]-pts[max(0,i-1)]).normalized()
            u=t.cross(guide)
            if u.length<.01: u=t.cross(Z if abs(t.z)<.9 else Y)
            u.normalize()
            guide=u.cross(t).normalized()
            v=t.cross(u)
            rows.append([p+path[i][3]*(u*cos(tau*j/n)+v*(flat*sin(tau*j/n))) for j in range(n)])
        self.loft(rows,c,r,e)
    def leaf(self,start,end,width,c,vein,flank=.04,guide=Y):
        a,b=V(start),V(end)
        axis=b-a
        side=axis.cross(guide).normalized()
        normal=axis.normalized().cross(side)
        path=[]
        seam=[]
        for t,w in [(0,.07),(.2,.55),(.49,1),(.76,.69),(.94,.19),(1,.022)]:
            p=a+axis*t+normal*(flank*sin(pi*t))
            d=width*w
            path.append([p+side*d,p+normal*d*.37,p-side*d,p-normal*d*.086])
            seam.append((*tuple(p+normal*(d*.37+.002)),.0035*(1-t)+.001))
        self.loft(path,lambda i,j: c[j%len(c)],.57)
        self.curl(seam,vein,4,.31)
    def band(self,x,y,z,w,d,r,c,n=20,thread=5,slant=0):
        tubes=[]
        for i in range(n):
            a=tau*i/n
            tubes.append([((w+r*cos(b))*cos(a)+x,(d+r*cos(b))*sin(a)+y,
                           z+r*sin(b)+slant*cos(a)) for b in [-tau*j/thread for j in range(thread)]])
        rows=[[self.point(p,c,.39) for p in row] for row in tubes]
        for i,row in enumerate(rows):self.link(row,rows[(i+1)%n])


def blend(a,b,t):
    a,b=pigment(a),pigment(b)
    t=max(0,min(1,t))
    return tuple(x+(y-x)*t for x,y in zip(a,b))

def tone(c,s):return tuple(max(0,min(1,v*s)) for v in pigment(c))
def bell(x,y,w,d):return exp(-((x/w)**2+(y/d)**2))
def eased(x):
    t=max(0,min(1,x))
    return t*t*(3-2*t)

def spline(points,n=4):
    out=[]
    for i in range(len(points)-1):
        a,b,c,d=[points[max(0,min(len(points)-1,k))] for k in [i-1,i,i+1,i+2]]
        for j in range(n):
            u=j/n
            out.append(tuple(.5*(2*q+(r-p)*u+(2*p-5*q+4*r-s)*u*u+(3*q-p-3*r+s)*u**3)
                for p,q,r,s in zip(a,b,c,d)))
    return out+[points[-1]]

def line(a,pts,colour,width=.005,n=5,k=3,r=.56,guide=Y,flat=1):
    a.curl(spline([p if len(p)==4 else (*p,width) for p in pts],k),colour,n,r,0,flat,guide)

def remap(x,samples):
    if x<=samples[0][0]:return samples[0][1]
    for (x1,y1),(x2,y2) in zip(samples,samples[1:]):
        if x<=x2:return y1+(x-x1)/(x2-x1)*(y2-y1)
    return samples[-1][1]

def portrait_shape(p):
    # Head space is Z-up. Correct the whole profile from glabella to
    # chin before matching individual features. No sliding lip surfaces.
    x,y,h=p
    d=-y
    u=abs(x)
    sign=-1 if x<0 else 1
    f=eased((d-.592)/.452)
    rim=bell(u-.301,h-5.792,.244,.177)*f
    projection=bell(u-.338,h-5.55,.31,.24)*f
    # Widen the palpebral fissure towards the lateral canthus. The
    # medial corner and both inset ocular shells share this transform.
    x+=sign*(.357*(u-.158)*rim+.012*projection)
    h+=rim*(.265*(h-5.789)-.022*(u-.279))+.0044*x*f
    # The face relaxes at the corners. The upper lip stays ahead of the
    # lower in profile, with a soft plane running to the chin pad.
    h+=.003*bell(u-.221,h-5.164,.105,.1)*f+.004*bell(u-.393,h-5.949,.18,.092)*x*f
    x*=1-.041*bell(h-4.959,d-1.,.221,.47)+.031*bell(h-5.187,d-.934,.319,.414)
    d+=.024*projection-.009*bell(u,h-5.492,.076,.067)*f+.012*bell(u,h-5.434,.134,.073)*f
    d+=.029*bell(u-.121,h-5.396,.052,.054)*f+.011*bell(u-.345,h-5.946,.186,.093)*f
    d+=.014*bell(u,h-5.621,.104,.173)*f
    d-=.038*bell(u,h-5.252,.173,.107)*f+.042*bell(u,h-4.942,.221,.146)*f
    d+=.008*bell(u,h-5.092,.153,.069)*f
    d+=.011*bell(u,h-5.009,.19,.066)*f
    h-=.016*bell(u,h-5.287,.165,.081)*f
    h+=.007*bell(u-.147,h-5.122,.107,.105)*f
    x*=1.+.058*bell(u-.139,h-5.412,.099,.083)*f
    d+=.0051*sin(5*x+2*h)*f
    return x,-d,h

def transform_head(p):
    x,y,h=p
    # Lift the base of the skull away from the throat. Keep the long,
    # diagonal line of the sternomastoid out of the jaw silhouette.
    neck=(1.-eased((h-4.54)/.621))*(1.-eased((-y-.55)/.413))
    nape=(1.-eased((h-4.54)/.717))
    x*=1-.162*neck
    d=-y-.039*neck+.012*nape
    return V((x*.149,(.465-.038*neck-d)*.151,1.717+.15*(h-4.46)))

def survey(x,y,h):
    # Measured frontal landmarks in the 1254px courier colour plate.
    # The vertex colours are sampled before export. Cycles keeps the
    # continuous coordinates for close-ups. Avoid sampling the background
    # at the silhouette or projecting the face onto the ears and throat.
    bridge=remap(h,[(4.46,628),(4.795,631),(5.055,639),(5.172,640),
        (5.415,639),(5.79,633),(6.131,630),(6.506,628)])
    v=remap(h,[(4.42,1235),(4.79,1099),(4.92,1029),(5.01,972),(5.061,940),(5.095,926),
        (5.153,892),(5.178,884),(5.23,860),(5.274,842),(5.324,809),(5.365,781),
        (5.392,763),(5.443,731),(5.578,653),(5.703,582),(5.748,556),
        (5.789,532),(5.829,508),(5.97,438),(6.134,352),(6.293,246),(6.49,119),(6.79,5)])
    u=abs(x)
    # Foreshorten across the cheek, then widen to match the brow tail.
    span=remap(h,[(4.79,527),(4.93,537),(5.162,555),(5.392,549),(5.706,556),
         (5.789,568),(5.99,574),(6.16,573),(6.498,544)])
    px=x*span+bridge+(2 if x>0 else -2)*bell(u-.278,h-5.786,.151,.104)
    uva=(px/1254,1-v/1254)
    weight=eased((-y-.607)/.392)*eased((h-4.777)/.185)
    weight*=1-eased((u-.492)/.151)
    weight*=1-eased((h-6.307)/.117)
    if u>.657 and .085<-y<.606 and h<5.91:
        # A separate projection across the helix. Position along the
        # side of the skull now follows depth rather than horizontal X.
        ear=1 if x>0 else -1
        along=remap(-y,[(.085,427),(.311,441),(.452,398),(.597,372)])
        uva=((627+ear*along)/1254,1.-(777-(h-5.302)*494)/1254)
        weight=.647*eased((u-.657)/.072)*eased((5.864-h)/.121)
        weight*=eased((.606+y)/.122)*eased((-y-.085)/.069)*eased((h-5.018)/.16)
    return uva,weight

plate=bpy.data.images.load(str(Path(__file__).resolve().parents[2]/'src'/'game'/'ebb'/'carrier-albedo.png'))
plate.name='Face study | neutral daylight'
assert tuple(plate.size)==(1254,1254)
plate.pack()
pixels=np.empty(len(plate.pixels),dtype=np.float32)
plate.pixels.foreach_get(pixels)
pixels=pixels.reshape((1254,1254,4))

def plate_color(uv):
    u,v=uv
    y=max(0,min(1253,round(v*1254-.5)))
    x=max(0,min(1253,round(u*1254-.5)))
    return tuple(float(t) for t in pixels[y,x,:3])

def portrait_surface(eye=False):
    skin=bpy.data.materials.new('Wet cornea | lower waterline' if eye else 'Skin | thin vermilion')
    if not skin.use_nodes:skin.use_nodes=True
    g=skin.node_tree
    base=g.nodes.get('Principled BSDF')
    def node(t,x,y):
        n=g.nodes.new('ShaderNode'+t)
        n.location=(x,y)
        return n
    def link(a,slot,b,port):g.links.new(a.outputs[slot],b.inputs[port])
    chart=node('UVMap',-1250,760);chart.uv_map='Portrait'
    image=node('TexImage',-1010,780);image.image=plate;image.extension='EXTEND'
    link(chart,'UV',image,'Vector')
    falloff=node('VertexColor',-714,509);falloff.layer_name='PortraitMix'
    skin_dye=node('MixRGB',-381,760)
    link(falloff,'Alpha',skin_dye,0)
    link(falloff,'Color',skin_dye,1)
    link(image,'Color',skin_dye,2)
    color=node('HueSaturation',-164,694)
    color.inputs['Value'].default_value=1.178 if eye else 1.101
    color.inputs['Saturation'].default_value=1.05 if eye else 1.012
    link(skin_dye,0,color,'Color');link(color,0,base,'Base Color')
    base.inputs['Roughness'].default_value=.238 if eye else .537
    base.inputs['IOR'].default_value=1.382 if eye else 1.414
    base.inputs['Specular IOR Level'].default_value=.192 if eye else .267
    if eye:
        base.inputs['Coat Weight'].default_value=.067
        base.inputs['Coat Roughness'].default_value=.137
    else:
        base.inputs['Subsurface Weight'].default_value=.261
        base.inputs['Subsurface Scale'].default_value=.0027
        base.inputs['Subsurface Radius'].default_value=(1,.417,.267)
        uv=node('TexCoord',-1265,-95)
        minute=node('TexNoise',-1021,-74);minute.inputs['Scale'].default_value=1520
        minute.inputs['Detail'].default_value=2.7
        link(uv,'Object',minute,'Vector')
        marbled=node('TexNoise',-1200,69)
        marbled.inputs['Scale'].default_value=213
        marbled.inputs['Detail'].default_value=3.72
        link(uv,'Object',marbled,'Vector')
        wash=node('MixRGB',-430,113)
        wash.blend_type='MULTIPLY'
        wash.inputs[0].default_value=.293
        link(falloff,'Color',wash,1)
        link(marbled,'Fac',wash,2)
        link(wash,0,skin_dye,1)
        pores=node('Bump',-475,-76)
        pores.inputs['Strength'].default_value=.103
        pores.inputs['Distance'].default_value=.00011
        link(minute,'Fac',pores,'Height');link(pores,'Normal',base,'Normal')
        grade=node('MapRange',-773,-102)
        grade.inputs[3].default_value=.401;grade.inputs[4].default_value=.594
        link(minute,'Fac',grade,0);link(grade,0,base,'Roughness')
    return skin

dermis=portrait_surface()
vitreous=portrait_surface(True)

class Portrait(Surface):
    def __init__(self,eye=False):
        super().__init__()
        self.eye=eye
        self.chart=[];self.fade=[]
    def add(self,p,local=None):
        x,y,h=p
        u=abs(x)
        uv,bias=survey(x,y,h)
        if self.eye:
            # Account for the corneal arc. Both pupils look down the
            # same sightline, without dragging the eyelid edges with them.
            cx=800 if x>0 else 466
            dx=x-((.311 if x>0 else -.303)+.002)
            uv=((cx+dx*536)/1254,1-(526.-(h-5.792)*542)/1254)
            bias=1.
        if local:
            uv=local
            bias=1.
        self.chart.append(uv)
        tone0=blend('8f5749','c79577',eased((h-4.39)/.48))
        grain=sin(137*x+54*h)+.38*cos(292*y-128*h)
        tone0=blend(tone0,'a77766',.16*(1.-eased((h-4.67)/.71))+.163*bell(u-.612,h-5.36,.13,.34))
        tone0=tone(tone0,1+.017*grain)
        if h<5.47:
            tone0=blend(tone0,'a0573e',.263*bell(u-.373,h-4.95,.083,.413))
        tone0=blend(tone0,'b06548',.34*bell(u-.725,h-5.58,.107,.284))
        self.fade.append((*tone0,bias))
        c=blend(tone0,plate_color(uv),bias)
        return self.point(p,c,.21 if self.eye else .532)
    def obj(self,name):
        obj=super().obj(name)
        geo=obj.data
        geo.materials[0]=vitreous if self.eye else dermis
        coords=geo.uv_layers.new(name='Portrait')
        for loop in geo.loops:coords.data[loop.index].uv=self.chart[loop.vertex_index]
        weights=geo.color_attributes.new(name='PortraitMix',type='FLOAT_COLOR',domain='POINT')
        for item,source in zip(weights.data,self.fade):item.color=source
        geo.uv_layers.active_index=0
        geo.uv_layers[0].active_render=True
        geo.color_attributes.active_color=geo.color_attributes['Paint']
        geo.color_attributes.render_color_index=0
        return obj

def sculpt():
    a=Portrait()
    for row in Path(__file__).with_name('carrier-face.obj').read_text(encoding='utf-8').splitlines():
        if row.startswith('v '):
            a.add(portrait_shape(tuple(map(float,row.split()[1:]))))
        elif row.startswith('f '):
            a.f.append(tuple(int(v)-1 for v in row.split()[1:]))
    # Continue the actual bottom ring under the clothes. Moving only
    # the vertices of this ring used to leave stretched facets.
    edges={}
    for f in a.f:
        for i,q in enumerate(f):
            edge=tuple(sorted((q,f[i-1])))
            edges[edge]=edges.get(edge,0)+1
    ring={j for e,count in edges.items() if count==1 for j in e}
    assert len(ring)==50
    prior={q:q for q in ring}
    for i in range(1,6):
        current={}
        for q in sorted(ring):
            x,y,h=a.v[q];t=i/5
            current[q]=a.add((x*(1.-.129*t),y*(1-.117*t)-.121*t,h-t*.78))
        for (u,v),n in edges.items():
            if n!=1:continue
            f=(prior[u],prior[v],current[v],current[u])
            x,y,h=a.v[u];x2,y2,_=a.v[v]
            if x*(y2-y)-(y+.28)*(x2-x)>0:f=tuple(reversed(f))
            a.f.append(f)
        prior=current
    return a.transform(transform_head)

socket=[4280,4281,4286,4285,4284,4283,4282,4305,4304,4303,4307,4294,4302,
        4301,4300,4298,4296,4295,4306,4290,4289,4288,4293,4291,4292,4297,4299,4287]

def ocular():
    # An inset corneal cap meets the 28-point internal eyelid loop. Fit
    # both boundaries before sampling iris colour. The apex stays under
    # the upper fold, which casts its own shadow as the head turns.
    verts=[tuple(map(float,row.split()[1:])) for row in
        Path(__file__).with_name('carrier-face.obj').read_text(encoding='utf-8').splitlines() if row.startswith('v ')]
    a=Portrait(True)
    for side in [-1,1]:
        edge=[V(portrait_shape((side*verts[i][0],*verts[i][1:]))) for i in socket]
        apex=V((side*.296,-1.268,5.788))
        center=a.add(apex)
        for i in range(1,13):
            t=i/12
            row=[]
            for e in edge:
                p=e.lerp(apex,1-t)
                p.y=apex.y+(e.y-apex.y)*(t*t)+.008*t*t
                p.y+=.115*(e.x-apex.x)*side*t*(1.-t)
                p.z-=(apex.z-e.z)*.128*t*t
                p.x+=(e.x-apex.x)*.034*t*t
                row.append(a.add(p))
            if side==1:row.reverse()
            if i==1:
                for j in range(len(row)):a.f.append((center,row[j-1],row[j]))
            else:a.link(row,last)
            last=row
    return a.transform(transform_head)

def accents():
    a=Surface()
    rng=Random(38)
    for s in [-1,1]:
        def path(pts):return [(*portrait_shape((s*x,-y,h)),w) for x,y,h,w in pts]
        # Upper lashes emerge from the lid. They taper and curve back
        # above the socket instead of outlining both lids with wire.
        upper=[(.165,1.238,5.764,.00042),(.207,1.257,5.812,.0024),(.263,1.272,5.83,.0031),
            (.309,1.262,5.829,.0038),(.346,1.244,5.821,.0037),(.373,1.223,5.811,.0037),
            (.386,1.206,5.798,.0026),(.405,1.192,5.8,.00033)]
        line(a,path(upper),'412620',n=4,k=4)
        for j,(x,d,h,_) in enumerate(spline(upper,4)[6:-3]):
            w=.035+rng.random()*.012
            root=(x,d,h,.00183+rng.random()*.0006)
            line(a,path([root,(x+.007+.00046*j,d+w*.573,h+.007,.00118),
                 (x+.011+.000856*j,d+w,h+.019+rng.random()*.016,.00012)]),
                 ['35221e','39251e','22181b'][j%3],n=3,k=2)
        line(a,path([(.19,1.236,5.747,.0007),(.248,1.246,5.747,.0016),(.301,1.245,5.746,.0015),
            (.343,1.234,5.756,.0014),(.375,1.211,5.778,.00043)]),'c68870',n=4,k=3,r=.191)
        # The ear studs are fixed to the lobes. Two parts hang below.
        a.oval((s*.704,-.486,5.325),(.037,.044,.047),gold,11,7,.26)
        line(a,[(s*.704,-.486,5.303,.006),(s*.714,-.492,5.21,.006),(s*.719,-.493,5.102,.004)],gold,n=5)
        a.oval((s*.719,-.493,5.161),(.033,.038,.071),'1e817a',10,6,.274)
        a.oval((s*.719,-.494,5.087),(.017,.017,.019),wheat,8,5,.3)
    return a.transform(transform_head)

def form_lids(obj,group,pivot=(0,0,0)):
    # Blink is a real shape key. Model the arch from the eye's inside
    # corner to its outside corner and let the top lid pass over the
    # cornea. Both eyelashes are carried by their own lid.
    skin=group in ('PaintedFace','Skin')
    if skin:
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active=obj
        smooth=obj.modifiers.new('Round the malar plane','SUBSURF')
        smooth.levels=1
        bpy.ops.object.modifier_apply(modifier=smooth.name)
    obj.shape_key_add(name='Basis',from_mix=False)
    shut=obj.shape_key_add(name='Blink',from_mix=False)
    for vertex in shut.data:
        X,Y,H=vertex.co+V(pivot)
        x=abs(X)/.149
        h=(H-1.717)/.15+4.46
        d=.465-Y/.151
        if not (.103<x<.565 and 5.582<h<6.022 and d>1.073):continue
        arch=eased((x-.135)/.046)*(1.-eased((x-.448)/.046))
        upper=remap(x,[(.157,5.761),(.178,5.768),(.197,5.797),(.234,5.819),
                       (.279,5.83),(.331,5.832),(.376,5.834),(.401,5.826),
                       (.424,5.818),(.442,5.812),(.453,5.801),(.496,5.791)])
        lower=remap(x,[(.157,5.751),(.19,5.748),(.264,5.745),(.327,5.744),
                       (.375,5.745),(.404,5.748),(.425,5.764),(.443,5.78),(.455,5.799)])
        seam=5.754+.021*eased((x-.275)/.168)+.004*eased((.22-x)/.041)
        if group=='Corneas':
            vertex.co.y+=.0045*arch
            vertex.co.z+=(seam-h)*.15*.994
            continue
        high=h>(lower+upper)*.5
        if high:
            slope=(1.-eased((h-upper-.013)/.132)) if skin else 1.
            fall=(min(upper+.014,h)-seam+.004)*arch*slope
            if not skin:fall=(h-seam+.002)*arch
        else:
            slope=1.-eased((lower-h-.011)/.079)
            fall=(max(lower-.013,h)-seam-.003)*arch*slope
        vertex.co.z-=.15*fall
        bulge=max(0,1.275-.099*((x-.284)/.21)**2-d)
        vertex.co.y-=.151*(.002+bulge)*slope*arch
    return shut

class Locks(Surface):
    def __init__(self):
        super().__init__()
        self.directions={}
    def obj(self,name):
        obj=super().obj(name)
        geo=obj.data
        coords=geo.uv_layers.new(name='Hair flow')
        for loop in geo.loops:
            coords.data[loop.index].uv=self.directions.get(loop.vertex_index,(0,1))
        geo.uv_layers.active_index=0
        geo.uv_layers[0].active_render=True
        return obj

def hair_finish():
    # The studio renders use fibres following the same guides as the
    # game locks. Curves stay in the .blend, outside the game export.
    strands=[]
    for code in ('181618','261e1c','332622','4a3328','574235','241e1d'):
        m=bpy.data.materials.new('Silk hair '+code)
        if not m.use_nodes:m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value=(*pigment(code),1)
        p.inputs['Roughness'].default_value=.537
        p.inputs['Anisotropic'].default_value=.521
        p.inputs['Specular IOR Level'].default_value=.299
        strands.append(m)
    return strands

strands=[]
def fibres(parent,offset=(0,0,0)):
    data=bpy.data.curves.new('Combed hair | studio strands','CURVE')
    data.dimensions='3D';data.fill_mode='FULL'
    data.bevel_depth=.000226;data.bevel_resolution=0
    data.resolution_u=1;data.use_fill_caps=False
    obj=bpy.data.objects.new('Chignon | brush hairs',data)
    scene.collection.objects.link(obj)
    obj.parent=parent
    obj.location=V(offset)
    obj.visible_shadow=False
    for mat0 in hair_finish():data.materials.append(mat0)
    for points,r,shade in strands:
        spine=data.splines.new('POLY')
        spine.points.add(len(points)-1)
        spine.material_index=shade
        for i,(p,u) in enumerate(zip(spine.points,points)):
            p.co=(*transform_head(u),1)
            v=i/(len(points)-1)
            p.radius=r*min(1,.159+v*7,.089+(1.-v)*5.4)
    return obj

def hair():
    a=Locks()
    jet='241c1a';dark='151214';chestnut='2d211f'
    colours=[dark,jet,'261d1b','191719',jet,'1c1616',chestnut,'34251e']
    rng=Random(7413)
    strands.clear()
    def brush(path,thick=.71,ink=None):
        strands.append((path,thick,ink if ink!=None else rng.choice([0,0,1,1,1,2,2,3,5,5])))
    def comb(path,w,sun=False,count=24,flat=.34,guide=Y,paint=None):
        # The root, belly and tips share a transported tangent frame.
        # Asymmetric taper, drift and individual strand lengths break up
        # the profile. Thickness is deliberately small at the forehead.
        path=[V(p) for p in path]
        frames=[];rings=[];n=len(path)
        prev=guide.copy()
        for i,p in enumerate(path):
            u=i/(n-1)
            t=(path[min(n-1,i+1)]-path[max(0,i-1)]).normalized()
            side=t.cross(prev)
            if side.length<.01:side=t.cross(Z)
            side.normalize()
            prev=side.cross(t).normalized()
            width=w*(.024+sin(u*pi)**.652)*(1.107-.319*u)
            frames.append((p,side*width,prev*width*flat))
            rings.append([p+width*(side*cos(q)+flat*prev*sin(q)) for q in [-j*tau/6 for j in range(6)]])
        dye=paint or rng.choice(colours)
        # Fine flyaways are kept by the Cycles groom only. Subpixel dark
        # triangles flicker across the cheek at gameplay resolution.
        if w>=.008:
            start=len(a.v)
            a.loft(rings,dye,.638)
            # Store a continuous across/along coordinate on both halves.
            # Keep the offset independent of the studio fibre RNG.
            phase=.038*sin(start*1.734)
            for i in range(n):
                for j in range(6):
                    a.directions[start+6*i+j]=(.55+.379*cos(j*tau/6)+phase,1.-i/(n-1))
        for k in range(count):
            spread=rng.uniform(-1.218,1.218)
            side0=1 if rng.random()>.29 else -1
            seed=rng.random()*tau
            rough=w*rng.uniform(.018,.15)
            fine=k%9==1
            if fine:rough+=rng.uniform(.012,.05)
            pts=[]
            for j,(p,across,out) in enumerate(frames):
                t=j/(n-1)
                height=sqrt(max(.05,1.-min(1.,spread**2)))
                drift=rough*sin(t*pi)*sin(5*t+seed)
                point=p+across*(spread+.129*sin(5*t+seed))+out*side0*(height+.24)
                point+=V((cos(seed+6*t),sin(t*7.4+seed),sin(seed+t*4.1)))*drift
                if fine:point+=V((cos(seed),sin(seed),.34*sin(seed*3.1)))*rough*t*t
                pts.append(point)
            brush(pts,rng.uniform(.527,1.08),rng.choice([2,2,3,4,5]) if sun and k%6==0 else None)
    # A shaved root is fitted to the actual cranium. The hairline rises at
    # the temple, dips in front of the ear and opens out over the helix.
    from mathutils.bvhtree import BVHTree
    cage=sculpt()
    base=[(x/.149,y/.151-.465,(h-1.717)/.15+4.46) for x,y,h in cage.v]
    skull=BVHTree.FromPolygons(base,cage.f)
    # Crown guides sweep from the hairline to the binding. Only the
    # root follows the source surface exactly. Smooth guide arcs bypass
    # small changes in the source topology behind the ears.
    centre=V((0,-.432,5.824))
    def scalp(q,t,offset=0):
        angle=abs((q+pi)%tau-pi)
        start=remap(angle,[(0,.598),(.243,.62),(.591,.513),(.908,.348),
            (1.1,.11),(1.196,-.043),(1.273,.071),(1.63,.10),(1.881,-.13),
            (2.224,-.527),(2.874,-.749),(pi,-.86)])
        start+=.026*sin(7.97*q)+.016*sin(21.4*q)+.014*cos(37*q)
        phi=start+(.5*pi-.012-start)*t
        ray=V((.706*cos(phi)*sin(q),-.919*cos(phi)*cos(q),.968*sin(phi)))
        skin=skull.ray_cast(centre,ray.normalized(),2.)[0] if t<.197 else None
        w=(1.-eased((angle-1.163)/.216))*(1.-eased((t-.023)/.154))
        raw=centre+ray
        if skin!=None:raw=raw.lerp(skin,w)
        swell=.044+.064*min(1.,t*2.62)+.017*sin(q*6.1+t*5.23)+.009*sin(14*q-t*7)
        swell-=.083*(1.-eased(t/.16))
        if angle>1.24:swell+=.038*eased((angle-1.24)/.52)
        if angle>2.201:swell+=.071*(1-eased(t/.42))
        raw.z-=.059*t**3
        return raw+(offset+swell)*ray.normalized()
    lines=100
    a.loft([[scalp(tau*j/lines,i/16,-.027) for j in range(lines)] for i in range(17)],
        lambda i,j:'191619' if j%4 else '1d1818',.794)
    def brushed(q,u,flow=0,lift=0):
        s=1 if q>-.06 else -1
        bend=.983-.548*eased((abs(q)-1.57)/1.32)
        # A broken parting. The temple guides lift before running back.
        theta=q+s*bend*(.35*sin(pi*u*.789)+.56+abs(.748*sin(q)))*u
        theta+=(.046*sin(u*6.1+q*7.1)+flow)*sin(pi*u)
        v=.97*u+.028*sin(pi*u*2.13)*cos(7*q)
        p=scalp(theta,v,.027+.012*cos(q*4.38+7.*u)*sin(u*pi)+lift)
        p.y+=.546*max(0.,u)**2.411
        p.z-=.114*u**3
        return p
    for i in range(74):
        q=tau*(i+rng.uniform(-.32,.32))/74
        q=(q+pi)%tau-pi
        guide=[brushed(q,j/16) for j in range(17)]
        comb(guide,.053+rng.random()*.043,True,28,.207,(guide[2]-centre).normalized())
    # Additional strands vary the part, lift, falloff and highlights.
    # They do not inflate the portable game geometry.
    for i in range(120):
        angle=tau*i/120-pi
        flow=rng.uniform(-.041,.047)
        height0=rng.uniform(.001,.046)
        for k in range(44):
            q=angle+rng.uniform(-.051,.051)
            start=rng.uniform(-.044,.028)
            lift=height0+rng.uniform(.008,.032)
            dz=rng.uniform(.002,.018)
            phase=tau*rng.random()
            curl=flow+rng.uniform(-.014,.014)
            pts=[]
            for j in range(19):
                t=j/18
                u=start+(1.-start)*t
                offset=lift*min(1.,t*8)+dz*sin(9*t+phase)
                p=brushed(q,u,curl,offset)
                pts.append(p)
            brush(pts,rng.uniform(.421,.851))
    # A tilted loop of hair, tied behind the crown.
    knot=V((-.087,.234,6.882))
    a.oval(knot,(.393,.414,.381),'20191a',22,11,.653,0,-.216)
    for i in range(17):
        theta=tau*i/17
        pts=[]
        drift=rng.random()
        for k in range(21):
            t=k/20
            phi=-1.283+t*(3.147+.42*drift)
            q=theta-1.41*t+.217*sin(t*5.73+theta)
            dist=.447+.075*sin(3*theta+2*t)+.028*sin(5.27*t+.44*i)
            p=V((cos(phi)*cos(q)*dist,cos(phi)*sin(q)*dist*.98,.421*sin(phi)))
            p.x-=.091*sin(phi);p.z+=.037*sin(theta*3+t*5)
            pts.append(knot+p)
        comb(pts,.088+.084*drift,True,116,.256,(pts[3]-knot).normalized())
    # The central part is made of staggered, overlapping sweeps.
    for s in [-1,1]:
        for k in range(7):
            i=(k+rng.uniform(-.28,.28))/6
            def P(x,y,z):return (s*x-.03,y,z+.04*s*(1-i))
            pts=[P(.011+.027*i,-1.161+.28*i,6.416+.221*i),
                P(.172+.071*i,-1.269+.176*i,6.481+.163*i),
                P(.399+.04*i,-1.179+.204*i,6.407+.212*i),
                P(.573+.051*i,-1.031+.211*i,6.188+.339*i),
                P(.684-.013*i,-.81+.302*i,6.014+.324*i),
                P(.737-.085*i,-.501+.283*i,5.992+.371*i),
                P(.693-.226*i,-.209+.296*i,6.068+.421*i),
                P(.504-.14*i,.061+.313*i,6.332+.292*i),P(.139,.14,6.709)]
            comb(spline(pts,3),.067+.029*i,True,76,.171,V((.44*s,-.84,.25)))
        def loose(pts,w,density=22):
            comb(spline([(x*s,y,z) for x,y,z in pts],4),w,True,density,.357,V((s*.36,-.86,.17)))
        loose([(.084-.074*s,-1.243,6.417),(.297-.053*s,-1.258,6.459),
            (.514,-1.16,6.322),(.587+.042*s,-1.133,6.026),(.612,-1.141,5.824),
            (.552+.027*s,-1.132,5.54+.051*s),(.568+.027*s,-1.041,5.303+.051*s),
            (.543+.033*s,-1.075,5.231+.113*s)],.019,49)
        loose([(.387,-1.046,6.407),(.614,-.911,6.128),(.69,-.771,5.897),
            (.668,-.7,5.68),(.719,-.65,5.501),(.668,-.748,5.333)],.024,40)
        loose([(.566,.038,6.158),(.66,.029,5.856),(.607,.114,5.558),(.471,.082,5.13),
            (.536,.107,4.885),(.489,.27,4.746)],.016,37)
        for k in range(5):
            i=k/4
            pts=[(.287+.245*i,-1.131+.111*i,6.421-.161*i),
                 (.59+.104*i,-1.106+.176*i,6.147-.193*i),
                 (.62+.089*i+.028*s*sin(k),-1.091+.205*i,5.869-.189*i),
                 (.616+.098*i+.038*s*sin(k+1.15),-1.177+.248*i,5.621-.303*i),
                 (.591+.116*i+.065*s*sin(k+2.03),-1.157+.265*i,5.45-.303*i+.101*cos(k))]
            loose(pts,.0027+.00187*cos(k*4),8)
    # Comb over the part in a loose ridge. Fine, offset strands do
    # the work at the hairline instead of blades with square-cut tips.
    for i in [-4.8,-2.17,-.51,1.72,4.33]:
        x=i*.045-.045
        side=1 if i>=0 else -1
        pts=[(x*.63,-1.093,6.408-.009*abs(i)),
             (x*1.11,-1.186+.006*abs(i),6.576-.014*abs(i)),
             (x*1.56+.043*side,-.941,6.717-.014*abs(i)),
             (x*1.31+.053*side,-.496,6.841-.018*abs(i)),
             (x*1.083,-.233,6.836-.011*abs(i)),
             (x*.721,.172,6.791)]
        comb(spline(pts,4),.082,True,121,.129,V((.08,-.268,.761)))
    for j in range(242):
        s=1 if j%2 else -1
        t=.007+.081*rng.random()
        x1=rng.uniform(.001,.119)
        x2=rng.uniform(.198,.318)
        x3=rng.uniform(.397,.56)
        path=[(x1*s-.047,-1.191,6.336+rng.random()*.089),
          (x2*s-.036,-1.256-t*.91,6.411+t*.67),
          (x3*s-.041,-1.179-t*.396,6.296+t),
          (.612*s,-.976,6.144+.07*s)]
        brush([V(v) for v in spline(path,5)],.416+rng.random()*.405)
    # Fine detached flyaways at the hairline. Only the groom needs them.
    for j in range(196):
        q=rng.uniform(-pi,pi)
        length=rng.uniform(.149,.579)
        start=rng.uniform(-.016,.32)
        loop=rng.uniform(.017,.111)
        drift=rng.uniform(-.189,.186)
        pts=[scalp(q+drift*t,start+length*t,loop*sin(t*pi)+.017) for t in [k/12 for k in range(13)]]
        brush(pts,.455+.314*rng.random())
    for turn in range(2):
        def tie(u,t):
            v=(t-.5)*(.229+.051*sin(4*pi*u))
            q=u*tau
            r=.568+.038*sin(3*q+.383)+.018*sin(4*t*pi+4*q)+.031*turn-.016*t
            return (-.063+r*cos(q),.201+r*sin(q),6.644+.069*sin(q+.371)+v+.024*cos(q*4)+.077*turn)
        a.patch(43,7,tie,lambda u,t:blend('831e1a','c34829',.39+.187*cos(9*u*pi)+.289*sin(5*t*pi+23*u)),.839)
        a.curl([(*tie(i/42,.996),.0087) for i in range(43)],'d95330',4,.767)
    for s in [-1,1]:
        def tail(u,t):
            pts=[(-.431,.167,6.802),(-.589,.367,6.706),(-.767,.509,6.471+.051*s),
                 (-.679,.593,6.141),(-.728+.104*s,.699,5.868+.161*s),
                 (-.937+.127*s,.819,5.568+.135*s),(-1.138+.166*s,.829,5.461+.177*s)]
            x,y,z=spline(pts,4)[round(t*24)]
            a=t*3.086+s*1.217
            r=(u-.5)*(.233-.154*t*t+.047*sin(t*11))
            return x+r*cos(a),y+r*sin(a)+.023*sin(11*t+u*tau),z+r*sin(t*6+.81)+.094*t**9*abs(u-.5)
        a.patch(6,24,tail,lambda u,t:blend('6c1413',red,.61+.31*cos(7*u+9*t+.81*s)),.859)
        a.curl([(*tail(.0,i/24),.0096*(1.-i/27)) for i in range(25)],'d64d2d',4,.757)
    line(a,[(-.733,.03,6.582,.012),(.268,-.08,6.731,.025),(.72,-.175,6.836,.03),(.875,-.222,6.906,.012)],gold,n=7)
    for i in range(3):
        theta=(i-1)*.81+.56
        o=V((.703,-.175,6.839));u=V((cos(theta),-.1,sin(theta)));v=V((-sin(theta),-.27,cos(theta)))
        end=o+u*.177
        line(a,[(*o,.013),(*end,.008)],gold,n=5)
        def gingko(x,t):
            q=(x-.5)*1.89
            length=(.274+.02*sin(19*q)-.066*exp(-140*q*q))*(.012+.988*t)
            p=end+(u*cos(q)+v*sin(q))*length
            p.y+=t*.016*cos(11*q)+t*t*.027
            return tuple(p)
        a.patch(12,3,gingko,lambda x,t:blend('186153','8aac62',t**1.51),.4)
        a.curl([(*gingko(j/14,1),.006) for j in range(15)],wheat,4,.32)
        for j in range(1,6):
            a.curl([(*gingko(j/6,t*.333),.004) for t in range(4)],gold,3,.31)
    a.oval((.697,-.193,6.828),(.059,.047,.057),wheat,10,6,.25)
    return a.transform(transform_head)

# Garments are cut over the hip, shoulder and knee positions of the carrier.
# A closed fluted section describes wrapped cloth. Open panels have separate
# selvedges; the copper and ginkgo embroidery are geometry on the same folds.
linen, flax, beige = 'f4e3bd','d4b285','977253'
vermilion, river, pine, night = 'bd2b21','247773','164445','24303d'
leather, metal, gilt = '573323','9d5728','d99b4d'
skin, tan = 'eab087','bc704c'

def pleat(a,rows,base,n=34,k=9,phase=0,rough=.82):
    rings=[]
    for i,(z,x,y,w,h,depth) in enumerate(rows):
        t=i/(len(rows)-1)
        def vertex(q):
            ridge=sin(k*q+phase+.69*sin(t*4.58)+t*2)
            f=1+depth*(ridge+.43*sin(2*k*q-2*t+phase)+.31*sin(5*q+.91))
            return (x+w*cos(q)*f,y+h*sin(q)*f,z+depth*.043*cos(q*3+phase+5*t))
        rings.append([vertex(j*tau/n) for j in range(n)])
    def pigment_at(i,j):
        q=j*tau/n
        t=i/(len(rows)-1)
        c=base(t,q) if callable(base) else base
        return tone(c,.908+.07*sin(q*k+phase+1.7*t)+.046*sin(q*(k*2+1)-3*t))
    a.loft(rings,pigment_at,rough)

def braid(a,fn,col,radius=.0022,n=18,steps=4):
    a.curl([(*fn(i/n),radius) for i in range(n+1)],col,steps,.44)

def ginkgo(a,fn,x,y,l,sign):
    # A small applied gold-leaf print. Uneven veins run to the outer rim.
    def at(u,v):
        q=(u-.5)*2.199+.441*sign
        span=l*(.97+.079*sin(q*9)-.19*exp(-q*q*52))*(.03+.97*v)
        return fn(x+sin(q)*span,y-cos(q)*span)
    a.patch(10,3,at,lambda u,v:blend('a95d22','e3ae5a',v),.37)
    for j in range(7):
        braid(a,lambda v:at(j/6,v),wheat,.00078,4,3)
    braid(a,lambda u:at(u,1),'f1c782',.0012,11,4)

def tunic():
    a=Surface()
    # Stand collar and layered front wrap.
    pleat(a,[(.994,0,.017,.174,.122,.022),(1.148,0,.008,.179,.143,.058),
        (1.219,0,.014,.196,.144,.125),(1.25,0,.019,.183,.137,.083),
        (1.263,0,.008,.19,.154,.087),(1.32,0,.004,.182,.146,.079),
        (1.401,0,-.023,.194,.163,.048),(1.445,0,-.025,.216,.165,.046),
        (1.532,0,-.015,.228,.148,.052),(1.566,0,.012,.246,.138,.037),
        (1.601,0,.017,.203,.114,.027),(1.661,0,.004,.112,.107,.014)],
        lambda t,q:blend('c39c70',linen,.22+.64*sin(pi*t)),44,11)
    # Linen folds buckle diagonally from the rolled belt to shoulder.
    for s in [-1,1]:
        path=[(.085*s,.029,1.721,.022),(.097*s,-.081,1.667,.031),(.065*s,-.141,1.574,.036),
            (.021*s,-.189,1.518-.013*s,.039),(-.066*s,-.193,1.406,.044),(-.144*s,-.109,1.237,.027)]
        if s<0:path=path[:4]
        line(a,[(x,y-.006,z,r*1.15) for x,y,z,r in path],flax,n=8,k=4,flat=.306)
        line(a,[(x,y-.012,z,r) for x,y,z,r in path],linen,n=7,k=4,flat=.31)
        line(a,[(x+s*.018,y-.028,z,.0027) for x,y,z,r in path],beige,n=4,k=4)
    for i in range(4):
        z=1.238+i*.02
        line(a,[(-.133,-.109,z,.006),(-.075,-.152,z+.025,.009),
                (.032,-.163,z+.044,.007),(.157,-.124,z+.122,.001)],flax,n=5,k=3,flat=.53)
    # Shadow skirt and overlapping riding panels, open at the front.
    pleat(a,[(.773,0,.029,.278,.173,.019),(.864,0,.018,.273,.164,.021),
             (1.037,0,0,.201,.139,.022),(1.185,0,.002,.147,.125,.035)],
             lambda t,q:blend('94704d',flax,.297+.73*sin(t*2.56)),50,12)
    for j,(start,stop,drop,col) in enumerate([(-.074,3.519,.517,'d6b78c'),(3.057,5.427,.496,'e9ce9f'),
             (-1.684,.29,.424,'ead3a8'),(3.387,4.778,.538,'f4debb'),(4.467,5.024,.46,'f0d5ae')]):
        def panel(u,v):
            q=start+(stop-start)*u+.11*(1-v)-.113*v*v
            fold=.019*sin(12*q+.961*j+.69*v)+.01*sin(23*q+1.581*j+v**2)
            hem=1.197-drop+.047*sin(q*3.29+j)-.067*u+.054*sin(6*q+.37)
            z=1.123+(hem-1.123)*v
            r=.179+.157*eased(1.64*v)+.009*j*eased(v*4)+fold*(.026+v)
            return (r*cos(q),(.142+.087*eased(1.19*v)+.0082*j*eased(v*3)+.604*fold*v)*sin(q)+v*.046,z)
        a.patch(7+int((stop-start)*10),9,panel,lambda u,v:tone(col,.854+.115*sin(12*(start+(stop-start)*u)+.96*j+v)+.136*v),flip=True)
        for k in [0,1]:
            braid(a,lambda t:panel(k,t),flax,.0037,12)
        braid(a,lambda t:panel(t,1),'eed2a0',.0031,19)
    # Wound silk sash, brass fillet, belt knot and porcelain seed vial.
    pleat(a,[(1.083,0,.0,.224,.197,.019),(1.114,0,0,.218,.186,.053),
           (1.131,0,0,.224,.186,.052),(1.153,0,0,.205,.182,.059),
           (1.168,0,0,.213,.186,.052),(1.205,0,0,.211,.177,.039),
           (1.212,0,0,.198,.167,.014)],lambda t,q:blend(pine,river,t*.7),44,8)
    a.band(0,0,1.118,.225,.197,.012,leather,32,6,.027)
    a.band(0,0,1.13,.224,.196,.008,gilt,32,5,.027)
    a.band(0,0,1.195,.217,.184,.004,'63ab91',32,5,-.014)
    for i in range(2):
        path=[(.104,-.174,1.147,.037),(.129,-.212,1.076,.051),(.132,.0-.256,.965,.046),
             (.166+i*.044,-.285,.781-.066*i,.054),(.144+i*.059,-.279,.568-.092*i,.047),
             (.169+i*.051,-.263,.481-.087*i,.037)]
        line(a,path,'256868' if i else '134446',n=8,k=3,flat=.26)
        line(a,[(x-r*.907,y-.006,z,.0027) for x,y,z,r in path],gilt,n=4,k=3)
    line(a,[(.113+.046*cos(q),-.194,1.136+.052*sin(q),.008) for q in [k*tau/16 for k in range(17)]],gilt,k=1)
    a.oval((.106,-.203,1.143),(.021,.014,.018),wheat,9,5,.3)
    line(a,[(.13,-.188,1.151),(.223,-.19,1.087),(.273,-.156,1.033)],gilt,.005)
    a.oval((.276,-.156,.962),(.065,.047,.078),cream,16,9,.37)
    a.oval((.276,-.156,1.024),(.026,.026,.042),chalk,11,6,.34)
    a.band(.276,-.156,1.04,.027,.026,.009,gilt,13)
    a.oval((.276,-.156,1.057),(.02,.02,.012),metal,9,5,.31)
    for d in (-1,1):
        line(a,[(.278,-.204,.937),(.282+.012*d,-.204,.965),(.279+.032*d,-.192,.984)],river,.0026,n=4)
    return a
def cape():
    a=Surface()
    # Shoulder fan draped from the clasp, longer at the back. Details derive
    # from the same surface function as the garment itself (no flat decals).
    def shell(q,t,offset=0):
        front=max(0,-sin(q))**2
        back=max(0,sin(q))
        crease=sin(12*q+.52*t+.29*sin(4*q))*.012+sin(20*q+1.73*t)*.006
        length=.358-.193*front+.085*back+.052*cos(q)*sin(q+.71)
        f=eased(t*.879)
        h=1.709-.066*front*(1-t)**2-length*f+.012*cos(q*3+.138)*sin(t*pi)+.009*sin(8*q+.344)*t*t+.02*back
        w=.122+.304*(1-(1-t)**2)+.035*t*t
        d=.119+.134*(1-(1-t)**2.26)+.044*t*back
        z=(.493+.685*t)*(crease+.004*cos(6*q-t))+offset
        return ((w+z)*cos(q),sin(q)*(d+z)+.017*back,h)
    def dye(u,t):
        q=u*tau
        colour=blend('6d1519',vermilion,eased(t*2.5))
        return tone(colour,.84+.147*sin(12*q+.52*t)+.091*sin(20*q+t)+.11*sin(3*q)+.055*t)
    a.patch(86,13,lambda x,t:shell(tau*x,t),dye,rough=.875,flip=True)
    for t,c,r in [(1,'781419',.0067),(.971,'dc6740',.0025),(.944,'c76a36',.0014)]:
        braid(a,lambda u:shell(tau*u,t,.004),c,r,78)
    # A soft lined hood, rolled towards the outer shoulder. Its folded
    # edge returns to the inside of the garment all the way round.
    def linen(u,t):
        q=tau*u
        front=max(0,-sin(q))
        z=1.633+.143*t-.124*front**3+.019*sin(q)+.013*cos(q)
        return (.137-.03*t)*cos(q),.017+(.134-.025*t+.028*front)*sin(q),z
    a.patch(49,6,linen,lambda u,t:blend('a1754f','f8d9ac',.224+.776*t),.817)
    braid(a,lambda u:linen(u,.997),'fce3bf',.00275,46)
    def drape(q,t):
        front=max(0.,-sin(q))**2
        back=max(0.,sin(q))
        tilt=.021*cos(q+.617)
        furrow=.012*sin(14*t+3*q+.41*sin(3*q))+.008*cos(7*q-5*t)
        flap=eased(t)
        width=.156+.17*t+.021*sin(t*pi)+furrow
        depth=.128+.142*t+.011*back+.017*sin(t*pi)+.593*furrow
        z=1.763+.044*back-.069*front+.011*front*(1-t)+tilt-(.154-.059*front)*flap
        z+=.019*sin(9*t+3.34*sin(q+.157))+.014*sin(q*4.0+1.72*t)
        # The outer third follows the same cutting line as the underlying
        # cape. This keeps the border out of the shoulder as it rounds
        # the front. Leave the inner folds loose around the neck.
        e=.053+(.337+.157*front+.045*back+.037*cos(5*q))*t+.009*sin(6*q-t)
        X,Y,H=shell(q,e,.007*t)
        match=eased((t-.094)/.7)
        x=(1-match)*width*cos(q)+match*X
        y=(1-match)*(.003+depth*sin(q))+match*Y
        gap=H+.013+.007*(1-t)-z
        z+=(gap+sqrt(gap*gap+.000088))*.5
        return (x,y,z)
    def satin(x,t):
        q=x*tau
        r=.433+.221*cos(14*t+3*q)+.108*sin(7*q-5*t)+.09*cos(13*q-t)
        return blend('731218','ca4023',r)
    a.patch(96,21,lambda x,t:drape(x*tau,t),satin,.935,flip=True)
    for j,c in [(0,'952015'),(.098,'ae2519'),(.998,'70171a')]:
        braid(a,lambda x:drape(tau*x,j),c,.0056 if j==0 else .0024,77)
    def turned_hem(u,t):
        a,b,z=drape(u*tau,1)
        return a*(1-.026*t),b*(1-.033*t),z-.009*t
    a.patch(82,3,turned_hem,lambda u,t:blend('731718','47181a',t),.94,flip=True)
    def lining(u,t):
        q=u*tau
        return V(drape(q,0)).lerp(V(linen(u,.872)),t)+V((0,0,.015*sin(pi*t)))
    a.patch(72,6,lining,lambda u,t:blend('95171a','431419',t),.914)
    for s in [-1,1]:
        def sel(u,t):return shell((-1.116+.866*u) if s==1 else pi+1.115-.866*u,t,.008)
        braid(a,lambda z:sel(.419,z*.316+.462),gilt,.0022,11)
        for j in range(3):
            end=[(.198,.643),(.49,.526),(.749,.641)][j]
            braid(a,lambda v:sel(.422+v*(end[0]-.422),.792+(end[1]-.792)*v),gilt,.0019,7,3)
            ginkgo(a,sel,*end,.147 if j==1 else .122,j-1)
    for i in range(2):
        z=1.634-.058*i
        y=-.239-.012*i
        for s in [-1,1]:
            a.oval((s*.065,y,z-.008*s),(.019,.012,.021),metal,10,6,.25)
            a.oval((s*.065,y-.01,z-.008*s),(.013,.007,.013),wheat,8,5,.31)
        line(a,[(-.065,y-.017,z+.008),(.012,y-.02,z),(.066,y-.017,z-.009)],gilt,.0065,n=6)
    # Back lap split around the basket and pleated into two broad tapered tails.
    for s in [-1,1]:
        def skirt(u,t):
            warp=t*t
            border=(.021+.023*sin(27*u))*warp
            z=1.469-t*(.953+.109*s)+(.137*sin(pi*u+.33)+.086*u)*warp+border
            x=s*(-.018+u*(.333+.102*t)-.018*t+.041*sin(5*t+u))-.053*warp
            y=.152+.161*t-.039*u+.21*warp+.021*cos(12*u-.74*t)+.014*sin(7*u+2*t)
            return (x,y,z)
        a.patch(25,14,skirt,lambda u,v:tone(blend('8a191f','b52421',v),.821+.173*sin(12*u-.79*v)+.093*cos(7*u)),flip=s>0)
        for u in [0,.961,1]:
            braid(a,lambda t:skirt(u,t), 'db7649' if u==.961 else darkred,.0026,15)
        def stamp(u,t):
            x,y,z=skirt(u,t)
            return x,y+.009,z
        for u,v in [(.416,.745),(.705,.651),(.777,.778)]:
            ginkgo(a,lambda x,t:stamp(.61+(x-.61)*1.8,t),u,v,.061,.066)
        braid(a,lambda t:stamp(.252+.466*t,.858-.219*t),gilt,.002,12)
    return a

def leg(s):
    a=Surface()
    def rows(data):
        return [(h,s*x,y,w,d,r) for h,x,y,w,d,r in data]
    pleat(a,rows([(.405,.158,-.043,.076,.066,.041),(.453,.159,-.047,.082,.08,.09),
        (.49,.159,-.035,.101,.09,.16),(.513,.159,-.033,.104,.111,.124),
        (.558,.159,-.029,.097,.09,.068),(.581,.163,-.016,.117,.115,.117),
        (.653,.158,-.009,.103,.107,.064),(.806,.139,.009,.112,.121,.036),
        (.911,.124,.012,.107,.122,.035),(.993,.112,.014,.082,.109,.032),
        (1.043,.122,.024,.094,.09,.024)]),lambda t,q:blend('172331','354453',.46+.32*t+.134*sin(q*4+3*t)),26,7,s)
    for n in range(3):
        line(a,[(s*.232,.064,.577+.032*n,.009),(s*.243,-.031,.594+.058*n,.016),
                (s*.193,-.124,.556+.068*n,.014),(s*.139,-.131,.518+.073*n,.002)],'293944',n=5)
    return a

def boot(s):
    a=Surface();x=s*.159
    pleat(a,[(.088,x,-.029,.062,.066,.033),(.152,x,-.019,.076,.08,.045),
             (.199,x,-.028,.071,.066,.053),(.293,x,-.03,.078,.075,.027),
             (.339,x,-.028,.087,.089,.044),(.406,x,-.042,.085,.081,.027),
             (.446,x,-.046,.089,.082,.076),(.483,x,-.041,.087,.081,.054),
             (.498,x,-.044,.077,.069,.056)],lambda t,q:blend('201c23','3a3030',.25+t*.42),20,6)
    for sign in [-1,1]:
        points=[]
        for j in range(45):
            v=j/44;q=sign*(v*9.17+.546)+.24
            radius=remap(v,[(0,.074),(.134,.081),(.27,.073),(.56,.081),(.71,.093),(1,.091)])+.0007*sign
            points.append((x+radius*cos(q),-.023-.02*v+radius*sin(q),.108+.331*v))
        line(a,points,'805033' if sign==1 else '714028',.012,n=6,k=1,flat=.63,guide=Z)
        line(a,[(u,v,w+.01) for u,v,w in points],gilt,.0019,n=3,k=1,guide=Z)
    for h in [.119,.426,.464]:
        a.band(x,-.044 if h>.3 else -.026,h,.088 if h>.3 else .073,.086 if h>.3 else .076,.008,leather,17,5,.011*s)
    # Slightly upturned stitched slipper. Keep the heel 5 mm above the plane.
    def sole(q,z,w,d,up=0):
        sc=1+.133*max(0,-sin(q))**2
        return x+cos(q)*w*sc,-.076+d*sin(q),z+up*max(0,-sin(q))**4
    for data,col in [
        ([(.005,.076,.137,.012),(.013,.086,.156,.013),(.034,.086,.155,.014)],'332124'),
        ([(.027,.086,.155,.018),(.04,.087,.155,.019)],'b07840'),
        ([(.037,.085,.154,.018),(.067,.084,.151,.028),(.079,.081,.139,.023),
          (.108,.075,.108,.014),(.132,.067,.076,.008),(.174,.063,.056,0)],'342c2c')]:
        def shoe(q,h,w,d,up):
            u,v,k=sole(q,h,w,d,up)
            return u,v+.052*eased((h-.075)/.067),k
        a.loft([[shoe(j*tau/22,*row) for j in range(22)] for row in data],col,.72)
    braid(a,lambda q:sole(tau*q,.041,.087,.153,.02),'ddb77b',.0023,28)
    line(a,[(x-.078,-.143,.069),(x-.041,-.146,.091),(x,-.157,.099),(x+.04,-.146,.091),(x+.079,-.143,.069)],'a46637',.005,n=4)
    return a

def arm(s):
    a=Surface()
    def section(data):return [(z,x*s,y,w,d,k) for z,x,y,w,d,k in data]
    pleat(a,section([(1.228,.318,-.082,.067,.076,.028),(1.261,.316,-.077,.09,.087,.049),
        (1.291,.307,-.055,.104,.108,.079),(1.327,.295,-.038,.088,.084,.068),
        (1.36,.29,-.033,.096,.101,.072),(1.397,.293,-.029,.088,.091,.069),
        (1.448,.268,-.026,.097,.112,.069),(1.555,.232,-.018,.093,.092,.038),
        (1.609,.219,-.003,.063,.069,.022)]),lambda t,q:blend('b68c65',linen,.68+.17*sin(q*2+11*t)),22,6,s)
    for i in range(2):
        a.band(s*.313,-.066,1.264+.026*i,.091+.011*i,.09+.012*i,.0066,
               'd1ac79' if i==0 else 'efdbb6',19,4,.016*s)
    pleat(a,section([(1.158,.329,-.118,.055,.056,.014),(1.247,.321,-.079,.064,.066,.021),
                    (1.285,.317,-.065,.066,.07,.009)]),skin,18,4,rough=.57)
    pleat(a,section([(1.017,.343,-.196,.047,.052,.057),(1.062,.341,-.171,.049,.054,.061),
         (1.139,.333,-.132,.056,.061,.036),(1.186,.322,-.114,.061,.066,.037)]),night,16,5,rough=.73)
    for j in range(6):
        k=j/5
        a.band(s*(.342-.02*k),-.192+.077*k,1.035+.146*k,.051+.012*k,.056+.012*k,
          .008,gilt if j in (0,5) else leather,14,5,.013*(j%2-.5))
    # Broad metacarpal arch, a distinct web of the thumb and three
    # progressively shorter phalanges. The long finger leads at rest.
    def hand_vertex(q,row):
        x,y,h,w,d,rake=row
        return s*(x+w*cos(q)+.23*d*sin(q)),y+d*sin(q),h+rake*sin(q)
    palm=[(.355,-.213,.955,.014,.041,.011),(.356,-.212,.971,.027,.054,.01),
          (.349,-.209,.994,.038,.057,.007),(.344,-.206,1.016,.04,.049,.004),
          (.342,-.197,1.047,.041,.044,.005),(.342,-.188,1.065,.045,.046,.003)]
    if s>0:palm=[(x+.014*(1-eased((h-.956)/.069)),y,h,w,d,r) for x,y,h,w,d,r in palm]
    a.loft([[hand_vertex(q*tau/20,row) for q in range(20)] for row in palm],
           lambda i,j:blend(tan,skin,.51+.30*sin(j*pi/10+.916)+.13*(i%2)),.59)
    def digit(points,c):
        curve=spline(points,3)
        def flush(i,j):
            t=i/(len(curve)-1)
            return blend(c,'b66651',.27*bell(t-.87,0,.17,1)+.103*cos(t*18))
        a.curl(curve,flush,10,.598,0,.932)
    for j in range(4):
        knuckle=[.983,.975,.979,.991][j]
        y=[-.253,-.226,-.202,-.179][j]
        r=[.0128,.0134,.012,.0106][j]
        if s>0:
            points=[(.372,y,knuckle+.022,r*1.13),(.387,y-.004,.979+.004*j,r*1.065),
                    (.393-.001*j,y-.006,.949+.002*j,r*1.026),
                    (.378-.001*j,y-.006,.922+.003*j,r*.91),
                    (.353,y-.002,.913+.002*j,r*.943),(.331,y,.919+.002*j,r*.837),
                    (.322,y,.932,r*.693),(.321,y,.938,r*.292)]
        else:
            x=.349+.006*j
            length=[.108,.117,.104,.084][j]
            points=[]
            for t,bend,spread,radius in [(-.18,.003,-.002,1.18),(.01,.011,.002,1.04),
                (.29,.009,.008,.914),(.456,.006,.011,1.),(.706,-.002,.011,.809),
                (.781,-.007,.009,.837),(.929,-.018,.007,.702),(.986,-.023,.005,.562),(1.,-.025,.004,.27)]:
                points.append((-x-bend+.005*j*t,y+(j-1.45)*spread-.009*t,
                               knuckle-length*t,r*radius))
            xi,yi,zi,_=points[-3]
            a.oval((xi-r*.553,yi-.002,zi+.005),(.0027,.0068,.0095),'f6c3aa',8,5,.35,tilt=.62)
        digit(points,blend(tan,skin,.81))
    if s<0:
        digit([(-.341,-.222,1.017,.029),(-.333,-.247,.998,.027),(-.313,-.262,.975,.02),
               (-.299,-.277,.956,.015),(-.295,-.282,.94,.013),(-.298,-.283,.932,.005)],skin)
        a.oval((-.301,-.294,.946),(.008,.003,.009),'f1bca0',9,5,.36,tilt=.24)
    else:
        digit([(.342,-.228,1.019,.027),(.33,-.258,1.014,.026),(.31,-.271,.998,.019),
               (.299,-.26,.974,.016),(.299,-.244,.956,.014),(.307,-.233,.948,.006)],skin)
    return a

def satchel():
    a=Surface()
    def centre(t):return V((-.035-.036*t,.302+.028*t,1.087+.433*t))
    def cane(q,t,d=0):
        c=centre(t)
        return c+V(((.152+.065*t+d)*cos(q),(.103+.056*t+d)*sin(q),.019*cos(q)+.008*sin(3*q)))
    a.loft([[cane(j*tau/32,t) for j in range(32)] for t in [0,.5,1]],'593222',.785)
    # Broad warp is crimped in and out through the weft. Fine highlights
    # follow the direction of split cane and never cross the dark seams.
    for i in range(22):
        q=tau*i/22
        def warp(u,t):
            return cane(q+(u-.5)*.258,t,.008+.008*sin(13*pi*t+i*pi))
        a.patch(2,26,warp,lambda u,t:tone('b8793a' if i%3 else 'dba05d',.72+.212*u+.116*cos(28*t)),.8)
    for j in range(13):
        def weft(u,t):
            return cane(u*tau,(j+.055+.89*t)/13,.009+.007*cos(11*tau*u+j*pi+pi))
        a.patch(66,2,weft,lambda u,t:tone(['d68c44','c17b39','bc7335','e5a961'][j%4],.72+.126*sin(11*tau*u+j*pi)+.226*sin(pi*t)),.64)
    for t,w,c in [(.008,.014,'724420'),(.051,.008,gilt),(.89,.012,'603225'),(.933,.012,gilt),(.997,.019,'ce8f49')]:
        braid(a,lambda j:cane(j*tau,t,.011),c,w,29,6)
    for j in range(14):
        q=tau*(j+.33)/14
        p=cane(q,.951,.006)
        line(a,[(*tuple(p+V((cos(q)*d,sin(q)*d,z))),.006) for z,d in [(-.027,.018),(.006,.025),(.041,.017),(.036,-.021),(-.015,-.023)]],wheat,n=4,k=2)
    # Two adjustable straps and brass toggles. One load tie crosses the rear.
    for s in [-1,1]:
        path=[(.133*s,.397,1.151,.017),(.19*s,.259,1.326,.024),(.141*s,.187,1.518,.022),
            (.154*s,.033,1.643,.017),(.143*s,-.114,1.592,.018),(.15*s,-.167,1.442,.019),
            (.147*s,-.122,1.283,.016),(.182*s,.034,1.177,.019),(.141*s,.267,1.122,.023)]
        line(a,path,leather,n=7,k=4)
        line(a,[(x+.012*s,y-.017,z+.012,.003) for x,y,z,r in path],gilt,n=4,k=4)
        a.oval((s*.154,-.183,1.477),(.018,.012,.028),metal,9,5,.28)
    rng=Random(1717)
    for j in range(25):
        q=2.4*j
        l=sqrt((j+.5)/25)
        p=centre(1)+V((.161*l*cos(q),.11*l*sin(q),-.025))
        stem=V((.088*l*cos(q),.074*l*sin(q),rng.uniform(.104,.259)))
        tip=p+stem
        a.curl([(*p,.0042),(*tuple(p+stem*.51+V((.006,0,.022))),.0031),(*tip,.0023)],'997134',4,.82)
        a.oval(tip,(.013,.012,.017),[gilt,'f2c569','db7e26'][j%3],7,5,.73,.028,.27)
        for k in range(2):
            mid=p+stem*(.537+k*.236)+V((.005,0,.015-k*.009));q+=2.44
            end=mid+V((.041*cos(q),.041*sin(q),.043))
            a.curl([(*mid,.003),(*end,.0018)],'a97b31',4,.86)
            a.oval(end,(.008,.008,.013),[wheat,'d49534'][k],6,4,.79)
            a.leaf(mid,end+V((.015*cos(q),.018*sin(q),-.016)),.0085,
                   ['917634','a08c36','958537','d6a53a'],'e4c979',.008,Z)
        for k in range(5):
            b=tau*k/5+q
            def husk(u,t):
                width=(u-.5)*(.002+.021*sin(pi*t))
                f=.002+.02*t+.011*sin(pi*t)
                return tip+V((cos(b)*f+sin(b)*width,sin(b)*f-cos(b)*width,.026*t*t-.01))
            a.patch(2,4,husk,lambda u,t:blend('8c5017','edb734' if k%2==0 else 'ffda6d',t),.8)
    return a

def dao():
    # The spine, the silver cutting edge and the three contact samples in
    # moonblade-trail.js use the same local frame at the right wrist.
    a=Surface()
    a.curl([(0,.23,0,.028),(0,-.215,0,.0285)],leather,10,guide=Z)
    for i in range(16):
        q=.211-i*.0266
        line(a,[(.03*cos(u),q+.008*sin(u*2),.03*sin(u)) for u in [j*tau/10 for j in range(11)]],
             gilt if i in (0,14,15) else '372631',.0047,n=4,k=1,guide=Y)
    a.oval((0,.236,.003),(.048,.027,.051),gilt,12,6,.26)
    a.oval((0,.256,.005),(.026,.019,.028),sea,10,5,.34)
    a.oval((0,-.218,0),(.097,.032,.119),metal,16,6,.23)
    a.oval((0,-.239,0),(.089,.026,.11),gilt,14,6,.25)
    a.oval((0,-.258,0),(.056,.041,.081),pine,12,6,.3)
    curve=[(.266,.041,.138),(.362,-.023,.128),(.59,-.104,.127),(.734,-.123,.128),
           (.907,-.104,.134),(1.161,-.038,.141),(1.328,.059,.141),(1.514,.187,.14),(1.683,.354,.116),(1.801,.498,.003)]
    pts=spline(curve,3)
    rows=[]
    for d,z,w in pts:
        rows.append([(u,-d,z-w*t) for u,t in [(0,0),(.014,.186),(.021,.28),(.018,.89),(.008,1),(-.011,1),(-.018,.89),(-.021,.28),(-.014,.186)]])
    a.loft(rows,lambda i,j:[chalk,'cde6e2','88b7be','304e60',ink,ink,'2f5161','8aabb0','b6dedc'][j],.247,.123)
    for s in [-1,1]:
        for j in range(3):
            h=.39+j*.087
            a.oval((s*.022,-h,-.105-.035*j),(.003,.025,.014),gilt,8,4,.25)
        a.curl([(.021*s,-d,z-.352*w,.0036) for d,z,w in pts],'f6bf65',4,.25,.018)
        a.curl([(0,-d,z,.004) for d,z,w in pts],'cef8e7',4,.18,.32)
    return a

def streamer(s):
    a=Surface()
    def ribbon(u,t):
        w=(.049-.02*t)*sin(2.17*t+1.133)+.043
        x=s*(.175+.159*t+.049*sin(5.146*t+s))-.16*t*t+(u-.5)*w
        y=.185+.333*t+.033*sin(3.22*t+s)+.028*u
        z=1.49-t*(.954+s*.147)+.05*cos(s+.85)*sin(5*t)+.068*t**5*abs(u-.18)
        return x,y,z
    a.patch(5,17,ribbon,lambda u,t:tone(blend('8c1c21','da4127',t),.95-.19*cos(u*7.7+.7*t)))
    for u in (0,.917):braid(a,lambda t:ribbon(u,t),gilt if u else darkred,.002,17)
    return a

def build_actor():
    pieces=[]
    def tailored(point):
        x,y,h=point
        # The vertical rhythm is set by the shoulder, pelvis and sole,
        # not a global scale on the skeleton. Cuffs, joints and cloth
        # share a fitting function, so the boot contact stays at 5 mm.
        high=eased((h-1.284)/.369)
        belt=bell(h-1.151,0,.143,1.)
        h+=.049*eased((h-.515)/.436)*(1.-eased((h-1.119)/.403))
        return V((x*(.839-.038*belt+.161*high),y*(.928-.054*belt+.072*high),h))
    def joint(name,parent,loc,scale=(1,1,1)):
        loc=tailored(loc)
        obj=group(name,parent)
        obj.location=V(loc)-(V(parent['_pivot']) if parent else V((0,0,0)))
        obj.scale=scale
        obj['_pivot']=list(loc)
        return obj
    def shape(name,geo,anchor,local=False):
        if not local:
            if anchor.name!='Visor':geo.transform(tailored)
            centre=V(anchor['_pivot'])
            scale=anchor.scale
            geo.transform(lambda p:((p.x-centre.x)/scale.x,(p.y-centre.y)/scale.y,(p.z-centre.z)/scale.z))
        obj=geo.obj(name)
        obj.parent=anchor
        if name in ('PaintedFace','Corneas','LashesAndDrops'):
            form_lids(obj,name,anchor['_pivot'])
        obj.data.calc_loop_triangles()
        pieces.append(obj)
    hero=joint('Pilgrim',None,(0,0,0))
    trunk=joint('Mantle',hero,(0,0,.973))
    shape('LinenWrap',tunic(),trunk)
    shape('RedCowl',cape(),trunk)
    shape('SeedBasket',satchel(),trunk)
    neck=joint('Visor',trunk,(0,-.004,1.713))
    shape('PaintedFace',sculpt(),neck)
    shape('Corneas',ocular(),neck)
    shape('LashesAndDrops',accents(),neck)
    shape('GinkgoPin',hair(),neck)
    for side,s in [('L',-1),('R',1)]:
        elbow=joint('Arm'+side,trunk,(s*.235,-.021,1.549))
        shape('LinenSleeve'+side,arm(s),elbow)
        if s==1:
            grip=joint('Moonblade',elbow,(.341,-.216,.959))
            shape('TemperedEdge',dao(),grip,True)
        leg_joint=joint('Thigh'+side,hero,(s*.136,-.004,.964))
        shape('Breeches'+side,leg(s),leg_joint)
        # Preserve the game's contact measurement in the joint's local
        # coordinates. Mesh scale and pivot live on separate objects.
        knee=joint('Shin'+side,leg_joint,(s*.159,-.043,.478),(1,1,1.25))
        shape('BoundBoot'+side,boot(s),knee)
        silk=joint('Silk'+side,trunk,(s*.155,.135,1.521))
        shape('Fold'+side,streamer(s),silk)
    bpy.context.view_layer.update()
    for obj in [hero,*hero.children_recursive]:
        if '_pivot' in obj:del obj['_pivot']
    print('KIT',len(pieces),'meshes',sum(len(o.data.loop_triangles) for o in pieces),'triangles',flush=True)
    return hero

def export(hero):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in [hero,*hero.children_recursive]:obj.select_set(True)
    bpy.context.view_layer.objects.active=hero
    result=bpy.ops.export_scene.gltf(filepath=str(work/'carrier.glb'),export_format='GLB',
         use_selection=True,export_yup=True,export_apply=False,export_materials='NONE',export_morph=True,export_morph_normal=False,
         export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE',
         export_all_vertex_colors=True,export_active_vertex_color_when_no_material=True,export_animations=False)
    assert 'FINISHED' in result

def light_rig():
    def look(obj,dest):
        obj.rotation_euler=(V(dest)-obj.location).to_track_quat('-Z','Y').to_euler()
    def softbox(pos,energy,size,color,name):
        data=bpy.data.lights.new(name,'AREA')
        data.shape='DISK';data.size=size;data.energy=energy;data.color=color;data.use_shadow=True
        src=bpy.data.objects.new(name,data);scene.collection.objects.link(src)
        src.location=pos;look(src,(0,0,1.5))
    softbox((-3.5,-4.8,5.8),362,4.31,(1,.884,.731),'Apricot light')
    softbox((3.7,-2,3.9),132,4.5,(.564,.781,1),'Sky bounce')
    softbox((1.1,3.5,4.8),574,3.1,(.742,.973,1),'Verdigris rim')
    softbox((-3.45,1.2,3.8),242,2.3,(1,.669,.421),'Low sun')
    floor=bpy.data.materials.new('Ink ground')
    if not floor.use_nodes:floor.use_nodes=True
    floor.node_tree.nodes.get("Principled BSDF").inputs['Base Color'].default_value=(.012,.029,.035,1)
    floor.node_tree.nodes.get("Principled BSDF").inputs['Roughness'].default_value=.96
    bpy.ops.mesh.primitive_plane_add(size=440,location=(0,0,0))
    plane=bpy.context.object;plane.name='Ground';plane.data.materials.append(floor)
    # The ground must not turn into a straight horizon behind the portrait.
    bpy.ops.mesh.primitive_plane_add(size=70,location=(0,3.71,12.0),rotation=(pi/2,0,0))
    plane=bpy.context.object;plane.name='Wall';plane.data.materials.append(floor)
    camera=bpy.data.cameras.new('Orthographic study')
    cam=bpy.data.objects.new('Studio',camera);scene.collection.objects.link(cam)
    scene.camera=cam;camera.type='ORTHO';camera.clip_start=.01;camera.clip_end=500
    def place(target,scale,yaw=0,tilt=.099):
        cam.location=V(target)+13*V((sin(yaw)*cos(tilt),-cos(yaw)*cos(tilt),sin(tilt)))
        look(cam,target)
        camera.ortho_scale=scale
    return place

def render(name,w,h,samples=7):
    scene.cycles.samples=samples
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.render.filepath=str(work/(name+'.png'))
    bpy.ops.render.render(write_still=True)

def group(name,parent=None):
    obj=bpy.data.objects.new(name,None)
    scene.collection.objects.link(obj)
    if parent:obj.parent=parent
    return obj

def closeup():
    pivot=group('Face')
    for buf,name in [(sculpt(),'Skin'),(ocular(),'Corneas'),(accents(),'Features'),(hair(),'Chignon')]:
        a=buf.obj(name)
        a.parent=pivot
        if name!='Chignon':
            key=form_lids(a,name)
            if '--blink' in sys.argv:key.value=1
        if name=='Skin':
            mod=a.modifiers.new('Skin | curvature','SUBSURF')
            mod.levels=1;mod.render_levels=1
    if '--clay' not in sys.argv:fibres(pivot)
    for s in [-1,1]:
        stand=group('View')
        stand.location.x=.423*s
        stand.rotation_euler.z=.691 if s>0 else -1.53
        for obj in pivot.children:
            copy=obj.copy();scene.collection.objects.link(copy);copy.parent=stand
    place=light_rig();place((0,-.043,1.954),1.247,0,.021)
    if '--clay' in sys.argv:
        clay=bpy.data.materials.new('Grey clay')
        if not clay.use_nodes:clay.use_nodes=True
        sh=clay.node_tree.nodes.get("Principled BSDF")
        sh.inputs['Base Color'].default_value=(.412,.39,.351,1)
        sh.inputs['Roughness'].default_value=.659
        for obj in scene.objects:
            if obj.type!='MESH' or not obj.parent:continue
            obj.hide_render=obj.name.startswith(('Chignon','Features'))
            obj.data.materials[0]=clay
        place((0,-.064,1.902),1.247,0,.046)
        render('skull',1640,485,7)
    else:render('blink' if '--blink' in sys.argv else 'portrait',1840,662,10)

def isolate(root,x,angle):
    stand=group(root.name+'.view')
    stand.location.x=x
    stand.rotation_euler.z=angle
    bpy.context.view_layer.update()
    for child in root.children_recursive:
        if child.type not in ('MESH','CURVE'):continue
        cp=child.copy()
        cp.parent=stand
        scene.collection.objects.link(cp)
        cp.matrix_basis=root.matrix_world.inverted() @ child.matrix_world
    return stand

def clear_view(anchor):
    for child in list(anchor.children):bpy.data.objects.remove(child,do_unlink=True)
    bpy.data.objects.remove(anchor,do_unlink=True)
def show(root,visible):
    for obj in root.children_recursive:
        obj.hide_render=not visible
        obj.hide_set(not visible)

def art_review(hero):
    # Put the blade into a relaxed diagonal, without changing the export.
    parts={q.name:q for q in hero.children_recursive}
    fibres(parts['Visor'],(0,.004,-1.713))
    mod=parts['PaintedFace'].modifiers.new('Close portrait','SUBSURF')
    mod.levels=1;mod.render_levels=1
    blade=parts['Moonblade']
    blade.rotation_euler=(radians(33.5),radians(-6),radians(9))
    parts['ArmL'].rotation_euler.y=.043
    parts['ArmR'].rotation_euler.y=-.058
    parts['Visor'].rotation_euler.z=-.141
    place=light_rig()
    if '--turn' in sys.argv:
        # Rotate the model, not the plate or camera. The head remains in
        # the same pose while the soft boxes rake across both profiles.
        parts['Visor'].rotation_euler=(-.047,0,-.141)
        scene.render.use_persistent_data=True
        place((0,-.055,1.895),.744,0,.018)
        frames=[0,48,96,144] if '--proof' in sys.argv else range(192)
        turn=work/'bearing'
        turn.mkdir(exist_ok=True)
        for i in frames:
            hero.rotation_euler.z=.141+1.546*sin(tau*i/192)
            render('bearing/face_%04d'%i,1080,1080,12)
        return
    hero.rotation_euler.z=.094
    hero.location.x=-2.199
    side=isolate(hero,.257,-.93)
    back=isolate(hero,2.11,pi-.189)
    place((0,0,1.099),6.09,0,.076)
    if not cast_only and '--focus' not in sys.argv:render('hero-line',1968,845,7)
    clear_view(side)
    clear_view(back)
    hero.location.x=0
    hero.rotation_euler.z=.699
    parts['Visor'].rotation_euler=(-.105,-.022,-.218)
    place((.024,-.012,1.831),.864,0,-.011)
    if not cast_only:render('bust',1352,1224,14)
    if outfit_only:return
    show(hero,False)
    pruner=group('Orchardist')
    for mesh in json.loads((work/'pruner.json').read_text(encoding='utf-8')):
        surface=object_from(mesh['name'],mesh['v'],mesh['tri'],mesh['rgb'],[(.596,.009)]*len(mesh['v']))
        surface.parent=pruner
    # Same mesh, mirrored in the looking-glass only by the game, never
    # here. All three angles use linked data and are removed on save.
    pruner.location.x=-3.46
    pruner.rotation_euler.z=-.119
    side=isolate(pruner,0,1.09)
    back=isolate(pruner,3.27,pi+.147)
    place((0,0,2.039),10.07,0,.086)
    render('pruner',2080,944,8)
    clear_view(side)
    clear_view(back)
    pruner.location.x=0
    pruner.rotation_euler.z=-.329
    place((-.017,-.011,3.045),2.49,0,.123)
    render('pruner-bust',1344,1176,9)
    show(hero,True)
    hero.location=(-1.494,-.496,0)
    hero.rotation_euler.z=.361
    parts['Visor'].rotation_euler.z=.12
    pruner.location=(.61,.29,0)
    pruner.rotation_euler.z=-.265
    place((0,0,1.969),5.786,0,.102)
    render('cast',1560,1248,10)
    scene.render.filepath='//garden-review.png'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='VERTEX'
            area.spaces.active.shading.light='STUDIO'
    bpy.ops.object.select_all(action='DESELECT')
    parts['PaintedFace'].select_set(True)
    bpy.context.view_layer.objects.active=parts['PaintedFace']
    bpy.ops.wm.save_as_mainfile(filepath=str(work/'GardenCast.blend'),compress=True)

if portrait_only:
    closeup()
else:
    hero=build_actor()
    if '--turn' not in sys.argv:export(hero)
    if not mesh_only:art_review(hero)
