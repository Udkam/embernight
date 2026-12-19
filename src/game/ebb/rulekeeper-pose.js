import {ruleReturn} from './folded-measure.js';
// Pitch and yaw belong to the long arm, fold to the real pin. The old
// longitudinal roll could spin a leaf without moving its tip at all.
const idle=[-.13,-.47,1.51,0,0];
const actions={
 // [arm pitch, arm yaw, hinge yaw, coat pitch, coat yaw]
 ruleShoulder:{hold:[.39,-1.09,1.62,.065,-.19],hit:[.025,.96,.13,-.08,.15],lead:.10},
 doubleGauge:{hold:[.184,1.56,-1.03,-.05,.19],hit:[-.077,-1.20,-.09,-.081,-.17],lead:.086},
 gateSurvey:{hold:[-.328,.217,0,-.075,0],hit:[-.303,.217,0,-.112,0]},
};
const ease=x=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function rulekeeperPose(a,reduced=false){
 const q=actions[a?.id];
 if(!q)return idle;
 const straight=a.id==='gateSurvey';
 // The entire sector can hit on the very first live tick. Carry the
 // leading edge through the centre line then, from opposite shoulders.
 const span=a.duration||(straight?.31:.162);
 const arc=elapsed=>mix(q.hold,q.hit,ease((elapsed+q.lead)/(q.lead+span*.73)));
 if(a.stage==='wind'){
  if(!straight&&a.locked&&a.left<q.lead)return arc(-a.left);
  // Show the held profile early and leave the actual actor free to turn
  // until lock. Only the locked charge brings both leaves into line.
  const t=ease((1-a.left/a.wind)/.59);
  const pose=mix(idle,q.hold,t);
  if(straight){
   const sight=a.locked?ease(((a.lock||.73)-a.left)/.182):0;
   pose[2]=Math.max(pose[2],.8*(1-sight));
  }
  return pose;
 }
 if(a.stage==='live'){
  const elapsed=a.live||0;
  return straight?mix(q.hold,q.hit,ease(elapsed/span)):arc(elapsed);
 }
 if(a.stage!=='recover')return idle;
 // Buckle the hinge first, then bring the shoulder home. A return to the
 // ready pose is not a second damaging swing, even on the reverse attack.
 const t=1-a.left/a.recovery;
 const pose=mix(q.hit,idle,ease(t/.78));
 pose[2]=q.hit[2]+(idle[2]-q.hit[2])*ease(t/(straight?.47:.39));
 if(!reduced)pose[3]-=.072*Math.sin(Math.PI*Math.min(1,t/.41));
 return pose;
}
export function poseRulekeeper(e,root,m,step,moving,down,reduced=false){
 root.visible=!(e.phaseTime>0);
 const opening=ruleReturn(e);
 const pose=opening?mix(idle,[-.53,-.74,2.24,.14,.15],ease(opening.left/.39)):
   rulekeeperPose(e.hp>0?e.attack:null,reduced);
 const [pitch,yaw,fold,lean,turn]=pose;
 m.RuleCoat.rotation.set(lean-.21*down,turn,.085*down,'YXZ');
 m.RuleBeam.rotation.set(pitch-.096*down,yaw,0,'YXZ');
 m.RuleLeaf.rotation.set(0,fold,0,'YXZ');
 for(let k=0;k<2;k++)m['RuleBoot'+k].rotation.x=Math.sin(step+k*Math.PI)*moving*.47;
}
