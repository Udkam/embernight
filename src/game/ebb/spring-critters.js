import {bendSurface} from './spring-critters-skin.js';
import {Quaternion,Vector3} from '../../vendor/three.min.js';
import {farMoves} from './rimcast.js';

const {sin,cos,min,max,PI}=Math;
const sides=[[-1,'L'],[1,'R']];
const rigs=new WeakMap();
function ease(a,b,t){
 const x=max(0,min(1,(t-a)/(b-a)));
 return x*x*(3-2*x);
}
const pulse=(t,start,peak,end)=>ease(start,peak,t)*(1-ease(peak,end,t));

// Sample the combat clock, including the shortened release of a blocked
// dive. Wind, live and recovery meet at 0 and 1. No previous frame is needed.
function phase(a,pose){
 if(!a)return 2;
 if(a.stage==='wind')return pose.u-1;
 if(a.stage==='live')return pose.release;
 return 2-a.left/a.recovery;
}

function bindKite(tail){
 const skin=bendSurface(tail,.91),p=skin.points;
 // Both cords are one mesh. Use the actual bends of the two polylines
 // from lacquer_actors.kite, with the little weights following the ends.
 const ribbons=sides.map(([sign,tag])=>{
  const mid=skin.joint('Mid'+tag,sign*.17,-.103,-.531);
  const tip=skin.joint('Tip'+tag,sign*.10,-.318,-.908,mid);
  return {sign,mid,tip};
 });
 for(let i=0;i<p.count;i++){
  const d=-p.getZ(i),{mid,tip}=ribbons[p.getX(i)>0?1:0];
  if(d>.8)skin.bind(tip,i,ease(.81,1.01,d));
  else if(d>.42)skin.bind(mid,i,ease(.42,.64,d));
 }
 return {ribbons,update:skin.update,point:new Vector3()};
}

// Once struck down, the visor rests on the floor even after stun ends.
// The wings still respond to the wind but the flying bob must stop.
function groundKite(body,floor){
 const root=body.parent;
 root.rotation.x*=.12;
 root.rotation.z*=.14;
 body.rotation.x*=.12;
 body.rotation.z*=.14;
 body.updateWorldMatrix(true,false);
 const p=body.geometry.attributes.position,w=body.matrixWorld.elements;
 let bottom=Infinity;
 for(let i=0;i<p.count;i++){
  bottom=min(bottom,w[1]*p.getX(i)+w[5]*p.getY(i)+w[9]*p.getZ(i));
 }
 root.position.y+=floor+.008-w[13]-bottom;
}

// The wind-up pitches the whole kite back. Lift only the tail hinge when
// either weighted ribbon approaches the local floor. For a further pitch d
// the height is constant + a*cos(d) + b*sin(d) in the body's vertical row.
function clearTail(tail,floor,point){
 tail.updateWorldMatrix(true,false);
 const world=tail.matrixWorld.elements,body=tail.parent.matrixWorld.elements;
 const p=tail.geometry.attributes.position;
 let lift=0;
 for(let i=0;i<p.count;i++){
  const h=world[13]-floor+world[1]*p.getX(i)+world[5]*p.getY(i)+world[9]*p.getZ(i);
  if(h>=.08||p.getZ(i)>-.42)continue;
  point.fromBufferAttribute(p,i).applyQuaternion(tail.quaternion);
  const a=body[5]*point.y+body[9]*point.z,b=body[9]*point.y-body[5]*point.z;
  if(b<=0)continue;
  // Ease into a 2 cm clearance over the last 6 cm of free travel.
  const rise=h<-.04?.02-h:(.08-h)**2/.24;
  const radius=Math.hypot(a,b);
  if(a+rise<radius)lift=max(lift,Math.asin((a+rise)/radius)-Math.atan2(a,b));
 }
 if(lift>0)tail.rotation.x+=min(.75,lift);
}

function kite(e,g,t,q,move,down,reduced){
 const tail=g('Tail'),body=g('Body');
 let rig=rigs.get(tail);
 if(!rig)rigs.set(tail,rig=bindKite(tail));
 const landed=e.paperGrounded>0&&e.z<.27&&e.gather<.14;
 const soft=reduced?.36:1,side=e.flank||1;
 const dive=e.attack?.id==='paperDive';
 const gather=pulse(q,-.9,-.19,.16),strike=pulse(q,-.13,.13,.89);
 const brake=pulse(q,.39,1.04,1.58);
 const air=(landed?0:move)*soft,flutter=t*5.4+e.id;
 // The stern climbs as the nose dips. On a fan volley the wings instead
 // open outwards. Preserve the ink encounter's forced fold and grounding.
 const pressure=(dive?1:.58)*soft*(landed?0:1);
 const glide=1-ease(-.88,-.36,q)*(1-ease(1.12,1.74,q));
 const spread=pulse(q,-.93,-.24,.01),tuck=pulse(q,-.22,.05,.78);
 body.rotation.z+=side*pressure*(.18*gather-.12*strike+.068*brake);
 for(const {sign,mid,tip} of rig.ribbons){
  const wing=g(sign<0?'WingL':'WingR');
  if(!e.foldWind&&!landed){
   const bank=sign*side;
   // Fade out the idle flap while loaded, so a clipped dive can flare on
   // both sides before recovery regardless of the wingbeat on entry.
   wing.rotation.y+=sign*pressure*((dive?.68:-.42)*tuck-.21*brake);
   wing.rotation.z=wing.rotation.z*glide*(reduced?.36:1)+sign*(reduced?.58:1)*
    ((.70+.13*bank)*spread+(dive?-.32:.18)*tuck+.51*brake);
  }
  const lag=sign*side*.034;
  const middle=pulse(q,-.05,.31+lag,1.06),end=pulse(q,.065,.53+lag,1.25);
  mid.rotation.set(pressure*(.16*gather-.42*middle+.21*brake)+.11*air*sin(flutter-.77),
   sign*pressure*(.26*middle-.11*brake)+.12*air*sin(flutter-1.1),0);
  tip.rotation.set(pressure*(.11*gather-.48*end+.26*pulse(q,.86,1.29,1.77))+
   .16*air*sin(flutter-1.58),sign*pressure*(.34*end-.15*brake)+.17*air*sin(flutter-1.93),0);
 }
 if(landed&&e.hp>0)groundKite(body,e.floor||0);
 tail.rotation.set(landed?.12:pressure*(.235*gather-.48*strike+.27*brake)+
  .11*air*sin(flutter)+.24*down,side*pressure*(.22*gather-.19*strike)+.14*air*sin(flutter-.29),0);
 rig.update();
 if(e.hp>0)clearTail(tail,e.floor||0,rig.point);
}

function bindCrown(orbit){
 const skin=bendSurface(orbit,.31),p=skin.points,step=2*PI/7;
 const petals=Array.from({length:7},(_,i)=>{
  const a=i*step;
  const hinge=skin.joint('Petal'+i,.22*cos(a),-.01,-.22*sin(a));
  return {hinge,axis:new Vector3(sin(a),0,cos(a))};
 });
 // At radius .24 the seven authored petals no longer overlap. Keep the
 // calyx, pollen and the interleaved bases fixed, even at full extension.
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);
  if(r<=.24)continue;
  const sector=(Math.round(Math.atan2(-z,x)/step)+7)%7;
  skin.bind(petals[sector].hinge,i,ease(.24,.44,r));
 }
 return {petals,update:skin.update,restY:orbit.parent.position.y};
}

function seedling(e,g,t,q,reduced){
 const orbit=g('Orbit'),body=g('Body'),soft=reduced?.42:1;
 let rig=rigs.get(orbit);
 if(!rig)rigs.set(orbit,rig=bindCrown(orbit));
 // The arms scoop first. A downward ripple around the rim throws the
 // seeds, lifting the light body before the crown springs back into shape.
 const scoop=pulse(q,-.96,-.27,.12),lift=pulse(q,-.09,.41,1.24);
 const sway=sin(2.4*t+e.id);
 body.position.y=rig.restY+soft*(-.087*scoop+.14*lift);
 body.rotation.z+=soft*(.12*scoop-.09*lift)*(e.flank||1);
 orbit.rotation.x=soft*(.19*sway+.29*scoop-.24*lift);
 orbit.rotation.y=soft*(t*1.279+1.12*scoop-.53*lift);
 // Clear the revolving petals before cupping the flower. The normal arm
 // wind-up already turns inward, so blend into a cradle under the rim
 // instead of adding a second inward turn through the pollen.
 const cradle=ease(-1,-.79,q)*(1-ease(1.43,2,q));
 const spread=-.67+soft*(.16*scoop-.44*lift+.065*sin(t*2.173+e.id));
 for(const [sign,tag] of sides){
  const arm=g('Arm'+tag);
  arm.rotation.z+=(sign*spread-arm.rotation.z)*cradle;
  arm.rotation.x+=soft*(.46*scoop-.23*lift);
 }
 for(let i=0;i<rig.petals.length;i++){
  const {hinge,axis}=rig.petals[i],lag=.062*i;
  const fold=pulse(q,-.83+lag*.46,-.18+lag*.32,.08+lag*.6);
  const cast=pulse(q,-.165+lag*.35,.103+lag,.96+lag*.36);
  const rebound=pulse(q,.65+lag*.4,1.10+lag*.37,1.69+lag*.35);
  hinge.node.quaternion.setFromAxisAngle(axis,soft*(.59*fold-.49*cast+.16*rebound));
 }
 rig.update();
}

const up=new Vector3(0,1,0),downAxis=new Vector3(0,-1,0);
function bindPress(g){
 const body=g('Body');
 const limbs=sides.map(([sign,tag])=>{
  const arm=g('Arm'+tag),leg=g('Leg'+tag);
  const hand=bendSurface(arm,.38),boot=bendSurface(leg,.33);
  const wrist=hand.joint('Wrist',sign*.14,-.434,.041);
  const slide=boot.joint('Slide',0,-.286,0);
  const ankle=boot.joint('Ankle',0,-.286,0,slide);
  // The print block has an ink upper arm, a brass grip and a paper rule.
  // Their original vertex pigments separate the rigid pieces even where
  // the bevels overlap. The dark shoe rides a telescoping brass shank.
  const grip=arm.geometry.attributes.color,shoe=leg.geometry.attributes.color;
  for(let i=0;i<grip.count;i++)if(grip.getX(i)>.4)hand.bind(wrist,i);
  for(let i=0;i<shoe.count;i++){
   if(shoe.getX(i)<.1)boot.bind(ankle,i);
   else if(boot.points.getY(i)<-.2)boot.bind(slide,i);
  }
  return {sign,arm,leg,wrist,slide,ankle,hand,boot};
 });
 return {limbs,rest:body.position.clone(),level:new Quaternion(),back:new Quaternion(),
  facing:new Quaternion(),target:new Vector3()};
}

function radical(e,root,g,q,walk,move,down,reduced,baseY){
 const body=g('Body'),head=g('Head');
 let rig=rigs.get(body);
 if(!rig)rigs.set(body,rig=bindPress(g));
 const {limbs,rest,level,back,facing,target}=rig;
 const stamp=e.attack?.id==='sortType',side=e.flank||1,soft=reduced?.59:1;
 const wind=pulse(q,-.95,-.25,.08),drive=pulse(q,-.18,.06,.88);
 const sink=pulse(q,-.11,.24,1.18),bounce=pulse(q,.60,1.07,1.56);
 // Preload on the opposite shoe, strike, then let the carriage settle.
 // Use gesture.release for both attacks: neither has a line's duration.
 const transfer=soft*side*(wind-.68*sink);
 body.scale.setScalar(1);
 body.position.copy(rest);
 body.position.x-=.049*transfer;
 body.position.y+=soft*(.036*wind-.071*sink+.019*bounce)-.044*down;
 body.rotation.set(soft*(-.12*wind+.16*drive-.06*bounce)+.12*down,
  (stamp?.25:.11)*transfer,.09*transfer,'YXZ');
 head.rotation.set(soft*(.19*wind-.28*sink+.11*bounce),-.52*body.rotation.y,-.44*body.rotation.z);

 // Solve the two ankle targets in the level, yaw-only frame. A press can
 // sink without dragging its boots, and a walking shoe lifts on one beat.
 // From the asset: floor=.617-.260-.3445, ankle=.617-.260-.286.
 root.position.y=baseY-.023+.003-.0125*root.scale.y;
 level.copy(root.quaternion).invert().multiply(facing.setFromAxisAngle(up,root.rotation.y));
 if(e.hp<=0)level.identity();
 back.copy(body.quaternion).invert();
 // 合字 advances via slide(), even while speedNow is zero. Plant a shoe
 // halfway along the stroke and subtract the distance actually travelled.
 // The other shoe follows through. A wall can stop the slide early.
 const a=e.attack,closing=a?.id==='lockCase'&&a.origin;
 const stride=farMoves.lockCase.slide;
 const advance=closing&&q>=0?max(0,min(stride,(e.x-a.origin.x)*cos(a.a)+(e.y-a.origin.y)*sin(a.a))):0;
 const gait=move*(1-ease(-1,-.62,q)*(1-ease(1.34,2,q)));
 for(const {sign,arm,leg,wrist,slide,ankle,hand,boot} of limbs){
  const swing=sign*sin(walk)*gait,lead=sign===side;
  const hit=pulse(q,-.13,lead?.16:.30,.96);
  // 印偏旁 drops the leading rule first. 合字 opens wide, then clamps
  // both rules inward. The wrists catch up after the shoulders turn.
  const reach=stamp&&!lead?.54:1;
  arm.rotation.set(soft*(reach*(-1.03*wind+.23*drive)-.18*bounce)-.19*swing,
   sign*soft*(stamp?.13*wind:.46*wind-.57*drive),
   sign*(.095+soft*(.31*wind-(stamp?.04:.28)*drive)));
  wrist.rotation.set(soft*reach*(.29*wind-.43*hit+.14*bounce),
   sign*soft*(stamp?.13*hit:.22*wind-.34*hit),0);
  hand.update();
  let step=.126*swing,lift=.069*max(0,sign*cos(walk))*gait;
  if(closing){
   const plant=lead?.5*ease(-.59,-.18,q):ease(.07,.96,advance/stride);
   step+=(stride*plant-advance)*(1-ease(1,1.32,q))/e.size;
   lift+=.022*(lead?pulse(q,-.59,-.39,-.18)+pulse(q,1,1.16,1.32):pulse(q,.07,.48,.96));
  }
  target.set(leg.position.x,.071+lift,step)
   .applyQuaternion(level).sub(body.position).applyQuaternion(back).sub(leg.position);
  slide.node.position.y=-target.length();
  leg.quaternion.setFromUnitVectors(downAxis,target.normalize());
  ankle.node.quaternion.copy(leg.quaternion).invert().multiply(back).multiply(level);
  boot.update();
 }
}

export function poseCritter(e,root,g,t,pose,walk,move,down,reduced,baseY){
 const q=phase(e.attack,pose);
 if(e.model==='Kite')kite(e,g,t,q,move,down,reduced);
 if(e.model==='Seedling')seedling(e,g,t,q,reduced);
 if(e.model==='Radical')radical(e,root,g,q,walk,move,down,reduced,baseY);
}
