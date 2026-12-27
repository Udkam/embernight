import {beam} from './upper-craft.js';
import {settCorner} from './wreck-berth.js';
import {dockLights,lamp} from './wreck-lines.js';

const {cos,sin,PI}=Math;
const slate='343d3b',jet='242d30',brick='504c41',cut='76664e',reed='a28857',wet='305050';
const at=(x,h,z)=>[x,h,z];
const mix=(a,d,u)=>a.map((x,i)=>x+(d[i]-x)*u);

function arch(b,x,y,width,h,rise,w,z,angle){
 const point=(u,r,k)=>{
  const d=(width+r)*cos(u);
  return [x+d-angle*k,h+(rise+r)*sin(u),y+d*angle+k];
 };
 const n=13;
 for(let i=0;i<n;i++){
  const a=i*PI/n,d=a+PI*.979/n;
  const key=i===6?.186:0;
  for(const side of [0,z]){
   b.facet([point(a,0,side),point(d,0,side),point(d,w+key,side),point(a,w+key,side)],
    i===6?cut:i%3?brick:slate,false);
  }
  b.facet([point(a,w+key,0),point(d,w+key,0),point(d,w+key,z),point(a,w+key,z)],i%3?slate:brick,true);
  b.facet([point(a,0,z),point(d,0,z),point(d,0,0),point(a,0,0)],jet,false);
 }
 for(const side of [0,PI]){
  const a=point(side,0,0),d=point(side,w,0);
  const v=point(side,w,z),q=point(side,0,z);
  const down=p=>[p[0],-2.5,p[2]];
  for(const [l,r] of [[a,d],[d,v],[v,q],[q,a]])b.facet([l,r,down(r),down(l)],side?slate:brick,false);
 }
}

// The former sluice continues *outside* the open shoulders of DockForecourt.
// The hanging lamp comes off the wall, clear of the east recovery lane.
export function sluiceSeat(b,hub){
 // Water inlet behind the axle, with both piers on the same side of
 // the stair. The arch must not straddle a walking surface.
 arch(b,hub[0],hub[2]-1.479,1.692,.183,.816,.479,.552,-.046);
}
export function oldCityWall(b){
 const p=[6.948,2.67,45.584],d=[2.641,2.826,45.232];
 beam(b,[6.948,-2.6,45.584],p,.308,slate,.249,8);
 beam(b,p,d,.149,'574435',.106,5);
 beam(b,[6.948,1.126,45.584],mix(p,d,.488),.157,'69543b',.121,5);
 beam(b,mix(p,d,.643),mix(p,d,.672),.184,reed,.18,6);
 const q=dockLights[1];
 beam(b,[q.x,q.z+.802,q.y],mix(p,d,.893),.077,'574435',.063);
 lamp(b,q);
}

// A single low arch connects the two real footings of the old freight
// derrick. A passer can go underneath it from the weighing lane.
export function foregroundLock(b){
 arch(b,.281,68.789,1.657,2.071,.877,.608,1.119,-.136);
 const rim=(x,y,z)=>[x+.281,y,z+69.253-.136*x];
 for(let i=-11;i<11;i++){
  const x=i*.284;
  for(const k of [-1,1]){
   const p=(u,v)=>rim(x+u*.284,3.55+.321*((x+.284*u)/3)**4-.459*v,k*1.189*v);
   b.facet([p(0,0),p(1,0),p(1,1),p(0,1)],i%2?'1f2e30':'283438',true);
   beam(b,p(0,0),p(0,1),.048,k<0?'29383b':slate,.043,5);
  }
 }
 beam(b,rim(-3.34,3.76,0),rim(-.61,3.598,0),.126,brick,.128,6);
 beam(b,rim(-.64,3.598,0),rim(3.4,3.739,0),.126,brick,.128,6);
}

export function reedWaterline(b){
 // One thick fork dives under a displaced sett. Two smaller strands
 // disappear into the mortar, following the cracks instead of the trunk.
 const root=(path,base)=>{
  for(let i=1;i<path.length;i++){
   const [a,w]=path[i-1],[d,v]=path[i];
   beam(b,a,d,w,base,v,7);
  }
 };
 root([[[6.29,.928,50.001],.377],[[6.047,.476,50.281],.337],
  [[5.666,.276,50.746],.221],[[5.302,.092,50.883],.136],[[4.622,-.038,50.597],.052]],'514537');
 root([[[5.731,.273,50.652],.155],[[5.883,.107,51.167],.114],
  [[5.697,.079,51.554],.081],[[5.322,-.048,51.764],.028]],'443631');
 root([[[6.349,.716,50.173],.313],[[6.878,.423,50.228],.287],
  [[7.357,.098,50.354],.166],[[7.823,.069,50.111],.077],[[8.291,-.053,50.183],.033]],'473833');
 root([[[6.697,.487,50.152],.199],[[7.029,.323,49.76],.196],
  [[7.134,.129,49.283],.139],[[7.554,-.044,49.161],.051]],'59493b');
 // An uneven pale flood line, partially hidden by the older bark.
 const contour=(t,k)=>[6.306+(.539+.061*sin(3*t)-k*.062)*cos(t),
  .809+.181*sin(t*2.13)+.274*k+.062*cos(t*9),49.957+(.511+.082*cos(5*t)-k*.022)*sin(t)];
 for(let i=1;i<=9;i++){
  const a=.229+(i-1)*.29,d=a+.29;
  b.facet([contour(a,0),contour(d,0),contour(d,1),contour(a,1)],i%3?'8e8470':'86796b',false);
 }
 // A few reeds caught in the eastern fork. The current bent them one way.
 for(const [x,y,z,l] of [[6.839,.517,50.497,1.11],[6.882,.455,50.566,.72],[6.91,.398,50.63,.96]]){
  const a=[x,y,z],d=[x+l*.59,y*.613,z+.19],end=[x+l,.084,z+.081];
  beam(b,a,d,.031,reed,.028,4);beam(b,d,end,.026,reed,.014,4);
  beam(b,mix(d,end,.697),end,.055,'ad956f',.031,5);
 }
}

// Water sits under the broken ends. The new sheet follows the keel, then
// escapes across three mortar seams. Both layers stay under combat marks.
export function bilge(b){
 const row=(q,k)=>[-7.03+2.471*cos(q)*k,50.863+1.765*sin(q)*k];
 for(let i=0;i<28;i++){
  const u=i*PI/14,v=(i+1)*PI/14;
  b.cap([[-7.04,50.861],row(u,1),row(v,1)],.003,'192b2f');
  if(i%5<2)b.cap([row(u,.808),row(v,.798),row(v,.859),row(u,.844)],.004,'465346');
 }
}

export function spill(b){
 // Only the wetted section gets the extra pass. The shader clips the
 // advancing front, the fine capillaries and the streaks between stones.
 b.cap([[-8,49.26],[5.4,49.26],[5.4,61.74],[-8,61.74]],.015,wet);
}

const vec=([x,z])=>'vec2('+x.toFixed(4)+','+z.toFixed(4)+')';
const branches=[4,6,8].map((j,i)=>{
 const a=settCorner(0,j),d=settCorner(1,j);
 // Use the same endpoints as the stone mesh. The last run continues
 // through the next joint before it loses pressure.
 return `{
  vec2 root=${vec(a)}, edge=${vec(d)}-root;
  float t=clamp(dot(q-root,edge)/dot(edge,edge),0.,1.);
  float w=(1.-t)*.107+.036;
  float channel=(length(q-(root+t*edge))-.052-jitter*.173)/w;
  float range=${(5.6+3.16*i).toFixed(2)}+t*3.;
  trace=min(trace,max(channel,range-front));
 }`;
}).join('\n');

// The bell drives a shallow sheet over the lowest courses, never above
// the copper plate or the combat contact shadows. Its clock is simulation
// time, including the paused, reduced-motion and re-entry paths.
export function dampStones(m){
 m.uniforms.wreckNow={value:0};
 m.uniforms.wreckFront={value:0};
 const key='if(wick.w>.001)';
 if(m.fragmentShader?.includes(key))m.fragmentShader=
  'uniform float wreckNow, wreckFront;\n'+m.fragmentShader.replace(key,`
  {
   vec2 q=world.xz;
   vec2 start=vec2(-6.937,51.12),elbow=vec2(-.665,52.912);
   vec2 u=elbow-start,d=q-start;
   float front=19.83*wreckFront;
   float a=clamp(dot(d,u)/dot(u,u),0.,1.);
   float filigree=grit(q*vec2(1.22,3.37)+vec2(.0,wreckNow*.108));
   float jitter=(grit(q*1.363)-.5)+.29*(coarse-.45)+.11*(filigree-.51);
   float inlet=(length(d-a*u)-.36-.435*jitter-.189*sin(9.51*a))/.277;
   float trace=max(inlet,a*6.6-front);
   vec2 seam=vec2(.346,1.0);
   float b=clamp(dot(q-elbow,seam)/dot(seam,seam),.0,7.91);
   float jet=length(q-elbow-b*seam)-.31-.448*jitter-.227*sin(b*2.02);
   trace=min(trace,max(jet/.321,6.62+b*1.317-front));
   ${branches}
   float strength=1.-smoothstep(-.28,1.21,trace);
   if(strength<.012)discard;
   float rim=smoothstep(.43,.67,filigree)*smoothstep(-.39,.14,trace);
   vec3 riverStone=vec3(.061,.142,.151)+vec3(.183,.187,.113)*rim;
   vec3 wetInk=riverStone*vec3(.63,.68,.69)+vec3(.113,.104,.07)*h;
   float ripple=sin(q.y*21.02-7.2*wreckNow+7.526*coarse);
   wetInk+=vec3(.204,.186,.129)*smoothstep(.919,1.,ripple)*smoothstep(.526,.711,filigree);
   c=mix(c,wetInk,.836);
   cutaway*=strength;
  }
  `+key);
 return m;
}
