// Collect decisions rather than frame-by-frame AI snapshots. No state mutation.
import {passage} from './ebb-pilot.mjs';
import {writeFileSync} from 'node:fs';
import {dist} from '../src/game/land.js';

export function trace(opts={},focus=['Apron','Flue']){
 const events={},states=new WeakMap(),rows=new WeakMap();
 function inspect(s){
   if(!focus.includes(s.id))return;
   const b=s.fight,p=s.p,e=s.enemies.find(q=>q.hp&&q.boss);
   if(!e)return;
   const record=label=>(events[b.key]??=[]).push([+b.timer.toFixed(2),label,e.hp,p.hp,p.shield,+dist(e,p).toFixed(1)]);
   const a=e.attack,phase=e.phaseTime?'jump':e.stagger?'stagger':e.stun?'stun':e.pivot?'pivot':a?a.id+'/'+a.stage:'walk';
   const prev=states.get(b)||{};
   if(phase!==prev.phase)record(phase);
   if(p.shield!==prev.shield)record('shield');
   if(b.domain!==prev.domain)record('verse '+b.domain);
   if(p.hp!==prev.hp)record('health');
   if(b.furnace!==prev.furnace)record(b.furnace?'door '+dist(e,b.furnace).toFixed(1):'door gone');
   states.set(b,{phase,shield:p.shield,domain:b.domain,hp:p.hp,furnace:b.furnace});
   for(const z of b.strokes||[]){
     const key=z.hit?'hit':z.cut?'cut':z.fired?'live':'cue';
     if(key!==rows.get(z)){record(z.kind+' '+key);rows.set(z,key);}
   }
 }
 const v=passage({above:true,rim:true,back:true,stop:'Flue-won',...opts,inspect});
 return {events,duels:v.bouts.filter(r=>focus.includes(r.id))};
}
if(process.argv[1].endsWith('ebb-bouts.mjs')){
 const seed=Number(process.argv[3])||214,stem=process.argv[2]||'trace';
 const result=trace({seed,evade:process.argv[4]!=='blind'});
 writeFileSync('work/'+stem+'.json',JSON.stringify(result,null,2));
 for(const [name,obs] of Object.entries(result.events)){
   console.log(name,obs.filter(r=>!r[1].includes('cue')).map(r=>r[0]+':'+r[1]+'@'+r[2]).join(' '));
 }
}
