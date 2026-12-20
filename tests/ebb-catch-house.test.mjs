import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {clear,tideLand} from '../src/game/land.js';
import {lots,within} from '../src/game/terrain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,finished} from '../src/game/ebb/delta.js';
import {canFerry,courseText} from '../src/game/ebb/ferry.js';
import {inspectionRise} from '../src/game/ebb/mill-yard.js';
import {serviceHandle,serviceOpen} from '../src/game/ebb/machine-cut.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {toothState} from '../src/game/ebb/catch-gate.js';
import {springSpans} from '../src/game/ebb/catch-float.js';
import {laneFrame} from '../src/game/ebb/sounding-lane.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {catchReplay,catchTape} from './ebb-catch-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const {show,named,point}=await actorStage();
const near=(a,b,d=1e-5)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b);
const tick=(j,n)=>{for(let i=0;i<n;i++)j.step({});};
const restore=s=>{const q=checkpoint(s);assert.ok(validCheckpoint(q));return replayTheater(q);};

test('a missed ratchet keeps the original fold, the next turn earns the passage, neither bypasses the lock',()=>{
 const j=catchReplay('bend',1),s=j.s;
 const {point:at,len,tail,r}=laneFrame(crossings.SoundingToCatch);
 show(s);
 const p=named('EscapementShoe').geometry.attributes.position;
 for(const d of [len,len+tail])for(const w of [-r,r]){
  const [x,y,z]=at(d,w,-.023);
  assert.ok(Array.from({length:6},(_,i)=>Math.hypot(x-p.getX(i),y-p.getY(i),z-p.getZ(i))).some(v=>v<.00004));
 }
 const cash=s.cash;
 assert.equal(deepSignal(s)?.id,'ratchet');
 j.press('interact');
 assert.match(courseText(s),/再等下一圈/);
 assert.ok(!canFerry(s,'Pendula'));
 tick(j,211);j.press('interact');
 assert.equal(deepSignal(s)?.id,'ferry');
 assert.ok(canFerry(s,'Pendula'));
 assert.deepEqual(restore(s).s.tide.arc.ferries,['cog']);
 assert.equal(s.cash,cash);assert.ok(!finished(s,'Catch'));
 const foot=catchReplay('hub');
 playArcade(foot,catchTape());
 assert.deepEqual(foot.s.tide.arc.ferries,[]);
 assert.ok(finished(foot.s,'Catch')&&finished(foot.s,'Winder'));
 assert.equal(foot.s.id,'Winder');assert.ok(!finished(foot.s,'Float'));
 assert.equal(catchReplay('return').s.id,'Sounding');
});

test('each real release advances one tooth and drops one bean, with no additional turn on reload or encore',()=>{
 const leaf=()=>named('UpperLockLeaf').position.y;
 const bean=i=>point('LockBean'+i);
 const sealed=catchReplay('start').s;
 show(sealed);near(leaf(),.762);
 assert.equal(toothState(sealed).count,0);
 const j=catchReplay('second'),s=j.s;
 show(s);
 assert.equal(toothState(s).count,1);assert.ok(leaf()<.77);
 tick(j,93);show(s);
 const first=bean(0);
 near(leaf(),1.922);assert.ok(first.y>2.3&&first.y<14);
 assert.ok(bean(1).z>1.75);
 show(restore(s).s);assert.deepEqual(bean(0),first);
 show(restore(s).s,true);near(bean(0).y,14.01);near(bean(0).z,.143);
 const won=catchReplay('won').s;
 show(won);assert.equal(toothState(won).count,2);near(leaf(),1.922,.001);
 near(bean(0).y,14.01);assert.ok(bean(1).z>1.7);
 for(const key of ['press','after','center']){
  const q=catchReplay(key);
  if(key==='center'){
   tick(q,850);q.press('interact');q.press('#1');
   assert.equal(q.s.fight.key,'encoreCatch');
  }
  show(restore(q.s).s);near(leaf(),3.082);near(bean(1).y,13.533);
  assert.ok(bean(2).z>1.9);
 }
});

test('on the second wave, the lock can still fail without leaking the first tooth into retry or retreat',()=>{
 for(const key of ['start','second','wstart']){
  const j=catchReplay(key),s=j.s;
  for(let i=0;i<3200&&!s.panel;i++)j.step({});
  assert.equal(s.panel?.type,'retry');
  const back=restore(s);
  back.press('#1');
  assert.ok(!back.s.fight&&!back.s.panel&&!finished(back.s,back.s.id));
  assert.equal(back.s.p.hp,110);restore(back.s);
  j.press('#0');
  assert.equal(s.p.hp,110);assert.equal(s.fight.index,0);
  assert.deepEqual(s.enemies.map(e=>e.model),key==='wstart'?['Spring','Spring','Pendulum']:['Cog','Spring']);
  for(const q of [restore(s).s,back.s]){
   assert.equal(toothState(q).count,key==='wstart'?2:0);
   assert.deepEqual(q.tide.arc.readings,[]);
   assert.ok(!finished(q,'Winder'));
  }
 }
});

test('the receiving pan loses just its own paper after reading, including on the reverse visit',()=>{
 for(const [id,key] of [['Catch','note'],['Winder','wnote']]){
  const j=catchReplay(key),s=j.s;
  show(s);assert.ok(named(id+'Slips'));
  assert.equal(deepSignal(s)?.id,'letter');
  j.press('interact');assert.ok(s.panel);j.press('#0');
  const again=restore(s);
  show(again.s);
  assert.ok(named(id+'Receiver')&&!named(id+'Slips'));
  assert.deepEqual(again.s.tide.arc.readings,[id]);
  assert.notEqual(deepSignal(again.s)?.id,'letter');
 }
 const j=catchReplay('well');
 walkTheater(j,[[274.35,42.61],[278.86,34.09],[289.94,17.65]]);
 assert.equal(j.s.id,'Catch');
 show(j.s);assert.ok(named('CatchSlips'));
});

test('the ice splice has one mitred bend, retains the flat old floor through the turn and awards nothing on the way back',()=>{
 const link=crossings.FloatToWinder,[first,last]=springSpans(link);
 const r=link.width/2;
 for(const u of [-r,-1.3,0,1.3,r]){
  const a=first.at(first.len,u),b=last.at(0,u);
  for(let i=0;i<3;i++)near(a[i],b[i]);
  near(a[1],-.024);
 }
 const [ice,kink,clamp]=link.points;
 const j=catchReplay('well');
 let frames=0;
 const floor=s=>{
  near(s.p.floor,0);assert.ok(!s.fight&&!s.panel);frames++;
 };
 walkTheater(j,[clamp,[284.2,57.3],kink,[291.08,61.18],ice],floor);
 assert.equal(j.s.id,'Float');show(j.s);assert.ok(named('SpringSplice'));
 const back=restore(j.s);
 walkTheater(back,[kink,clamp],floor);
 assert.equal(back.s.id,'Winder');
 assert.ok(!finished(back.s,'Float')&&frames>550);
 assert.deepEqual(back.s.tide.arc.ferries,[]);
});

test('only the service lever lowers the pair of real weights, the lodging stays fixed on either shore',()=>{
 for(const key of ['cradle','shelf','split','well']){
  show(catchReplay(key).s);
  for(const k of ['WinderHighSpring','SecondWatchLodging','WinderLoad0','WinderLoad1'])near(named(k).position.y,0);
 }
 const j=passage({seed:214,order:[4],finish:false,collect:false,stop:'Counter-won'}).j;
 assert.ok(!serviceOpen(j.s));
 walkTheater(j,[[serviceHandle.x,serviceHandle.y]]);
 j.press('interact');j.press('accept');
 const again=restore(j.s).s;
 assert.ok(serviceOpen(again));show(again);
 near(named('WinderLoad0').position.y,-.29);
 near(named('WinderLoad1').position.y,-.40);
 near(named('SecondWatchLodging').position.y,0);
 show(catchReplay('well').s);near(named('WinderLoad1').position.y,0);
});

test('the raised case, beans and lodging stay clear of the real lot, both courts and every active lane',t=>{
 // Sample faces too. Testing corners alone missed the end of the
 // receiving trough where the inspection rise meets the level street.
 let total=0;
 function probe(name){
  const m=named(name),p=m.geometry.attributes.position;
  assert.ok(!m.geometry.index&&p.count%3===0);
  for(let i=0;i<p.count;i+=3){
   const [r,s,q]=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,i+j).applyMatrix4(m.matrixWorld));
   for(let a=0;a<=6;a++)for(let b=0;b<=6-a;b++){
    const x=(r.x*(6-a-b)+s.x*a+q.x*b)/6,y=(r.z*(6-a-b)+s.z*a+q.z*b)/6;
    const h=(r.y*(6-a-b)+s.y*a+q.y*b)/6;
    if(h<.131+(name==='UpperLockTally'?inspectionRise(y):0))continue;
    total++;
    const v={x,y};
    if(clear(v,.01,'Catch')||clear(v,.01,'Winder')||lots.some(l=>within(l,x,y,.012))||tideLand.road(v,.01)){
     assert.fail(name+' projects onto the walk at '+[x,y,h]);
    }
   }
  }
 }
 show(catchReplay('center').s);
 for(const k of ['UpperLockTally','UpperLockRace','UpperLockLeaf','UpperLockHousing','UpperLockCam','UpperLockString'])probe(k);
 show(catchReplay('well').s);
 for(const k of ['SecondWatchLodging','WinderHighSpring','WinderLoad0','WinderLoad1'])probe(k);
 assert.ok(total>90000);t.diagnostic(total+' elevated samples');
});
