import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {lionAct} from '../src/game/ebb/lion-actors.js';
import {validCheckpoint} from '../src/game/tide/record.js';
const read=p=>readFileSync(new URL(p,import.meta.url));
const fixtures=JSON.parse(read('./ebb-lion86-fixture.json'));
const current=j=>j.s.enemies.find(e=>e.model==='YearLion');
function restart(key){
 const save=fixtures[key];
 assert.ok(validCheckpoint(save),key);
 const j=new Crossing(214,save,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 assert.equal(j.s.id,'LongWatch');
 return j;
}
function run(j,n,i={}){
 for(let k=0;k<n;k++)j.step(i);
}
test('old windups teach different physical heights and replies without reading text, from real clash saves',()=>{
 const body={};
 for(const k of Object.keys(fixtures).filter(x=>x!=='start')){
   const j=restart(k),e=current(j);assert.equal(e.attack.id,k);assert.equal(e.attack.stage,'wind');
   body[k]=lionAct(e,37,0,0,true);
   assert.deepEqual(body[k],lionAct(e,60,0,0,true),'held trigger may not shimmer in reduced motion');
   assert.equal(e.attack.locked,true);
 }
 assert.ok(body.leapLion.head<-.51&&body.tiltLion.head>.43);
 assert.ok(body.bowLion.head>.61&&body.bowLion.jaw>.58&&body.leapLion.jaw<.2);
 assert.ok(Math.abs(body.shakeLion.roll)>.54&&Math.abs(body.tossLion.roll)<.33);
 assert.ok(body.tossLion.head>.283&&body.tossLion.rear>body.shakeLion.rear+.38);
 for(const key of ['shakeLion','tossLion'])assert.ok(Math.abs(body[key].footLead-body[key].footRear)>.63);
 // Use the underlying animation parameters with the same side; the
 // player-facing turn still comes from actual facing, not an extra aim.
 const sweep=restart('shakeLion'),toss=restart('tossLion');
 const q=lionAct({...current(sweep),flank:1},0,0,0,true),t=lionAct({...current(toss),flank:1},0,0,0,true);
 assert.ok(q.roll>.52&&t.roll<-.25&&t.roll>-.32);
});
test('same standing leap still lands 24 damage; a committed real east dodge avoids it',()=>{
 const still=restart('start'),side=restart('start');
 run(still,272);assert.equal(still.s.p.hp,79);
 run(side,157);const e=current(side);assert.ok(e.attack.red&&e.attack.locked&&e.attack.id==='leapLion');
 side.press('dash',0,'look');run(side,55,{x:1});run(side,60);
 assert.equal(side.s.p.hp,103);assert.ok(side.s.p.x>=still.s.p.x+1.5);
});
test('the rear cloth and shoulders are independently edit-backed art, not a second root or a new enemy',()=>{
 const file=read('../src/game/ebb/city.glb'),doc=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)));
 const root=doc.nodes.find(x=>x.name==='YearLion');
 assert.ok(root);
 const torso=doc.nodes[root.children[0]],nodes=torso.children.map(i=>doc.nodes[i].name);
 assert.ok(nodes.includes('YearLionFrontCloth86')&&nodes.includes('YearLionRearCloth86'));
 for(const x of ['YearLionHead','YearLionArmL','YearLionArmR','YearLionLegL','YearLionLegR','YearLionTail'])
  assert.ok(nodes.includes(x),x);
});
