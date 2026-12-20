// The left wrist holds the flower. The hook and the planting ferrule are
// both on the right, even after an enemy turns past the player. These are
// native joint coordinates from the two arm meshes, before root scale.
const heel=[.724,-.313,.59],ferrule=[.72,-1.159,.596],hook=[.697,1.461,.57];
const palm=[-.526,-.242,.437],flower=[-.953,-.14,.627];
const ease=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
export function prunerSocket(e,m,place){
 const a=e.attack,hand=a?.id==='sow'&&!a.verbBeat;
 const joint=m[hand?'OrchardistArmL':'OrchardistArmR'];
 if(!joint)return null;
 return {heel:place(joint,...(hand?palm:heel)),
  tip:place(joint,...(hand?flower:a?.verbBeat?ferrule:hook)),accents:[]};
}

export function posePruner(e,root,g,pose,t,walk,move,down,reduced){
 const body=g('Body'),head=g('Head'),left=g('ArmL'),right=g('ArmR');
 if(!head||!left||!right)return;
 if(!e.hp||down>.01){body.position.y=.963;return;}
 const a=e.attack,seed=a?.verbBeat,hit=!(a?.stage==='wind');
 const {load,cast,release}=pose;
 const idle=(reduced?0:Math.sin(2.64*t+e.id))*.061;
 const step=(reduced?0:Math.sin(walk)*move)*.116;
 // The basal rosette is the foot. Do not lift it with the hand or squash
 // the whole stem at each impact. Only the side leaves continue the stroke.
 root.position.y-=.021*Math.sin(t*2.173+e.id)+.081*Math.abs(Math.sin(walk)*move)+.095*load;
 let bow=idle*.5,turn=step,lean=idle*.39,eye=0,spread=idle+.239,sail=0;
 let pitch=.041,yaw=0,roll=.066,lift=-.127+idle,pour=0,spin=-idle;
 if(seed){
  // Plant the long ferrule during the ordinary release. Keep it braced
  // while the separate stroke is rooting, including the support setting.
  const braced=hit&&a.stage==='recover'?1-ease((a.recovery-a.left-.461)/.493):cast;
  pitch-=1.384*load+.013*braced;yaw-=.191*load+1.074*braced;roll+=.534*load-.084*braced;
  bow+=-.114*load+.223*braced;turn+=.156*load-.159*braced;lean-=.117*load+.097*braced;
  lift-=.238*load-.175*braced;pour+=.294*load+.323*braced;spin-=.246*load+.56*braced;
  spread+=.721*load-.353*braced;eye+=.211*braced;
 }else if(a?.id==='sow'){
  // Cup the loose seeds against the chest, then throw the open hand
  // outwards. The other hand keeps the staff out of the moving flower.
  lift-=.618*load+.147*cast;pour+=1.144*load+.785*cast;
  spin+=.141*load-.567*cast;roll+=.289*load+.331*cast;
  yaw+=.218*cast;pitch-=.218*load+.431*cast;
  bow-=.16*load-.218*cast;turn+=.447*load-.328*cast;
  eye+=.18*load;spread+=.197*load+.761*cast;
 }else if(a?.id==='gild'){
  // Narrow spear silhouette. The first frame of the real lunge already
  // points along its locked travel, with no ambient yaw added on top.
  pitch+=.334*load+1.237*cast;yaw-=.155*load+.596*cast;
  roll+=.778*load-.042*cast;turn-=.387*load;bow+=.34*load+.381*cast;
  lift-=.351*load-.267*cast;pour+=1.345*load-.109*cast;spin-=.173*cast;
  spread+=.598*load-.721*cast;eye-=.132*cast;
 }else if(a?.id==='prune'||a?.id==='bough'){
  const sweep=a.id==='prune'?1:-1;
  // Opposite wind-ups share the same striking plane. The hook crosses
  // centre on contact and continues through the active arc into recoil.
  const s=sweep*(.917*load-.974*ease(release)*cast);
  pitch+=.667*load+1.259*cast;yaw+=.614*s-.639*cast;roll+=.25*load+.147*s;
  turn+=.447*s;bow+=.064*load+.169*cast;lean-=.183*s;
  lift-=.282*load+.336*cast;spin-=.536*cast;pour+=.537*cast-.244*s;
  spread+=.385*load+.189*cast;sail=s*.58;
 }
 body.scale.set(1,1,1);
 body.position.y=1.033+.034*Math.abs(bow);
 body.rotation.set(bow,turn,lean,'YXZ');
 head.rotation.set(-.714*bow+eye,-.72*turn,-.526*lean);
 left.rotation.set(lift,pour,spin,'YXZ');
 right.rotation.set(pitch,yaw,roll,'YXZ');
 for(const sign of [-1,1]){
  const wing=g(sign<0?'WingL':'WingR');
  if(wing)wing.rotation.set(-.249*bow,sign*(.211+bow*.428),sign*spread+sail);
 }
}
