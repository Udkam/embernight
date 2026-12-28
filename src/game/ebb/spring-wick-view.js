import {Group,Vector2,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {carpentry,frame} from './festival-joinery.js';
import {companyTimber} from './wick-screen.js';
import {wickFrame,wickLane} from './spring-wick.js';
import {mountWickShadow} from './spring-wick-view-shadow.js';
import {hangSilk} from './spring-wick-view-silk.js';

const {cos,sin,hypot,min,max}=Math;
const {lamp,gate,hx,hz,x,z,delay}=wickLane;
const clamp=t=>max(0,min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};

// The only uprights are outboard or on the fixed parts of the curtain.
// The light hangs from the rigging, keeping its entire pool walkable.
function rigging(group,batch,light){
 const timber=batch(),{beam,cord}=carpentry(timber);
 const X=gate.x-x,Z=gate.z-z,lampX=lamp.x-x,lampZ=lamp.z-z;
 for(const sign of [-1,1]){
  const edge=sign*(hz+.09),jamb=Z+sign*(gate.half+.12);
  for(const a of [edge,jamb]){
   beam([X,-.08,a],[X+.71,2.49,a],.135,.14,'432727');
   beam([X+.684,2.27,a],[X+.744,2.47,a],.172,.18,'bc8b4c');
   beam([X,.005,a],[X+.086,.252,a],.232,.244,'6b5951');
  }
  beam([X+.71,2.34,edge],[X+.71,2.34,jamb],.14,.16,'6d3728');
  beam([-hx,.042,edge],[hx,.042,edge],.19,.16,'563425');
  beam([sign*(hx+.08),.044,-hz],[sign*(hx+.08),.044,hz],.16,.18,'543430');
  for(const foot of [-hx,lampX,X,hx]){
   beam([foot,-.093,edge],[foot,.286,edge],.22,.25,'59413a');
   beam([foot,.203,edge],[foot,.235,edge],.25,.27,'ca8d54');
  }
 }
 cord([X+.71,2.45,Z-gate.half-.1],[X+.71,2.45,Z+gate.half+.1],.12,.046,'d3a15f');
 const joint=[lampX,4.02,lampZ];
 // Use the back lintel and the front left corner as the actual supports.
 // Their diagonal passes above the lamp without a mast across either run.
 for(const [a,b,h,base] of [[X+.71,Z-gate.half-.12,5.18,2.34],[-hx-.08,hz+.09,5.83,.044]]){
  const top=[a,h,b];
  beam([a,base,b],top,.153,.145,'493429');
  beam([a-.29,h-.15,b],[a+.29,h-.15,b],.108,.127,'a46b43');
  cord(top,joint,.245,.018,'624634');
 }
 const set=timber.bake(companyTimber(light));
 set.name='WickRigging';group.add(set);

 const basket=batch(),shade=carpentry(basket),at=frame(lampX,3.43,lampZ);
 shade.lathe(at,[[-.69,.062],[-.56,.109,'87452c'],[-.5,.275,'d2904e',.099],
  [-.44,.246,'60352a'],[-.29,.434,'fd9b36',.27],[.019,.485,'ffd58a',.57],
  [.304,.388,'ffc156',.44],[.386,.208,'c08545',.13],[.409,.286,'664331'],
  [.495,.127,'9c6d43'],[.614,.056,'56352a']],12,0);
 for(let i=0;i<6;i++){
  const a=Math.PI*i/3;
  const lip=(r,h)=>at(cos(a)*r,h,sin(a)*r);
  shade.beam(lip(.264,-.47),lip(.498,0),.023,.021,'8d502a');
  shade.beam(lip(.498,0),lip(.235,.412),.024,.022,'814428');
 }
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 mat.uniforms.fade={value:1};
 mat.uniforms.flash={value:0};
 Object.assign(mat,{transparent:true,forceSinglePass:true,depthWrite:false});
 const globe=basket.bake(mat);
 globe.name='WickSuspendedLamp';globe.renderOrder=5;globe.layers.set(paintOnlyLayer);
 group.add(globe);
 return (p,q,f,pulse)=>{
  // A player can walk directly behind the globe. Keep both the face and
  // the delayed ground mark readable under the actual oblique projection.
  const a=f.theta||0,b=f.phi??.75;
  const clear=(dx,dz,h)=>clamp((hypot(dx*cos(a)-dz*sin(a),
    h*cos(b)-(dx*sin(a)+dz*cos(a))*sin(b))-.35)/.99);
  const body=clear(lamp.x-p.x,lamp.z-p.y,2.68);
  const ink=clear(lamp.x-q.shadow.x,lamp.z-q.shadow.z,2.61);
  mat.uniforms.fade.value=.16+.84*min(body,ink);
  mat.uniforms.flash.value=.085*q.power+.33*pulse;
 };
}

function makeWick(batch,light,base){
 const group=new Group();
 group.name='SpringWick';
 const wick={x:lamp.x,y:lamp.z,z:1.68,w:1},latch={x:gate.x,y:gate.z,z:.66,w:0};
 const lamps=[wick,latch,...base];
 const uniforms={walker:{value:new Vector2()},act:{value:new Vector4()},miss:{value:0},
   wind:{value:new Vector4()},shadowFoot:{value:new Vector4()},memory:{value:new Vector4()}};
 const lantern=rigging(group,batch,light);
 hangSilk(group,batch,light,uniforms);
 const shade=mountWickShadow(group,light);
 return {group,lamps,draw(p,q,f){
  // Follow the first accepted sample of this crossing, even if a render
  // frame is skipped. Never infer that the curtain is open from the timer.
  const stamp=q.pending&&(q.recall||q.trail.find(a=>a.stamp===q.stamp));
  const ready=stamp?clamp((q.t-(stamp.at??stamp.t))/delay):0;
  const thread=q.open?1:f.reduced&&q.pending?.58:ready;
  const held=q.passed||q.done||p.x>gate.x-p.r+.0001;
  const balance=held||q.t===q.openAt?1:q.open?clamp((q.until-q.t)/q.hold):0;
  const miss=q.phase==='miss'?(f.reduced?.32:clamp(1-(q.t-q.missAt)/.56)):0;
  // Only wind in the hanging cloth anticipates the echo. The sill lights
  // on the simulation tick, even if a missed step is recalled at the gate.
  const age=q.t-q.openAt,remaining=q.until-q.t;
  // A runner already leaning against the closed fold gets clearance by
  // the time its centre crosses X, even on the first step of a dash.
  const toe=p.x-gate.x+p.r;
  const aligned=ease((gate.half-Math.abs(p.y-gate.z))/p.r);
  const clearance=q.passed?1:max(ease(toe/p.r),ease(age/.114)*ease(1+toe/1.35)*aligned);
  const raised=q.open?max(clearance,ease(age/.265))*(held?1:.8+.2*ease(remaining/.36)):
    q.openAt>=0&&remaining<=0?.8*(1-ease(-remaining/.305)):0;
  const lift=f.reduced?+q.open:raised;
  const pulse=!q.open?0:f.reduced?.41:1-ease(age/.55);
  const separate=hypot(p.x-q.shadow.x,p.y-q.shadow.z);
  uniforms.walker.value.set(p.x-x,p.y-z);
  uniforms.act.value.set(thread,+q.open,balance,+q.lit);
  uniforms.miss.value=miss;
  uniforms.wind.value.set(f.reduced?0:q.t,lift,pulse,f.reduced?0:1);
  uniforms.shadowFoot.value.set(q.shadow.x-x,q.shadow.z-z,ease(separate/1.21),+q.echo);
  uniforms.memory.value.set((q.print?.x??lamp.x)-x,(q.print?.z??lamp.z)-z,
    q.power,q.print&&!q.done?(q.canRecall?1:q.pending?.83:.32):0);
  wick.w=.64+.29*Number(q.lit)+.27*Number(q.echo)+.24*pulse;
  latch.w=q.open?-(.48+.46*balance):.16+.28*thread+.43*miss;
  lantern(p,q,f,pulse);
  shade(q,!!f.reduced);
 }};
}

// Wick can already be in the stage cache after a title or an older visit.
// Keep its actual floor, fans, screening room and original lamp list intact.
export function mountSpringWick({court,batch,light}){
 const {group,draw,lamps}=court;
 let stage;
 court.draw=function(s,t,f){
  draw.call(court,s,t,f);
  const q=wickFrame(s);
  if(!q||!s.run||s.cut||s.fight||s.death||f.frontGarden||f.wardrobe||f.atlas||f.mode==='title'){
   if(stage){stage.group.visible=false;court.lamps=lamps;}
   return;
  }
  if(!stage){
   stage=makeWick(batch,light,lamps);
   group.add(stage.group);
  }
  stage.group.visible=true;
  stage.draw(s.p,q,f);
  court.lamps=stage.lamps;
 };
 return court;
}
