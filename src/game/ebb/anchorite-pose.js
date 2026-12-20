// The handbell, shallow bowl and two silk ties all pivot in the shipped
// child's joints. Sample the existing score each frame, including on resume.
import {ahead,clamp,direction,dist,wrap,PI} from '../land.js';
import {finalKey} from './courts.js';
import {clockReply} from './seventh-score.js';

const {sin,min,max}=Math;
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
function shift(part,pitch,yaw=0,roll=0){
 part.rotation.x+=pitch;part.rotation.y+=yaw;part.rotation.z+=roll;
}

// The right-hand grip is at (.728,-.24,.767). Its shaft inclines .576 rad.
// The other hand presents the shallow bowl. Follow these parts, not the
// left/right flank chosen by the ordinary footwork controller.
export function anchoriteSocket(m,id,place){
 if(!id)return null;
 const bowl=id==='finalSky'||id==='finalReply';
 const arm=bowl?m.AnchoriteArmL:m.AnchoriteArmR;
 return bowl?{heel:place(arm,-.744,-.158,.722),tip:place(arm,-.788,.151,.722)}:
  {heel:place(arm,.728,-.24,.767),tip:place(arm,1.159,.423,.767)};
}
function sole(leg){
 // Both boots use the quantised brass sole from the actual actor mesh.
 leg.updateWorldMatrix(true,false);
 const a=leg.geometry.attributes.position,m=leg.matrixWorld.elements;
 let lowest=Infinity;
 for(let i=0;i<a.count;i++)
  lowest=min(lowest,m[1]*a.getX(i)+m[5]*a.getY(i)+m[9]*a.getZ(i)+m[13]);
 return lowest;
}
const heels=new WeakMap();
function restoreHeels(m){
 for(const leg of [m.AnchoriteLegL,m.AnchoriteLegR]){
  if(!heels.has(leg))heels.set(leg,leg.position.y);
  else leg.position.y=heels.get(leg);
 }
}
function plant(e,root,m){
 if(e.z>.01||e.pivot)return;
 const left=m.AnchoriteLegL,right=m.AnchoriteLegR,body=m.AnchoriteBody;
 // The old robe bend cannot pass through a rigid bell. When he buckles,
 // the child nods above the shell and the heavy end of the bell swings low.
 const pitch=root.rotation.x+body.rotation.x;
 if(pitch>.21){
  const excess=pitch-.21-.087*Math.tanh((pitch-.21)/.087);
  body.rotation.x-=excess;
  m.AnchoriteHead.rotation.x+=.69*excess;
 }
 const counter=root.rotation.x+m.AnchoriteBody.rotation.x;
 left.rotation.x-=counter;right.rotation.x-=counter;
 const low=min(sole(left),sole(right)),mat=body.matrixWorld.elements;
 // A short step down inside the skirt keeps its lip and hanging clapper
 // clear. Only the rigid leg pivots change, never the feet's combat floor.
 const lip=mat[13]-.977*mat[5]-.967*Math.hypot(mat[1],mat[9]);
 const end=mat[13]-1.318*mat[5];
 const reach=clamp((low-min(lip,end))/mat[5],0,.19);
 left.position.y-=reach;right.position.y-=reach;
 root.position.y+=(e.floor||0)+.012-low+reach*mat[5];
}
function hands(m){
 return {body:m.AnchoriteBody,head:m.AnchoriteHead,bell:m.AnchoriteArmR,bowl:m.AnchoriteArmL,
  ties:[m.AnchoriteTailL,m.AnchoriteTailR]};
}
function turn(root,e,target,fraction){
 if(!target||dist(e,target)<.14)return;
 const yaw=PI*.5-direction(e,target);
 root.rotation.y+=wrap(yaw-root.rotation.y)*fraction;
}
function sag({body,head,bell,bowl,ties},weight,spilled,reduced){
 // A returned bell kicks the wrist open. An empty blow drags the shoulders
 // down instead. In both cases the other arm protects the bowl.
 shift(body,.294*weight,-.134*weight,(spilled?-.201:.16)*weight);
 shift(head,.287*weight,.117*weight);
 shift(bell,(spilled?.774:-.37)*weight,.467*weight,(spilled?-.194:.617)*weight);
 shift(bowl,-.11*weight,.669*weight,-.353*weight);
 if(!reduced)for(const tie of ties)shift(tie,-.312*weight);
}
function swing(j,id,pose){
 const {body,head,bell,bowl}=j;
 const {load:l,drive:d,cast:c}=pose;
 if(id==='finalCall'||id==='finalReply'){
  const reply=id==='finalReply',lead=reply?bowl:bell,brace=reply?bell:bowl,k=reply?-1:1;
  shift(body,.061*d,k*(.391*l-.347*d));
  shift(lead,-.385*l-.22*d,k*(.474*l-.984*d),k*.26*l);
  shift(brace,.142*l,k*.51*l,-k*.136*l);
  shift(head,0,-k*(.28*l-.231*d));
 }else if(id==='finalBell'){
  shift(bell,-.609*l+.383*d,-.483*l,.455*l);
  shift(bowl,-.21*l,.448*l,-.17*l);
  shift(head,-.16*l+.21*d);
 }else if(id==='finalSky'){
  shift(bowl,-.631*l+.395*d,.459*l-.527*d,-.332*l);
  shift(bell,.234*l,.294*l,-.19*l);
 }else if(id==='finalPass'){
  shift(bell,-.44*l-.39*c,-.775*c,.22*l);
  shift(bowl,.34*c,.51*l,-.19*l);
  shift(body,-.09*l+.072*d);
 }
}
function windup(j,key,l,d,turning,soft){
 const {body,head,bell,bowl,ties}=j;
 // The heel plants before release. Silk follows the striking shoulder,
 // while the turned head keeps the old footprint in sight.
 shift(body,-.086*l+.161*d);
 shift(head,.155*l-.107*d);
 if(!soft)for(const [i,tie] of ties.entries())shift(tie,.299*l-.418*d,(i?1:-1)*(.218*l-.427*d));
 switch(key){
  case 'cut': // Tip the ink from the bowl, then print it with the bell.
   shift(bowl,-.41*l+.743*d,.525*l,-.862*l+.198*d);
   shift(bell,-.554*l+.258*d,-.17*l-.532*d,.354*l);
   shift(body,.058*d,.169*l,.104*l);
   break;
  case 'slip': // Stretch a cord between the hands, let it spring inward.
   shift(bowl,-.24*l-.23*d,-.586*l+.636*d,-.243*l);
   shift(bell,-.362*l-.31*d,.39*l-.791*d,.441*l);
   shift(head,-.142*l);
   break;
  case 'vent': // Cover the bowl, lower the lip towards the valve.
   shift(body,.291*l-.142*d,-.247*l,-.142*l);
   shift(bowl,.414*l-.294*d,.274*l,.179*l);
   shift(bell,-.279*l-.63*d,-.867*l+.263*d,.14*l);
   break;
  case 'shove': // Brace behind the bowl, then put both shoulders into it.
   shift(body,-.149*l+.236*d,0,-.131*l);
   shift(bowl,-.624*l+.144*d,.814*l+.18*d,-.394*l);
   shift(bell,.213*l-.287*d,.312*l-.647*d,-.174*l);
   break;
  case 'back': // Wind a toothed wheel and show the hand left unguarded.
   shift(body,.093*l,.543*l-.331*d,.128*l);
   shift(bell,-.342*l+.22*d,.531*l-.811*d,.741*l);
   shift(bowl,.371*l-.227*d,.382*l,-.124*d);
   break;
  case 'bend': // Lift the rim first, then roll the blue face into view.
   shift(bowl,(-.51+.489*turning)*l+.153*d,(.31-.33*turning)*l-.44*d,(-.531-.279*turning)*l);
   shift(bell,.369*l,.294*l-.348*d,-.251*l);
   shift(head,.047*l,-.319*l,-.229*l);
   break;
  case 'echo': // Catch the borrowed hand in the bowl before flinging it back.
   shift(head,.287*l-.134*d);
   shift(bowl,-.451*l,.783*l-.663*d,-.234*l);
   shift(bell,-.08*l+.132*d,-.557*l+.317*d,.082*l);
   break;
  case 'near':
   shift(body,.203*l-.216*d);
   shift(bell,-.31*l,-.883*l+.651*d,.207*l);
   shift(bowl,-.258*l,.817*l-.73*d,-.215*l);
   break;
  case 'cross':case 1:
   shift(body,.07*l,.43*l-.47*d);
   shift(bell,-.26*l+.053*d,.498*l-1.061*d,.227*l);
   shift(bowl,-.17*l,.778*l-.357*d,-.37*l);
   break;
  case 'double':case 2: // The open right wrist is the sole guardable beat.
   shift(bell,-.82*l+.639*d,-.29*l-.387*d,.341*l);
   shift(bowl,.269*l,.174*l,-.081*l);
   shift(body,-.061*l+.116*d,-.149*l,.181*l);
   break;
  case 'second':case 3: // Hold the previous footprint with the lowered bowl.
   shift(body,.173*l+.074*d,-.309*l,-.134*l);
   shift(bell,-.497*l+.651*d,-.834*l-.203*d,.542*l);
   shift(bowl,.26*l+.018*d,.157*l,.201*l);
   shift(head,.162*l);
   break;
  case 4: // Raise both hands, let the weight of the clapper take him down.
   shift(body,-.173*l+.24*d);
   shift(head,-.25*l+.14*d);
   shift(bell,-.883*l+.616*d,-.597*l-.584*d,.493*l);
   shift(bowl,-.764*l+.462*d,.796*l+.163*d,-.486*l);
   break;
  case 'coda': // Offer the empty bowl towards the one actual refuge.
   shift(body,.237*l+.161*d);
   shift(head,.089*l+.243*d,-.212*l);
   shift(bowl,-.356*l-.124*d,.788*l+.383*d,-.036*l);
   shift(bell,.361*l+.147*d,.76*l,-.163*l);
   break;
 }
 head.rotation.y-=body.rotation.y*.73;
}

function perform(s,e,u,root,j,reduced){
 const b=s.fight,q=u.live;
 if(!q){
  const chain=u.chain;
  if(chain?.step===2||chain?.step===3)turn(root,e,chain.anchor,1);
  const late=chain?.ended&&chain.ended!=='withdraw',silent=u.ear?.used&&chain?.step===0;
  if((late||silent)&&e.stun>0&&!b.coda){
   const recovery=late?.89:.72;
   sag(j,sin(PI*clamp(e.stun/recovery)),chain?.ended!=='parry',reduced);
  }
  return;
 }
 const strokes=b.strokes||[];
 let z=strokes.find(z=>z.id===q.mark);
 if(q.name==='listen'&&q.mode==='dodge'&&(!z||z.cut||z.fired))
  z=strokes.find(z=>z.owner===e.id&&z.listen==='double'&&z.second&&!z.cut)||z;
 if(q.reply&&!q.hit&&!z?.second){
  sag(j,ease((q.expires-b.timer)/.31),false,reduced);
  return;
 }
 if(!z||z.cut){
  if(q.beat===2||q.beat===3)turn(root,e,q.p,1);
  return;
 }
 const key=q.beat||(z.listen?(z.second?'second':z.listen):q.name);
 // The second disc starts preparing at the first fall, including assist time.
 const start=z.second?z.wind*(.75/1.35):0;
 if(z.second&&q.reply&&z.t<start){
  // The cut kicks the wrist open, but the other arm is still going to fall.
  // Keep the second clock independent even if the first was cut very early.
  sag(j,.63*ease((start-z.t)/.24),false,reduced);
 }
 const age=max(0,z.t-start),wind=z.wind-start;
 const rise=ease(age/(wind*.54)),turning=ease((age/wind-.28)/.47);
 const lead=min(.164,wind*.18),drop=ease((z.t-z.wind+lead)/(lead+.023));
 const out=1-ease((z.t-z.wind)/(z.life-z.wind));
 const target=z.shape==='lane'?ahead(z,z.a,z.reach*.5):q.name==='chain'||z.second?z:q.p;
 if(q.beat===2||q.beat===3)turn(root,e,target,1);
 else if(q.beat===4)turn(root,e,u.chain?.anchor,1-ease(age/.39));
 else turn(root,e,target,ease(age/min(.54,wind*.503))*out);
 windup(j,key,rise*(1-drop),drop*out,turning*out,reduced);
}

// In the broken pose the bell and the bowl lean past the combat cylinder.
// Keep just the transformed boxes, never a pooled actor or its mesh.
const outlines=new WeakMap();
function silhouette(part){
 part.updateWorldMatrix(true,false);
 const box=part.geometry.boundingBox,points=[];
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])
  for(const z of [box.min.z,box.max.z]){
   const p=box.min.clone().set(x,y,z).applyMatrix4(part.matrixWorld);
   points.push({x:p.x,y:p.z,z:p.y});
  }
 return points;
}
export function clockOutline(s,e){
 const pose=outlines.get(e);
 return pose&&pose.time===s.now&&pose.stagger===e.stagger?pose.boxes:null;
}
export function poseAnchorite(s,e,item,pose,reduced){
 const b=s.fight,u=b?.bellScore;
 outlines.delete(e);
 restoreHeels(item.parts);
 if(b?.key!==finalKey||!u||!e.hp||e.gather||e.phaseTime||e.transform)return null;
 const {root,parts:m}=item,j=hands(m);
 if(e.attack)swing(j,e.attack.id,pose);
 else perform(s,e,u,root,j,reduced);
 plant(e,root,m);
 if(clockReply(s)===e)
  outlines.set(e,{time:s.now,stagger:e.stagger,boxes:[j.head,j.bell,j.bowl,j.body,...j.ties].map(silhouette)});
 return e.attack?.id??null;
}
