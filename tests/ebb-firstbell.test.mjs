import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {voyage} from './tidal-pilot.mjs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {activeChronicle,firstLines,indexRows,recallLedger,sceneHint,landingTrace} from '../src/game/tide/chronicle.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,clear,pathAround} from '../src/game/land.js';
import {signals} from '../src/game/tide/story.js';

const base={seed:214,journey:Crossing,route:'turn',bell:true,letter:true,chime:true,dockTrace:true,stop:'stall'};
const save=(s,name)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),name);
 if(process.env.FIRST_PROOF)writeFileSync(resolve(process.env.FIRST_PROOF,'25-'+name+'.json'),JSON.stringify(q));
 return q;
};
function key(j,key){
 const m=j.s.panel,i=m?.items.findIndex(q=>q.key===key&&!q.disabled);
 assert.ok(i>=0,key+' / '+m?.items.map(q=>q.key));
 j.press('#'+i);
}
test('opening documentary is only a camera and caption layer; skipping it never changes a mark or advances the world',()=>{
 const run=new Crossing(214,null,{},{});run.press('accept');const s=run.s;
 assert.ok(activeChronicle(s)&&s.cut?.name==='kindle');
 assert.ok(firstLines.kindle.length===4);
 save(s,'opening');
 for(let i=0;i<2;i++)run.press('accept');
 assert.equal(s.cut.index,2);
 save(s,'medicine-cut');
 const p=[s.p.x,s.p.y,s.p.hp,s.cash,s.stats.kills];run.press('skip');
 assert.deepEqual([s.p.x,s.p.y,s.p.hp,s.cash,s.stats.kills],p);
 assert.equal(s.cut,null);
 assert.deepEqual(indexRows(s,'mobs'),[]);
 assert.deepEqual(indexRows(s,'bosses'),[]);
 assert.equal(indexRows(s,'story').filter(x=>x[0]==='ferry').length,1);
 run.press('pause');key(run,'chronicle');key(run,'chronicle/bosses/0');
 assert.equal(s.panel.items.length,1);
 run.press('back');run.press('back');assert.equal(s.panel.type,'pause');
});
test('an ordinary first chapter runs the full intro, gathers the real dock trace, opens the Gate and makes it home',()=>{
 const marks=['dock','east-approach','east-visited','teeth','eclipse','hunt-result','stall'];
 const v=voyage({...base,full:true,onMark(name,s){
   if(marks.includes(name))save(s,name);
   if(name==='east-approach'){
     assert.equal(signals(s)?.id,'dockTrace');assert.ok(clear(landingTrace,.47,'Docks')&&pathAround('Docks',s.p,landingTrace).length===1);
   }
   if(name==='eclipse'){
     assert.equal(sceneHint(s)?.kind,'phase');
     assert.ok(s.p.hp>0&&s.fight&&s.enemies.find(e=>e.model==='Hound')?.phase===2);
   }
   if(name==='hunt-result')assert.ok(sceneHint(s)?.kind==='end'||s.panel?.type==='spoils');
 }});
 assert.ok(!v.error,String(v.error));const s=v.j.s;
 assert.equal(s.id,'Haven');assert.equal(s.tide.ledger.hunt,'won');
 assert.equal(s.tide.route,'turn');assert.ok(s.p.sluice&&s.tide.chronicle.trace&&s.tide.letter);
 for(const name of marks)assert.ok(v.marks[name]>0,name);
 assert.ok(indexRows(s,'mobs').some(q=>q[0]==='Moth'));
 assert.ok(indexRows(s,'bosses').some(q=>q[0]==='Hound'));
 assert.ok(!indexRows(s,'bosses').some(q=>q[0]==='Anchorite'));
 assert.ok(indexRows(s,'places').some(q=>q[0]==='Haven'));
 assert.deepEqual(indexRows(s,'story').filter(q=>q[1].startsWith('结局')),[]);
 assert.ok(validCheckpoint(checkpoint(s)));
 const paper=structuredClone(s);paper.tide.chronicle.trace=true;paper.tide.letter=false;
 assert.equal(validCheckpoint(checkpoint(paper)),false);
 assert.deepEqual(Object.keys(recallLedger({tide:{arc:{epilogue:null}}})||{}),[]);
});
test('replay preserves only observed items and prior endings, without awarding money, seals, progression or first-pass spoilers',()=>{
 const r=passage({seed:216,order:[3,5,1,2],ending:'remember',slots:[0,2,3,5],collect:false});
 assert.equal(r.j.s.tide.arc.epilogue,'remember');
 const prior=save(r.j.s,'archive-before');
 const fresh=new Crossing(216,prior,{},{});fresh.title();fresh.fresh();fresh.press('skip');
 const s=fresh.s;
 assert.ok(s.tide.chronicle.recalled.foes.includes('Hound'));
 assert.ok(s.tide.chronicle.recalled.places.includes('DryHeart'));
 assert.equal(s.cash,0);
 assert.deepEqual(s.seals,[]);
 assert.equal(s.tide.arc.epilogue,null);
 assert.ok(!indexRows(s,'bosses').some(q=>q[0]==='Hound'));
 assert.ok(!indexRows(s,'story').find(q=>q[0]==='remember'));
 assert.ok(indexRows(s,'story',true).find(q=>q[0]==='remember'));
 assert.ok(indexRows(s,'bosses',true).find(q=>q[0]==='Hound'));
 fresh.press('pause');key(fresh,'chronicle');key(fresh,'chronicleOld');
 assert.equal(s.panel.chronicle.old,true);
 save(s,'new-travel');
});
test('detailed east approach models have authored bends, cloth and pharmacological shelf all from real spatial joints',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),parts=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const q of ['EastMedicineAwning','MedicineCoping','EastMedicineHood','EastMedicineShelf','EastMedicineFlap'])
   assert.equal(parts.filter(n=>n.name===q).length,1,q);
 assert.equal(clear({x:9.73,y:58.62},.51,'Docks'),true);
 assert.ok(pathAround('Docks',landingTrace,{x:3.58,y:49.5}).length);
 assert.ok(areas.Docks.walls.some(w=>w.x===7.3&&w.y===57.1));
});
