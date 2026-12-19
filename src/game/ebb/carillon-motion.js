import {clamp,mix,wrap,PI} from '../land.js';
import {reedVoice} from './carillon-reeds.js';

const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const side=i=>i>0?'R':'L';
const strike=(m,i,place)=>{
 const arm=m['CarillonArm'+side(i)];
 return {heel:place(arm,i*.694,.071,.442),tip:place(arm,i*.928,.761,.686)};
};
export function bellSocket(e,m,place){
 if(e.model!=='Carillon')return null;
 const a=e.attack;
 const joint=strike(m,e.flank,place);
 if(a.id==='tuneStrike')joint.accents=[strike(m,-e.flank,place).tip];
 return joint;
}

// Outgoing and returning strokes share the same fixed reed, but travel
// in opposite directions. The latter starts well into attack recovery.
// Time the opposite mallet from its surviving stroke, including on resume.
export function reedHands(s,e){
 const a=e.attack;
 if(!a?.verbBeat)return;
 let first,answer;
 for(const z of s.fight?.strokes||[]){
  if(z.owner!==e.id||z.verbBeat!==a.verbBeat||z.kind!==reedVoice||z.cut||z.t>=z.life)continue;
  if(z.verbStep===1)first=z;
  if(z.verbStep===2)answer=z;
 }
 return {first,answer};
}

function note(z,back){
 if(!z)return {lift:0,fall:0};
 const left=z.wind-z.t;
 const raise=back?smooth((.594-left)/.375):smooth(z.t/.415);
 const drop=back?smooth((.071-left)/.192):smooth(1-left/.183);
 const settle=1-smooth((-left-.145)/.435);
 return {lift:raise*(1-drop)*settle,fall:drop*settle};
}

export function poseBell(s,e,{root,parts:m},reduced){
 // Euler orders persist on pooled parts. Keep unrelated moves independent
 // of which mallet a previous frame happened to use.
 m.CarillonArmL.rotation.order=m.CarillonArmR.rotation.order='XYZ';
 if(!e.hp||e.phaseTime)return;
 const a=e.attack,duet=reedHands(s,e),sideArm=e.flank;
 const first=note(duet?.first,false),back=note(duet?.answer,true);
 const wind=a?.stage==='wind',live=a?.stage==='live';
 const tap=a?.id==='tuneHarp',slam=a?.id==='tuneStrike';
 const deflected=s.p.who===e.id&&s.p.parryGlow&&!a;
 const loose=Math.max(smooth(e.stagger/.344),smooth(e.stun/.186),deflected?smooth(s.p.parryGlow/.267):0);
 // Keep the legacy projectile fan and running attack on their old gait.
 if(a&&!duet&&!tap&&!slam)return;
 const free=deflected?smooth((.424-s.p.parryGlow)/.181):1;
 const unseat=e.stagger&&deflected?smooth((.337-s.p.parryGlow)/.138):e.stagger?1:0;
 const w=wind?smooth((a.wind-a.left)/.347):live?1:a?smooth(a.left/(duet?.684:.308)):loose;
 const push=wind?smooth(1-a.left/(tap?.213:.197)):a?1:0;
 const follow=live?smooth(a.live/.16):a?.stage==='recover'?1:0;
 const flex=duet?first.fall-back.fall:slam?push:tap?.413*push:loose*free;
 const bend=duet?.16*flex:slam?-.113+.308*push:tap?.114*push:.114+.208*free;
 const turn=tap?sideArm*(.337-.418*push-.417*follow):loose?-sideArm*(.081+.397*free):0;
 const b=m.CarillonBody,h=m.CarillonHead;
 if(a)root.rotation.y=PI*.5-e.a-wrap(a.a-e.a)*w;
 const walk=clamp(e.speedNow/2.35),step=Math.sin(e.walk*1.427)*walk,breath=Math.sin(s.now*2.173+e.id);
 root.rotation.x=0;root.rotation.z=0;
 root.position.y=(e.floor||0)+e.z+.023+mix(.033*Math.abs(step),.057*loose,w);
 b.scale.setScalar(1);
 b.rotation.set(mix(.035*breath,bend,w)-(reduced?.024:.064)*clamp(e.recoil/.219),mix(.118*step,turn,w),
  mix(.067*step,-.083*sideArm*loose*free,w),'YXZ');
 h.rotation.x=mix(-.019*breath,-bend*.64+.083*flex,w);
 h.rotation.y=mix(-.058*step,-turn*.61,w);
 h.rotation.z=mix(.034*breath,0,w);
 const pendulum=m.CarillonPendulum.rotation;
 const swing=duet?first.lift-first.fall-back.lift+back.fall:slam?.157*push:tap?1-2*push:free-1;
 pendulum.z=mix(pendulum.z,sideArm*.788*swing,w);
 for(const i of [-1,1]){
  const lead=i===sideArm,arm=m['CarillonArm'+side(i)].rotation;
  const rack=m['CarillonWing'+side(i)].rotation,leg=m['CarillonLeg'+side(i)].rotation;
  const tail=m['CarillonTail'+side(i)].rotation;
  let x=.302,y=-.116,z=-.458,spread=-.233;
  if(duet){
   const {lift,fall}=lead?first:back;
   // First hand drops toward the seat. The opposite hand reaches
   // forward, hooks the distant end and draws it back to the shoulder.
   const up=lead?lift:fall,out=lead?fall:lift;
   x+=-.59*up+1.191*out;
   y+=.291*up-1.304*out;
   z+=.845*up+.241*out;
   spread+=.651*lift-.087*fall;
  }else if(slam){
   x=-.254+1.772*push;y=.141-1.397*push;z=.416-.789*push;
   spread=.295-.664*push;
  }else if(lead){
   x=tap?.053+1.44*push-.451*follow:1.493-.531*free;
   y=tap?.41-1.829*push-.785*follow:-1.419+1.791*free;
   z=tap?.237-.454*push-.255*follow:-.217+(.589-1.323*unseat)*free;
   spread=tap?.304-.661*push:-.357-.27*free;
  }else if(loose){
   x+=.447*free;z-=.563*free;spread-=.314*free;
  }
  arm.set(mix(.186*breath,x,w),mix(-.112*i,i*y,w),mix(i*(.104+.093*breath),i*z,w),'YXZ');
  rack.set(mix(.04*breath,-.21*flex,w),mix(.077*i*step,-i*.28*spread,w),mix(.173*i*breath,i*spread,w));
  leg.x=-b.rotation.x-i*.218*step*(1-w);
  tail.x=mix(.139+.074*step,.105+.164*flex,w);
 }
 const z=duet?.answer;
 if(!z||z.hit||!a||a.stage!=='recover')return;
 const power=.971*back.lift+.82*back.fall;
 if(power>.035)return {i:-sideArm,power,id:z.id};
}

export function lightAnswer(item,cue,beams,place){
 item.root.updateMatrixWorld(true);
 const {tip,heel}=strike(item.parts,cue.i,place),u=item.mat.uniforms;
 u.wick.value.set(tip.x,tip.z,tip.y,cue.power);
 u.tang.value.set(heel.x,heel.z,heel.y,0);
 beams.push({...tip,w:cue.power,wick:true,returnMallet:cue.id,grip:heel});
}
