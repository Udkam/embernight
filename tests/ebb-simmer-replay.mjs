import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {creeks,finished,keyhole,roadAllowed} from '../src/game/ebb/delta.js';
import {areas} from '../src/game/land.js';
import {refill} from '../src/game/ebb/simmer-service.js';

export const source='240-new-real-axle-Simmer-arrival.json';
export const simmerStart=()=>JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs',source),'utf8'));
export function simmerReplay(mode='serve'){
 assert.ok(['serve','early','window'].includes(mode));
 const {j,marks,tape}=passage({fromCheckpoint:simmerStart(),collect:false,sideTrip({s,mark,walk,wait,battle}){
  const stop=(name,x,y,n=36)=>{walk({x,y},.096);wait(n);mark(name);};
  wait(54);mark('empty');
  assert.ok(keyhole(s,'Simmer'));
  assert.equal(refill(s),undefined);
  if(mode!=='window'){
   const before=[s.p.hp,s.cash,keyhole(s,'Simmer'),s.tide.arc.driftResult];
   stop('aside',377.78,149.29,31);
   wait(92);mark('rise');
   wait(58);mark('plume');
   wait(mode==='serve'?59:24);
   stop('back',377.78,146.64,2);
   const q=refill(s);
   assert.equal(!!q.poured,mode==='serve');
   assert.equal(!!q.spilt,mode==='early');
   wait(57);mark('ladle');
   stop('bowl',374.71,146.79,76);
   assert.deepEqual([s.p.hp,s.cash,keyhole(s,'Simmer'),s.tide.arc.driftResult],before);
   if(mode==='early')return;
   stop('apron',374.21,152.88);
   stop('lip',373.68,157.82);
   stop('shore',372.23,161.88);
   assert.ok(s.p.floor>.5);
   stop('home',376.24,149.21);
  }
  if(mode==='window'){
   const leg=id=>{
    const way=creeks[s.id].find(q=>q.to===id);
    assert.ok(way&&roadAllowed(s,way.path));
    for(const [x,y] of way.path.points)walk({x,y},.43);
    walk(areas[id],1.24);
    assert.equal(s.id,id);
   };
   leg('Wither');battle('Wither');leg('Simmer');battle('Simmer');
   assert.ok(finished(s,'Simmer'));
   wait(67);mark('hand');
   stop('letter',381.44,136.25);
  }
  stop('glass',391.32,137.83);
  stop('window',395.76,136.69);
  if(mode==='window'){wait(147);mark('lowered');}
  stop('stove',388.11,144.26);
 }});
 return {source,seed:j.s.seed,tape,marks};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.stdout.write(JSON.stringify(simmerReplay(process.argv[2])),'utf8');
}
