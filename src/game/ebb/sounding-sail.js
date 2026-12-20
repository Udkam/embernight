import * as T from '../../vendor/three.min.js';
import {carpentry} from './festival-joinery.js';
import {loftLevel} from './sounding-loft.js';
import {carpPose,tackle} from './sounding-carp.js';
import {partingRain} from './sounding-vapour.js';
const {PI,sin,cos,hypot,min,max}=Math;
const backing={value:null},ready={value:0};
let pending=false;
function print(){
 if(pending||typeof Image==='undefined')return;
 pending=true;
 const image=new Image();
 image.decoding='async';
 image.onload=()=>{
  const cloth=new T.CanvasTexture(image);
  cloth.anisotropy=4;
  backing.value=cloth;ready.value=1;
 };
 image.onerror=()=>{pending=false;};
 image.src=new URL('./river-inside.png',import.meta.url).href;
}

// Eight equal-width leaves bend along their sewn battens. Each section
// rotates around the previous seam. No change in sail length when stowed.
const leaves=8,divisions=24,edge=4.64/leaves;
export function leech(lift,flutter=0,time=0){
 const sections=[[0,0]];
 for(let j=0;j<leaves;j++){
  const bend=.192+(j%2?-1:1)*(1.242-1.145*lift)+.064*j/leaves+
    flutter*.327+.034*lift*sin(j*.782-1.956*time);
  const [z,h]=sections[j];
  sections.push([z+edge*cos(bend),h-edge*sin(bend)]);
 }
 return sections;
}
const corner=(u,z,h)=>{
 // The yard sits crooked on the broken eave. Reef points lift the
 // right corner of the sail above the steam and the workbench.
 const belly=4*u*(1-u),v=z/4.56;
 return [-12.745+7.237*u+v*(1.354-.982*u),3.572+h+1.637*u-.413*belly+
     v*(.448+.296*u-.36*belly),-11.462-1.082*u+z*(1-.23*u)+.381*belly*v];
};
function painting(){
 print();
 const glow={value:0},breath={value:0},cloth=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{printMap:backing,inkReady:ready,glow,breath},
  vertexShader:`
    varying vec2 weave;
    varying vec3 place;
    void main(){
      weave=uv;
      place=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D printMap;
    uniform float inkReady,glow,breath;
    varying vec2 weave;
    varying vec3 place;
    void main(){
     vec2 v=weave;
     float light=1.-smoothstep(.064,.54,length((v-vec2(.467,.493))*vec2(1.,.88)));
     float stripe=min(fract(v.y*8.),1.-fract(v.y*8.));
     vec3 dyes=mix(vec3(.61,.378,.198),texture2D(printMap,v).rgb,inkReady);
     float facing=abs(normalize(cross(dFdx(place),dFdy(place))).y);
     float side=min(v.x,1.-v.x);
     float visible=smoothstep(.012,.023,side);
     float edge=min(side,min(v.y,1.-v.y));
     float stitch=(1.-smoothstep(.0004,.0028,abs(side-.019)))*step(.44,fract(v.y*56.));
     dyes=mix(vec3(.197,.119,.106),dyes,visible);
     dyes*=.66+.34*smoothstep(.014,.043,stripe);
     dyes*=.53+.47*smoothstep(.0,.029,edge);
     float lightCentre=exp(-13.7*dot(v-vec2(.473,.512),v-vec2(.473,.512)));
     float edgeGlow=glow*(.17+.76*light+.28*lightCentre);
     float panels=smoothstep(.014,.169,stripe);
     vec3 reflected=mix(vec3(.092,.11,.124),vec3(.178,.138,.119),side);
     vec3 warm=dyes*(.35+.092*facing+.54*light+.282*lightCentre*(.991+breath));
     vec3 dark=reflected*.62+dyes*vec3(.334,.38,.425)*(.345+.514*light);
     vec3 fabric=mix(dark,warm,glow);
     fabric+=vec3(.054,.021,.002)*edgeGlow*(.091+panels);
     fabric*=1.-.48*smoothstep(.735,1.,v.x);
     float fray=.002+.023*pow(max(0.,sin(v.x*62.83+1.47)),7.)+.008*sin(v.x*77.);
     if(v.y<fray&&v.x<.3)discard;
     gl_FragColor=vec4(fabric+stitch*vec3(.24,.196,.124),.871+.119*light);
    }`
 });
 const g=new T.BufferGeometry(),uv=[],index=[],pts=new T.BufferAttribute(
  new Float32Array((leaves+1)*(divisions+1)*3),3);
 for(let k=0;k<=leaves;k++)for(let j=0;j<=divisions;j++){
  uv.push(j/divisions,1-k/leaves);
  if(!j||!k)continue;
  const a=k*(divisions+1)+j,c=a-1-divisions;
  index.push(c-1,c,a,c-1,a,a-1);
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('position',pts);g.setIndex(index);
 const mesh=new T.Mesh(g,cloth);mesh.name='FishInTheSail';mesh.frustumCulled=false;
 return {mesh,display(edges,load,t){
  for(let k=0;k<=leaves;k++)for(let j=0;j<=divisions;j++)
    pts.setXYZ(k*(divisions+1)+j,...corner(j/divisions,...edges[k]));
  pts.needsUpdate=true;glow.value=load;breath.value=.063*sin(t*3.81)+.038*sin(t*7.98);
 }};
}

// Ropes and the moving head are lengths of timber under the stage lights.
// Keep one reusable position buffer, including the cord trailing the player.
function joints(group,batch,mat){
 const b=batch(),{beam}=carpentry(b);
 const bars=[];
 const box=(w,h,c,lit=0)=>{
  const id=bars.length;
  beam([0,0,0],[1,0,0],w,h,c,lit);
  bars.push({});return id;
 };
 const hems=Array.from({length:6},()=>box(.086,.119,'75492f'));
 const left=box(.066,.071,'b48b4e'),right=box(.066,.071,'b48b4e');
 const stay=box(.064,.062,'9d764c');
 const line=[];
 for(let k=0;k<23;k++)line.push(box(.068,.066,'c49655',k%3===2?.114:.051));
 const mesh=b.bake(mat);mesh.frustumCulled=false;mesh.name='KitchenRunningRig';
 group.add(mesh);
 const pos=mesh.geometry.getAttribute('position'),norm=mesh.geometry.getAttribute('normal');
 const rest=pos.array.slice(),lights=norm.array.slice(),n=pos.count/bars.length;
 const set=(i,A,B)=>{
  const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2];
  const r=hypot(x,z)||1,l=hypot(x,y,z)||1,u=x/r,v=z/r;
  for(let j=i*n;j<(i+1)*n;j++){
   const k=j*3,s=rest[k],a=rest[k+1],d=rest[k+2];
   pos.setXYZ(j,A[0]+s*x-a*y*u/l-d*v,A[1]+s*y+a*r/l,A[2]+s*z-a*y*v/l+d*u);
   const f=lights[k],g=lights[k+1],h=lights[k+2];
   norm.setXYZ(j,f*x/l-g*y*u/l-h*v,f*y/l+g*r/l,f*z/l-g*y*v/l+h*u);
  }
 };
 return (edge,pose,p)=>{
  const a=corner(0,...edge),d=corner(1,...edge);
  for(const [k,id] of hems.entries())set(id,corner(k/6,...edge),corner((k+1)/6,...edge));
  set(left,[-12.716,4.671,-12.918],a);set(right,[-5.149,5.687,-14.034],d);
  set(stay,[-6.714,.88,-6.724],d);
  const end=pose.rope?[p.x-321-.278,(p.floor||0)+.759,p.y+.127]:null;
  const start=[tackle.x-321,-.661,tackle.y];
  let last=start;
  for(let k=0;k<line.length;k++){
   if(!end){set(line[k],start,start);continue;}
   const q=(k+1)/line.length,u=start[0]+(end[0]-start[0])*q,v=start[2]+(end[2]-start[2])*q;
   const h=max(loftLevel(v,u+321)+.083,start[1]+q*(end[1]-start[1])-.338*sin(PI*q));
   const at=[u,h,v];set(line[k],last,at);last=at;
  }
  pos.needsUpdate=true;norm.needsUpdate=true;
 };
}
export function sailPosts(b){
 const {beam}=carpentry(b);
 for(const [u,q] of [[0,[-12.716,4.671,-12.918]],[1,[-5.149,5.687,-14.034]]]){
  const origin=corner(u,0,0);
  beam(origin,q,.196,.179,'73533c');
  beam(q,[q[0]+.737*(1-2*u),2.816,q[2]-2.394],.185,.231,'4d3b31');
 }
 for(let i=1;i<=6;i++)beam(corner((i-1)/6,0,0),corner(i/6,0,0),.173,.152,'3d3331');
}
export function rigSail(group,batch,mat){
 const cloth=painting();group.add(cloth.mesh);
 const rig=joints(group,batch,mat);
 const drops=partingRain(group,(u,t)=>corner(u,...leech(1-.431*(1-t/.864)**3)[leaves]));
 let old=null;
 return (s,t,f)=>{
  const pose=carpPose(s,f.reduced),age=f.reduced?0:t;
  drops(pose.runoff);
  if(old!=null&&pose.lift===old&&!pose.rope&&!pose.flutter&&(f.reduced||old===0))return;
  const edge=leech(pose.lift,pose.flutter,age);
  cloth.display(edge,pose.lift,age);rig(edge[leaves],pose,s.p);
  old=pose.rope||pose.flutter?null:pose.lift;
 };
}
