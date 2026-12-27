"""回汀 / 折鹭过山. Offline Blender 5.3 character build for the PC spring visit.

Run with absolute paths and an existing output directory.
blender --background --factory-startup --python-exit-code 1 --python <script> -- <output_dir> <profile.png> [--name Ting] [--no-stills]
The original right-facing colour study is normalized to 1365 x 1131 design units.
ReedLift spans frames 0 through 290 at 60 Hz. Frame 60 is the opening of the
pass. The preceding second holds the perched response. The game supplies
world translation and heading during the launch.

Art order at an oblique PC camera (24 m view, bird approx. 3.37 m tall):
1. Black bill, neck reaching forward then folding into an S, swept twin crests
   and a cinnabar tail that clears the trailing feet in flight.
2. A continuous cambered fan from the shoulder into the palm, overlapping
   coverts on both sides and five mobile primaries with free outer fingers.
3. Project the painted ridges onto the outer paper, hand colour the underside
   and edge. Lacquer reads roughness/emission from UV0 and linear vertex colour.

The two local one-view reconstructions provided volume gauges only. TripoSR
gave 207/202, TripoSG 188/188 half breadths at profile x=610/710 (in design
units). Neither contained an articulated wing. The topology below is new.
"""
from pathlib import Path
from math import pi, tau, cos, sin, exp, atan2, sqrt, acos
from mathutils import Vector as V, Quaternion as Q
import sys, json
import bpy

args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0])
ref=Path(args[1])
name_base=args[args.index('--name')+1] if '--name' in args else 'Ting'
assert name_base.isidentifier()
assert out.is_absolute() and out.is_dir() and ref.is_absolute() and ref.is_file()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=60
scene.frame_start=0
scene.frame_end=290
scene.render.threads_mode='FIXED'
scene.render.threads=6
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.seed=214
scene.cycles.device='CPU'
scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.view_settings.exposure=-.12
scene.render.film_transparent=False
image=bpy.data.images.load(str(ref))
width,height=image.size
assert abs(width/height-1365/1131)<.04
pixels=image.pixels[:]
def sat(v):return max(0.,min(1.,v))
def ease(a,b,v):
    t=sat((v-a)/(b-a))
    return t*t*(3-2*t)
def colour(s):
    if not isinstance(s,str):return V(s)
    c=bytes.fromhex(s)
    return V([((x/255+.055)/1.055)**2.4 if x>10 else x/(255*12.92) for x in c])
def tint(a,b,k):return colour(a).lerp(colour(b),sat(k))
def profile(p,base,opacity=.88):
    # Sample pigment for real geometry. Never put the illustration on a card.
    x,y=p[:2]
    if not(0<x<1364 and 0<y<1130):return colour(base)
    k=(int((1131-y)/1131*height)*width+int(x/1365*width))*4
    r,g,b,a=pixels[k:k+4]
    return tint(base,(r,g,b),opacity*ease(.62,.98,a))

def cv(p):
    # (image x, image y, lateral depth) -> Blender; glTF is +Y up +Z forward.
    u,v,w=p
    return V((w,700-u,1112-v))/1090
def path(points,u):
    # Non-looping cubic Catmull-Rom. Shared at shoulder and upper neck seams.
    n=len(points)-1
    k=min(n-1,int(sat(u)*n))
    x=sat(u)*n-k
    a,b,c,d=[points[max(0,min(n,j))] for j in (k-1,k,k+1,k+2)]
    return tuple(B+.5*x*(C-A+x*(2*A-5*B+4*C-D+x*(-A+3*B-3*C+D))) for A,B,C,D in zip(a,b,c,d))
def blend(k,l,w):
    if w<=.0001:return {k:1.}
    if w>=.9999:return {l:1.}
    return {k:1-w,l:w}
verts=[];polys=[];pigment=[];rough=[];weights=[];smooth=[]
def pt(p,c,anchor,clay=.73,light=0.):
    verts.append(cv(p));pigment.append(colour(c));rough.append((clay,light))
    weights.append({anchor:1.} if isinstance(anchor,str) else anchor)
    return len(verts)-1
def face(loop,soft=True):
    polys.append(tuple(loop));smooth.append(soft)
def rows(lines,closed=True,soft=True,cap=False):
    count=len(lines[0])
    for a,b in zip(lines,lines[1:]):
        for j in range(count if closed else count-1):
            k=(j+1)%count
            face([a[j],a[k],b[k],b[j]],soft)
    if cap:
        face(reversed(lines[0]),False);face(lines[-1],False)
def shell(stations,anchor,dye,radial=16,steps=14,clay=.74,ridge=0,soft=True):
    result=[]
    for i in range(steps+1):
        u=i/steps
        x,y,z,r,w=path(stations,u)
        p=path(stations,u-.0005);q=path(stations,u+.0005)
        a=atan2(q[1]-p[1],q[0]-p[0])
        r=max(.5,r);w=max(.5,w)
        ring=[]
        for j in range(radial):
            v=j*tau/radial
            scale=1+ridge*cos(v*3+u*4.7)*sin(pi*u)
            f=r*cos(v)*scale
            b=(x-sin(a)*f,y+cos(a)*f,z+w*sin(v)*scale)
            tone=dye(u,v,b) if callable(dye) else dye
            k=anchor(u,b) if callable(anchor) else anchor
            ring.append(pt(b,tone,k,clay))
        result.append(ring)
    rows(result,True,soft,True)
def stem(line,anchor,tone,r=3,n=6,steps=12,clay=.29):
    shell([(*p,r,r) for p in line],anchor,tone,n,steps,clay)

# All pivots use the same local axes as the actual renderer. No axis
# conversion matrix or scene-level eye/prop track is needed at runtime.
bones={}
def joint(name,parent,p):bones[name]=(parent,p)
joint('ReedRoot',None,(700,1112,0))
joint('Breast','ReedRoot',(700,582,0))
for i,p in enumerate([(909,499,0),(1016,357,0),(905,259,0),(871,181,0)]):
    joint('Neck0'+str(i+1),'Breast' if i==0 else 'Neck0'+str(i),p)
joint('Skull','Neck04',(919,139,0))
joint('Mandible','Skull',(1045,129,0))
joint('Crest01','Skull',(928,83,0))
joint('Crest02','Skull',(906,104,0))
joint('Tail01','Breast',(453,711,0))
joint('Tail02','Tail01',(268,849,0))
sides=(('L',-1),('R',1))
for tag,s in sides:
    joint('Eye'+tag,'Skull',(997,124,s*72))
    joint('Shoulder'+tag,'Breast',(851,458,102*s))
    joint('Elbow'+tag,'Shoulder'+tag,(514,531,137*s))
    joint('Wrist'+tag,'Elbow'+tag,(781,465,174*s))
    for k in range(5):joint('Flight'+tag+str(k+1),'Wrist'+tag,(787,469+k*3,171*s))
    for k in range(8):
        a,b=('Shoulder','Elbow') if k<4 else ('Elbow','Wrist')
        p,q=bones[a+tag][1],bones[b+tag][1]
        root=tuple(x+(y-x)*((k%4+.55)/4) for x,y in zip(p,q))
        joint('Covert'+tag+str(k),a+tag,root)
    joint('Thigh'+tag,'ReedRoot',(710-64*s,733,65*s))
    joint('Shin'+tag,'Thigh'+tag,(661-77*s,890,65*s))
    joint('Foot'+tag,'Shin'+tag,(675-142*s,1075,68*s))


# A single skin from the tail saddle to the brow. Each station describes
# the back and breast outlines, lateral radius and two positions on the
# joint chain. The inside of the S rolls earlier than the outside. Keeping
# both skins on the same ring prevents the neck cutting through the crop.
plumage=[
 (293,839,299,850,7,0,0), (350,752,426,840,65,0,0),
 (451,639,543,826,114,0,0), (539,535,651,807,139,0,0),
 (631,450,755,779,152,0,0), (717,404,859,743,154,0,0),
 (772,410,950,681,141,.04,.09), (801,447,1015,609,114,.14,.32),
 (844,472,1062,528,91,.62,.66), (898,464,1081,445,82,1.19,1),
 (926,415,1079,363,71,1.605,1.47), (931,356,1049,301,63,1.94,1.90),
 (903,323,991,261,56,2.44,2.15), (872,296,951,231,49,2.77,2.68),
 (841,260,927,204,48,2.97,3), (830,209,920,181,50,3.42,3.48),
 (838,160,937,164,55,3.83,3.98), (864,109,967,165,64,4.44,4.67),
 (912,73,995,162,72,5,5), (974,63,1017,155,72,5,5),
 (1026,78,1039,144,54,5,5), (1057,96,1059,128,29,5,5),
 (1070,107,1070,116,8,5,5)]
chain=('Breast','Neck01','Neck02','Neck03','Neck04','Skull')
def plumage_point(t,v):
    bx,by,cx,cy,r,back,chest=path(plumage,t/(len(plumage)-1))
    side=sin(v)
    f=.5+.5*cos(v)
    level=max(0,min(5,back*(1-f)+chest*f))
    joint=min(4,int(level))
    # Quadratic transition through each hinge. A linear switch of the
    # active pair creates a crease on the short radius of the S in flight.
    pivot=round(level)
    delta=level-pivot
    radius=.31
    if 0<pivot<5 and abs(delta)<radius:
        prev=(radius-delta)**2/(4*radius)
        after=prev+delta
        skin={chain[pivot-1]:prev,chain[pivot]:1-prev-after,chain[pivot+1]:after}
    else:
        skin=blend(chain[joint],chain[joint+1],level-joint)
    # Feather ridges are part of the moving surface. End them in a soft
    # point before reaching the small inside radius of the folded throat.
    plume=ease(1,4,t)*(1-ease(13,17,t))
    grain=cos(v*5+t*.77)*.46+cos(v*3-t*.67)*.54
    fold=sin(pi*ease(6,10,t))*abs(side)**3
    stroke=t-7.8-1.5*f
    lap=exp(-((stroke-.16)/.39)**2)-.32*exp(-((stroke+.21)/.29)**2)
    # Bias the cheek of the bend away from the inside radius, leaving
    # the two silhouette rails intact when Neck02 folds back.
    throat=12*side**2*exp(-((t-9.36)/1.18)**2)
    p=(bx*(1-f)+cx*f,by*(1-f)+cy*f+throat,side*(r+1.65*grain*plume+2.5*lap*fold))
    value=.77-.34*cos(v)+.046*grain*plume+.065*lap*fold
    value+=.071*ease(6,9,t)-.126*ease(12,14,t)+.114*ease(15,18,t)
    c=tint('ae967b','f7eedc',value)
    c=tint(c,'fff8e7',.33*ease(15.2,18,t))
    return p,c,skin

stations=[i+j/n for i in range(len(plumage)-1) for n in (5 if 6<=i<14 else 3,)
          for j in range(n)]+[len(plumage)-1]
def mantle():
    rings=[]
    for n,t in enumerate(stations):
        ring=[]
        for j in range(28):
            if 3<n<15 and (0<j<6 or 22<j<28):
                ring.append(None)
                continue
            p,c,key=plumage_point(t,j*tau/28)
            if j==0 and 3<n<15:
                p=(p[0],p[1]+7.7*sin(pi*(n-3)/12)**1.25,p[2])
            ring.append(pt(p,c,key,.72-.18*ease(14,18,t)))
        rings.append(ring)
    for i,(a,b) in enumerate(zip(rings,rings[1:])):
        for j in range(28):
            if 3<=i<15 and (j<6 or j>=22):continue
            k=(j+1)%28
            face([a[j],a[k],b[k],b[j]])
    face(reversed(rings[0]),False)
    face(rings[-1],False)
    return rings
coat=mantle()

def pelvic_bridge(tag,s,top,root,knee):
    """Join the paired abdominal openings to the actual thigh loops.

    Across the two poses the hip slides by more than one thigh length.
    Fit the falloff in both spaces instead of attaching the cuff to a
    single joint. All corrections are baked into ordinary glTF weights.
    """
    rim=([(3,j) for j in range(3,6)]+[(i,6) for i in range(3,15)]+
         [(15,j) for j in range(6,0,-1)]+[(i,0) for i in range(15,3,-1)]+
         [(3,j) for j in range(3)])
    loops=[[coat[i][(s*j)%28] for i,j in rim]]
    def rotate2(p,angle):
        x,y,z=p
        return V((x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),z))
    def breast(p):return V((691,581,0))+rotate2(p-V(bones['Breast'][1]),.466)
    swing=1.4-atan2(root.x-knee.x,knee.y-root.y)
    def femur(p):return V((430-19*s,696-5*s,57*s))+rotate2(p-root,swing)
    def fit(p,aim):
        d=femur(p)-breast(p)
        return sat((aim-breast(p)).dot(d)/max(1.,d.length_squared))
    centre=4.21 if s<0 else 2.89
    for u in (.16,.34,.51,.65,.77,.87,.945,1.):
        loop=[]
        for k,(i,j) in enumerate(rim):
            theta=k*tau/36
            fc,fs=cos(theta),sin(theta)
            p0=V(plumage_point(i/3,s*j*tau/28)[0])
            end=V(top(theta))
            # Curve round the belly before flaring into the back of
            # the knee. The two medial rows meet at the breastbone.
            a=(1-u)*i/3+u*(centre-.37*fc)
            b=(1-u)*j*tau/28+u*((.45 if s<0 else .52)+.248*fs)
            surface,c,_=plumage_point(a,s*b)
            p=V(surface).lerp(end,ease(.29,1.09,u))
            p.y+=8*sin(u*pi)
            aim=breast(p0).lerp(femur(end),u)
            aim+=V((45*fc,13-13*fc,s*15*fs))*sin(pi*u)
            if u==1:
                p=end
                weight=1.
            else:
                weight=fit(p,aim)
                correction=aim-breast(p).lerp(femur(p),weight)
                angle=.466*(1-weight)+swing*weight
                offset=rotate2(correction,-angle)
                p+=offset*min(.74,33/max(1.,offset.length))*sin(pi*u)
                weight=fit(p,aim)
                if s<0:
                    # The forward thigh swings past the front rim while
                    # loading. Keep this part of the flank on the ribs.
                    inset=37*ease(7,15,i)*sin(pi*ease(0,.86,u))**.82
                    p.x-=inset
                    p.y+=inset*.17
                    weight=sat(weight-.0024*inset)
                # Preserve the keel under the two independent hips. The
                # rear leg clears the inside fold as the second beat rolls.
                inner=(1-ease(0,5,max(21-k,0,k-33)))*sin(pi*u**.72)
                span=inner*(.3+.7*ease(4,10,i))
                p.z+=s*10*inner
                if s>0:
                    p.y+=6*(sat((k-30)/3)*sin(pi*ease(.25,.82,u))-span)
                    weight=sat(weight-.17*span)
                else:
                    p.z+=10*(1-ease(1,5,abs(k-5.4)))*sin(pi*ease(0,.49,u))
                    p.y-=2*span
            quill=ease(.66,.985,u+.018*sin(5*theta)+.015*fc)
            c=tint(c,'f2e8d8',.25*ease(.2,.71,u))
            c=tint(c,tint('925529','eabc74',.41+.19*sin(2*theta)),quill)
            loop.append(pt(p,c,blend('Breast','Thigh'+tag,weight),.71-.3*quill))
        loops.append(loop)
    rows(loops)
    return loops[-1]

def metal(u,v,p):
    k=ease(.32,.78,u+.065*cos(v))
    return tint('151a2c','e3ac48',k)*(.8+.16*cos(v-.84)+.25*max(0,-cos(v)))
shell([(1034,122,0,19,23),(1065,118,0,18,24),(1118,108,0,14,19),
       (1212,92,0,9,10),(1286,83,0,3.4,4.5),(1306,82,0,.74,.83)],
      'Skull',metal,10,13,.25,.03,False)
shell([(1024,141,0,11,21),(1067,132,0,9,21),(1120,121,0,7,16),
       (1211,102,0,4.8,9),(1289,86,0,.82,1.1)],'Mandible',
       lambda u,v,p:tint('101622','b37731',ease(.54,.91,u)),8,12,.33,.04,False)
for tag,s in sides:
    # Concentric bezels, convex obsidian, a sharp ivory glint and an oxblood
    # brush taper. One tiny hinge closes the eyelid independently per side.
    def iris(u,v,r,d,y=124,x=997):
        return (x+r*cos(u),y+r*sin(u),s*d)
    levels=[(23.7,60,'e8d7b4'),(21.3,69,'966124'),(20.3,73,'eed074'),
            (17.1,75,'ffd989'),(15.7,74,'603a17'),(15.6,76,'150e14'),
            (13,82,'181720'),(7,84,'0f0e17'),(.6,85,'2f2530')]
    disks=[]
    for r,z,c in levels:
        disks.append([pt(iris(j*tau/24,0,r,z),c,'Eye'+tag,.17) for j in range(24)])
    rows(disks,cap=True)
    shell([(994,116,82*s,.8,.8),(997,116,83*s,3.5,2.3),(1000,116,83*s,1.,.5)],
        'Eye'+tag,'fff6d9',9,5,.16)
    blush=[]
    for i in range(17):
        u=i/16
        x=938+44*u;y=110+15*sin(u*1.52)
        z=71.5+3.75*u
        blush.append([pt((x,y+dv*(.085+sin(u*pi*.78)),s*(z+1-.013*(y+dv*sin(u*pi*.78)-120)**2)),
                         tint('76201d','ae271c',u),'Skull',.64) for dv in (-6,6)])
    rows(blush,False)

# Folded leaf loft, tapered toward the distal tip. Each layer has its own
# thickness, ink face, glue edge and tinted reverse. No transparency sorting.
def leaf(edge,side,bone,paint,steps=16,widths=5,paper=2.,flute=3.1,clay=.67,roll=0.,quill=False):
    lines=[]
    for i in range(steps+1):
        u=i/steps
        x,y,z,wide,warp=path(edge,u)
        p=path(edge,u-.001);q=path(edge,u+.001)
        a=atan2(q[1]-p[1],q[0]-p[0])
        # Cup each secondary about its own shaft. Opposite edges overlap
        # vertically even in the middle of pronation, with no animation edits.
        turn=roll*(.69+.31*sin(pi*u))
        ct,st=cos(turn),sin(turn)
        # Close the two paper surfaces into one pointed end. Keep the
        # independent primary fingers and the raised gold line unchanged.
        taper=1-.91*ease(.81,1,u) if quill else 1
        ring=[]
        for top in [1,-1]:
            seq=range(widths+1) if top>0 else range(widths,-1,-1)
            for j in seq:
                w=j/widths*2-1
                k=w*max(wide,1.1)
                f=1-w*w
                h=(warp*f+paper*top-flute*abs(w))*taper
                chord=k*ct+h*st
                point=(x-chord*sin(a),y+chord*cos(a),side*(z+h*ct-k*st))
                c=colour(paint(u,w,point,top)) if callable(paint) else colour(paint)
                c*=.93+.074*(1-abs(w))+.052*w
                key=bone(u,point) if callable(bone) else bone
                ring.append(pt(point,c,key,clay))
        lines.append(ring)
    rows(lines,cap=True)

leaf([(937,81,11,13,3),(886,54,15,18,2),(821,73,17,26,2),
      (757,91,23,26,4),(692,46,21,1.,1)],-1,'Crest01',
      lambda u,w,p,k:tint('112236','426076',.36+.52*w+.08*cos(12*u)),18,4,3)
leaf([(927,81,14,7,4),(879,89,21,15,4),(832,136,30,23,5),
      (783,166,39,17,4),(716,174,45,.55,1)],1,'Crest02',
      lambda u,w,p,k:tint('10182a','52697a',.33+.23*w+.22*u),18,4,3)
for k,(tx,ty,dark,bright,sd) in enumerate([(207,985,'6f271a','c24d2a',1),
      (68,1037,'13243b','365073',-1),(67,937,'132336','425d72',1)]):
    root=[(491,707,12,24,2),(389,796+17*k,20,46,7),
          (275,879+31*sin(3*k)-14*k,30,36,3),
          (tx+(275-tx)*.39,ty+(887-ty)*.48,46,18,3),(tx,ty,54,1.,1)]
    if k==0:
        root=[(502,690,10,7,2),(381,790,28,19,3),(267,858,39,17,2),
              (196,910,43,11,2),(140,949,47,.6,1)]
    leaf(root,sd,lambda u,p:blend('Tail01','Tail02',ease(.35,.68,u)),
         lambda u,w,p,l:tint(dark,bright,.5+.27*w+.13*sin(7*u)),18,4,3)


def inner_fan(ribs,side):
    """One closed, pleated underwing, skinned along the actual quill curves.

    Each section follows its own bone. Adjacent sections share the same edge
    even when two neighbouring vanes roll edge-on at different times.
    The palm tapers well before the fingers splay.
    """
    sections=[]
    for i,(bone,curve,end) in enumerate(ribs):
        # The leading lip is round, tallest at the shoulder. In the trailing
        # half the two faces come together beneath the separate paper tips.
        h=1-.26*ease(1,8,i)-.62*ease(8,12,i)
        ring=[]
        for face_sign in (1,-1):
            for a,r in [(.0,9),(.066,28),(.17,32),(.34,23),(.57,10),(.82,5),(1,2)]:
                u=a*end
                x,y,z,_,camber=path(curve,u)
                z+=camber+face_sign*r*h
                v=.76-.18*a-.084*cos(1.85*i+a*3.1)
                c=tint('9f8067','fff3dc',v) if face_sign<0 else tint('677587','e7dfcc',v)
                c=tint(c,'465b71',(.46 if face_sign<0 else .74)*ease(.76,.99,a))
                ring.append(pt((x,y,side*z),c,bone,.73))
        sections.append(ring[:7]+ring[7:][::-1])
    rows(sections,cap=True)

def lesser_coverts(tag,side,j,length,drop):
    # Dorsal and ventral rows turn with the quill. Offset their leading
    # edges so that the short upper and lower feathers never meet in a seam.
    key='Covert'+tag+str(j)
    x,y,z=bones[key][1]
    width=(54,65,63,51,53,57,50,49)[j]
    fall=(.69,.58,.62,.54,.60,.53,.42,.48)[j]
    for d in (1,-1):
        # Slip the last dorsal covert beneath the gold-edged primary at
        # rest. Its chord still reaches the same overlapping neighbour.
        loft=.58 if d>0 and j==7 else 1.
        def arc(t,w,h):
            u=t*(fall if d>0 else fall*.87)
            bow=sin(t*pi)
            drift=bow*(.12*width+4*cos(j*1.9))+(d*6+4)*t
            return (x-u*length-.57*drift,y+u*drop-17*sin(pi*u)-.82*drift,
                    abs(z)+loft*(d*h+4*sin(pi*u)),w*width,9*d*loft)
        def paint(t,w,p,k):
            ridge=(1-abs(w))*.12
            base=.55+.10*cos(2.25*j)+ridge+.14*sin(pi*t)-.09*w
            c=tint('a88c6c','fff6e8',base) if d<0 else tint('748192','fff3df',base)
            return tint(c,'c49e64',.37*ease(.89,.99,t))
        leaf([arc(-.055,.03,3),arc(.13,.75,24),arc(.45,1,30),
              arc(.79,.78,23),arc(1,.025,11)],side,key,paint,9,3,2.1,1.6,
             roll=loft*(.19+.07*cos(j*1.92)),quill=True)

for tag,s in sides:
    # A flattened shoulder and a tucked forearm carry the rolled leading edge.
    shoulder,elbow,wrist='Shoulder'+tag,'Elbow'+tag,'Wrist'+tag
    def under(u,w,p,k):
        return tint('9c8971','eee2c9',.29+.5*(1-u)+.14*w+.058*k)
    def rice(u,w,p,k):
        base=tint('a6896d','faf1df',.64+.29*sin(u*pi)+.11*w)
        return profile(p,base,.81) if k>0 else base*.89
    def scapula(u,p):
        return blend('Breast',shoulder,ease(.024,.43,u))
    shell([(795,513,s*52,12,10),(776,483,s*82,39,33),
           (747,470,s*115,60,41),(675,492,s*132,53,33),
           (575,523,s*139,36,25),(519,536,s*137,22,21),
           (505,535,s*136,5,6)],scapula,
           lambda u,v,p:tint('bfa98e','faf1dc',.76+.08*s*sin(v)-.11*cos(v)+u*.05),16,20)
    # The forearm joins the folded elbow to the carpal joint. The inner
    # vanes turn with their own quills, not the reverse-facing radius.
    shell([(507,533,s*135,6,7),(530,531,s*139,27,20),
           (611,521,s*151,33,19),(728,490,s*168,24,16),
           (777,467,s*173,21,16),(798,468,s*169,9,8)],elbow,
           lambda u,v,p:tint('b09779','f6eed9',.49+.26*sin(v)+.21*u),9,12)
    shell([(713,476,s*173,9,10),(749,470,s*172,22,15),
           (786,468,s*169,24,18),(808,475,s*161,14,10),
           (818,483,s*156,6,7)],wrist,
           lambda u,v,p:tint('bba789','f5ecd6',.68-.23*cos(v)),9,8)
    # Bury the innermost rib in the breast, including its end cap. The
    # armpit must stay closed when the humerus swings away from the body.
    ribs=[('Breast',[(760,472,46,0,0),(723,528,69,0,0),(644,590,81,0,0)],.93)]
    for j in range(8):
        key='Covert'+tag+str(j)
        x,y,z=bones[key][1]
        z=abs(z)
        length=206+92*(j/7)**1.2+8*sin(2.15*j)
        drop=151+41*sin(.6+j*.31)+5*cos(2.08*j)
        def plume(u,w,p,k):
            ridge=.74+.115*cos(j*2.78+w*1.37)+.037*sin(7*w-.3*j)
            old=tint('c4aa8d','f3e5ce',.67+.15*w)
            c=tint(old,'49626b',ease(ridge-.04,ridge+.042,u))
            c=tint(c,'264456',ease(ridge+.034,ridge+.10,u))
            return tint(c,'cba969',.66*ease(.94,1.,abs(w))) if k>0 else under(u,w,p,k)
        def vane(t,w):
            return (x-length*t,y+drop*t-17*sin(t*pi),z+5*sin(t*pi),w,5)
        reach=(.74,.88,.96,1.01,.96,.93,.97,.96)[j]
        vane_curve=[vane(0,12),vane(.26,69),vane(.55,78*reach),
                    vane(.80,62*reach),vane(1,1.6)]
        ribs.append((key,vane_curve,.885+.018*cos(j*1.92)))
        twist=(.237,.294,.376,.443,.481,.495,.459,.374)[j]
        leaf(vane_curve,s,key,plume,15,4,2.6,roll=twist,quill=True)
        lesser_coverts(tag,s,j,length,drop)
    # Outer wing. Broad overlapping, slightly ridged leaves. Stagger the
    # bases to prevent a straight seam during pronation of the carpus.
    tips=[(217,824),(316,849),(436,835),(574,791),(683,748)]
    for j in range(4,-1,-1):
        tipx,tipy=tips[j]
        base=(789+3*j,462+5*j,171-j*3,24,4)
        controls=[base,(719+j*32,448+17*j,191-8*j,83-8*j,11),
           (555+j*59,524+j*22,204-j*9,118-12*j,12),
           (379+j*91,659+j*10,190-11*j,68-j*5,9),
           (tipx,tipy,122-j*9,1.,2.)]
        anchor='Flight'+tag+str(j+1)
        if j>0:ribs.append((anchor,controls,(0,.35,.50,.69,.81)[j]))
        def feather(u,w,p,k):
            if k<0:
                return tint('375067','dfceac',ease(.92,.55,u))*(.87+.079*w)
            # Preserve the inked mountain and empty paper on the visible vane.
            d=sin(11*u+1.1*j)*.04+sin(5*w+2*j)*.05+sin(w*17+u*8)*.011
            wash=tint('294862','f4ead5',ease(.93,.69,u+d))
            ink=profile(p,wash,.8 if p[1]<760 else .63)
            if j>1:ink=tint(ink,'f6e9cf',.34)
            # Ink mountains, displaced at each paper seam and backed in gold.
            crest=.585-.081*cos(w*4.5-u*2.3+j)-.043*sin(w*10+4*j)
            wash=ease(crest-.016,crest+.032,u)
            cobalt=tint('385161','192f44',.53+.43*sin(w*6+u*13))
            ink=tint(ink,'50787a',ease(crest-.163,crest-.08,u)*.56)
            ink=tint(ink,cobalt,wash)
            ink=tint(ink,'0d253d',ease(.78,.94,u+.09*w))
            return ink*(.97+.042*w)
        leaf(controls,s,anchor,feather,29,9,paper=2.35,flute=3.8)
        if j==0:
            gold=[]
            for ix in range(20):
                u=ix/20
                x,y,z,w,h=path(controls,u)
                p=path(controls,u-.005);q=path(controls,u+.005)
                a=atan2(q[1]-p[1],q[0]-p[0])
                off=(-.15-.35*sin(2*u*pi))*w
                gold.append((x-sin(a)*off,y+cos(a)*off,s*(z+h*(1-(off/w)**2)+3.2)))
            stem(gold,anchor,'d89d47',2.,5,19,.22)
    inner_fan(ribs,s)
    # The convex mantle rolls with the shoulder; blade edges only emerge
    # aft of the hinge. The shorter row follows the ribs toward the waist.
    leaf([(755,475,67,2,1),(725,473,119,12,2),(679,485,155,29,5),
          (605,528,158,25,4),(483,567,134,1,1)],s,
          lambda u,p:blend('Breast',shoulder,ease(.02,.62,u)),rice,19,5,quill=True)
    def armpit(u,p):
        # Roll the underside from the rib into the first secondary.
        # Pinning the tip to the body cuts a white blade across the flank.
        lift=.33+.67*ease(.05,.65,u)
        arm=.55-.17*u
        return {'Breast':1-lift,shoulder:lift*arm,'Covert'+tag+'0':lift*(1-arm)}
    leaf([(745,452,79,2,2),(762,484,115,25,4),(746,532,155,37,6),
          (688,572,164,29,6),(594,638,139,1,1)],
          s,armpit,rice,16,5,quill=True)
    # The tarsus bends backwards. The sole stays on its own joint; the
    # shorter hind toe and three asymmetric front toes are separate ridges.
    x,y,z=bones['Thigh'+tag][1]
    u,v,w=bones['Shin'+tag][1]
    a,b,c=bones['Foot'+tag][1]
    # A swept, tapering thigh. One continuous set of loops carries the
    # feather cuff, exposed shin, hock and shank. During the glide the
    # root stays inside the pelvis and the warm feather line turns with
    # the femur. The separate foot and its bearing surface are unchanged.
    def brass(t,v,p):
        return tint('835027','edbe72',.41+.19*cos(3*v-.4)+.26*sin(t*pi))
    upper=[(x-6,752,z,43,32),(x+(u-x)*.26,784,w,33,26),
           (x+(u-x)*.49,815,w,20,17),(x+(u-x)*.77,853,w,14,13),
           (u+5,870,w,16,15),(u,890,w,18,17),(u+.112*(a-u),911,w,16,14),
           (.66*u+.34*a,949,c,14,12),(a,1057,c,13,12),(a,1076,c,17,14)]
    def leg_point(k,t):
        phase=(k-3)/9
        cx,cy,cz,r,depth=path(upper,phase)
        # Turn the section over the full articulation. A Frenet frame
        # taken at the hock itself turns faster than the inside edge.
        before=atan2(v-y,u-x)
        after=atan2(b-v,a-u)
        angle=before+(after-before)*ease(5.85,10.65,k)
        h=cos(t)*r*(1+.025*cos(3*t+.35*k))
        return (cx-sin(angle)*h,cy+cos(angle)*h,cz+s*depth*sin(t))
    border=pelvic_bridge(tag,s,lambda t:leg_point(5.55,t),V((x,y,z)),V((u,v,w)))
    shank=[]
    for k in (5.81,6.1,6.5,6.91,7.31,7.64,7.85,8.06,8.29,8.57,8.91,9.3,9.75,10.2,10.65,11,11.43,12):
        ring=[]
        for j in range(12):
            r=tau*j/12
            p=leg_point(k,r)
            keel=.31*exp(-((k-7.82)/.24)**2)+.26*exp(-((k-8.47)/.22)**2)
            warm=tint(brass(k/12,r,p),'f5d493',keel)
            key=blend('Thigh'+tag,'Shin'+tag,ease(6,10.4,k))
            ring.append(pt(p,warm,key,.39))
        shank.append(ring)
    # Reduce the thirty-six abdominal edges to twelve around the thin shank.
    for j in range(12):
        k=(j+1)%12
        p0,p1,p2,p3=[border[(j*3+r)%36] for r in range(4)]
        face([p0,p1,shank[0][j]])
        face([p1,p2,shank[0][k],shank[0][j]])
        face([p2,p3,shank[0][k]])
    rows(shank)
    face(shank[-1],False)
    shell([(a-24,1083,c,13,22),(a-3,1078,c,21,24),(a+22,1081,c,18,24),
           (a+55,1085,c,8,11)],'Foot'+tag,brass,7,6,.33,.04,False)
    for j,(tip,lateral) in enumerate([(132,-38),(149,0),(109,45),(-65,9)]):
        anchor='Foot'+tag
        curve=[(a,1080,c,13,10),(a+tip*.35,1087,c+lateral*.43,11,10),
               (a+tip*.83,1090,c+lateral*.9,7,6),(a+tip,1103,c+lateral,1.8,2)]
        shell(curve,anchor,brass,6,6,.37,.09,False)

# One authored material and one skin. No persistent dependency on the PNG.
bpy.data.images.remove(image)
geo=bpy.data.meshes.new('TingPaper')
geo.from_pydata(verts,[],polys);geo.update()
body=bpy.data.objects.new('TingPaper',geo);scene.collection.objects.link(body)
bpy.context.view_layer.objects.active=body
body.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')
for p,shade in zip(geo.polygons,smooth):p.use_smooth=shade
uv=geo.uv_layers.new(name='Lacquer')
col=geo.color_attributes.new(name='Ink',type='BYTE_COLOR',domain='POINT')
for ix,c in enumerate(pigment):col.data[ix].color=(*c,1.)
for corner in geo.loops:uv.data[corner.index].uv=rough[corner.vertex_index]
geo.update()
mat=bpy.data.materials.new('InkOnMulberry')
mat.use_nodes=True
tree=mat.node_tree
shader=tree.nodes.get('Principled BSDF')
vc=tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Ink'
tree.links.new(vc.outputs['Color'],shader.inputs['Base Color'])
uvs=tree.nodes.new('ShaderNodeUVMap');uvs.uv_map='Lacquer'
sep=tree.nodes.new('ShaderNodeSeparateXYZ')
tree.links.new(uvs.outputs[0],sep.inputs[0]);tree.links.new(sep.outputs[0],shader.inputs['Roughness'])
geo.materials.append(mat)

bpy.ops.object.select_all(action='DESELECT')
arm=bpy.data.armatures.new('Ting')
rig=bpy.data.objects.new('Ting',arm)
scene.collection.objects.link(rig)
rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
for name,(parent,pos) in bones.items():
    bone=arm.edit_bones.new(name)
    bone.head=cv(pos);bone.tail=bone.head+V((0,0,.056 if 'Eye' not in name else .021))
    if parent:bone.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
arm.display_type='STICK';rig.show_in_front=False
skin=body.modifiers.new('Silk joints','ARMATURE')
skin.object=rig
body.parent=None
groups={n:body.vertex_groups.new(name=n) for n in bones}
for ix,weight in enumerate(weights):
    assert abs(sum(weight.values())-1)<1e-6 and len(weight)<=4
    for name,amount in weight.items():groups[name].add([ix],amount,'REPLACE')
rig['Roll']='Y up, +Z bill, one folded apex above each wrist'
# Preserve the original study label in the exported metadata.
rig['Story']='White River / Shan Bei You Yi'
body.select_set(True)
print('TingPaper',len(geo.vertices),'vertices',len(geo.loop_triangles),'triangles',len(bones),'bones')


K=rig.pose.bones
def rotate(a,r):return Q(a,r)
def X(a):return rotate((1,0,0),a)
def Y(a):return rotate((0,1,0),a)
def Z(a):return rotate((0,0,1),a)
def put(name,q):
    b=K[name]
    b.rotation_mode='QUATERNION'
    if q.dot(b.rotation_quaternion)<0:q.negate()
    b.rotation_quaternion=q
def beat(t,start,peak,fall,end):
    return ease(start,peak,t)*(1-ease(fall,end,t))

# All vectors below are in the common pose-bone basis, i.e. glTF
# right / up / bill. Timing is in seconds after the second wing is freed.
# The authored motion uses ground reactions first, then successive power
# strokes. Flight and the moving point of support belong to launchAt.
def curve(t,keys):
    """C1, shape-preserving timing curve, with stationary endpoints."""
    if t<=keys[0][0]:return keys[0][1]
    if t>=keys[-1][0]:return keys[-1][1]
    def slope(i):
        if i<=0 or i>=len(keys)-1:return 0.
        a,b=keys[i-1];x,y=keys[i];c,d=keys[i+1]
        l=(y-b)/(x-a);r=(d-y)/(c-x)
        return 2*l*r/(l+r) if l*r>0 else 0.
    for i,((a,b),(c,d)) in enumerate(zip(keys,keys[1:])):
        if t<=c:
            u=(t-a)/(c-a)
            return b+(d-b)*u*u*(3-2*u)+(c-a)*u*(1-u)*((1-u)*slope(i)-u*slope(i+1))

def local(p):
    return V((p[2],1112-p[1],p[0]-700))
def rest(name):
    return local(bones[name][1])

# A slight anticipatory bend at the hip and hock. Keep the foot planted
# by solving *both* segments against the pad, not by translating the toes.
def support(tag,s,t):
    t=min(t,.52 if s<0 else .47)
    hip,knee,pad=[rest(k+tag) for k in ('Thigh','Shin','Foot')]
    load=curve(t,[(0,0),(.215,1),(.36,.75),(.47,.27),(.52,.05)])
    press=ease(.13,.53,t)
    heel=ease(.423,.545,t)*(.217 if s<0 else .345)
    # The contact point is the distal cap of the middle digit. Counter
    # the same integrated velocity as spring-scroll-launch.js until free.
    u=sat((t-.46)/.151)
    travel=.151*u**3*(1-.5*u)*1090/3.37
    toe=V((0,-29.6,149))
    endpoint=pad+toe-X(heel)@toe-V((0,4.22*travel,3.06*travel))
    # Reserve a fraction of a millimetre for linear sampling between the
    # 60 Hz keys and the runtime's curved translation at the very last toe.
    endpoint.y+=.43*ease(.45,.49,t)
    shift=V((0,-57*load,12*load+34*press))
    a=knee-hip;b=pad-knee
    foot=endpoint-hip-shift
    upper=sqrt(a.y**2+a.z**2);lower=sqrt(b.y**2+b.z**2)
    # Never allow the initially straight rear hock to pass through lock.
    rise=sqrt(max(0.,(upper+lower-.23)**2-foot.z**2))
    if -foot.y>rise:
        shift.y+=foot.y+rise
        foot.y=-rise
    reach=sqrt(foot.y**2+foot.z**2)
    def angle(v):return atan2(-v.z,-v.y)
    def cosine(a,b):return acos(max(-1.,min(1.,(a*a+reach*reach-b*b)/(2*a*reach))))
    return shift,angle(foot)+cosine(upper,lower)-angle(a),angle(foot)-cosine(lower,upper)-angle(b),heel

def leg(tag,s,t):
    release=.52 if s<0 else .47
    shift,thigh,shin,heel=support(tag,s,t)
    # The long tarsus first unweights behind the foreleg. The toes
    # unclench last, then stream back along either side of the tail.
    dt=t-release
    if dt>0:
        gather=ease(0,.31,dt)
        trail=ease(.076,.674+.029*s,dt)
        hip=rest('Thigh'+tag)
        fold=V((s*66,354,-112-29*s))-hip
        draw=V((s*57,416+5*s,-270-19*s))-hip
        shift=shift.lerp(fold,gather).lerp(draw,trail)
        if s>0:
            # The rear digit curls immediately after transfer. Its tip
            # clears the lip before the upper limb starts gathering.
            shift.y+=15.5*beat(dt,0,.093,.111,.252)
        a=rest('Shin'+tag)-hip;b=rest('Foot'+tag)-rest('Shin'+tag)
        thigh=curve(dt,[(0,thigh),(.178,.48-.076*s),(.38,.97-.052*s),
                     (.71,1.365-atan2(-a.z,-a.y)),(1.03,1.40-atan2(-a.z,-a.y))])
        shin=curve(dt,[(0,shin),(.15,.384-.063*s),(.358,1.28-.31*s),
                   (.684,1.496-atan2(-b.z,-b.y)),(.975,1.53-atan2(-b.z,-b.y))])
        heel=curve(dt,[(0,heel),(.18,.943+.07*s),(.389,2.43-.09*s),(.68,2.91-.032*s),(1.07,3.014)])
    K['Thigh'+tag].location=shift/1090
    put('Thigh'+tag,X(thigh))
    put('Shin'+tag,X(shin-thigh))
    put('Foot'+tag,X(heel-shin))

# Eased phases give one deep launch, two progressively shallower strokes
# and an open glide. Lift, fold and sweep have different extrema. Do not
# derive feather orientation by slerping to a moving antipodal quaternion.
flap_keys=[(.082,0),(.207,.186),(.456,.875),(.628,.453),(.829,-.504),
           (1.013,-.216),(1.249,.756),(1.435,.333),(1.641,-.438),
           (1.824,-.205),(2.063,.59),(2.264,.257),(2.47,-.30),
           (2.675,-.106),(3.066,.097),(3.48,.068),(3.86,.081)]
bend_keys=[(.453,0),(.735,0),(.958,1),(1.13,.72),(1.375,0),
           (1.573,0),(1.784,.87),(1.985,.51),(2.223,0),
           (2.391,0),(2.666,.35),(3.025,0)]
sweep_keys=[(.17,0),(.431,-.16),(.562,-.127),(.803,.07),
            (1.037,-.084),(1.237,-.116),(1.591,.064),(1.877,-.082),
            (2.073,-.091),(2.483,.054),(2.79,-.021),(3.25,0)]

def wing(tag,s,t,torso):
    def f(a,b):return ease(a,b,t)
    # Both shoulders drive the same stroke. A small difference at the
    # outer carpus follows the bank without shifting the whole stroke.
    opening=f(.085,.448)
    reach=f(.148,.508)
    roll=f(.156,.529)
    shift=.009*s*beat(t,.58,.912,1.56,2.2)
    fold=curve(t-shift,bend_keys)
    sweep=curve(t,sweep_keys)
    swing=curve(t,flap_keys)
    fore=curve(t-.036-shift,flap_keys)
    tip=curve(t-.083-shift,flap_keys)
    # Scapula sweeps back; the radius reaches forward. These are absolute
    # angles. A positive z rotation on one side is negative on the other.
    arm_arc=.86*swing+.038*opening
    elbow_arc=fore+.052*reach+.056*fold
    wrist_arc=.36*fore+.64*tip-.086*reach-.168*fold
    arm=Z(s*arm_arc)@Y(-s*(1.157*opening+.58*sweep-.303*fold))@X(.207*opening)
    arm=torso.slerp(arm,opening)
    elbow=Z(s*elbow_arc)@Y(s*(1.243*reach-.35*sweep-.285*fold))@X(.238*reach)
    elbow=torso.slerp(elbow,opening)
    wrist=Z(s*wrist_arc)@Y(-s*(1.226*reach+.41*sweep-.093*fold))@X(.534*reach)
    wrist=torso.slerp(wrist,opening)
    put('Shoulder'+tag,torso.inverted()@arm)
    put('Elbow'+tag,arm.inverted()@elbow)
    put('Wrist'+tag,elbow.inverted()@wrist)
    # Turn the individual quills continuously in the plane of the moving
    # wing. Keep lift-side primaries broad and soften their upstroke.
    for j in range(8):
        k=j/7
        anchor=arm if j<4 else elbow
        a=f(.116+.029*k,.442+.065*k)
        base=atan2(151+41*sin(.6+j*.31),206+92*k**1.2)
        arc=(1-k)*arm_arc+k*elbow_arc-.052*a
        shift_back=.095+.195*k-.094*k*fold
        absolute=Z(s*arc)@Y(-s*shift_back*a)@Z(s*(1.501-.104*fold)*a)@X((base-.04)*a)
        absolute=torso.slerp(absolute,opening)
        put('Covert'+tag+str(j),anchor.inverted()@absolute)
    for j in range(5):
        k=1-j*.25
        a=f(.139+.029*k,.47+.045*k)
        tilt=(.535,.652,.760,.840,.929)[j]
        pitch=curve(t-.059-.051*k-shift,flap_keys)
        arc=pitch-(.116+.03*j)*a-.201*fold*k+.021*s*fold
        alpha=(1.473,1.209,.95,.673,.411)[j]+.38*sweep-.16*fold*k
        twist=1.484-.036*k-.183*fold+.072*(tip-fore)
        actual=Z(s*arc)@Y(-s*alpha*a)@Z(s*twist*roll)@X((tilt-.035*k*fold)*a)
        actual=torso.slerp(actual,opening)
        put('Flight'+tag+str(j+1),wrist.inverted()@actual)

def pose(t,frame):
    def f(a,b):return ease(a,b,t)
    # The return gesture moves the gaze, crest and tail while both feet stay planted.
    gaze=beat(t,-.85,-.57,-.44,-.078)
    # During the lamp offer the bill leads the bend. The neck catches
    # up behind it and recoils last. All three cues live entirely in the
    # perched pre-roll, clear of both the idle sample and the takeoff.
    aim=beat(t,-.85,-.582,-.452,-.196)
    nod=beat(t,-.846,-.546,-.448,-.184)
    bow=beat(t,-.824,-.519,-.448,-.16)
    load=curve(t,[(0,0),(.224,1),(.343,.77),(.515,0)])
    thrust=curve(t,[(.081,0),(.262,.35),(.503,1),(.67,.88),(.947,.19),(1.36,0)])
    train=f(.547,1.18)
    plane=f(.214,.794)
    tuck=f(.744,1.55)
    wave=curve(t-.08,flap_keys)*f(.47,.88)
    blink=exp(-((t+.393)*33)**2)+exp(-((t-.199)*28)**2)+exp(-((t-2.636)*27)**2)
    for b in K:
        b.rotation_mode='QUATERNION'
        b.location=(0,0,0);b.scale=(1,1,1)
    put('ReedRoot',X(0))
    K['Breast'].location=(0,-.052*load-.011*thrust+.007*wave,
                          .013*load+.045*thrust-.008*train)
    # Level the long axis of the body. Keep the eye and the point of the
    # bill forward as the neck reaches out, then folds into a low S.
    torso=X(.19*load+.18*thrust+.464*plane+.032*wave)
    put('Breast',torso)
    neck1=X(.087*gaze+.156*bow+.33*load+.56*thrust+.46*plane+.189*tuck-.043*wave)
    neck2=X(.057*gaze+.225*bow+.15*load+.64*thrust+.41*plane-.816*tuck-.035*wave)
    neck3=Y(.068*gaze-.186*nod)@X(.39*gaze+.223*nod+.24*load+.63*thrust+.645*plane+.103*tuck-.062*wave)
    neck4=Y(.068*gaze-.27*nod)@X(.176*gaze+.367*nod+.094*load+.24*thrust+.54*plane+.146*tuck-.06*wave)
    skull=(Y(-.349*gaze-.192*aim)@X(.279*gaze+.742*aim+.166*load+.021*thrust+
            .166*plane-.076*tuck-.033*wave)@Z(.061*gaze-.085*aim))
    for name,parent,target in [('Neck01',torso,neck1),('Neck02',neck1,neck2),
                               ('Neck03',neck2,neck3),('Neck04',neck3,neck4),('Skull',neck4,skull)]:
        put(name,parent.inverted()@target)
    put('Mandible',X(.059*beat(t,.314,.409,.463,.584)))
    put('Crest01',X(-.067*gaze+.092*load+.095*plane+.09*curve(t-.192,flap_keys)))
    put('Crest02',X(-.119*gaze+.14*load+.065*plane+.126*curve(t-.242,flap_keys)))
    tail=X(.16*load+.193*thrust+.52*train-.057*curve(t-.16,flap_keys))
    K['Tail01'].location=(0,0,.063*train)
    put('Tail01',torso.inverted()@tail@Y(.067*gaze))
    put('Tail02',X(.116*train-.095*curve(t-.233,flap_keys)))
    for tag,s in sides:
        put('Eye'+tag,X(0))
        K['Eye'+tag].scale.y=max(.045,1-blink)
        leg(tag,s,t)
        wing(tag,s,t,torso)
    for b in K:
        b.keyframe_insert('rotation_quaternion',frame=frame)
        if b.name in ('EyeR','EyeL'):b.keyframe_insert('scale',frame=frame)
        if b.name in ('Breast','ThighL','ThighR','Tail01'):b.keyframe_insert('location',frame=frame)
for frame in range(scene.frame_start,scene.frame_end+1):
    pose(frame/scene.render.fps-1,frame)
action=rig.animation_data.action
action.name='ReedLift'

def throat_normals():
    """Balance bind and folded normals on the inside of the long S.

    A real-time linear skin rotates bind normals but does not differentiate
    the weights along the surface. Bring part of that missing curvature
    back into bind space using the posed rings. Every other split normal
    remains automatic, including the gilded folds and the toes.
    """
    scene.frame_set(round(4.31*scene.render.fps))
    bpy.context.view_layer.update()
    posed=body.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    matrices={k:(K[k].matrix@arm.bones[k].matrix_local.inverted()).to_3x3() for k in chain}
    normals={}
    for t,ring in zip(stations,coat):
        fall=ease(6.5,8.4,t)*(1-ease(10.3,13.5,t))
        if not fall:continue
        for j,id_ in enumerate(ring):
            inside=ease(-.45,.55,-cos(j*tau/28))
            if not inside:continue
            active=iter(weights[id_].items())
            key,amount=next(active)
            matrix=matrices[key]*amount
            for key,amount in active:matrix+=matrices[key]*amount
            target=(matrix.inverted()@posed.vertices[id_].normal).normalized()
            normal=geo.vertices[id_].normal
            normals[id_]=normal.lerp(target,.9*fall*inside).normalized()
    geo.normals_split_custom_set([normals.get(i.vertex_index,geo.corner_normals[i.index].vector.copy())
                                  for i in geo.loops])
    geo.update()
throat_normals()
scene.frame_set(0)
bpy.context.view_layer.update()
selected=[body,rig]
for obj in bpy.context.scene.objects:obj.select_set(obj in selected)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(out/(name_base+'.glb')),export_format='GLB',
    use_selection=True,export_yup=True,export_apply=False,export_materials='EXPORT',
    export_morph=False,export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE',
    export_animations=True,export_skins=True,export_def_bones=False,export_leaf_bone=False,
    export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,
    export_nla_strips_merged_animation_name='ReedLift',export_extras=True)
data=(out/(name_base+'.glb')).read_bytes()
doc=json.loads(data[20:20+int.from_bytes(data[12:16],'little')].decode('utf-8'))
meshpart=doc['meshes'][0]['primitives'][0]
required={'POSITION','NORMAL','COLOR_0','TEXCOORD_0','JOINTS_0','WEIGHTS_0'}
assert required<=set(meshpart['attributes']) and len(doc['skins'])==1 and len(doc['animations'])==1
print('Ting',len(data),doc['accessors'][meshpart['indices']]['count']//3,'triangles',
    len(doc['skins'][0]['joints']),'bones',len(doc['animations'][0]['channels']),'tracks')
def aim(o,p):o.rotation_euler=(V(p)-o.location).to_track_quat('-Z','Y').to_euler()
world=scene.world=bpy.data.worlds.new('SlateMist')
world.use_nodes=True
bg=world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.104,.158,.173,1);bg.inputs[1].default_value=.68
for at,c,power,size in [((-2.6,-1.35,3.1),(1,.864,.721),196,2.24),
        ((1.35,-2,1.35),(.86,.952,1.),78,2.1),((1.5,1.,2.1),(1,.96,.88),167,1.73)]:
    bpy.ops.object.light_add(type='AREA',location=at)
    light=bpy.context.object;light.data.energy=power;light.data.color=c
    light.data.size=size;light.data.use_shadow=True;aim(light,(0,0,.56))
bpy.ops.object.camera_add(location=(-3,-.26,.641))
cam=scene.camera=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=1.43
cam.data.clip_start=.01;cam.data.clip_end=30
aim(cam,(0,0,.503))
scene.render.resolution_x=840;scene.render.resolution_y=672
scene.render.filepath='//'+name_base+'.png'
scene.render.film_transparent=False
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/(name_base+'.blend')))
for name,frame,pos,aimAt,scale in [] if '--no-stills' in args else [
    ('rest',1,(-3,-.22,.69),(0,0,.5),1.45),
    ('turn',15,(-1.56,-3,1.04),(0,0,.5),1.4),
    ('spread',53,(.89,-3,1.76),(0,.12,.57),3.3),
    ('carry',66,(.17,1.2,3.97),(0,.08,.54),3.13),
    ('aloft',79,(-1.47,1.99,3.06),(0,.12,.56),3.18)]:
    # Preserve the five one-based 30 Hz preview references on the 60 Hz timeline.
    scene.frame_set(2*frame-2)
    cam.data.ortho_scale=scale;cam.location=pos;aim(cam,aimAt)
    scene.render.filepath=str(out/(name_base.lower()+'-'+name+'.png'))
    bpy.ops.render.render(write_still=True)

