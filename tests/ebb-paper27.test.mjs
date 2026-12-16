import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {clear,dist} from '../src/game/land.js';
import {profile} from '../src/game/ebb/quill.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {pageMark,dryStroke,dryPosition,paperPractice,paperLines} from '../src/game/ebb/paper-road.js';
import {deepSignal} from '../src/game/ebb/passage.js';

const base={seed:214,route:'turn',order:[0],slots:[0,1,2,3,4],finish:false,collect:false,prepareReturn:false};
const receipts=(s,n)=>{
 const sv=checkpoint(s);assert.ok(validCheckpoint(sv),n);
 if(process.env.PAPER_PROOF)writeFileSync(resolve(process.env.PAPER_PROOF,'27-'+n+'.json'),JSON.stringify(sv));
 return sv;
};
const main=()=>passage({...base,playBowl:true,snap:['Landscape-knock','Landscape-intro','Landscape-won'],
 sideTrip({s,walk,roam,battle,command,wait}){
   assert.equal(s.id,'Proof');assert.ok(s.done.Proof);
   walk(pageMark,.538);
   assert.equal(deepSignal(s)?.id,'drySheet');
   receipts(s,'ready');
   const hp=s.p.hp,cash=s.cash;
   command('interact');wait(14);assert.deepEqual(paperPractice(s),{opened:true,crossed:false});
   const at=(x,k)=>dryPosition(x,profile(dryStroke,x).c+k),x=dryStroke.margin;
   const wrong=1.117;
   walk(at(wrong,-.891),.132);walk(at(wrong,.921),.131);
   assert.equal(paperPractice(s).crossed,false,'walking through the ink, not the blank, is not a lesson completed');
   walk(at(x,.964),.128);
   const sample=receipts(s,'open');assert.equal(paperPractice(s).crossed,false);
   walk(at(x,-.91),.135);wait(17);
   assert.ok(paperPractice(s).crossed);
   assert.deepEqual([s.p.hp,s.cash],[hp,cash]);
   assert.ok(indexRows(s,'story').some(x=>x[0]==='paper'));
   receipts(s,'crossed');
   const edited=structuredClone(sample);delete edited.state.seen.Proof;
   assert.equal(validCheckpoint(edited),false);
   roam('Landscape');battle('Landscape');receipts(s,'after');
 }});
test('the optional white passage is earned by walking through real dry space, then the next ward is actually cleared',()=>{
 const v=main();assert.ok(v.error===undefined, v.error?.message);
 assert.ok(v.bouts.some(q=>q.id==='Landscape'&&q.won));
 assert.ok(v.images.some(([k,v])=>k==='Landscape-intro'&&paperLines(v.state)[0][0].includes('你已从')));
 for(const [k,p] of v.images)if(process.env.PAPER_PROOF)
   writeFileSync(resolve(process.env.PAPER_PROOF,'27-'+k+'.json'),JSON.stringify(p));
 assert.ok(v.j.s.done.Landscape);
});
test('paper scene: normal, skipped, and old signed frames converge without an unearned ferry, damage, or reward',()=>{
 const current=main().images.find(([k])=>k==='Landscape-intro')[1];
 const replay=()=>{const j=new Crossing(214,current,{},{});j.resume();return j;};
 const a=replay(),b=replay();
 b.press('skip');
 for(let i=0;i<500&&a.s.cut;i++)a.step({});
 assert.equal(a.s.cut,null);
 const figures=s=>[s.id,s.p.x,s.p.y,s.p.hp,s.cash,s.fight?.key,s.fight?.index,s.enemies.map(e=>[e.model,e.phase,e.hp]),s.tide.arc.inkFerry];
 assert.deepEqual(figures(a.s),figures(b.s));
 assert.equal(b.s.tide.arc.inkFerry,undefined);
 assert.ok(validCheckpoint(checkpoint(b.s)));
 const old=structuredClone(current.state);delete old.tide.chronicle;
 const validOld=checkpoint(old);assert.ok(validCheckpoint(validOld));
 const j=new Crossing(214,validOld,{},{});j.resume();
 assert.equal(j.s.cut.name,'inkPrologue');j.press('skip');assert.deepEqual(figures(j.s),figures(b.s));
});
test('the Sculta sheets have unique hinge roots; the dry gutter spans clear metres outside the walk collision',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const parts=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const key of ['RiverPaperWeir','WeirSheet0','WeirSheet1','WeirSheet2','RiverFoldLesson','RiverLessonLeaf'])
  assert.equal(parts.filter(n=>n.name===key).length,1,key);
 const a=dryPosition(dryStroke.margin,-1.34),b=dryPosition(dryStroke.margin,1.34);
 assert.ok(clear(a,.56,'Proof')&&clear(b,.56,'Proof')&&dist(a,b)>2.6);
});
