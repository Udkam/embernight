
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {basinSignal,basinWitness,basinWitnessSignal,underLedger,underPath} from '../src/game/ebb/under-ledger.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {heart} from '../src/game/ebb/delta.js';

export function makeBasin(route,legacy){
 const v=legacy?null:passage({seed:214,route,collect:false,finish:false,prepareReturn:true,playBowl:true,
   stop:'bowl-down',snap:['bowl-down']});
 const saved=legacy||v.images.find(([key])=>key==='bowl-down')[1];
 assert.ok(saved.state.cut?.name==='bowlDown'&&saved.state.id===heart&&saved.state.tide.route===route&&validCheckpoint(saved));
 const choices={turn:'letters',reply:'seals',rush:'free'};
 const results={};
 for(const type of ['skip','normal']){
  const seen={};
  const play=passage({fromCheckpoint:saved,sideTrip({s,walk,command,wait,menu,mark}){
   const look=(tag)=>{
    mark(tag);const q=underLedger(s),w=basinWitness(s);
    seen[tag]={where:s.id,p:[s.p.x,s.p.y,s.p.hp,s.p.focus],
      wallet:[s.cash,s.stats.coins,s.stats.kills],route:s.tide.route,cause:q.route,
      artifact:w.name,read:!!w.read,rubbed:q.rubbed,first:q.first,chart:s.tide.arc.chartRoute,
      mode:s.cut?'movie':s.panel?.type||'explore',story:indexRows(s,'story').map(r=>r[0])};
   };
   if(type==='normal')wait(492);
   else {command('skip');wait(13);}
   look('landed');
   assert.equal(seen.landed.mode,'explore');
   assert.equal(seen.landed.read,false);
   assert.equal(seen.landed.first,null);
   assert.equal(seen.landed.rubbed,false);
   assert.ok(!underPath(s));
   if(type==='skip')return;
   const q=basinWitness(s);
   walk(q.pos,.526);look('object');
   assert.equal(basinWitnessSignal(s)?.name,q.name);assert.equal(basinSignal(s),null);
   assert.ok(!seen.object.story.includes('basinWitness'));
   command('interact');assert.equal(s.panel?.title,q.name);look('read-pane');menu('resume');wait(24);look('read');
   command('interact');menu('resume');wait(26);look('reread');
   assert.deepEqual(seen.reread.wallet,seen.object.wallet);
   assert.ok(seen.read.story.includes('basinWitness')&&!seen.read.rubbed&&!seen.read.first);
   const forged=structuredClone(s);
   forged.tide.chronicle.under.witness=route==='turn'?'reply':'turn';
   assert.equal(validCheckpoint(checkpoint(forged)),false);
   walk({x:321,y:0},1.241);command('interact');
   menu('chart');menu('course/'+choices[route]);wait(43);look('charted');
   assert.equal(seen.charted.chart,choices[route]==='free'?null:choices[route]);
  }});
  results[type]={marks:play.marks,tape:play.tape,seen};
 }
 assert.deepEqual(results.normal.seen.landed.p,results.skip.seen.landed.p);
 return {saved,fromFresh:v?.tape.length??null,...results};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const target=resolve(process.argv[2]),all={};
 for(const route of ['turn','reply','rush']){
   const b=makeBasin(route);
   writeFileSync(resolve(target,'47-basin-'+route+'.json'),JSON.stringify(b.saved));
   const {saved,...variant}=b;all[route]=variant;
 }
 writeFileSync(resolve(target,'47-basin-actions.json'),JSON.stringify(all));
 console.log(JSON.stringify(Object.entries(all).map(([k,v])=>[k,v.fromFresh,v.normal.seen.landed,v.normal.seen.charted])));
}
