import {moves} from './catalog.js';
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
function nextBlade(p){
 if(p.airFollow)return moves.dive;
 if(p.pursuit)return moves.chase;
 return p.join?p.seq===1?moves.draw:p.seq===2?moves.finish:moves.cut:moves.cut;
}
function choose(s,t){
 const p=s.p, blade=nextBlade(p);
 const targets=s.enemies.filter(e=>t.group.has(e)&&lockCandidate(s,e,12,t.screen));
 // A small opponent's own group stays in front of a large silhouette that
 // happens to be near it. A boss still qualifies if it is the only body left.
 const group=targets.filter(e=>!!e.boss===!!t.old.boss);
 const pool=group.length?group:targets;
 if(!pool.length)return null;
 if(t.pointed){
  const {id,angle}=t.pointed;
  const exact=id&&pool.find(e=>e.id===id);
  if(exact)return exact;
  if(Number.isFinite(angle)){
   const aim=pool.map(e=>({e,off:Math.abs(wrap(direction(p,e)-angle)),edge:dist(p,e)-e.r}))
     .filter(x=>x.off<.31).sort((a,b)=>a.off-b.off||a.edge-b.edge||a.e.id-b.e.id);
   if(aim.length)return aim[0].e;
  }
 }
 const score=pool.map(e=>{
  const arc=Math.abs(wrap(direction(p,e)-t.heading));
  const edge=Math.max(0,dist(p,e)-e.r);
  const reach=edge<=blade.reach+blade.slide;
  const forward=arc<1.13;
  return {e,rank:reach&&forward?0:forward?1:reach?2:3,edge,arc};
 });
 score.sort((a,b)=>a.rank-b.rank||a.edge-b.edge||a.arc-b.arc||a.e.id-b.e.id);
 return score[0].e;
}
export function observeLock(s,old,inputs,screen){
 const row=lockMemory(s);
 if(!row||row.id!==old?.id||row.fight!==s.fight||row.wave!==s.fight.index||row.fight.waiting)return null;
 // Hold the actual live object, not a later ID lookup. Even if the foe
 // ticker removes its corpse, hp=0 on this same object proves a kill.
 return {row,old,group:new Set(s.enemies),screen,pointed:inputs.pointed,
   heading:s.p.swing?.a??s.p.dodge?.a??s.p.a};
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

