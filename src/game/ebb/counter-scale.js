// The magnet calls the load; the pendulum swings along the actual sprung rail.
// The existing stroke owns tell, collision and charge time for both enemies.
import {local,clear,lineFree,dist,ahead,direction,wrap,clamp,move,cos,sin} from '../land.js';
import {voice,ring,word} from '../contact.js';
import {lane} from './strokes.js';
export const scaleRoom='Counter',scaleKey='undertowCounter';
export const scaleFoot=Object.freeze(local(scaleRoom,[7,4]));
export const scaleLever=Object.freeze(local(scaleRoom,[7,2.574]));
const width=.796,wind=1.862,hold=.239,power=18;
const active=s=>s.id===scaleRoom&&s.fight?.key===scaleKey&&s.fight.scaleTactics===true;
const live=(s,id)=>s.enemies.find(e=>e.id===id&&e.hp>0);
const ready=e=>e?.hp>0&&e.gather<.124&&!e.attack&&!e.stagger&&e.stun<.14&&!e.phaseTime;
const turn=(p,a,dt)=>p.a+=clamp(wrap(a-p.a),-dt*9.21,dt*9.21);
function distanceToEdge(p,a,end){
 let reach=0;
 for(let k=.44;k<=end;k+=.274){
  if(!clear(ahead(p,a,k),width*.55,scaleRoom))break;
  reach=k;
 }
 return reach;
}
export function balanceWitness(s){
 const f=s.fight,b=f?.scalePair;
 if(!active(s)||!b||f.waiting)return null;
 const owner=live(s,b.owner),peer=live(s,b.peer),mark=f.strokes?.find(q=>q.id===b.mark&&!q.cut);
 return owner&&peer&&mark?{owner,peer,mark,b}:null;
}
export function scaleStop(s,z,broken=false){
 const b=s.fight;
 if(!active(s)||b.scalePair?.mark!==z?.id)return;
 b.scalePair=null;b.scaleNext=b.timer+(broken?5.61:4.273);
 if(broken)z.cut=true;
}
export function scaleStep(s,dt){
 if(!active(s)||s.fight.waiting||s.death)return null;
 const f=s.fight,w=balanceWitness(s);
 if(f.scalePair&&!w){
  const z=f.strokes?.find(q=>q.id===f.scalePair.mark);
  if(z)scaleStop(s,z,true);
  else {f.scalePair=null;f.scaleNext=f.timer+3.33;}
  return null;
 }
 if(w){
  const {mark,owner,peer}=w;
  if(owner.stagger||peer.stagger||owner.stun>.446||peer.stun>.446||!lineFree(s.id,owner,peer,.253)){
   scaleStop(s,mark,true);return null;
  }
  // The magnet takes up slack when pressured. The moving end is not the
  // damaging end: the pendulum and its old floor rail remain fixed.
  owner.speedNow=peer.speedNow=0;
  const under=dist(s.p,owner);
  if(mark.t<mark.wind-.22&&under<4.8&&dist(owner,peer)<10.7){
   const angle=direction(s.p,owner),step=1.71*dt,goal=ahead(owner,angle,step);
   if(clear(goal,owner.r,s.id)&&lineFree(s.id,goal,peer,.26)){
    const d=move(owner,cos(angle)*step,sin(angle)*step,s.id,true);
    owner.walk+=d;owner.speedNow=d/dt;
   }
  }
  turn(owner,direction(owner,peer),dt);turn(peer,mark.a,dt);
  return [owner.id,peer.id];
 }
 if(f.index!==0||f.clock<.383||f.timer<(f.scaleNext||0)||f.strokes?.some(z=>!z.cut&&z.t<z.life)||f.attacker>.08)return null;
 const owner=s.enemies.find(e=>e.model==='Magnet'&&ready(e)),peer=s.enemies.find(e=>e.model==='Pendulum'&&ready(e)),p=s.p;
 if(!owner||!peer||dist(owner,peer)>12||dist(p,peer)<1.87||dist(p,peer)>9.3||
   !lineFree(s.id,owner,peer,.255)||!lineFree(s.id,peer,p,.274))return null;
 const a=direction(peer,p),reach=distanceToEdge(peer,a,12.2);
 if(reach<Math.max(3.125,dist(p,peer)+.46))return null;
 const mark=lane(s,peer,'scaleSweep',peer,a,reach,width,wind,hold,power,{tone:'gold'});
 if(!mark)return null;
 f.scalePair={owner:owner.id,peer:peer.id,mark:mark.id};f.attacker=Math.max(f.attacker,.254);
 voice(s,'hatch',.442,.781,owner);
 voice(s,'plate',.413,.719,peer,.42);
 return [owner.id,peer.id];
}
export function scaleReach(s){
 const w=balanceWitness(s);
 return w&&!s.countdown&&!s.panel&&!s.death&&!s.p.dodge&&s.p.stun<.12&&
  w.mark.t>=.29&&w.mark.t<w.mark.wind-.139&&dist(s.p,scaleLever)<1.963&&
  lineFree(s.id,s.p,scaleLever,.19)?scaleLever:null;
}
export function tripScale(s){
 const q=scaleReach(s);if(!q)return false;
 const {mark,owner,peer}=balanceWitness(s);
 scaleStop(s,mark,true);
 owner.stun=Math.max(owner.stun,.39);peer.stun=Math.max(peer.stun,.735);
 voice(s,'crock',.541,.83,q);ring(s,q,1.22,'mint',.417);word(s,q,'卸砣','mint',2.04);
 return true;
}
export const scaleClue=s=>{
 const w=balanceWitness(s);
 return w?'磁芯提砣，摆锤只扫实线。侧走，或扳开铜秤。':null;
};
export function validScale(s){
 const b=s.fight;
 if(!b)return true;
 if(b.scaleTactics!=null&&!active(s)||b.scaleNext!=null&&(!active(s)||!Number.isFinite(b.scaleNext)||b.scaleNext<0))return false;
 const marks=(b.strokes||[]).filter(z=>z.kind==='scaleSweep');
 if(marks.length>1||marks.some(z=>!active(s)||z.shape!=='lane'||z.r!==width||
   z.power!==power||![wind,wind*1.17].includes(z.wind)||Math.abs(z.life-z.wind-hold)>1e-5||
   z.reach<3.12||z.reach>12.22||!clear(z,.33,scaleRoom)))return false;
 const p=b.scalePair;
 if(!p)return !marks.some(z=>!z.cut);
 if(!active(s)||marks.filter(z=>!z.cut).length!==1||!Number.isSafeInteger(p.mark)||
   !Number.isSafeInteger(p.owner)||!Number.isSafeInteger(p.peer)||p.owner===p.peer||
   marks[0].id!==p.mark||marks[0].owner!==p.peer)return false;
 return live(s,p.owner)?.model==='Magnet'&&live(s,p.peer)?.model==='Pendulum';
}
