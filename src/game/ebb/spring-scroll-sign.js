import {Euler,Quaternion} from '../../vendor/three.min.js';
import {poseTernGaze} from './spring-scroll-tern-gaze.js';
import {poseScrollWall} from './spring-scroll-wall-pose.js';
import {martenArc,martenMotion} from './marten-motion.js';
import {poseMartenPaws} from './marten-paws.js';

const rest=martenMotion({});
const ease=(a,b,x)=>{
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
 return t*t*(3-2*t);
};
const angles=new Euler(),aim=new Quaternion();
function turn(bone,w,x,y,z){
 if(w>0)bone.quaternion.slerp(aim.setFromEuler(angles.set(x,y,z,'YXZ')),w);
}

// The paper kit springs to the fork in .494 s. Look above the resting
// place as it crests, then settle on the folded face just west of the fork.
// Keep the feet and actor heading entirely in the player's hands.
function followKit({root,parts:m},q,age,body){
 if(!(age>0&&age<1.12)||!(q.marks&8)||!body||body.dodge||body.swing||
    body.guard||body.guardTail||body.charge||body.stun||body.hurt)return;
 const dx=q.x-19,dz=q.z+27.5;
 if(!(Math.hypot(dx,dz)<2.35))return;
 const motion=martenMotion(body);
 const free=(1-ease(.04,.94,motion.run))*(1-ease(.68,1.12,age));
 if(!free)return;
 const yaw=root.rotation.y;
 const x=.37-dx-.12*Math.sin(yaw),z=-.46-dz-.12*Math.cos(yaw);
 const angle=Math.sign(root.scale.x)*martenArc(Math.atan2(x,z)-yaw);
 const side=Math.max(-1.83,Math.min(1.83,angle))*ease(.08,.34,Math.hypot(x,z));
 const look=free*ease(.023,.265,age),lift=ease(.09,.302,age)*(1-ease(.315,.557,age));
 const hear=free*ease(.006,.097,age)*(1-ease(.206,.49,age));
 turn(m.Spine,free*ease(.082,.334,age),-.019,.154*side,.021*side);
 turn(m.Chest,free*ease(.055,.292,age),-.02,.256*side,.04*side);
 turn(m.Visor,look,.096+.054*ease(.29,.49,age)-.248*lift,.59*side,-.073*side);
 // Leaning over the free paw drops the far end of the hook. Catch that
 // weight at the carrying shoulder and elbow without moving the grip.
 const carry=look*Math.max(0,-side);
 m.ClavicleR.rotation.z+=.06*carry;
 m.ForearmR.rotation.z+=.066*carry;
 m.EarL.rotation.x+=.21*hear-.065*lift*look;
 m.EarR.rotation.x+=.13*hear+.05*look;
 for(const eye of [m.SeedL,m.SeedR]){
  eye.position.x+=.0026*side*look*Math.sign(m.Visor.scale.x);
  eye.position.y+=.003*lift*look;
 }
}

// Called on the freshly posed actor. The director owns the walk to the
// starboard side and the actual print. Nothing here advances the story.
export function poseScrollSign(hero,scroll,t,reduced=false,body,tiles){
 if(!scroll||scroll.combat)return;
 const m=hero.parts;
 if(!m.Mantle?.userData.marten)return;
 if(!reduced&&!scroll.signing&&scroll.boughAt>=0)followKit(hero,scroll,t-scroll.boughAt,body);
 if(!scroll.signing&&scroll.pass){
  poseTernGaze(hero,scroll,t,reduced,body);
  poseScrollWall(hero,scroll,body,tiles);
 }
 // A late letter reuses the launch clock without asking for a second print.
 if(scroll.signing===false||!Number.isFinite(scroll.sign)||scroll.sign<0)return;
 const u=(t-scroll.sign)/2.4;
 if(!(u>0&&u<1))return;
 const hold=(a,b,c,d)=>ease(a,b,u)*(1-ease(c,d,u));
 const gather=hold(0,.22,.78,1),bend=hold(.22,.48,.64,.84);
 const reach=hold(.12,.437,.69,.91),open=hold(.22,.454,.715,.902);
 const look=reduced?0:hold(.64,.835,.86,1);

 // At this landing the ground is flat. Keep both soles on it and let the
 // hocks fold as the shoulder settles, then rise after the hand lets go.
 if(bend){
  poseMartenPaws(hero,{},rest,{crouch:.158*bend});
  m.Mantle.position.y+=(m.Mantle.userData.restHeight-m.Mantle.position.y)*bend;
 }
 turn(m.Mantle,bend,.44631,.1024,.1255);
 turn(m.Spine,bend,.19575,.1152,.0753);
 turn(m.Chest,bend,.14094,.1024,.0502);
 turn(m.Visor,gather,.12,-.067,0);
 turn(m.Visor,bend,-.29,-.21,.045);
 turn(m.Visor,look,-.193,-.57,-.081);

 // The neutral pad's lowest point is ( .001, -.0745, .028 ) at the wrist.
 // These local keys place it at (.43,.2934,-.53) on the boat, with the
 // thumb released. No translation of the shoulder or stretching the arm.
 turn(m.ClavicleL,reach,-.14,.41,.27);
 turn(m.ArmL,reach,-.8518,1.3039,-1.4165);
 turn(m.ForearmL,reach,.7361,.4643,.6347);
 turn(m.WristL,open,-.2026,-.9775,-.4235);
 m.GripL.rotation.x*=1-open;
 m.ThumbL.rotation.y*=1-open;

 // Draw the hook to the far hip before leaning in. Carry the white tip
 // behind the body, clear of both the paper and the departing prow.
 turn(m.ArmR,gather,.07,.24,.19);
 turn(m.ForearmR,gather,-.097,0,-.042);
 turn(m.WristR,gather,-.11,-.24,.09);
 turn(m.Moonblade,gather,.433,1.181,.072);
 turn(m.Brush,hold(.08,.38,.74,1),-.265,.73,.028);
 if(!reduced){
  m.EarR.rotation.x+=.18*hold(.015,.122,.25,.4)-.15*look;
  m.EarL.rotation.x-=.147*hold(.211,.49,.66,.84);
  m.SilkL.rotation.x+=.18*hold(.26,.54,.68,.93);
  m.SilkR.rotation.x+=.13*hold(.31,.57,.72,.98);
 }
}
