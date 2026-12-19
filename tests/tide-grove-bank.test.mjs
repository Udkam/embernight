import assert from 'node:assert/strict';
import test from 'node:test';
import {Crossing} from '../src/game/ebb/crossing.js';
import {dist,direction,tideLand} from '../src/game/land.js';
import {groveBank} from '../src/game/tide/grove-bank.js';
import {legacyRootFloor,section} from '../src/game/tide/town-layout.js';
import {task} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {groveReplay} from './tide-grove-replay.mjs';

const images={};
groveReplay('cross',(k,s)=>{
 if(['in','rise','meet','down','ink','turn','backmeet','backeast'].includes(k))images[k]=checkpoint(s);
});
function restore(q){
 assert.ok(validCheckpoint(q));
 const j=new Crossing(q.state.seed,q,{});
 j.resume();
 assert.ok(dist(j.s.p,q.state.p)<.001);
 assert.ok(validCheckpoint(checkpoint(j.s)),'the restored position must itself be a legal save');
 return j;
}
test('the old ferry climbs the same rise from both shores and comes back without invoking the optional fight',()=>{
 for(const q of Object.values(images)){
  const s=restore(q).s;
  assert.ok(!s.fight&&!s.tide.chime);
  if(s.id==='Grove'&&s.p.x< -50)assert.match(task(s),/洗月汀/);
  if(s.p.x> -61&&s.p.x< -52)assert.ok(Math.abs(section(groveBank,s.p.x,s.p.y).floor-s.p.floor)<.001);
 }
 assert.ok(images.meet.state.p.floor>.74&&images.backmeet.state.p.floor>.74);
 assert.equal(images.turn.state.id,'Ink');
 assert.equal(images.backeast.state.id,'Grove');
 assert.equal(images.backeast.state.p.floor,0);
});

test('the wet saddle drains only after the shoal and a mid-slope save can continue in either direction',()=>{
 const route={};
 groveReplay('saddle',(k,s)=>{
  if(['foot','low','wet','root','high','backwet','backfoot'].includes(k))route[k]=checkpoint(s);
 });
 assert.ok(route.low.state.p.floor===0&&route.high.state.p.floor>1.1);
 assert.equal(route.backfoot.state.p.floor,0);
 for(const key of ['wet','root','backwet']){
  const cp=route[key],{p}=cp.state;
  assert.ok(p.floor>.14&&p.floor<.67);
  assert.ok(!tideLand.support({...p,floor:0},.39,{...p,groveRoot:false,floor:0}));
  assert.ok(!tideLand.support({...p},.39,{...p,groveRoot:true},'Grove'));
  for(const name of ['foot','high']){
   const j=restore(cp),s=j.s,goal=route[name].state.p;
   assert.equal(s.p.groveRoot,true);
   if(s.panel?.type==='wake')j.press('accept');
   for(let i=0;i<260&&(s.countdown||s.transition);i++)j.step({});
   assert.match(task(s),/顺根西上坡/);
   for(let i=0;i<280&&dist(s.p,goal)>.132;i++){
    const a=direction(s.p,goal),h=s.p.floor;
    j.step({x:Math.cos(a),y:Math.sin(a)});
    assert.ok(Math.abs(s.p.floor-h)<.067);
   }
   assert.ok(dist(s.p,goal)<=.132);
   assert.ok(!s.fight&&s.id==='Grove'&&validCheckpoint(checkpoint(s)));
  }
 }
});

test('old flat and raised Parchment approaches keep XY, shore, progression and a valid second save',()=>{
 for(const name of ['rise','meet','down']){
  const s=images[name].state,q=section(groveBank,s.p.x,s.p.y);
  for(const [id,floor] of [['Grove',0],['Ink',0],['Grove',q.oldFloor]]){
   const old=checkpoint({...s,id,p:{...s.p,floor}}),before=JSON.stringify(old);
   const {s:next}=restore(old);
   assert.equal(JSON.stringify(old),before);
   assert.equal(next.id,id);
   assert.ok(Math.abs(next.p.floor-s.p.floor)<.001);
   assert.deepEqual(next.tide.ledger,s.tide.ledger);
   assert.equal(next.tide.chime,s.tide.chime);
   assert.ok(!Object.keys(next.p).includes('groveRoot'));
  }
 }
});

test('no buried lane, fake crest or off-bank lift, and no change on the old sealed approach',()=>{
 const s=images.meet.state,p={...s.p,floor:0};
 assert.ok(tideLand.support({...p},.39,{...p,groveRoot:false}));
 assert.ok(!tideLand.support({...p},.39,{...p,groveRoot:true}));
 assert.ok(legacyRootFloor({...s,p})>.74);
 for(const patch of [{fight:{key:'shoal'}},{cut:{}},{death:true},{id:'Hunt'},
  {tide:{...s.tide,ledger:{tow:'won'}}},{tide:{...s.tide,relaying:true}}])
  assert.equal(legacyRootFloor({...s,p,...patch}),null);
 for(const [x,y,floor] of [[-59.10,20.03,0],[-59.08,16.06,0],[-62.7,14,0],[-62.45,16,.59],
   [p.x,p.y,.029],[p.x,p.y,.47],[p.x,p.y,1.444]]){
  const fake={...s,p:{...p,x,y,floor}};
  assert.equal(legacyRootFloor(fake),null);
  assert.ok(!validCheckpoint(checkpoint(fake)),JSON.stringify([x,y,floor]));
 }
});
