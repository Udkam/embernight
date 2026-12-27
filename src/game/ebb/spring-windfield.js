// WindField is built in the survey's world metres. The windward lip carries
// the weight of the pod. Its hollow silhouette stays behind the running line.
import {BufferAttribute,BufferGeometry,Float32BufferAttribute,Mesh,Vector2,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {ring} from './aurora-bough.js';
import {carpentry,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {windX,windZ} from './spring-wind-sample.js';

const {sin,cos,hypot,min,max,PI}=Math;

// The wind exposes the edge of a dark layer through the chalk. Windward
// flanks catch a little light, with most of the split still under the turf.
export function fieldSurface(material,field){
 if(field.id!=='WindField'||!material.fragmentShader?.includes('#define SPRING_GROUND')||material.uniforms.windCentre)return material;
 material.uniforms.windCentre={value:new Vector2(...field.center)};
 // Let the actual grass beds stain the stone. Compute their soft footprint
 // once per vertex so the full-screen fragment path needs no search.
 material.uniforms.tussocks={value:drifts.map(([x,z,u,v])=>new Vector4(x,z,u-x,v-z))};
 material.uniforms.bedWidth={value:Float32Array.from(drifts,d=>1/(d[4]+.43)**2)};
 material.vertexShader=`uniform vec4 tussocks[${drifts.length}];
   uniform float bedWidth[${drifts.length}];
   varying float turf;
 `+material.vertexShader.replace('world = q.xyz;',`
   world = q.xyz;
   turf=0.;
   for(int i=0;i<${drifts.length};i++){
    vec2 ab=tussocks[i].zw,ap=world.xz-tussocks[i].xy;
    float r=clamp(dot(ap,ab)/dot(ab,ab),0.,1.);
    vec2 off=ap-r*ab;
    float pocket=1.-smoothstep(.03,1.22,dot(off,off)*bedWidth[i]);
    turf=max(turf,pocket*(.46+2.16*r*(1.-r)));
   }
 `);
 material.fragmentShader='uniform vec2 windCentre; varying float turf;\n'+material.fragmentShader.replace('// SUN_AFTER_VALE',`
   {
    vec2 rock=world.xz-windCentre;
    float along=dot(rock,vec2(${windX},${windZ}));
    float bed=dot(rock,vec2(${-windZ},${windX}))+1.29*(world.y-4.6);
    float shear=grit(vec2(.24*along,.46*bed));
    float fold=bed+1.31*shear+.38*grit(rock*.63)+.07*coarse;
    float sediment=grit(vec2(.111*along+.053*bed,.217*fold)+vec2(6.4,1.3));
    float ashBed=grit(vec2(.53*along,fold*2.91));
    float slab=.68*sediment+.25*shear+.07*ashBed;
    float pen=max(.001,fwidth(slab));
    float outcrop=smoothstep(2.1,8.2,length(rock));
    float rim=smoothstep(.42,.78,.74*shear+.26*coarse)*(.19+.81*outcrop);
    float split=1.-smoothstep(.004,.032+pen,abs(slab-.46));
    float lip=1.-smoothstep(.002,.016+pen,abs(slab-.491));
    float flint=smoothstep(.33,.62,slab+.047*(scuff-.5));
    float duff=smoothstep(.04,.87,turf*(.61+.69*ashBed+.32*coarse));
    float worn=smoothstep(2.9,4.48,world.y)*smoothstep(.54,.9,n.y);
    vec3 stoneInk=c*mix(vec3(.87,.818,.91),vec3(.612,.533,.708),flint);
    stoneInk*=.984+.121*(ashBed-.5)+.089*(shear-.5);
    stoneInk+=vec3(.027,.011,.024)*flint;
    stoneInk+=rim*(vec3(.101,.083,.077)*lip*(.27+.73*h)
                 -vec3(.108,.126,.081)*split)/(1.+20.*pen);
    vec3 mossInk=stoneInk*vec3(.56,.65,.56)+vec3(.058,.064,.034);
    stoneInk=mix(stoneInk,mossInk,duff);
    c=mix(c,stoneInk,worn);
   }
   // SUN_AFTER_VALE`);
 return material;
}

// A weathered keel has two raised lips, a narrow mineral flute between
// them, and a broad, dark reverse. Sweep the cross-section along an uneven
// spline, carrying the same exposed face across forks and pointed breaks.
const flute=[
 [1,0,'ad9ca2'],[.72,.59,'ded5c7'],[.56,.83,'968699'],
 [.13,.51,'5c456b'],[-.19,.81,'918099'],[-.61,.55,'615571'],
 [-1,0,'392f4a'],[-.56,-.73,'51465e'],[.43,-.78,'ab96a2']
];
function keel(face,path,thickness=1,shade=1,steps=4){
 const n=path.length-1;
 let last;
 for(let i=0;i<=n*steps;i++){
  const u=i/steps,[x,y,z,r]=ring(path,u);
  const a=ring(path,max(0,u-.02)),b=ring(path,min(n,u+.02));
  const dx=b[0]-a[0],dy=b[1]-a[1],h=hypot(dx,dy);
  const row=flute.map(([side,depth],j)=>{
   const w=r*side*(1+.17*sin(3.37*u+j*.81)+.11*cos(7.4*u));
   return [x-w*dy/h,y+w*dx/h,z+r*depth*(thickness+.27*cos(4.2*u))];
  });
  if(last)for(let j=0;j<row.length;j++){
   const k=(j+1)%row.length;
   face([last[j],last[k],row[k],row[j]],flute[j][2],0,shade*(.82+.206*cos(2.51*u+j*.18)));
  }
  if(!i||i===n*steps)face(row,'837594');
  last=row;
 }
}

function seedCase(face){
 // The lower lip has broken in two. Each half lifts away from a buried
 // heel; the detached tips frame a sliver of air below the long midrib.
 const lip=[
  [186.41,4.53,-155.48,.85],[187.53,6.17,-156.54,.68],
  [188.44,7.52,-157.03,.54],[190.32,7.88,-158.29,.31],
  [192.17,7.53,-158.6,.12],[193.57,7.85,-158.71,.021]
 ];
 const hook=[
  [200.54,5.04,-158.83,.82],[199.63,6.6,-158.48,.54],
  [197.68,6.92,-158.1,.36],[196.32,7.46,-158.44,.21],
  [195.23,8.14,-158.82,.09],[194.44,8.2,-158.95,.017]
 ];
 const sail=[
  [185.91,4.76,-155.26,.91],[185.67,7.91,-155.14,.57],
  [186.4,9.39,-156.43,.28],[190.05,10.96,-158.26,.49],
  [193.38,10.48,-159.48,.21],[198.83,9.18,-159.31,.29],
  [201.51,9.72,-159.23,.13],[203.37,11.24,-158.98,.016]
 ];
 const vein=[
  [186.17,5.94,-155.23,.54],[187.24,8.39,-156.65,.45],
  [191.71,9.28,-158.29,.29],[194.38,8.89,-158.26,.155],
  [197.73,8.09,-158.78,.34],[199.64,7.38,-158.84,.49],[200.71,5.34,-158.54,.32]
 ];
 keel(face,lip,1.38);
 keel(face,hook,1.15);
 keel(face,sail,1.07,.87);
 keel(face,vein,1.27);
 // The surviving lateral veins run into the valves at a tangent. Several
 // have eroded away at the tips, so the windows are deliberately unequal.
 const join=(curve,t,r)=>[...ring(curve,t).slice(0,3),r];
 for(const path of [
  [join(vein,.78,.38),[187.09,9.58,-156.94,.147],join(sail,2.83,.106)],
  [join(vein,1.14,.21),[189.11,10.12,-157.59,.075],join(sail,3.67,.099)],
  [join(vein,1.86,.141),[192.72,9.89,-158.96,.062],join(sail,4.37,.109)],
  [join(vein,2.71,.19),[195.33,9.43,-158.98,.069],join(sail,4.83,.081)],
  [join(vein,3.87,.195),[198.96,8.68,-158.99,.092],join(sail,5.95,.046)],
  [join(vein,4.76,.21),[200.23,8.34,-159.09,.11],join(sail,6.53,.082)],
  [join(lip,2.33,.28),[189.58,8.58,-157.82,.103],join(vein,2.23,.07)],
  [join(lip,3.4,.18),[191.85,8.56,-158.16,.057],join(vein,2.91,.095)],
  [join(hook,2.28,.17),[198.44,7.13,-158.5,.057],join(vein,4.64,.12)],
  [join(hook,3.48,.148),[196.01,8.12,-158.49,.087],join(vein,3.83,.172)],
  [join(sail,.81,.37),[184.9,8.71,-155.11,.186],[185.26,10.35,-156.26,.067],
   [186.59,11.39,-156.44,.018]],
  [join(sail,1.84,.23),[185.9,9.13,-155.62,.092],[185,9.59,-155.52,.051]],
  [join(sail,4.15,.14),[195.66,10.13,-159.96,.12],[198.45,10.38,-159.31,.031]],
  [join(hook,1.14,.27),[198.94,6.15,-158.13,.139],[196.66,5.72,-158.25,.044]],
  [join(lip,1.37,.31),[189.64,6.82,-157.72,.156],[190.62,7.29,-158,.076],join(lip,4.16,.069)]
 ])keel(face,path,.93,1.02,3);
}

// Riven basalt: the folds of one purple inclusion are continuous around
// all facets. The shingled bases intersect the island below its walking skin.
function crags(face){
 const corners=[[-1,-.34],[-.56,-1],[.61,-.76],[1,.22],[.58,.86],[-.62,.71]];
 for(const [x,z,h,w,d,slope] of [
  [185.21,-156.58,6.71,1.73,1.4,1.13],[187.34,-157.28,6.07,1.76,1.48,-.63],
  [185.11,-155.02,5.78,1.92,1.04,.83],[188.71,-157.81,5.96,1.84,1.15,-.63],
  [200.28,-159.09,6.51,1.67,1.17,.87],[202.52,-158.61,6.07,2.55,1.51,-.43],
  [204.96,-157.81,6.48,1.31,1.14,.91],[199.07,-158.35,5.75,1.16,1.06,-.26],
  [183.11,-148.87,4.16,1.15,2.49,-.46],[181.78,-143.22,3.91,1.33,2.14,.27],
  [193.82,-159.17,5.6,2.55,1.29,.32]
 ]){
  let last;
  for(const [height,size,colour] of [
   [water-.33,1.73,null],[h-2.31,1.38,'352f46'],[h-1.3,1.06,'514561'],
   [h-1.02,1.01,'403352'],[h-.935,1.03,'987bb4'],[h-.51,.91,'594864'],
   [h-.17,.82,'51455d'],[h,.61,'827286']
  ]){
   const row=corners.map(([u,v],i)=>{
    const tilt=slope*u-.34*v+.19*sin(i*1.82+x);
    const turn=(1-size)*sin(x*1.64+i);
    return [x+w*u*size-.64*(1-size)+.4*turn,height+(height<0?0:tilt),
     z+v*d*size+.27*(size-1)+.21*turn];
   });
   if(last)for(let i=0;i<row.length;i++){
    const j=(i+1)%row.length;
    face([last[i],last[j],row[j],row[i]],colour,0,.87+.16*sin(i*3.61+x));
   }
   last=row;
  }
  face(last,'86738c');
 }
}

// Pieces of the shell are caught edge-on in the scree. The concave inner
// lining winds towards a cut point; its opposite edge disappears in stone.
function shells(face){
 const section=[[-.42,.16,'715e77'],[-.58,.73,'a08b96'],[-.45,.8,'d9cbb1'],
  [-.29,.51,'8c7182'],[-.08,.29,'553e58'],[.29,.37,'766477'],
  [.47,.59,'d8cab0'],[.55,.48,'40334b'],[.48,.07,'362b42']];
 for(const [x,y,z,dx,dz,w,h] of [
  [182.68,4.55,-147.25,1.69,-5.36,1.16,1.54],
  [183.21,4.31,-148.13,1.61,-4.5,.58,.94],
  [184.32,4.72,-151.77,1.48,-3.28,.98,1.76],
  [191.44,5.52,-158.79,4.83,.19,1.31,1.34],
  [196.12,5.39,-158.46,-2.73,.25,.66,.72],
  [203.76,5.31,-157.34,2.86,1.07,.94,1.25]
 ]){
  const length=hypot(dx,dz);
  let last;
  for(let i=0;i<=11;i++){
   const t=i/11,u=sin(PI*t)**.68;
   const rise=h*(-.61+.92*t-.12*sin(PI*2.46*t));
   const row=section.map(([v,k],j)=>{
    const crest=1+.071*sin(17*t+j)+.103*cos(31*t+j*.25);
    const edge=u*w*(v+.17*sin(4.8*t));
    return [x+t*dx-dz*edge/length,y+rise+h*(k*u*crest-.39*(t-.5)*v),z+t*dz+dx*edge/length];
   });
   if(last)for(let j=0;j<row.length;j++){
    const k=(j+1)%row.length;
    face([last[j],last[k],row[k],row[j]],section[j][2],0,.7+.31*u);
   }
   last=row;
  }
 }
}

// The same ribbed rock reappears just above the walking surface. Follow
// the sloping survey at each lip and bury both ends among the roots.
function shale(face,field){
 const section=[[-1,-.065],[-.73,-.008],[-.43,.016],[.23,.007],[.57,.026],[.69,.013],[1,-.064]];
 const shades=['352b42','56495b','554960','443853','887782','3c3045'];
 for(const [x,z,dx,dz,width,bow] of [
  [183.93,-142.14,2.06,-1.04,.37,.23],[184.72,-142.14,1.78,-.74,.18,.09],
  [185.17,-146.23,2.82,-1.52,.53,.31],[185.84,-146.94,1.47,-.91,.22,.18],
  [188.28,-153.41,3.51,.72,.49,.33],[188.96,-152.96,1.54,.67,.19,.12],
  [196.56,-156.09,1.93,.87,.21,-.17],[197.72,-155.83,3.49,2.11,.48,.26],
  [200.31,-154.72,1.92,.58,.26,.24],[196.92,-137.31,2.85,-1.63,.36,.29]
 ]){
  const length=hypot(dx,dz);
  let last;
  for(let i=0;i<=8;i++){
   const t=i/8,crest=sin(PI*t),cut=.8+.18*cos(x+14*t)+.09*sin(23*t+z);
   const row=section.map(([v,h],j)=>{
    const cross=crest*bow+width*v*(.16+.84*crest)*cut+.026*sin(3.29*i+j+x);
    const u=x+t*dx-cross*dz/length,w=z+t*dz+cross*dx/length;
    const lift=h+.005*cos(2*i-j+z)-.069*(1-crest)**3;
    return [u,field.sample(u,w).floor+lift,w];
   });
   if(last)for(let j=0;j<shades.length;j++)
    face([last[j],last[j+1],row[j+1],row[j]],shades[j],0,.73+.19*cos(i*2.78+x));
   last=row;
  }
 }
}

// The split eastern tablet exposes a giant fiddlehead. Each leaflet has a
// ridge and two sloping flanks sunk into the same fault plane as the stem.
function fern(face){
 const at=(u,v,d=0)=>[201.71+u+.48*v,5.17+.845*v,-158.62+.47*u-.293*v+d];
 const contour=[[-1.76,-.51],[-1.53,1.66],[-1.03,2.21],[-1.26,2.63],
  [.29,3.58],[.75,3.49],[1.27,4.31],[2.93,4.82],[2.69,3.83],
  [3.37,2.64],[2.58,2.17],[2.78,.39],[1.56,-.85]];
 let last=contour.map(([u,v])=>at(u,v));
 const centre=at(.6,2);
 for(let i=0;i<last.length;i++)face([centre,last[i],last[(i+1)%last.length]],'524660');
 for(const [depth,scale,tint] of [[-.12,1.047,'776785'],[-.27,1.09,'503965'],
  [-.319,1.088,'ad93bd'],[-.96,.91,'443657']]){
  const row=contour.map(([u,v])=>at(.6+(u-.6)*scale,2+(v-2)*scale,depth));
  for(let i=0;i<row.length;i++){
   const j=(i+1)%row.length;
   face([last[i],last[j],row[j],row[i]],tint,0,.86+.13*sin(i*3.7));
  }
  last=row;
 }
 for(let i=0;i<last.length;i++)face([at(.6,2,-.96),last[i],last[(i+1)%last.length]],'40344c');

 const stem=[[-.94,.14,.128],[-.39,1.02,.085],[.34,1.72,.074],
  [1.28,2.5,.058],[1.43,3.37,.049],[1.78,3.92,.043],[2.31,3.84,.041],
  [2.4,3.42,.04],[2.07,3.28,.037],[1.94,3.53,.033],[2.11,3.61,.012]];
 function relief(path,steps,lit){
  let last;
  const n=path.length-1;
  for(let i=0;i<=n*steps;i++){
   const t=i/steps,[x,y,w]=ring(path,t);
   const a=ring(path,max(0,t-.03)),b=ring(path,min(n,t+.03));
   const dx=b[0]-a[0],dy=b[1]-a[1],r=w/hypot(dx,dy);
   const row=[at(x-dy*r,y+dx*r,-.006),at(x,y,.036+.54*w),at(x+dy*r,y-dx*r,-.006)];
   if(last){
    face([last[0],last[1],row[1],row[0]],'d6d6e0',0,lit);
    face([last[1],last[2],row[2],row[1]],'9185aa',0,lit);
   }
   last=row;
  }
 }
 relief(stem,4,1.14);
 for(const side of [-1,1])for(let i=0;i<10;i++){
  const t=.43+i*.397+(side>0?.17:0),[x,y]=ring(stem,t);
  const [a,b]=ring(stem,t+.04),angle=Math.atan2(b-y,a-x)+side*(1.26+.17*cos(i));
  const size=(.46+.91*sin(.835*t))*(.91+.096*sin(5.9*i+side));
  const end=(u,curl,width)=>[x+size*u*cos(angle-curl*side),y+size*u*sin(angle-curl*side),width*size];
  relief([[x,y,.033],end(.38,.11,.086),end(.76,.23,.061),end(1,.39,.006)],2,.87+.13*cos(2.67*i));
 }
}

// Shelter below the broken pod, the exposed fern and the two low lips.
// X/Z at each end, half width, shoot height, mature crowns, short skirts.
// The gaps reveal bare stone between the beds when viewed along the ridge.
const drifts=[
 [184.21,-137.72,184.05,-139.28,.76,.64,10,6],
 [183.57,-141.42,185.55,-145.62,1.28,1.19,45,22],
 [185.44,-144.29,186,-144.78,.62,.53,7,8],
 [185.62,-149.22,186.16,-150.56,.76,.63,9,8],
 [187.27,-152.4,190.52,-154.82,1.28,1.22,39,21],
 [190.86,-154.27,192.3,-155.96,.72,.54,12,8],
 [195.8,-157.2,197.72,-156.46,.81,.71,11,7],
 [198.34,-155.1,201.32,-156.34,1.49,1.52,52,24],
 [202.36,-154.62,204.28,-154.86,.69,.77,13,9],
 [196.6,-137.26,199.19,-138.4,.77,.86,24,13],
 [202.95,-139.67,204.01,-140.24,.64,.53,9,6]
];
function silver(field){
 const positions=[],anchors=[],tints=[],levels=[[],[],[]];
 let seed=164920;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function crown(root,h,ear,low){
  const [x,y,z]=root;
  function point(p,w,rgb,shine=0){
   positions.push(...p);anchors.push(x,y,z,w);
   tints.push(rgb>>16,rgb>>8&255,rgb&255,shine);
   return positions.length/3-1;
  }
  // The older outer leaves lie over the roots of the next plant.
  // Leave two dark leaves at the foot even at the lowest detail.
  const spin=rand()*2*PI;
  for(let i=0;i<(low?4:6);i++){
   const index=levels[low?(i<2?0:i-1):i<3?0:i<5?1:2];
   const a=spin+i*2.4,dx=cos(a),dz=sin(a);
   const folded=low||i===0||i===3;
   const length=h*(.61+.54*rand()),bow=folded?.71+.35*rand():.18+.35*rand();
   const reach=length*bow,width=folded?.036+.03*rand():.021+.026*rand();
   const blade=folded?0x52645e:i%3===1?0x4c6171:0x72647c;
   let l,r;
   for(let j=0;j<=3;j++){
    const t=j/3,t2=t*t,w=t2*length*(folded?.38:1);
    const arc=folded?t:t*(.35+.65*t);
    const u=x+dx*reach*arc+.24*w,v=z+dz*reach*arc-.08*w;
    const b=y+length*(folded?.17*t+.29*sin(PI*t):t+.17*bow*sin(PI*t)-.52*bow*t2*t);
    if(j===3){
     index.push(l,r,point([u,b,v],w,folded?0x898367:i%3===1?0x91a6ae:0xa29aae));
     break;
    }
    const d=width*(j===1?1:j?.61:.38);
    const left=point([u-d*dz,b,v+d*dx],w,j?blade:0x252536);
    const right=point([u+d*dz,b+.29*d,v-d*dx],w,j?(folded?0x818069:0x7e8b9f):0x3c3a48);
    if(j)index.push(l,r,left,left,r,right);
    l=left;r=right;
   }
  }
  if(!ear)return;
  const index=levels[0],length=h*(1.13+.32*rand()),lean=.11+.39*rand(),span=rand()*.47-.29;
  const lit=rand()>.38;
  const stem=t=>[x+length*lean*t*t,y+length*(t-lean*1.3*max(t-.58,0)**2),z+span*t*t];
  let previous;
  for(const t of [0,.38,.71,.845,1]){
   const p=stem(t),w=length*t*t,d=.016-.008*t;
   const l=point([p[0]-d,p[1],p[2]-d*.4],w,t>.7?0xb7adbe:t?0x69617b:0x342f46);
   const r=point([p[0]+d,p[1],p[2]+d*.4],w,t>.7?0xd5d4d9:t?0x989598:0x4a4654);
   if(previous){
    const [a,b,q,u]=previous;
    index.push(a,b,l,l,b,r);
    if(t>.8)for(let j=0;j<3;j++){
     const side=(t===1?-1:1)*(j%2?1:-1),k=j/3;
     const [cx,cy,cz]=interp(q,p,k),flex=u+(w-u)*k;
     const scale=length*((t===1?.81:1.09)-.29*k)*(.79+.32*rand());
     const dx=scale*(.091*side+.34*lean),dz=.091*scale*sin(j*2.6+spin);
     const barb=.013+.017*scale;
     const base=point([cx,cy,cz],flex,lit?0xaa9fae:0x8c7784,54);
     const left=point([cx+dx*.45-barb,cy+.091*scale,cz+dz*.43],flex+.06*scale,lit?0xc1bec9:0xbfae9b,142);
     const right=point([cx+dx*.45+barb,cy+.085*scale,cz+dz*.61],flex+.06*scale,lit?0xdde1e4:0xc9bbc0,184);
     const tip=point([cx+dx,cy+.23*scale,cz+dz],flex+.148*scale,lit?0xf9f2e3:0xdecfcc,237);
     index.push(base,left,right,right,left,tip);
    }
   }
   previous=[l,r,p,w];
  }
 }
 for(const [x,z,u,v,width,height,count,skirt] of drifts){
  const dx=u-x,dz=v-z,len=hypot(dx,dz);
  const kink=rand()*PI,cleft=.21+.54*rand();
  for(let i=0;i<count+skirt;i++){
   const low=i>=count,t=rand(),k=sin(PI*t);
   const side=low?(rand()<.5?-1:1)*(.74+.48*rand()):rand()+rand()-1;
   const offset=width*(side*(.24+.76*k)+.23*sin(6.7*t+kink));
   const a=x+t*dx-offset*dz/len,b=z+t*dz+offset*dx/len;
   const q=field.sample(a,b);
   if(q.edge<.24||q.edge>(low?3.33:2.46))continue;
   const thickness=(.58+.5*k)*(.58+.42*min(1,9*Math.abs(t-cleft)))*(.69+.31*(1-side*side));
   const h=low?.21+.29*rand():height*thickness*(.79+.41*rand());
   crown([a,q.floor-.033,b],h,!low&&rand()<.22+.59*thickness,low);
  }
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(positions,3));
 g.setAttribute('anchor',new Float32BufferAttribute(anchors,4));
 g.setAttribute('tint',new BufferAttribute(new Uint8Array(tints),4,true));
 g.setIndex(levels.flat());
 g.computeBoundingSphere();
 g.boundingSphere.radius+=1.25;
 let end=0;
 return {g,counts:levels.map(indices=>end+=indices.length)};
}

// Main pass only. A single front passes from ear to ear. The tip catches
// up after the bend, and a passing traveller presses the crown outwards.
const silverVertex=`
 attribute vec4 anchor,tint;
 uniform vec4 gust,springWeather,springPulse;
 uniform float eyeHeight;
 varying vec3 silverInk;
 void main(){
  vec2 d=anchor.xz-vec2(195.,-146.8);
  float t=gust.x;
  float front=.5+.5*cos(.61*d.x-.23*d.y-1.86*t+.55*sin(.88*d.y-.71*t));
  front*=front;
  float wave=abs(distance(anchor.xz,springPulse.xy)-springPulse.z);
  float crest=springPulse.w*(1.-smoothstep(.18,2.1,wave));
  float flutter=sin(4.4*t+anchor.w*2.2-2.7*d.x+1.3*d.y);
  vec2 delta=anchor.xz-gust.zw;
  float r=length(delta);
  float touch=1.-smoothstep(.22,1.18,r);
  vec2 wind=vec2(${windX},${windZ})*(.254*front+.062*flutter+.089*crest);
  vec2 bend=mix(wind,.32*delta/max(.12,r),touch)*gust.y;
  vec3 p=position;
  p.xz+=bend*anchor.w;
  p.y-=anchor.w*(.93*dot(bend,bend)+.18*touch*gust.y);
  // A tall crown in front of the player parts low. Use the current
  // projection so the same gap holds as the spring camera turns side-on.
  vec4 eye=viewMatrix*vec4(gust.z,eyeHeight,gust.w,1.);
  vec4 foot=viewMatrix*vec4(anchor.xyz,1.);
  float scale=(projectionMatrix*foot).w/max(.001,(projectionMatrix*eye).w);
  float nearEye=1.-smoothstep(.88,2.25,abs(foot.x-eye.x*scale));
  float ahead=smoothstep(-.33,.69,foot.z-eye.z);
  p.y=mix(p.y,anchor.y+(p.y-anchor.y)*.19,nearEye*ahead);
  vec3 ink=tint.rgb*mix(.911,1.052,front);
  ink+=vec3(.068,.092,.105)*tint.a*(.4+flutter*.29+crest);
  ink=mix(ink,ink*vec3(1.04,1.,.91),springWeather.y);
  silverInk=mix(ink,vec3(.421,.478,.583),springWeather.x*smoothstep(14.,53.,r)*.54);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;

export function mountFieldArt({root,batch,light,field}){
 const b=batch(),{face}=carpentry(b);
 crags(face);
 shells(face);
 shale(face,field);
 seedCase(face);
 fern(face);
 const bone=light.material();
 bone.uniforms.printGain={value:0};
 const fossil=b.bake(bone);
 fossil.name='WindFossil';

 const {g,counts}=silver(field);
 const material=light.material(),gust=new Vector4();
 material.uniforms.gust={value:gust};
 material.uniforms.eyeHeight={value:0};
 material.vertexColors=false;
 material.vertexShader=silverVertex;
 material.fragmentShader='varying vec3 silverInk; void main(){ gl_FragColor=vec4(silverInk,1.); }';
 const grass=new Mesh(g,material);
 grass.name='WindSilver';
 grass.layers.set(paintOnlyLayer);
 grass.visible=fossil.visible=false;
 root.add(fossil,grass);
 const [cx,cz]=field.center;
 return (s,f)=>{
  const p=s.p,active=s.spring&&p&&!f.wardrobe&&!f.home&&!f.frontGarden;
  const distance=active?hypot(p.x-cx,p.y-cz):Infinity;
  const vista=f.vista||0,atlas=!!active&&f.atlas===true;
  fossil.visible=atlas||distance<45+67*vista;
  grass.visible=atlas||distance<31+19*vista;
  if(!grass.visible)return;
  gust.set(f.reduced?0:s.now??0,f.reduced?0:1,p.x,p.y);
  material.uniforms.eyeHeight.value=(p.floor||0)+(p.z||0)+.84;
  const detail=atlas||f.quality===0||distance>30?0:f.quality===2?2:1;
  g.setDrawRange(0,counts[detail]);
 };
}
