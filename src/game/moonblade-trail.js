// Only the four single-beat cuts whose weapon is the courier's moon blade.
// Delayed shadows, mirrored enemies, secondaries and art attacks retain
// their own shapes, heights, colours and timing.
import {martenMotion} from './ebb/marten-motion.js';

const swings=new Set(['cut','draw','finish','return']);
const none=Object.freeze({stroke:null});
const {abs,min,max,ceil,cos,sin,atan2,hypot}=Math;
const unit=x=>max(0,min(1,x));
const ease=x=>{const t=unit(x);return t*t*(3-2*t);};
const blend=(a,b,u)=>a+(b-a)*u;
export const moonCut=key=>swings.has(key);
const moonEffect=f=>f.kind==='cut'&&!f.enemy&&f.index===0&&moonCut(f.key);

export function sample(arm,place){
 arm.updateWorldMatrix(true,false);
 // Outer silver edge of the blade, in performers.py authoring coordinates.
 return {heel:place(arm,0,-.123,.734),belly:place(arm,0,.059,1.328),tip:place(arm,0,.498,1.801)};
}

// A flank catch or a last-instant guard can succeed before the whole
// defensive motion finishes. Illuminate the actual raised edge on its own.
export function raisedEdge(arm,place){
 const q=sample(arm,place).belly;
 return {x:q.x,y:q.y,height:q.z};
}

export function handJoints({root,parts}){
 // Only empty pivots. The short-legged actor adjusts its grip height to a
 // planted paw, so historical samples need that same pair of ankle chains.
 const hand={root:root.clone(false),parts:{}};
 if(parts.Mantle.userData?.marten){
  // The grip can be re-parented anywhere down the spine and right arm.
  // Walk the actual attachment chain and share ancestors, never the meshes.
  const copies=new Map([[root,hand.root]]);
  function pivot(node){
   if(copies.has(node))return copies.get(node);
   const parent=pivot(node.parent),joint=node.clone(false);
   parent.add(joint);
   copies.set(node,joint);
   hand.parts[node.name]=joint;
   return joint;
  }
  for(const joint of [parts.Moonblade,parts.HeelL,parts.HeelR])pivot(joint);
  return hand;
 }
 let parent=hand.root;
 for(const k of ['Mantle','ArmR','Moonblade']){
  const part=hand.parts[k]=parts[k].clone(false);
  parent.add(part);parent=part;
 }
 return hand;
}

export function moonSampler(hero,pose,place){
 let hand=null;
 return (s,t,frame)=>{
  if(!s.run||!s.tide?.chronicle?.modern||!s.fight||s.id==='Docks'||frame.mode!=='play'||
     frame.subject||frame.wardrobe||frame.ferry||frame.river||!hero.parts.Moonblade.visible)return null;
  const p=s.p,g=p.swing;
  if(!hero.root.visible||s.death||p.dodge||!g?.beat||!moonCut(g.key))return none;
  const contact=g.beats[0],age=g.t-contact,quiet=frame.reduced;
  const heavy=g.key==='finish'||g.key==='return';
  const duration=quiet?.078:heavy?.134:.111;
  if(age<0||age>=duration)return none;
  const f=s.fx.findLast(v=>moonEffect(v)&&v.key===g.key);
  if(!f||hypot(f.x-p.x,f.y-p.y)>1.49||abs((f.floor||0)-(p.floor||0))>.584)return none;
  const power=(1-ease((age/duration-.46)/.54))*(quiet?.57:1);
  const back=quiet?.031:heavy?.084:.069;
  const start=max(g.t-back,contact-(heavy?.048:.037),g.faceAt||0);
  const count=max(2,ceil((g.t-start)*144));
  const swing={...g},body={...p,swing};
  const origin=Number.isFinite(g.started?.x)&&Number.isFinite(g.started?.y)?g.started:f;
  const angle=atan2(sin(p.a-f.a),cos(p.a-f.a));
  const path=[];
  hand??=handJoints(hero);
  // Sample in action time, not presentation frames. The short approach is
  // confined to the actual travelled segment and stops at the hit, including
  // when the target has blocked the forward slide.
  for(let i=0;i<count;i++){
   const at=blend(start,g.t,i/count),before=at<contact;
   const step=before?(1-at/contact)**2:unit((at-contact)/max(age,.001));
   const end=before?origin:p;
   body.x=blend(f.x,end.x,step);body.y=blend(f.y,end.y,step);
   body.floor=blend(f.floor||0,p.floor||0,before?0:step);
   body.a=before?f.a:f.a+angle*step;
   swing.t=at;swing.beat=before?0:1;
   const ago=(g.t-at)/(g.scale||1);
   if(hero.parts.Mantle.userData?.marten){
    const past=martenMotion(p,ago,t);
    if(past.tracked){
     body.x=past.x;body.y=past.y;body.floor=past.floor;body.z=past.z;body.a=past.yaw;
     // Recoil and a winding grip change the angle of every downstream
     // joint. A hit on this tick must not bend the earlier cutting edge.
     body.hurt=past.hurt;body.charge=past.charge;
    }
    pose(hand,body,quiet?t:t-ago,p,ago,quiet);
   }else pose(hand,body,quiet?t:t-ago);
   path.push(sample(hand.parts.Moonblade,place));
  }
  const live=sample(hero.parts.Moonblade,place);
  path.push(live);
  return {stroke:f.serial,path,power,heavy,quiet,light:{...live.belly,w:-1.087*power}};
 };
}

const ivory=[.878,1,.938],gold=[1,.747,.241],cool=[.139,.983,.865];
const jade=[.016,.179,.176],honey=[.417,.119,.016];
const at=(p,c,a)=>[p.x,p.y,p.z,c,a];
const line=(p,q,v,c,a)=>[blend(p.x,q.x,v),blend(p.y,q.y,v),blend(p.z,q.z,v),c,a];

// The dark translucent body is separate from the fine hot edge so a
// crossing does not wash out an opponent's windup or the hero's face.
export function moonTrace(trace,dye,arc,f,level,wind){
 if(!arc||!moonEffect(f))return false;
 if(!arc.path||arc.stroke!==f.serial)return true;
 const {path,power,heavy,quiet}=arc;
 const warm=f.tone==='gold',rim=warm?gold:cool,ink=warm?honey:jade;
 if(!quiet)wind(f,.138*level*power);
 trace.base(0);dye.base(0);
 let last=null;
 for(let i=0;i<path.length;i++){
  const {heel,belly,tip}=path[i],v=i/(path.length-1),light=power*level*ease(v);
  const width=(heavy?.249:.194)*(.21+.79*v);
  const row=[at(heel,ink,0),at(belly,ink,light*.247),
   line(belly,tip,1-width*1.06,ink,light*.464),
   line(belly,tip,1-width*1.46,rim,0),
   line(belly,tip,1-width,rim,light*.036),
   line(belly,tip,1-width*.314,rim,light*.819),
   at(tip,ivory,light*.96)];
  if(last){
   if(!quiet){
    dye.ribbon(last[0],last[1],row[0],row[1]);
    dye.ribbon(last[1],last[2],row[1],row[2]);
   }
   trace.ribbon(last[3],last[4],row[3],row[4]);
   trace.ribbon(last[4],last[5],row[4],row[5]);
   trace.ribbon(last[5],last[6],row[5],row[6]);
  }
  last=row;
 }
 return true;
}
