import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {creeks,roadAllowed,crossings} from '../src/game/ebb/delta.js';
import {reelExit,reelDirection,reelReceipt} from '../src/game/ebb/reel-exit.js';
import {reelExitCases,reelExitRoom} from '../src/game/ebb/reel-exit-layout.js';
import {cinemaLetter} from '../src/game/ebb/cinema.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {nearestSafe} from '../src/game/land.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const road=(from,v)=>creeks[from].find(q=>q.path.slug===v.edge);
export function replayShowing(saved,side){
 const v=reelExitCases[side],stops={},fixtures={};
 assert.ok(validCheckpoint(saved)&&saved.state.id===reelExitRoom);
 const flow=passage({fromCheckpoint:saved,sideTrip({s,walk,mark,menu,command,wait}){
   const see=k=>{
      const z=reelExit(s);
      mark(k);
      const cp=checkpoint(s);assert.ok(validCheckpoint(cp),k);
      fixtures[k]=cp;
      stops[k]={where:s.id,side:z?.side??null,here:deepSignal(s)?.id,room:z?.room,
        slots:[s.cash,s.stats.coins,s.stats.kills,s.tide.arc.readings.length,s.tide.arc.decisions.length],
        p:[s.p.x,s.p.y,s.p.hp],paper:!!z?.read,shelf:indexRows(s,'story').some(x=>x[0]==='reelReceipt'),
        open:roadAllowed(s,crossings.LetterReturn),current:reelDirection(s)?.edge??null,panel:s.panel?.title};
   };
   function follow(to){
     const r=road(s.id,v);
     assert.ok(r?.to===to&&roadAllowed(s,r.path));
     const from=s.id;
     const points=r.path.points;
     for(const [i,[x,y]] of points.entries()){
       const place=i===0||i===points.length-1?nearestSafe(i?to:from,{x,y},.56):{x,y};
       walk(place,.431);
     }
     if(to===v.room)walk(v.post,.961);
     else walk(cinemaLetter(s.id===reelExitRoom?s:{id:reelExitRoom}),.721);
     assert.equal(s.id,to);
     assert.ok(!s.fight,'the new actual prop fits on the approach outside any automatic fight');
   }
   assert.ok(!reelExit(s)&&!reelDirection(s)&&!roadAllowed(s,crossings.LetterReturn));
   walk(cinemaLetter(s),.527);see('before');
   command('interact');assert.equal(s.panel?.title,'没有散场的一夜');see('two-choices');
   menu('reel/'+side);wait(32);see('chose');
   assert.equal(stops.chose.current,v.edge);
   assert.equal(stops.chose.open,side==='restore');
   assert.ok(!stops.chose.paper&&!stops.chose.shelf);
   follow(v.room);see('arrived');
   assert.equal(reelReceipt(s)?.name,v.name);
   assert.ok(!stops.arrived.paper);
   command('interact');see('found');
   assert.equal(stops.found.panel,v.name);
   assert.ok(stops.found.paper&&stops.found.shelf);
   menu('resume');wait(24);
   command('interact');menu('resume');wait(24);see('read-again');
   assert.deepEqual(stops['read-again'].slots,stops.arrived.slots);
   follow(reelExitRoom);see('returned');
   assert.equal(stops.returned.open,side==='restore');
   assert.ok(stops.returned.shelf);
   const bad=structuredClone(s);bad.tide.chronicle.reelExit.side=side==='restore'?'stay':'restore';
   assert.ok(!validCheckpoint(checkpoint(bad)));
 }});
 return {tape:flow.tape,marks:flow.marks,stops,fixtures};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const out=resolve(process.argv[2]),saved=JSON.parse(readFileSync(resolve(out,'19-Cinema-letter.json'),'utf8')),meta={};
 for(const k of ['stay','restore']){
   const {fixtures,...plan}=replayShowing(saved,k);meta[k]=plan;
   for(const n of ['chose','arrived','returned'])writeFileSync(resolve(out,'53-'+k+'-'+n+'.json'),JSON.stringify(fixtures[n]));
 }
 writeFileSync(resolve(out,'53-reel-exit-tape.json'),JSON.stringify(meta));
 console.log(JSON.stringify(Object.entries(meta).map(([k,x])=>[k,x.tape.length,x.stops.chose.open,x.stops.arrived.where,x.stops.found.panel,x.stops.returned.where])));
}
