import assert from 'node:assert/strict';
import { readFileSync,writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { passage } from './ebb-pilot.mjs';
import { checkpoint,validCheckpoint } from '../src/game/tide/record.js';
import { indexRows } from '../src/game/tide/chronicle.js';
import { dawnChoice,dawnPlace,dawnSignal,dawnState } from '../src/game/tide/market-dawn.js';
import { signals } from '../src/game/tide/story.js';
import { heart,last,islands } from '../src/game/ebb/delta.js';

export function makeMarketReturn(saved){
 assert.ok(validCheckpoint(saved));
 const key=dawnChoice(saved.state),find='marketDawn-'+key,proof={};
 assert.ok(key&&saved.state.id!=='Haven');
 const v=passage({fromCheckpoint:saved,snap:['prompt','open','second'],sideTrip({s,j,walk,menu,mark,wait,command}){
   const observe=tag=>{
     mark(tag);
     const m=dawnState(s);
     proof[tag]={key:dawnChoice(s),id:s.id,bank:[s.p.hp,s.p.focus,s.cash,s.stats.coins,s.stats.kills],
       place:[s.p.x,s.p.y],opened:m?.opened??null,f:m?.f??null,object:m?.asset,epilogue:s.tide.arc.epilogue,
       decisions:s.tide.arc.decisions.slice(),title:s.panel?.title??null,
       signal:signals(s)?.id??null,known:indexRows(s,'story').filter(x=>x[0].startsWith('marketDawn-')).map(x=>x[0])};
   };
   assert.ok(!dawnState(s)&&!proof.arrive);
   if(s.cut){command('skip');wait(31);}
   if(!s.panel?.items.some(q=>q.key==='surface')){
     if(s.id===last){
       walk(islands[last],1.613);command('interact');menu('hub');wait(116);
     }
     assert.equal(s.id,heart);
     walk(islands[heart],1.03);command('interact');
   }
   menu('surface');wait(96);observe('arrive');
   assert.equal(s.id,'Haven');assert.ok(!dawnSignal(s));assert.deepEqual(proof.arrive.known,[]);
   walk(dawnPlace,.48);observe('prompt');
   assert.equal(signals(s)?.id,'marketDawn');assert.ok(!dawnState(s).opened&&dawnState(s).f===0);
   command('interact');observe('release');
   assert.ok(s.panel==null,'first action remains playable, no modal');
   assert.ok(dawnState(s).opened&&dawnState(s).f<.51);
   assert.equal(dawnState(s,true).f,1,'reduced motion reaches the honest final static arrangement');
   assert.deepEqual(proof.release.known,[find]);
   wait(128);observe('open');
   assert.equal(dawnState(s).f,1);
   assert.ok(validCheckpoint(checkpoint(s)));
   const forged=structuredClone(s);
   forged.tide.chronicle.marketDawn={vanish:s.now};
   assert.ok(!validCheckpoint(checkpoint(forged)));
   command('interact');observe('read');assert.ok(s.panel?.title&&s.panel.title===dawnState(s).name);
   menu('resume');wait(13);
   walk({x:-.427,y:.701},.516);assert.equal(signals(s)?.id,'stall');
   command('interact');menu('descend');wait(98);observe('dive');
   assert.equal(s.id,'Sounding');assert.ok(!dawnState(s)&&!proof.dive.object);
   command('interact');menu('surface');wait(95);
   walk(dawnPlace,.529);observe('second');
   assert.equal(s.id,'Haven');assert.ok(dawnState(s).opened&&dawnState(s).f===1);
   assert.deepEqual(proof.second.known,[find]);
   for(const m of Object.values(proof)){
     assert.equal(m.epilogue,key);
     assert.deepEqual(m.bank.slice(2),proof.arrive.bank.slice(2));
     assert.deepEqual(m.decisions,proof.arrive.decisions);
   }
 }});
 return {proof,tape:v.tape,marks:v.marks,images:v.images};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const directory=resolve(process.argv[2]),both={};
 for(const k of ['letgo','remember','answer','home']){
  const s=JSON.parse(readFileSync(resolve(directory,'28-'+k+'-wakeStart.json'),'utf8'));
  const {images,...r}=makeMarketReturn(s);both[k]=r;
  for(const [n,v] of images)writeFileSync(resolve(directory,'48-'+k+'-'+n+'.json'),JSON.stringify(v));
 }
 writeFileSync(resolve(directory,'48-dawn-inputs.json'),JSON.stringify(both));
 console.log(JSON.stringify(Object.entries(both).map(([k,r])=>[k,r.tape.length,r.proof.prompt.signal,r.proof.open.object,r.proof.second.known])));
}
