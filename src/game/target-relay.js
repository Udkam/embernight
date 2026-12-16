import {dist,direction,wrap} from './land.js';
import {acquireLock,lockedFoe,lockCandidate} from './intent.js';
import {bindLock,dropLock,lockMemory} from './lock-memory.js';

export function manualLock(s,aim,over,screen,pointed){
 const former=lockedFoe(s);
 const wanted=former&&pointed
  ? acquireLock(s,pointed.angle,pointed.id||over,screen,true)
  : null;
 const enemy=former?(wanted&&wanted!==former?wanted:null):acquireLock(s,aim,over,screen);
 bindLock(s,enemy);
 return {former,enemy};
}
function choose(s,t){
 const p=s.p, pool=s.enemies.filter(e=>t.group.has(e)&&lockCandidate(s,e,12,t.screen));
 if(!pool.length)return null;
 if(t.pointed){
  const {id,angle}=t.pointed;
  const exact=id&&pool.find(e=>e.id===id);
  if(exact)return exact;
  if(Number.isFinite(angle)){
   const aim=pool.map(e=>({e,off:Math.abs(wrap(direction(p,e)-angle)),distance:dist(p,e)}))
     .filter(x=>x.off<.31).sort((a,b)=>a.off-b.off||a.distance-b.distance||a.e.id-b.e.id);
   if(aim.length)return aim[0].e;
  }
 }
 // A lock is a selection, not a promise that the next attack can connect.
 // Use player-to-foe ground positions, regardless of attack, heading or class.
 return pool.map(e=>({e,distance:dist(p,e)})).sort((a,b)=>a.distance-b.distance||a.e.id-b.e.id)[0].e;
}
export function observeLock(s,old,inputs,screen){
 const row=lockMemory(s);
 if(!row||row.id!==old?.id||row.fight!==s.fight||row.wave!==s.fight.index||row.fight.waiting)return null;
 // Hold the actual live object, not a later ID lookup. Even if the foe
 // ticker removes its corpse, hp=0 on this same object proves a kill.
 return {row,old,group:new Set(s.enemies),screen,pointed:inputs.pointed};
}
export function settleLock(s,t,terminal){
 if(!s.locked)return;
 const row=lockMemory(s);
 if(terminal||!s.fight||s.cut||s.death||!s.p.hp||s.fight.waiting||row&&
    (row.fight!==s.fight||row.wave!==s.fight.index))return dropLock(s);
 if(t&&t.row===row&&s.locked===t.old.id&&t.old.hp===0){
  const next=choose(s,t);
  if(next)bindLock(s,next,row);else dropLock(s);
 }else if(!lockedFoe(s))dropLock(s);
}
