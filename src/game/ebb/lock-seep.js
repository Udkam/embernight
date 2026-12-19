import {ebbEstuarySurface} from './depth.js';
import * as T from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

// Water behind the mitre is high, the two mouths in the gate feed the
// scour in front. Only lock-water owns the live field under the fighters.
const vertex=`
varying vec3 spot;
varying vec2 onFace;
uniform float sluice;
uniform float ticks;
void main(){
 spot=position;
 onFace=uv;
 vec3 p=position;
 if(uv.y<0.){
  p.y+=.037*sin(position.z*3.1+position.x*1.4-ticks*2.);
 }else if(uv.y<=1.){
  p.y+=.042*sluice*(1.-uv.y);
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`;
const fragment=`
varying vec3 spot;
varying vec2 onFace;
uniform float sluice;
uniform float ticks;
void main(){
 vec2 p=spot.xz;
 float foam=.0,weight=.0,depth=.0;
 float speed=ticks*(2.11+1.96*sluice);
 float curl=sin(1.727*p.x+sin(p.x*2.794-.721*speed)+sin(p.y*2.432+speed*.53)*.361);
 float wave=sin(4.18*p.y-speed+1.149*curl+.977*sin(p.x*.916+ticks));
 float fine=sin(11.272*p.y-1.716*speed+1.42*sin(p.x*6.22+p.y*1.46));
 float spray=sin(p.x*17.318+sin(p.y*11.318-speed)+.327*wave);
 if(onFace.y<0.){
  float edge=max(.0,1.-smoothstep(.13,.625,abs(p.x)-5.923));
  weight=.861*(1.-smoothstep(16.341,19.761,-p.y+.441*curl));
  depth=1.061;
  foam=smoothstep(.64,.936,.68*wave+.32*fine)*.238;
  foam+=(1.-edge)*.089;
 }else if(onFace.y>2.8){
  vec2 axle=vec2(onFace.x,onFace.y-4.);
  float reach=length(axle*vec2(.924,1.068));
  float breakwater=1.-smoothstep(.52,.961,reach+.147*spray);
  float wheel=sin(21.71*reach+1.67*curl-1.77*speed)*.76+.24*spray;
  weight=breakwater*(.23+.255*sluice+.24*wheel);
  depth=.478;
  foam=.277+.383*wheel+.262*sluice;
 }else if(onFace.y>1.){
  float atEdge=smoothstep(-12.43,-9.11,p.y+.37*curl);
  float channel=sin(p.x*.612+.542);
  float reach=abs(p.x+.238*curl+.173*wave)-.282*channel;
  float arch=1.-smoothstep(4.39,6.319,reach);
  weight=(.937-.649*atEdge)*arch;
  depth=.931-.57*atEdge;
  foam=smoothstep(.631,.94,.452*wave+.433*fine+.294*curl)*.264;
  weight*=1.-smoothstep(-9.153,-8.476,p.y+.204*fine);
 }else{
  float d=onFace.y;
  float jet=1.-smoothstep(.118,.38,d);
  float lengthwise=sin(7.126*p.x+9.163*d+.773*sin(1.336*speed-13.817*d));
  float dash=sin(4.284*p.x+31.79*d-2.07*speed);
  float vein=sin(3.616*p.x+19.31*d-1.74*speed)+.471*dash+.296*spray;
  float splash=1.-smoothstep(.017,.138,abs(d-.306+.032*lengthwise+.021*wave));
  float wake=sin(length(vec2(onFace.x,d-.324)*vec2(.867,2.248))*11.773-1.452*speed-.466*spray);
  float sides=abs(onFace.x+.077*lengthwise);
  float broken=1.-smoothstep(.34,.956,sides-.194*splash-.098*vein);
  weight=broken*(.43+.274*jet+.211*splash-.104*curl);
  weight*=1.-smoothstep(.486,1.,d+.072*wave);
  float white=smoothstep(.52,1.52,vein+.279*spray);
  foam=.161+.318*jet+(.274+.471*white)*splash+.24*white;
  foam+=.128*sluice+.174*wake*(1.-jet);
  depth=.036+.729*d;
 }
 vec3 pool=mix(vec3(.206,.413,.431),vec3(.051,.147,.152),depth);
 vec3 frost=mix(vec3(.56,.691,.631),vec3(.739,.812,.769),.13+.28*fine+.19*wave);
 vec3 colour=mix(pool,frost,clamp(foam,.0,.847));
 float shaft=1.-smoothstep(.063,1.637,abs(p.x+.493*p.y+4.018));
 colour+=vec3(.159,.127,.071)*shaft*(.334+.729*foam);
 gl_FragColor=vec4(colour,weight);
}
`;

// The screen windows in the two leaves and the spouts share a measured
// distance along the beam. This keeps the water attached when diverted.
export const pipes=[[-1,3.144,.477],[1,1.743,.292],[1,4.164,.68]];
export function sluiceFlow(group,pivot,lip,axle,tilt){
 const positions=[],tex=[];
 function facet(a,z,q,r){
  for(const [x,y,h,u,v] of [a,z,q,a,q,r]){
   positions.push(x,y,h);tex.push(u,v);
  }
 }
 for(const s of [-1,1])for(let i=0;i<13;i++){
  const high=(k,edge)=>{
   const d=k/13;
   const front=lip-(edge?.638:4.576);
   return [edge?s*(6.296+1.536*d):0,1.28-2.55*d**3,front*(1-d)+(lip-8.013)*d,0,-1];
  };
  facet(high(i,false),high(i,true),high(i+1,true),high(i+1,false));
 }
 // The water level behind the pressure seal drops to the actual sea
 // before leaving the side walls. The apron in front stays beneath it.
 facet([-6.43,.173,-15.866,0,2],[6.43,.173,-15.866,0,2],[6.35,.027,-8.42,0,2],[-6.35,.027,-8.42,0,2]);
 const [cx,,cz]=axle,c=Math.cos(tilt),s=Math.sin(tilt);
 const wake=(u,v)=>[cx-s*u*2.16+c*v*1.17,ebbEstuarySurface+.054,cz+c*u*2.16+s*v*1.17,u,4+v];
 facet(wake(-1,-1),wake(1,-1),wake(1,1),wake(-1,1));
 const begin=positions.length/3,steps=17;
 for(let i=0;i<pipes.length*steps*6;i++){
  positions.push(0,0,0);tex.push(0,0);
 }
 const geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(positions),3);
 const uv=new T.BufferAttribute(new Float32Array(tex),2);
 geo.setAttribute('position',points);geo.setAttribute('uv',uv);
 const uniforms={ticks:{value:0},sluice:{value:0}};
 const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,
   transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const surface=new T.Mesh(geo,material);surface.name='LockSpillWater';
 surface.layers.set(paintOnlyLayer);group.add(surface);
 let closed;
 return (state,clock,angle)=>{
  uniforms.sluice.value=state.gate;
  uniforms.ticks.value=clock;
  if(closed===angle)return;
  closed=angle;
  const {cos,sin,min,max,abs}=Math;
  let n=begin;
  const point=(d,k,[s,x,width])=>{
   const ax=s*(pivot-x*cos(angle))-.364*s*sin(angle),az=lip-x*sin(angle)+.369*cos(angle);
   const span=width*(.79+1.939*d+state.gate*.5)+.654*max(0,1-6.47*abs(d-.328));
   const arc=min(1,d/.327);
   const px=ax*(1-.179*d)-.142*d+k*span;
   const pz=az+d*(-8.193-az)+.047*k;
   const h=.079+.546*(1-arc*arc)+.143*max(0,1-3.764*abs(d-.342));
   points.setXYZ(n,px,h,pz);
   uv.setXY(n,k,d);n++;
  };
  for(const pipe of pipes)for(let i=0;i<steps;i++){
   const a=i/steps,z=(i+1)/steps;
   point(a,-1,pipe);point(a,1,pipe);point(z,1,pipe);
   point(a,-1,pipe);point(z,1,pipe);point(z,-1,pipe);
  }
  points.needsUpdate=uv.needsUpdate=true;
  geo.computeBoundingSphere();
 };
}
