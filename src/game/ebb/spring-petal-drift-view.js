import {Group} from '../../vendor/three.min.js';
import {springFieldAt} from './spring-fields.js';
import {driftView,driftRelease,driftWater} from './spring-petal-drift.js';
import {driftInk} from './spring-petal-drift-ink.js';

const {sin,cos,hypot,min,max,PI,atan2,sqrt}=Math;
const ease=t=>{const u=max(0,min(1,t));return u*u*(3-2*u);};
const bed=(x,z)=>springFieldAt(x,z)?.floor??-.46;

// Sample the same thread for the renderer and the drops hanging from it.
function seam(q,t,width,dye,dx,dz,u,v,out){
 const s=(1.48+1.97*dye)*width*(u+.017*v*sin(7*u));
 const fold=sin(6*u-.47*t);
 const cross=(.255+.655*dye)*width*(v*(.09+.91*ease(u/.31))+.28*fold*ease(u/.22));
 out.x=q.x+s*dx-cross*dz;
 out.z=q.z+s*dz+cross*dx;
 const y=bed(out.x,out.z)+.046+.021*fold+.028*v*v;
 out.y=y+(q.y-y)*(1-ease(u/.39));
}

function unroll(mesh,q,t,dye,width){
 const {thread,x,z,phase}=q;
 mesh.visible=(phase==='lift'||phase==='follow'||phase==='bloom')&&width>.003;
 if(!mesh.visible)return;
 const turn=(q.dye==='blue'?0:PI)-thread;
 const theta=thread+atan2(sin(turn),cos(turn))*dye;
 const dx=cos(theta),dz=sin(theta);
 const {position:p,uv}=mesh.geometry.attributes,edge={};
 mesh.position.set(x,0,z);
 for(let i=0;i<p.count;i++){
  seam(q,t,width,dye,dx,dz,uv.getX(i),2*uv.getY(i)-1,edge);
  p.setXYZ(i,edge.x-x,edge.y,edge.z-z);
 }
 p.needsUpdate=true;
}

function currents(mesh){
 const g=mesh.geometry,{position,wash}=g.attributes,idx=g.index.array;
 const head={},rim={};
 let count,indices,ox,oz,clock;
 function point(x,y,z,r,g,b,a){
  position.setXYZ(count,x-ox,y,z-oz);
  wash.setXYZW(count,r,g,b,a);
  return count++;
 }
 function tri(i,j,k){idx[indices++]=i;idx[indices++]=j;idx[indices++]=k;}
 // A thin, lifted lip catches the light. The inward face falls down to
 // a darker trough. In the shallows each section follows the rising bed.
 function band(x,z,r,w,power,n,seed,gold){
  if(power<.012)return;
  const base=count;
  for(let j=0;j<n;j++){
   const a=2*PI*j/n,dx=cos(a),dz=sin(a);
   const wave=sin(a*3+seed+clock)+.52*cos(5*a-seed);
   const R=r*(1+.029*wave)+.008*sin(7*a-.38*clock);
   const u=x+dx*R,v=z+dz*R,y=bed(u,v);
   const flash=ease(.58+.53*cos(3*a-.73*clock+seed)+.25*sin(7*a+seed));
   const k=power*(.13+.87*flash),span=w*(.47+.53*flash);
   const first=point(u-dx*span,y+.018,v-dz*span,.019,.224,.32,k*.86);
   point(u+dx*span,y+.026+.005*k,v+dz*span,.61+.49*flash+.12*gold,
    .98+.16*flash-.11*gold,1.08-.35*gold,k);
   const next=j===n-1?base:first+2;
   tri(first,first+1,next);tri(next,first+1,next+1);
  }
 }
 function wave(x,z,t,life,r,n,seed,weight){
  if(t<0||t>=life)return;
  const u=t/life;
  band(x,z,.062+r*u*(2-u),.026+r*.016,weight*ease(u/.062)*(1-ease((u-.35)/.65)),n,seed,0);
 }
 // Each bead has a refracting underside, light on its shoulder and a
 // drawn-out neck. Its axis follows the velocity, never the view.
 function bead(x,y,z,r,neck,dx,dz){
  if(r<.001)return;
  const top=point(x-dx*r,y+r*neck,z-dz*r,1.1,1.13,1.,.99);
  const low=point(x,y-r,z,.02,.28,.49,.86);
  for(let i=0;i<5;i++){
   const a=i*2*PI/5,k=.5-.42*cos(a)+.31*sin(a);
   const j=point(x+r*cos(a),y,z+r*sin(a),.05+.96*k,.56+.55*k,.69+.38*k,.88);
   const b=i===4?top+2:j+1;
   tri(j,low,b);tri(j,b,top);
  }
 }
 function pendant(w,t0,duration,skirt){
  const stop=min(w.held,t0+duration);
  if(w.t<=t0||stop<=t0||w.t>stop+.72)return;
  const at=min(w.t,stop),dt=w.t-at,k=ease((at-t0)/duration);
  const u=at<.75?(at-.42)/.33:(1.08-at)/.33;
  const lift=ease(u);
  const a=w.a+(skirt?-.61:1.09);
  const h=w.floor+.08+.18*lift;
  if(skirt){
   head.x=w.x;head.z=w.z;head.y=h;
   seam(head,clock-w.t+at,ease((at-.42)/.49),0,cos(a),sin(a),2/14,-1,rim);
  }else{
   // Underside of the curled fingertip, measured from the shared
   // flower centre over the actual wrist roll (forward, left, up).
   const f=.012+.007*lift,l=-.046-.004*lift;
   rim.x=w.x+f*cos(w.a)+l*sin(w.a);
   rim.z=w.z+f*sin(w.a)-l*cos(w.a);
   rim.y=h-.0305-.0017*lift;
  }
  const r=(skirt?.036:.038)*sqrt(k),y=rim.y-1.63*r;
  const vx=cos(a+.31)*(skirt?.69:.54),vz=sin(a+.31)*(skirt?.69:.54);
  const vy=(at<.75?1:-1)*(skirt?.51:.85)*6*.18*u*(1-u)/.33;
  const height=max(0,y-w.floor-.018-r),fall=(vy+sqrt(vy*vy+19.62*height))/9.81;
  const x=rim.x+vx*(r+min(dt,fall)),z=rim.z+vz*(r+min(dt,fall));
  if(dt<fall)bead(x,y+dt*(vy-4.905*dt),z,r,1.63-.68*ease(dt/.11),vx,vz);
  else wave(x,z,dt-fall,.43,.51,13,a,.85*sqrt(k));
 }
 function spray(w,t,strong){
  if(t<0||t>.49)return;
  for(let i=0;i<(strong?5:3);i++){
   const a=w.a+.57*i-1.07,dt=t-.009*i;
   const v=(strong?1.88:1.21)+.31*sin(i*4.1),u=dt*4.905/v;
   if(u<=0||u>=1)continue;
   const d=.156+dt*(1.87+.43*cos(i*2.28)),x=cos(a),z=sin(a);
   const r=((strong?.037:.029)+.009*sin(1+i*3.82))*sin(u*PI);
   bead(w.x+x*d,w.floor+.025+dt*(v-4.905*dt),w.z+z*d,r,1.43,x,z);
  }
 }
 return (q,t,hit)=>{
  ox=q.x;oz=q.z;clock=t;count=indices=0;
  mesh.position.set(ox,0,oz);
  const strength=hit?1-ease((hit.t-.42)/.16)+ease((hit.t-1.73)/.46):1;
  const r=.65+.062*sin(t*2.8)+.13*(q.phase==='wait'?1:q.phase==='lift'?1-ease(q.age/.42):0);
  band(ox,oz,r,.047,.94*strength,22,.66,.48);
  band(ox,oz,r*1.33,.028,.62*strength,14,3.21,.16);
  if(hit){
   const {x,z,t:age,held}=hit;
   const incoming=age-.42;
   wave(x,z,incoming,1.02,1.54,29,1.8,.98);
   wave(x,z,incoming-.117,.59,.94,19,.3,.82);
   spray(hit,incoming,false);
   pendant(hit,.51,.165,false);
   pendant(hit,.61,.204,true);
   if(held>=1.03){
    const out=age-1.03;
    spray(hit,out,true);
    wave(x,z,out,1.15,1.69,31,2.9,1.06);
    wave(x,z,out-.116,.81,1.19,23,.97,.91);
   }
  }
  const floor=bed(ox,oz)+.018;
  for(let i=count;i<position.count;i++)position.setXYZ(i,0,floor,0);
  g.setDrawRange(0,indices);
  for(const attr of [position,wash,g.index]){
   attr.clearUpdateRanges();
   attr.addUpdateRange(0,attr===g.index?indices:count*attr.itemSize);
   attr.needsUpdate=true;
  }
 };
}

export function mountDrift(scene){
 let root,art,last,water,disposed=false;
 function draw(s,t,f){
  if(disposed)return;
  const q=driftView(s);
  if(!q?.visible||f.frontGarden||f.wardrobe||f.atlas||f.home||f.scroll||f.mode==='title'){
   if(root)root.visible=false;
   last=null;
   return;
  }
  if(!root){
   root=new Group();root.name='SpringPetalDrift';scene.add(root);
   art=driftInk(root);
   water=currents(art.ring);
  }
  const {flower,cloth,uniforms}=art;
  const {phase,age,x,y,z}=q;
  if(last?.state===s&&s.now===last.time&&last.phase===phase&&last.reduced===f.reduced){
   root.visible=last.visible;
   return;
  }
  const t0=f.reduced?0:s.now,opening=phase==='bloom';
  const release=driftRelease(s);
  const reach=release?.age??(phase==='lift'?age:1.08);
  const hold=ease(reach/.42)*(1-ease((reach-.75)/.33))*(1-ease((release?.elapsed||0)/.24));
  const dye=opening?ease(age/1.12):0;
  const enter=opening?1-ease((age-6.24)/.82):phase==='wait'&&q.done?ease(age/.46):1;
  const distance=hypot(s.p.x-x,s.p.y-z);
  const fade=enter*(1-ease((distance-9.5)/2.3));
  root.visible=fade>.004;
  last={state:s,time:s.now,phase,reduced:f.reduced,visible:root.visible};
  if(!root.visible)return;
  uniforms.clock.value=t0;
  uniforms.fade.value=fade;
  uniforms.kind.value=q.dye==='blue'?-1:1;
  uniforms.colourIn.value=dye;
  flower.position.set(x,y,z);
  flower.rotation.y=.21*sin(t0*.81);
  flower.rotation.x=.062*sin(t0*1.84);
  flower.rotation.z=.042*sin(t0*2.11);
  flower.scale.setScalar(1-.31*hold+.17*dye);
  water(q,t0,f.reduced?null:driftWater(s));
  unroll(cloth,q,t0,dye,ease((reach+(release?.elapsed||0)-.42)/.49));
 }
 function dispose(){
  if(disposed)return;
  disposed=true;last=null;
  // The theatre disposes the scene's geometries before landscape teardown.
  if(root){
   root.visible=false;
   for(const child of root.children)child.material.dispose();
   scene.remove(root);
  }
 }
 return {draw,dispose};
}
