import {Quaternion,Vector3} from '../../vendor/three.min.js';
import {bladeDrive} from './spring-marten-forms.js';
import {drawHandoff} from './spring-marten-grip.js';

const {min,max}=Math;

// Solve in the actor's frame. Preserve the direction of the cut while the
// upper arm and forearm take up the angle between the fist and the hilt.
const parentQ=new Quaternion(),upperQ=new Quaternion(),lowerQ=new Quaternion(),palmQ=new Quaternion();
const bladeAxis=new Vector3(),upperV=new Vector3(),lowerV=new Vector3(),offsetV=new Vector3();
const targetU=new Vector3(),targetL=new Vector3(),pole=new Vector3(),want=new Vector3();
const spinQ=new Quaternion(),counterQ=new Quaternion();
const up=new Vector3(0,1,0),forward=new Vector3(0,0,1);
const drive={reach:0,rise:0,front:0,wide:0,high:0,pitch:0,turn:0,roll:0,bend:0};

function shoulderDrive(q,g,old,active,inherited,loose,carry,detail){
  drive.reach=drive.rise=drive.front=drive.wide=drive.high=0;
  drive.pitch=drive.turn=drive.roll=drive.bend=0;
  bladeDrive(drive,old,inherited*detail);
  bladeDrive(drive,g,active*detail);
  // The hand rests diagonally across the outside thigh. Let the right
  // shoulder rise into guard in response to an actual opponent.
  const watch=loose*(q.danger||0);
  drive.reach+=.19*watch;
  drive.rise+=.128*watch;
  drive.high+=.046*watch;
  drive.pitch+=.12*watch;
  const step=carry*detail*max(0,q.forward);
  drive.roll+=-.22*loose+.26*step*Math.sin(2*Math.PI*q.phase-.51);
  drive.high-=.029*step*Math.cos(2*Math.PI*q.phase-.08);
  drive.front-=.037*step;
}

function steer(axis,radians){
  if(!radians)return;
  spinQ.setFromAxisAngle(axis,radians);
  palmQ.premultiply(spinQ);
  bladeAxis.applyQuaternion(spinQ);
}

function jointLoad(g){
  if(!g)return 0;
  if(g.slip||g.key==='draw'||g.key==='dive')return 1;
  switch(g.key){
    case 'cut':case 'finish':return .97;
    case 'chase':case 'execute':return .55;
    case 'quake':case 'cleave':return .6;
    default:return .8;
  }
}

function underhand(g,reverse){
  if(g?.key==='draw')return .92*reverse;
  return g?.key==='lift'?.86:0;
}

export function swordArm(m,p,q,pose,free){
  if(!q.tracked||pose.inspect||pose.story||pose.end||pose.scroll&&!pose.fight)return;
  const inherited=pose.inherited||0;
  const old=q.entry?.from?.swing??q.entry?.cut?.from?.swing;
  const active=(pose.strike||0)-inherited;
  const stroke=jointLoad(p.swing)*active+jointLoad(old)*inherited;
  let cut=min(1,stroke+.6*(pose.charge||0));
  const guard=pose.parry||0;
  if(!free&&!cut&&!guard)return;
  const run=q.run,loose=free*(1-run),carry=run*free;
  const detail=pose.reduced?.66:1;
  // The rising guard takes the shoulder first. Keep the remaining cut
  // in the forearm so the hilt does not drop out of the intercept.
  shoulderDrive(q,p.swing,old,active,inherited*(1-guard),loose,carry,detail);
  const {ArmR:arm,ForearmR:fore,WristR:wrist,Moonblade:hook}=m;
  parentQ.copy(m.Mantle.quaternion).multiply(m.Spine.quaternion).multiply(m.Chest.quaternion);
  upperQ.multiplyQuaternions(parentQ,m.ClavicleR.quaternion).multiply(arm.quaternion);
  // Keep the edge in its aimed plane as the shoulder socket slides forward.
  const clavicle=m.ClavicleR.quaternion;
  if(drive.reach)clavicle.premultiply(spinQ.setFromAxisAngle(up,-drive.reach));
  if(drive.rise)clavicle.premultiply(spinQ.setFromAxisAngle(forward,drive.rise));
  parentQ.multiply(clavicle);
  lowerQ.multiplyQuaternions(upperQ,fore.quaternion);
  palmQ.multiplyQuaternions(lowerQ,wrist.quaternion);
  upperV.copy(fore.position).applyQuaternion(upperQ);
  lowerV.copy(wrist.position).applyQuaternion(lowerQ);
  bladeAxis.set(0,0,1).applyQuaternion(hook.quaternion).applyQuaternion(palmQ);
  if(loose){
    const outside=loose*bladeAxis.x**4;
    want.copy(bladeAxis);
    want.x+=.39*loose;
    want.y+=.32*loose-.12*outside;
    want.z+=.51*outside-.058*loose;
    drive.wide-=.016*outside;
    want.normalize();
    palmQ.premultiply(spinQ.setFromUnitVectors(bladeAxis,want));
    bladeAxis.copy(want);
  }
  steer(up,drive.turn);
  if(drive.pitch)steer(want.set(-bladeAxis.z,0,bladeAxis.x).normalize(),drive.pitch);
  if(drive.roll)palmQ.premultiply(spinQ.setFromAxisAngle(bladeAxis,drive.roll));
  offsetV.copy(hook.position).applyQuaternion(palmQ);
  // Keep the little finger in charge through the rising part of a backhand.
  // The heavier overhand strike still needs the room above the cheek.
  if(bladeAxis.y>.43){
    const share=inherited/(inherited+active||1);
    const rise=underhand(p.swing,q.reverse||0)*(1-share)+underhand(old,q.reverse||0)*share;
    cut*=max(rise,1-(bladeAxis.y-.43)*2.6);
  }
  targetU.copy(upperV);
  targetL.copy(lowerV);
  if(free){
    // Keep daylight between the sleeve and the ribs. In a run let the
    // hand follow the elbow back as the short edge clears the thigh.
    targetU.x+=.072*loose+.021*carry;
    targetU.y+=.040*loose+.023*carry;
    // A small forward elbow leaves room for the pommel on a bent arm.
    targetU.z+=.079*loose;
    targetL.x+=-.03*loose+.058*carry;
    targetL.y+=.116*loose+.048*carry;
    targetL.z+=.028*loose-.56*carry*max(0,lowerV.z);
  }
  if(cut){
    // Roll the edge over the little finger. Let the elbow open behind it,
    // keeping the heel of the hand away from the moving guard.
    const angle=1.124+.651*(q.reverse||0)+.127*bladeAxis.y;
    pole.copy(lowerV).add(offsetV);
    pole.x+=.023*(q.reverse||0);
    pole.y-=.058;
    pole.z+=.136*bladeAxis.x*bladeAxis.x;
    pole.addScaledVector(bladeAxis,-pole.dot(bladeAxis)).normalize();
    want.copy(pole).multiplyScalar(Math.sin(angle))
      .addScaledVector(bladeAxis,Math.cos(angle)).multiplyScalar(.173).sub(offsetV).setLength(lowerV.length());
    targetU.addScaledVector(lowerV,.72*cut).addScaledVector(want,-.72*cut);
    targetU.x+=.064*cut;
    targetU.y+=.035*cut;
    targetL.lerp(want,cut);
  }
  if(guard&&old?.key==='dive'){
    // Fold the elbow under the ribs as the plunging arm catches a block.
    const fold=inherited*guard;
    drive.wide-=.155*fold;
    drive.high-=.098*fold;
    drive.front-=.128*fold;
  }
  targetU.x+=drive.wide;
  targetU.y+=drive.high;
  targetU.z+=drive.front;
  if(drive.bend){
    // Ease away from a straight arm instead of changing the link lengths.
    want.copy(targetL).setLength(lowerV.length()).add(offsetV).normalize();
    const lock=max(0,targetU.dot(want)/targetU.length()-.64);
    targetU.x+=.194*drive.bend*lock;
  }
  if(guard){
    // Swivel the elbow round the *actual* shoulder-to-wrist line.
    // The hand and the surface that catches the staff stay in place.
    targetU.setLength(upperV.length());
    targetL.setLength(lowerV.length());
    want.copy(targetU).add(targetL).normalize();
    const pass=drawHandoff(q)*4*guard*(1-guard);
    spinQ.setFromAxisAngle(want,.28*guard*detail+.66*pass);
    targetU.applyQuaternion(spinQ);
    targetL.applyQuaternion(spinQ);
  }
  const dive=p.swing?.key==='dive'||old?.key==='dive';
  if(dive&&bladeAxis.y<0)levelDive(m,p,hook);
  upperQ.premultiply(spinQ.setFromUnitVectors(upperV.normalize(),targetU.normalize()));
  lowerQ.premultiply(spinQ.setFromUnitVectors(lowerV.normalize(),targetL.normalize()));
  arm.quaternion.multiplyQuaternions(parentQ.invert(),upperQ);
  fore.quaternion.multiplyQuaternions(counterQ.copy(upperQ).invert(),lowerQ);
  wrist.quaternion.multiplyQuaternions(counterQ.copy(lowerQ).invert(),palmQ);
}

// Local spine, offset and edge radius in metres, sampled along the curve.
// The bend makes the belly touch down before the tip on a diving cut.
const curvePoints=[[.52,-.103,.085],[.9,-.081,.076],[1.357,.08,.072],[1.591,.191,.061],[1.724,.35,.04],[1.8,.5,.014]];
function levelDive(m,p,hook){
  const h=m.ArmR.getWorldPosition(pole).y-(p.floor||0)
    +targetU.setLength(upperV.length()).y+targetL.setLength(lowerV.length()).y;
  const side=want.set(0,1,0).applyQuaternion(hook.quaternion).applyQuaternion(palmQ);
  const along=pole.copy(bladeAxis).setY(0).normalize(),d=hook.scale.x;
  if(!along.lengthSq())return;
  let pitch=0;
  for(const [z,y,r] of curvePoints){
    const end=offsetV.y+d*(y*side.y+z*bladeAxis.y);
    const clearance=h-r*d-.036;
    if(end+clearance>=0)continue;
    const run=offsetV.dot(along)+d*(y*side.dot(along)+z*bladeAxis.dot(along));
    const angle=Math.atan2(-end,run)-Math.asin(min(1,max(-1,clearance/Math.hypot(end,run))));
    pitch=max(pitch,angle);
  }
  if(pitch)palmQ.premultiply(spinQ.setFromAxisAngle(along.set(-along.z,0,along.x),min(.47,pitch)));
}
