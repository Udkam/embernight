import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {areas,move,dist,tideLand} from '../src/game/land.js';
import {crossings,keyhole} from '../src/game/ebb/delta.js';
import {kilnAt,coldBench,coldNote,coldSignal} from '../src/game/ebb/kiln-way.js';
import {kilnSupport,legacyKilnFloor} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {deepSignal,deepGuide} from '../src/game/ebb/passage.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {flueMouths} from '../src/game/ebb/flue-floor.js';

const c=crossings.BiscuitToFlue,r=crossings.FlueToVitrify;
function steer(p,goals){
 let samples=[];
 for(const z of goals){
  for(let n=0;;n++){
   const dx=z.x-p.x,dy=z.y-p.y,d=Math.hypot(dx,dy);
   if(d<.054)break;
   assert.ok(n<800,'could not move to '+JSON.stringify({p,z}));
   const h=p.floor;
   move(p,.079*dx/d,.079*dy/d);
   assert.ok(Math.abs(p.floor-h)<.067,'stepped across a height edge '+JSON.stringify([h,p.floor,p.x,p.y,z]));
   samples.push(p.floor);
  }
 }
 return samples;
}
const foot=(a)=>({...a,floor:a.h??0,r:.377,bridge:'ns',openRoutes:0});
test('both kiln approaches connect their old zero-height rooms in both directions',()=>{
 for(const way of [c,r]){
  const {deck}=way.kiln,lo=way===c?-.94:0,hi=way===r?1.61:0;
  for(const reverse of [false,true]){
   const walk=reverse?deck.slice().reverse():deck;
   const p=foot(walk[0]),vals=steer(p,walk);
   assert.ok(Math.abs(Math.min(...vals)-lo)<.005);
   assert.ok(Math.abs(Math.max(...vals)-hi)<.005);
   assert.equal(p.floor,0);
   assert.equal(tideLand.site(p),reverse?way.street:way.end);
  }
 }
 assert.deepEqual(flueMouths,[[1.66,-8.682,-.341],[-1.07,1.27,.522],[4.14,-1.138,1.18]]);
 const d={x:0,y:29};assert.ok(tideLand.support(d,.3,{bridge:'ns',floor:-3.6},'Steps'));assert.equal(d.floor,-3.6);
});
test('real low side room has a two-mouth return with no floor spoof or bypass to the warm arena',()=>{
 const a=foot(c.kiln.cold[0]);
 const t=steer(a,c.kiln.cold);
 assert.ok(t.some(q=>q<=-.938)&&t.every(q=>q<-.54));
 assert.ok(dist(a,c.kiln.cold.at(-1))<.06);
 const q=foot(c.kiln.cold[2]);assert.equal(kilnSupport(q).lane,'cold');
 assert.equal(kilnSupport(q,.02,0),null);assert.equal(tideLand.site(q),null);
 assert.equal(coldSignal({id:'Flue',tide:{arc:{}},p:{...coldBench,floor:0}}),null);
});

test('same flat-bridge save preserves XY unpacking on both grades, and the physical bowl rewards once',()=>{
 const base=passage({seed:214,route:'turn',order:[2],slots:[0,1,2,3],finish:false,
  collect:false,prepareReturn:false,stop:'Flue-won',snap:['Flue-won']});
 const old=base.images.find(([n])=>n==='Flue-won')?.[1];assert.ok(validCheckpoint(old));
 for(const way of [c,r]){
  const at=kilnAt(way.kiln,way===c?16:13.4);
  const source=structuredClone(old.state);
  Object.assign(source.p,{x:at.x,y:at.y,floor:0});
  assert.equal(legacyKilnFloor(source),at.h);
  const shape=checkpoint(source);
  const j=new Crossing(214,shape,{});j.resume();
  assert.deepEqual([j.s.p.x,j.s.p.y,j.s.p.floor],[at.x,at.y,at.h]);
  assert.ok(validCheckpoint(checkpoint(j.s)));
  assert.equal(keyhole(j.s,'Vitrify'),'','existing prerequisite was rewritten');
 }
 const actual=structuredClone(old.state),q=c.kiln.cold[2];
 Object.assign(actual.p,{x:q.x,y:q.y,floor:q.h});
 const j=new Crossing(214,checkpoint(actual),{});j.resume();
 assert.equal(j.s.p.floor,-.94);
 const before=j.s.cash,kills=j.s.stats.kills;
 assert.equal(deepSignal(j.s).id,'coldEarBowl');
 const look=()=>{j.press('interact');for(let i=0;i<120&&!j.s.panel;i++)j.step({});assert.equal(j.s.panel?.title,coldNote.title);};
 look();
 assert.equal(j.s.cash,before+coldNote.loot);
 assert.equal(j.s.stats.kills,kills);
 for(let i=0;i<2;i++){j.press('accept');look();assert.equal(j.s.cash,before+coldNote.loot);}
 assert.equal(indexRows(j.s,'story').filter(a=>a[0]==='coldEarBowl').length,1);
 j.press('accept');j.s.pin='Biscuit';
 const next=deepGuide(j.s);
 assert.equal(next.to,'Biscuit');assert.ok(next.pos.floor<0&&dist(j.s.p,next.pos)>1.43);
 assert.ok(validCheckpoint(checkpoint(j.s)));
});
