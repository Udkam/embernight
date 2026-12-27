import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {scrollAt,scrollBed,passHalfWidth} from './spring-scroll-terrain.js';

const {cos,sin,hypot,min,max,abs}=Math;
const limit=36;
const vertex=`
 attribute vec4 sole;
 attribute float born;
 varying vec4 pad;
 varying float age;
 uniform float clock;
 void main(){
  pad=sole;
  age=clock<0.||born<0.?2.:max(0.,clock-born);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
const fragment=`
 varying vec4 pad;
 varying float age;
 uniform float retrace;
 void main(){
  vec2 p=pad.xy;
  // The two outer toes sit a little further back. The small print
  // travels heel first, so its toes point the opposite way.
  float fold=step(3.5,pad.w);
  float small=step(1.5,pad.w)-fold;
  float weight=pad.w-2.*small-4.*fold;
  float spread=smoothstep(0.,.39,age);
  float dry=smoothstep(.85,6.4,age);
  vec2 arch=p+vec2(.043,.143);
  float mark=length(arch*vec2(1.,1.14))-.423;
  vec2 toes=vec2(abs(p.x+.065*p.y),p.y);
  mark=min(mark,length((toes-vec2(.161,.366))*vec2(1.,.761))-.135);
  mark=min(mark,length((toes-vec2(.455,.208))*vec2(1.,.91))-.121);
  mark=min(mark,length(p-vec2(-.554,-.064))-.072);
  float tooth=sin(25.*p.x+3.1*p.y)*sin(21.*p.y-6.3*p.x);
  float width=max(.037,fwidth(mark));
  float stamp=1.-smoothstep(-width,width,mark+.026*tooth);
  float bleed=1.-smoothstep(.034,.134+.163*spread,mark+.043*tooth);
  float wet=mix(pad.z,1.,fold);
  vec3 ink=mix(vec3(.034,.093,.117),vec3(.093,.179,.164),small);
  vec3 chalk=mix(vec3(.887,.813,.603),vec3(.804,.916,.786),wet);
  vec3 tint=mix(ink,chalk,wet*stamp);
  float alpha=stamp*(.56+.31*wet)+bleed*(.23+.32*wet)*(1.-stamp);
  if(fold>.5){
   // The returning pressure runs from toes to pad, in the very same
   // steps. No extra prints, arrow or timed prompt is laid over them.
   float pulled=smoothstep(.91,1.04,retrace+pad.z+.076*p.y);
   vec3 white=mix(vec3(.929,.965,.849),vec3(1.,.801,.444),pulled);
   tint=mix(vec3(.046,.119,.156),white,stamp);
   alpha=.94*stamp+.716*bleed*(1.-stamp);
  }
  gl_FragColor=vec4(tint,weight*alpha*(1.-dry*(1.-small)*.42));
 }
`;

const branch=['reverse','shelter','ford','bough'];
// Spend one paint-only batch for both sets of tracks. Contact points
// stay in logical metres. A page shift only changes the parent's origin.
export function paperTracks(group,sample){
 const g=new BufferGeometry(),indices=new Uint16Array(limit*6);
 function attribute(key,n){
  const a=new BufferAttribute(new Float32Array(limit*4*n),n).setUsage(DynamicDrawUsage);
  g.setAttribute(key,a);return a;
 }
 const position=attribute('position',3),sole=attribute('sole',4),born=attribute('born',1);
 for(let j=0;j<limit;j++){
  const i=j*4;
  indices.set([i,i+1,i+2,i,i+2,i+3],6*j);
 }
 g.setIndex(new BufferAttribute(indices,1));
 g.setDrawRange(0,0);
 const clock={value:0},retrace={value:-1};
 const ink=new ShaderMaterial({uniforms:{clock,retrace},vertexShader:vertex,fragmentShader:fragment,
  side:DoubleSide,transparent:true,forceSinglePass:true,depthTest:true,depthWrite:false,toneMapped:false});
 const prints=new Mesh(g,ink);
 prints.name='ScrollPawTrail';prints.visible=false;prints.frustumCulled=false;
 prints.layers.set(paintOnlyLayer);prints.renderOrder=1;group.add(prints);

 let count=0,last,parity=0;
 function print(x,z,dx,dz,r,wet,strength,time){
  if(count>=limit||strength<=.002)return;
  const l=hypot(dx,dz);
  if(l<.01)return;
  const a=dx*r/l,b=dz*r/l;
  for(let i=0;i<4;i++){
   const u=i===0||i===3?-1:1,v=i<2?-1:1;
   const px=x+a*v-b*u,pz=z+b*v+a*u;
   const k=count*4+i;
   position.setXYZ(k,px-prints.position.x,sample(px,pz)+.024,pz-prints.position.z);
   sole.setXYZW(k,u,v,wet,strength);
   born.setX(k,time);
  }
  count++;
 }

 function child(q){
  // One little counter-trail goes east from the dry thalweg. Once
  // found, only the lead to the next stop remains prominent.
  const next=q.nodes?.find(m=>!m.done&&branch.includes(m.kind));
  if(!next)return;
  const k=branch.indexOf(next.kind);
  const from=k?q.nodes.find(m=>m.kind===branch[k-1]):{x:0,z:-10};
  if(!from)return;
  const dx=next.x-from.x,dz=next.z-from.z,l=hypot(dx,dz);
  const n=k===0?9:11;
  for(let j=0;j<n;j++){
   const u=(j+.67+.066*sin(j*2.55))/(n+.41);
   const lift=(j%2?.123:-.123)+.31*sin(5.71*u);
   const x=from.x+u*dx-lift*dz/l,z=from.z+u*dz+lift*dx/l;
   const range=hypot(q.x-x,q.z-z);
   if(range>15.7)continue;
   const bed=scrollBed(q.seed,x,z);
   // The animal waits on the bank. Do not forge its crossing on water.
   if(bed.clearance<.26||k===2&&bed.water>.16)continue;
   const dir=k===0?-1:1;
   const pressure=min(1,(15.7-range)*.32)*(k?.51:.88);
   print(x,z,dx*dir,dz*dir,.221+.023*sin(j*1.84),bed.water>.25?.97:0,2+pressure,-1);
  }
 }
 // Keep one foot of each accepted pair, always anchored at the same
 // first step. The skipped contacts still count for the walking rule.
 function onCrease(path){
  for(let j=0;j<path.length&&count<18;j+=2){
   const p=path[j];
   print(p.x,p.z,cos(p.a),sin(p.a),.292,j/max(1,path.length-1),4.97,-1);
  }
 }
 // Walked back through the same throat: keep the more recent paw.
 // The buffer is written newest-first, in its small floating origin.
 function alreadyPressed(x,z){
  const px=x-prints.position.x,pz=z-prints.position.z;
  for(let k=0;k<count*4;k+=4){
   const dx=px-.5*(position.getX(k)+position.getX(k+2));
   const dz=pz-.5*(position.getZ(k)+position.getZ(k+2));
   if(dx*dx+dz*dz<.49*.49)return true;
  }
  return false;
 }
 function trail(q,marks,pass){
  const {trail}=q;
  // A dry approach can complete the story but cannot invent a wet pad.
  const paired=(marks&20)===20;
  for(let j=trail.length-1;j>0&&count<limit;j--){
   const a=trail[j-1],b=trail[j],dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz);
   if(l<.14||l>1.72)continue;
   const range=hypot(b.x-q.x,b.z-q.z);
   if(range>16.8)continue;
   const side=(j+parity)%2?.142:-.142;
   const x=b.x-side*dz/l,z=b.z+side*dx/l;
   let throat=false,approach=false;
   if(pass){
    const rx=b.x-pass.x,rz=b.z-pass.z;
    const u=abs(rx*pass.ux+rz*pass.uz),v=abs(rx*pass.nx+rz*pass.nz);
    // Retiring the white prints must not reveal two rows of old steps
    // underneath. A new crossing leaves its own ordinary footprints.
    const old=pass.sides!==3||b.t<=pass.openAt;
    if(old&&u<5.56&&abs(v-pass.r-1.65)<1.32)continue;
    approach=old&&u<pass.length*.5+pass.r+3.2&&v<pass.r+4.8;
    if(approach&&(j+parity)%2)continue;
    throat=pass.sides===3&&u<passHalfWidth&&v<pass.r+.4;
    if(throat&&alreadyPressed(x,z))continue;
   }
   const bed=throat?scrollAt(q.state,b.x,b.z):scrollBed(q.seed,b.x,b.z);
   if(bed.clearance<.22)continue;
   const wet=min(1,bed.water*2.31+.17*bed.ink);
   const fade=min(1,(16.8-range)/3.6);
   print(x,z,dx,dz,approach?.267:.316,wet,fade*(.63+.34*wet)*(approach?.58:1),b.t);
   if(paired&&wet>.73&&abs(b.x-28)<3.34&&abs(b.z+12)<3.81){
    // Place the smaller stride off the path centre, a little behind.
    // At the walking pitch a closer pair reads as a fifth toe.
    const flank=.54+.39*side,lag=.174+.25*side;
    const u=b.x-(flank*dz+lag*dx)/l,v=b.z+(flank*dx-lag*dz)/l;
    const beside=scrollBed(q.seed,u,v);
    if(beside.clearance>=.22&&beside.water>=.22)
     print(u,v,dx,dz,.192,1,2+.91*fade,-1);
   }
  }
 }
 function draw(q,now,quiet,hidden,pass){
  if(!q||hidden){prints.visible=false;return;}
  clock.value=quiet?-1:now;
  const path=pass?.tracks,first=path?.[0],end=path?.at(-1);
  const reach=pass?.armed&&end?abs((end.x-first.x)*pass.ux+(end.z-first.z)*pass.uz):0;
  retrace.value=reach ? .05+min(1,2.35/reach)*pass.back : -1;
  const a=q.trail,tail=a.at(-1);
  if(last&&last.entry===q.entry&&last.seed===q.seed&&last.marks===q.marks&&
    last.gx===pass?.x&&last.gz===pass?.z&&last.sides===pass?.sides&&
    last.steps===path?.length&&last.sx===first?.x&&last.sz===first?.z&&
    last.ex===end?.x&&last.ez===end?.z&&last.angle===end?.a&&
    last.n===a.length&&last.t===tail?.t&&last.x===tail?.x&&last.z===tail?.z&&
    hypot(last.px-q.x,last.pz-q.z)<.64){
   prints.visible=count>0;
   return;
  }
  // Preserve left/right alternation when the director drops the oldest
  // contact from its bounded history.
  if(last&&last.entry===q.entry&&last.t!==tail?.t){
   const i=a.findLastIndex(b=>b.t===last.t&&b.x===last.x&&b.z===last.z);
   if(i>=0)parity=(parity+last.n-1-i)&1;
  }else if(!last||last.entry!==q.entry)parity=0;
  last={entry:q.entry,seed:q.seed,marks:q.marks,n:a.length,t:tail?.t,x:tail?.x,z:tail?.z,px:q.x,pz:q.z,
   gx:pass?.x,gz:pass?.z,sides:pass?.sides,
   steps:path?.length,sx:first?.x,sz:first?.z,ex:end?.x,ez:end?.z,angle:end?.a};
  // Keep the sub-metre gaps in a float buffer even many pages out.
  // Three combines parent and child origins in double precision.
  prints.position.set(abs(q.x)>32768?Math.round(q.x/48)*48:0,0,
   abs(q.z)>32768?Math.round(q.z/48)*48:0);
  count=0;
  if(path)onCrease(path);
  child(q);
  trail(q,q.marks,pass);
  prints.visible=count>0;
  g.setDrawRange(0,count*6);
  if(count)for(const a of [position,sole,born]){
   a.clearUpdateRanges();a.addUpdateRange(0,count*4*a.itemSize);a.needsUpdate=true;
  }
 }
 return draw;
}
