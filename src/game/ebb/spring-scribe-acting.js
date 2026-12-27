import {Vector3,Quaternion} from '../../vendor/three.min.js';
import {turnToThree} from '../swordsman.js';
import {scribeRig} from './spring-scribe-acting-rig.js';
import {ease,slip,whiteStroke} from './spring-scribe-acting-motion.js';

const {sin,cos,PI,min,max,abs}=Math;
const clamp=n=>min(1,max(0,n)),mix=(a,b,u)=>a+(b-a)*u;
const inv=new Quaternion(),point=new Vector3();

// The rig inherits the body rotation. Cancel that transform at the shoe
// so that a turn of the shoulders does not lift the supporting foot.
function plantScribeFoot(body,leg,x,y,z,yaw=0){
 inv.copy(body.quaternion).invert();
 leg.position.set(x,.259+y,z).sub(body.position).applyQuaternion(inv);
 leg.rotation.set(0,yaw,0);
 leg.quaternion.premultiply(inv);
}

function stepFeet(e,body,g,move,flight,stride){
 const phase=(e.walk||0)*PI/1.16;
 const a=(e.drift??e.a)-e.a,dx=-sin(a),dz=cos(a);
 for(const side of [-1,1]){
  const leg=g(side===1?'LegR':'LegL');
  const u=(phase/PI+(side<0?1:0))%2;
  // A linear stance travels back as fast as the root travels forward.
  // On the free half step a cycloid places the shoe ahead of the hips.
  const lift=u>1?sin(PI*(u-1))**2:0;
  const advance=(.5-u+2*ease(1,2,u))*move*1.16/e.size;
  plantScribeFoot(body,leg,.313*side+advance*dx+.063*flight*side,
   .094*lift*move+(side===1?.109*flight:0)+max(0,side*stride)*.083,
   -.068*side+advance*dz+side*(.183*flight+.197*stride),side*.074);
 }
}

function gesture(e,reduced){
 const a=e.attack,wind=a?.stage==='wind',recover=a?.stage==='recover';
 // On a successful parry the simulation removes the attack at once.
 // Reconstruct its release key from the committed verb and the stun
 // clock. No cached previous frame, even when landing on a hit stop.
 const broken=!a&&e.stun>0&&e.ai==='swing'&&e.prev;
 const off=broken?clamp((.362-e.stun)/.362):0;
 const id=a?.id||broken;
 const dive=id==='brushDive',up=id==='brushUp',wash=id==='brushWash',hook=id==='strokeHook';
 const sec=wind?-a.left:!a?0:a.live+(recover?a.recovery-a.left:0);
 const end=recover?clamp(1-a.left/a.recovery):off;
 const w=wind?clamp(a.winded/a.wind):1;
 const dip=dive&&wind?slip(a.winded/.39):0;
 const prep=wind?ease(dive?.11:.027,dive?.58:.71,w):1;
 const weight=id?prep*(1-ease(broken?0:.08,1,end)):0;
 const sweep=ease(dive?-.202:wash?-.23:-.178,dive?-.008:wash?.004:.071,sec);
 const white=whiteStroke(sec);
 const stroke=up?white.lift:sweep;
 const arms=weight*(up?white.elbow:sweep),hips=weight*(up?white.hips:ease(-.258,-.008,sec));
 const raise=weight*(1-stroke),draw=weight*stroke;
 const release=ease(.056,.424,end)*(1-ease(.424,.946,end));
 const catchUp=weight*(up?white.elbow:ease(-.104,.147,sec));
 const force=reduced?.72:1;
 return {dive,up,wash,hook,dip,weight,arms,hips,raise,draw,release,catchUp,force,
  stop:broken?sin(PI*off):0,look:wind?ease(0,.22,w)*(1-ease(.52,.85,w)):0,
  stride:dive?ease(-.14,.045,sec)*(1-ease(.12,.86,end)):0};
}

export function performScribe(e,root,g,t,reduced,trace,tipPitch){
 const body=g('Body'),pen=g('ArmL'),paper=g('ArmR'),head=g('Head');
 if(!body||!pen||!paper||!head||!g('LegL')||!g('LegR'))return null;
 const rig=scribeRig(body,pen,paper);
 const {dive,up,wash,hook,dip,weight,arms,hips,raise,draw,release,catchUp,force,stop,look,stride}=gesture(e,reduced);
 const brace=trace?.weight||0,track=trace?.track||0,scene=e.paperScene||0;
 const pivot=e.pivot,side=pivot?.side||1;
 const jump=pivot?clamp((pivot.t-pivot.hold)/pivot.dur):0;
 const flight=sin(PI*jump);
 const dodge=pivot?slip(pivot.t/(pivot.hold+pivot.dur)):0;
 const lag=pivot?slip((pivot.t-.0667)/(pivot.hold+pivot.dur-.0667)):0;
 const ground=(e.floor||0)+.021,air=(e.z||0)+flight*(pivot?.h||0);
 const dying=e.hp<=0,fall=dying?clamp(1-e.fallen/.632):0;
 const broken=e.stagger?ease(0,.22,1.142-e.stagger)*ease(0,.245,e.stagger):0;
 const bend=dying?.67+.33*ease(.02,.49,fall):broken;
 const recover=e.stun&&e.ai!=='swing'?sin(PI*clamp(e.stun/.168)):0;
 const change=e.phaseTime?sin(PI*clamp(e.phaseTime/(e.leap||1.25))):0;
 // Glancing blows displace the ribs, never the feet or the written line.
 // Light and heavy hits both pass through the final .144 s. Starting
 // there keeps a light contact from skipping straight to full recoil.
 const hit=dying?0:sin(PI*clamp((e.recoil||0)/.144))**2*(1-weight);
 const gait=rig.cadence(e,clamp((e.speedNow||0)/1.18),reduced);
 const move=e.attack||pivot||dying||e.stagger||e.stun?0:gait;
 const breath=reduced||dying?0:sin((e.age??t)*2.13+e.id)*(1-weight);
 const walk=sin((e.walk||0)*PI/1.16)*move;
 const reach=dive?1:force,scale=root.scale.y;
 root.position.y=ground+air-.0155*scale;
 root.rotation.set(0,turnToThree(e.a),0,'YXZ');
 if(trace){
  const d=turnToThree(e.attack.inkFacing)-root.rotation.y;
  root.rotation.y+=max(-.48,min(.48,Math.atan2(sin(d),cos(d))))*brace*.87;
 }
 // The shoulder of the writing arm drops into the stroke. The free
 // hand opposes that rotation and tucks the paper away from the ink.
 const lean=mix(.033+.016*breath+.075*move-.093*force*(weight-hips)
  +(up?.047:.159)*reach*hips+.154*scene+.154*force*dip,.144+.062*track,brace);
 const turn=mix(-.231*force*(weight-hips)+(dive?.174:.412)*reach*hips
  +.062*walk-.096*scene,-.249+.466*track,brace);
 const bank=force*(.16*dodge*side+.055*walk-.054*hit+.087*stop+.103*bend);
 body.scale.setScalar(1);
 body.position.set(force*(.038*walk-.073*dodge*side-.049*draw),
  1.143-.024*abs(walk)-.049*raise-.113*dip-.076*dodge-.188*bend-.047*stop-.039*recover,
  .044*draw-.044*raise-.052*stop-.037*hit);
 body.rotation.set(lean+force*(.232*bend-.107*stop-.061*hit+.127*recover-.16*change),
  turn+force*(.208*dodge*side+.145*change-.108*bend),bank,'YXZ');
 const aim=e.attack?.a??e.a;
 const target=Math.atan2(sin(e.a-aim),cos(e.a-aim));
 const gaze=force*(.137*look+.159*raise+.121*draw-.074*release-.128*scene);
 head.rotation.set(.036-.62*body.rotation.x-.197*scene-.103*raise+.051*draw
  +force*(.238*bend+.084*stop-.13*change+.142*dip)+.017*breath,
  -.63*body.rotation.y-gaze-side*.311*force*dodge-.076*walk-.265*scene+
   max(-.23,min(.23,target))*(1-draw),
  -.54*bank-.054*force*raise+.033*breath,'YXZ');

 const prep=dive?-.647:up?-.372:wash?-.436:hook?-.748:-.573;
 const cast=dive?.108:up?.536:wash?.138:hook?.663:.604;
 const yaw=.057+force*(prep*raise-.297*release-.314*lag-.218*stop-.169*bend-.293*scene)
  +reach*cast*draw;
 const roll=-.047+force*(.17*raise-.236*lag-.198*scene-.139*change)+reach*.132*draw;
 pen.rotation.set(0,mix(yaw,.666-1.126*track,brace),mix(roll,.123-.207*track,brace),'YZX');
 rig.brush.place(.046*force*(raise+dip+lag)-.029*arms,
  .05*raise-.053*arms-.036*lag+.047*stop-.032*bend,
  -.098*raise+.062*arms-.073*dip-.048*lag+.041*scene+.023*walk);
 const rest=.431+.035*breath+.783*scene+.237*flight+.309*change-.237*bend-.154*dip;
 const high=up?.244:wash?2.24:dive?1.864:hook?1.433:1.753;
 const low=up?2.31:wash?.112:dive?.152:hook?.304:.448;
 let gap=rest*(1-weight)+(.433+force*high)*raise+low*draw+.721*force*release;
 if(trace)gap=mix(gap,trace.height,ease(.16,.51,trace.w)*(1-ease(.78,1.29,trace.t)));
 let open=clamp(.12+.82*scene+.67*raise+.43*change+.25*draw-.24*dip-.194*bend);
 rig.roll.place(-.046*raise-.084*bend,.064*scene-.052*catchUp-.078*bend,
  .049*raise-.069*draw-.041*walk+.063*scene);
 paper.rotation.set(.071+force*(-.341*raise+.248*catchUp+.259*scene+.267*bend-.162*change)
  +.046*breath,force*(-.092*raise+.317*arms-.158*bend+.177*dodge*side)-.416*scene,
  .094+force*(.259*raise+.108*catchUp+.364*scene+.374*lag+.232*change+.121*stop),'YXZ');
 for(const sign of [-1,1]){
  const tail=g(sign===1?'TailR':'TailL');
  if(!tail)continue;
  const swing=force*(.093*walk+.25*catchUp+.114*release+.194*lag);
  tail.rotation.set(-.076+.043*breath+.147*move+.242*flight+.13*catchUp+.063*change,
   -sign*(.149+.042*breath+.138*weight)+swing-.115*turn,
   sign*(.087+.048*breath+.162*release)+.043*walk);
 }
 ({gap,open}=rig.interrupt(e,reduced,gap,open));
 stepFeet(e,body,g,move,flight,stride);
 const want=ground+air+gap*clamp(scale/(e.size||scale||1));
 pen.rotation.x=tipPitch(pen,want,1);
 rig.brush.pose(force*(raise-.47*arms+.39*lag+.42*bend),0);
 rig.roll.pose(force*(.53*draw-.38*raise+.37*walk),open);
 rig.robe(-.05*walk-.032*flight*side,.19*turn+.11*catchUp-.064*release);
 const blink=reduced||e.attack?0:((e.age??t)+1.13)%4.27;
 rig.eyes(clamp(.73*bend+.62*stop+.52*dip+ease(0,.058,blink)*(1-ease(.059,.154,blink))));
 if(!trace)return null;
 pen.updateWorldMatrix(true,false);
 const y=point.set(-.589,-1.434,1.318).applyMatrix4(pen.matrixWorld).y;
 return {floor:ground,pitch:pen.rotation.x,tip:y,...trace};
}
