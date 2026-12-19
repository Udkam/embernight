import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {local,lineFree,dist,direction} from '../src/game/land.js';
import {counterPositions,foilCutTarget} from '../src/game/ebb/foil.js';

// Start at the original phase change. No refills, AI changes, immunity,
// timer skips or player relocation. A miss uses exactly the same commands
// towards the neighbouring machine. Stop after the third settlement.
export function walkPresses(cp,{rear=false,wrong=false,repeated=false,inspect}={}){
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,structuredClone(cp));
 j.resume();
 const s=j.s,tape=[],turns=[],home=local('DebtStall',[0,rear?-.94:3.2]),desks=counterPositions();
 const press=(key,a)=>{
  tape.push(a==null?key:{key,a});
  j.press(key,a,a==null?null:'look');
 };
 if(s.panel?.type==='wake'){tape.push('accept');j.press('accept');}
 const step=(x=0,y=0)=>{
  const prev=tape.at(-1);
  if(Array.isArray(prev)&&prev[1]===x&&prev[2]===y)prev[0]++;
  else tape.push([1,x,y,0]);
  j.step({x,y});
 };
 while(s.countdown)step();
 let current;
 for(let n=0;n<2100&&s.fight&&!s.death;n++){
  const q=s.fight.counterfoil,o=q?.order,target=foilCutTarget(s),p=s.p;
  if(target&&current?.turn!==o.turn){
   current={turn:o.turn,index:o.idx,key:o.list[o.idx],tick:n,hp:p.hp,order:checkpoint(s)};
   turns.push(current);
  }
  let dest=home;
  if(target&&current.aim==null){
   dest=wrong?desks[(o.idx+1)%3]:target.at;
   if(!p.swing&&!p.charge&&!p.dodge&&!p.stun&&dist(p,dest)<2.6&&lineFree(s.id,p,dest,.19)){
    press('light',direction(p,dest));
    current.aim=n;
   }
  }
  if(o?.cut>=0&&current.cut==null){
   current.cut=n-current.tick;current.next=o.idx;current.torn=checkpoint(s);
  }
  // A route change can leave three identical stamps in the ledger. Make
  // this encounter's own history: swing away, guard, swing away. The
  // duplicate run uses the very same windows to guard three times.
  if(!current&&[100,160,224].includes(n)){
   if(repeated||n===160)press('guard',0);
   else press('light',direction(s.enemies[0],p));
  }
  if(current?.aim!=null){
   if(n===current.aim+58)press('guard',0);
   // The health comparison is made at the start of turn two. Spend a
   // real flask only after that sample and only if the same pilot has one.
   if(turns.length===2&&n===current.aim+138&&p.hp<65&&p.flasks)press('heal');
  }
  inspect?.(s);
  const stay=current?.aim!=null&&(p.swing||n-current.aim<=32);
  if(stay||dist(p,dest)<=.17)step();
  else {const a=direction(p,dest);step(Math.cos(a),Math.sin(a));}
  if(current&&q?.last?.turn===current.turn&&current.cast==null){
   current.cast=q.last.key;
   if(repeated||turns.length===3)break;
  }
 }
 return {turns,tape};
}
