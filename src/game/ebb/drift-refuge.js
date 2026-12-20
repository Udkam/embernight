// A roof recommendation is an ordinary walk, not a dash, an iframe or
// a promise to absorb an enemy attack. Use remaining hostile game time.
import {driftPos,roofs} from './drift-layout.js';
import {ahead,clamp,combatClear,dist,dodgeArrival,groundWalkSpeed,lineFree} from '../land.js';

export const crestContact=.018, crestStep=1/120, dryMargin=.205;
const [X,Y]=driftPos;
const walkReady=p=>Math.max(p.stun||0,p.guard||0,
 p.swing?Math.max(0,(p.swing.duration-p.swing.t)/(p.swing.scale||1)):0);
export const comingCrest=q=>q?.phase===2&&q.floodMark>crestContact&&q.cords!==7;
export function crestWater(q){
  const remaining=Math.max(0,q.floodMark-crestContact);
  return .65+(q.water-.65)*Math.exp(-.99*remaining);
}

// Two broken strokes on a crown mark only the *currently* high side of
// the roof that clears the incoming water. A lower corner can flood while
// the opposite edge of the same plateau stays dry. Work in metres on the
// actual roof, including the legacy (unrotated height) save convention.
export function shelterEaves(q){
 if(!comingCrest(q))return [];
 const minimum=crestWater(q)+dryMargin,sec=q.keel?Math.hypot(1,q.roll):1;
 const strokes=[];
 for(const r of roofs){
  const turn=q.keel?q.roll*r.h:0;
  const middle=X+(r.x-turn)/sec;
  const h=q.lift+r.h*sec;
  let l=middle-(r.w-.063)/sec,u=middle+(r.w-.063)/sec;
  if(Math.abs(q.roll)<1e-9){
    if(h<minimum+1e-8)continue;
  }else{
    const limit=X+(minimum-h)/q.roll;
    if(q.roll>0)l=Math.max(l,limit);else u=Math.min(u,limit);
  }
  if(u-l<.24)continue;
  for(const k of [-1,1]){
    const edge=Y+r.y+k*(r.top-.069),near=edge-k*Math.min(.651,(u-l)*.32);
    strokes.push([{x:l,y:near},{x:l,y:edge},{x:u,y:edge},{x:u,y:near}]);
  }
 }
 return strokes;
}

function committedFoot(s){
 const p=s.p,d=p.dodge;
 if(!d)return {p,delay:0};
 const landing=ahead(p,d.a,Math.max(0,dodgeArrival.distance-d.walked));
 if(!combatClear(s.id,p,landing,p.r)||!lineFree(s.id,p,landing,p.r))return null;
 return {p:landing,delay:Math.max(0,dodgeArrival.duration-d.t)};
}

function firstFoot(s,p,floor,aim,water){
 const clear=to=>floor(to)>=water+dryMargin&&combatClear(s.id,s.p,to,.45);
 if(!clear(aim)||!lineFree(s.id,p,aim,.378))return null;
 const at=t=>({x:p.x+(aim.x-p.x)*t,y:p.y+(aim.y-p.y)*t});
 // If the actor already occupies dry geometry, no marker is needed. Otherwise
 // solve only the near foot of this actual dry patch, not the roof's centre.
 let lo=0,hi=1;
 for(let i=1;i<=8;i++){
   if(clear(at(i/8))){hi=i/8;lo=(i-1)/8;break;}
 }
 for(let i=0;i<9;i++){
   const m=(lo+hi)*.5;if(clear(at(m)))hi=m;else lo=m;
 }
 const z=at(hi);
 return {z,d:dist(p,z),height:floor(z)};
}

export function crestWalk(s,floor){
 const p=s.p,q=s.fight?.drift;
 if(!comingCrest(q))return null;
 const water=crestWater(q),foot=committedFoot(s);
 const alreadyDry=floor(p)>=water+dryMargin&&!p.dodge;
 // One full movement tick is usable before its matching crest check.
 // Round down so fractional time cannot be counted as another stride.
 const time=q.floodMark-crestContact-Math.max(walkReady(p),foot?.delay||0);
 const budget=Math.floor(time/crestStep)*crestStep*groundWalkSpeed*
   (p.frost>0&&s.fight.strokes?.length ? .74 : 1);
 if(alreadyDry||budget<=0||p.charge||!foot)return {water,alreadyDry,goal:null};
 const feet=[];
 for(const r of roofs)for(const x of [-.67,0,.67]){
   const onRoof={x:X+r.x+x*r.w,y:Y+r.y+clamp(foot.p.y-Y-r.y,-r.top+.43,r.top-.43)};
   const first=firstFoot(s,foot.p,floor,onRoof,water);
   if(!first||first.d>budget)continue;
   const length=dist(foot.p,onRoof);
   // For more spacious windows, leave half a body radius of footing inside
   // the eaves instead of asking the player to stop on the exact threshold.
   const step=Math.min((budget-first.d)*.68,(p.r||.377)*.5,length-first.d);
   const z=step>.01?{
     x:first.z.x+(onRoof.x-foot.p.x)/length*step,
     y:first.z.y+(onRoof.y-foot.p.y)/length*step,
   }:first.z;
   if(floor(z)<water+dryMargin||!combatClear(s.id,p,z,.45))continue;
   feet.push({z,kind:'roof',walk:dist(foot.p,z),d:dist(p,z),height:floor(z)});
 }
 return {water,alreadyDry,goal:feet.sort((a,b)=>a.walk-b.walk||b.height-a.height)[0]||null};
}
