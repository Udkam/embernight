// The two operators share one ordinary enemy, not a second AI or clock.
// Each row describes a clear hold and release: [muzzle pitch, lateral roll,
// jaw, shoulder pitch, rear cloth pitch, forefeet, rear feet, body lift].
const scripts={
  tiltLion:{hold:[.511,-.138,.386,.117,-.254,-.351,.194,-.156],
    strike:[.374,.073,.877,-.363,.302,.611,-.564,.039],opening:.031},
  bowLion:{hold:[.681,.057,.624,.331,-.287,-.349,.421,-.131],
    strike:[.729,.068,1.098,.454,-.482,-.388,.498,-.205],opening:.327},
  leapLion:{hold:[-.584,.071,.162,-.399,.427,.803,-.563,.161],
    strike:[-.132,-.058,.584,.145,.555,-.519,.708,.288],opening:0},
  shakeLion:{hold:[.094,.602,.185,.262,.159,-.416,.279,-.032],
    strike:[.123,-.558,.522,-.383,.301,.474,-.378,.024],opening:0},
  // Recover with the rear operator, not an identical head-roll with
  // its sign reversed: facing can change during the actual two-hit chain.
  tossLion:{hold:[.298,-.286,.529,-.373,.672,.288,-.578,.014],
    strike:[.337,.317,.441,.461,-.58,-.39,.737,-.06],opening:.243},
};
// In the later two-lane bow the lion gathers the cloth, bites it shut and
// plants the front feet. The old radial bow still opens its mouth wide.
const gatherSilk={hold:[.214,-.089,.164,-.326,.31,.457,-.298,-.123],
  strike:[.586,.042,.079,.574,-.109,-.556,.214,-.195],opening:.327};
const relay={tiltLion:scripts.bowLion,shakeLion:scripts.tossLion};
const base=[-.006,0,.073,0,0,0,0,0],clamp=x=>Math.max(0,Math.min(x,1));
const ease=x=>{const p=clamp(x);return p*p*(3-2*p);};
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const {sin,PI}=Math;

export function lionAct(e,t,walk,move,reduced=false){
  const a=e.attack,silk=a?.id==='bowLion'&&a.verbBeat;
  const q=silk?gatherSilk:scripts[a?.id],dir=e.flank||1;
  let local=base,hold=0,drag=0;
  const step=sin(walk)*move, breath=reduced?0:sin(t*2.134+e.id)*.026;
  if(q){
    if(a.stage==='wind'){
      // Older saves have both winded and left. When time is not moving,
      // these held postures still read without a shimmer or text overlay.
      const u=clamp((a.winded??a.wind-a.left)/Math.max(.001,a.wind));
      hold=ease((u+.016)/.601);
      local=mix(base,q.hold,q.opening+(1-q.opening)*hold);
    }else if(a.stage==='live'){
      drag=ease(.547+(a.live||0)/.217);
      local=mix(q.hold,q.strike,drag);
    }else{
      drag=ease((a.left??0)/Math.max(.001,a.recovery));
      const next=relay[a.id];
      // These two short recoveries lead directly into a paired move. Don't
      // go completely limp in the middle of the combination.
      const rest=next?mix(base,next.hold,next.opening):base;
      local=mix(rest,q.strike,drag);
    }
    if(a.id==='leapLion'&&a.stage!=='wind'){
      // Ground the leading feet at the clipped end of this leap. A wall
      // shortens duration; a suspended lion throughout recovery lies about
      // the actual opportunity to counter.
      const u=a.stage==='live'?clamp((a.live||0)/(a.duration||.556)):1;
      local[7]=q.hold[7]*(1-ease(u))+(reduced?0:.204*sin(PI*u))-.051*ease((u-.72)/.28)*drag;
    }else if(silk&&a.stage==='recover'){
      // Once the first seam lands, let the head and front cloth settle
      // before the rear operator takes up the second, saved seam.
      // The rear starts .306 s after launch. The first .149 s belong to
      // the bow's live phase, leaving less than .157 s to relinquish it.
      const front=ease(1-(a.recovery-a.left)/.143);
      for(const i of [0,1,2,3,5,7])local[i]=base[i]+(q.strike[i]-base[i])*front;
    }
  }else if(e.next&&!e.stun&&!e.stagger&&!e.phaseTime&&e.hp>0){
    const next=scripts[e.next];
    if(next?.opening)local=mix(base,next.hold,next.opening);
  }
  const [head,roll,jaw,front,back,lead,trail,lift]=local;
  const held=(q?Math.max(hold,drag):0),idle=1-held;
  const steady=step*.254*idle;
  // The head tilts toward the contact plane. A broad sideways *roll*
  // is not an aim arrow: yaw stays close to the real locked heading.
  return {head:head+breath*idle,roll:roll*dir+steady*.182,jaw,
    shoulder:front+steady*.3,rear:back,footLead:lead,footRear:trail,
    lift:lift+Math.max(0,steady)*.121,leftToe:steady,rightToe:-steady};
}

export function performLion(e,root,part,t,pose,walk,move,reduced){
 const v=lionAct(e,t,walk,move,reduced);
 const body=part('Body'),head=part('Head'),jaw=part('Jaw'),tail=part('Tail');
 const fore=part('FrontCloth86'),rear=part('RearCloth86');
 const cue=e.lionRailReply;
 // A separate rear-cloth fold, not another body lunge or a changed hurtbox.
 const slack=cue?.slack||0;
 const rearPitch=v.rear+(cue?.load||0)*.391-(cue?.strike||0)*.626-.29*slack;
 body.rotation.x=pose.drive*.098+v.shoulder*.289;
 body.rotation.y=v.roll*.151;
 body.rotation.z=v.roll*.093;
 head.rotation.set(v.head,v.roll*.239,v.roll,'YXZ');
 jaw.rotation.x=v.jaw;
 root.position.y+=v.lift;
 tail.rotation.set(rearPitch*.86,v.roll*.279+.47*slack,-v.roll*.329-.34*slack);
 if(fore)fore.rotation.set(v.shoulder,-v.roll*.372,v.roll*.157,'YXZ');
 if(rear)rear.rotation.set(rearPitch,v.roll*.439+.41*slack,-v.roll*.261-.23*slack,'YXZ');
 const side=e.flank>0;
 for(const [left,k] of [[true,'L'],[false,'R']]){
   const leg=part('Leg'+k),arm=part('Arm'+k),pin=left===side;
   const gait=left?v.leftToe:v.rightToe;
   arm.rotation.set(v.footLead*(pin?1:.731)+gait,-v.roll*(left?.229:.137),v.roll*(pin?.194:.117),'YXZ');
   leg.rotation.set(v.footRear*(pin?.714:1)-gait,v.roll*(left?.191:.29),-(left?-1:1)*v.roll*.231,'YXZ');
 }
}
