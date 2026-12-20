import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {keelFitReplay} from './tide-keel-fit-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {signals} from '../src/game/tide/story.js';
import {trace} from '../src/game/tide/survey.js';
import {keelLanes,keelApron,keelRise} from '../src/game/tide/keel-yard-way.js';
import {goodsLatch,westernJoin,westernReturn} from '../src/game/tide/port-quarter.js';
import {fitState,benchEye} from '../src/game/tide/keel-fit.js';
import {timberHeel,timberSeat,tether} from '../src/game/tide/keel-fit-bench.js';
import {lots,within} from '../src/game/terrain.js';

const saved={};
keelFitReplay('join',(id,s)=>{
 if(['Keel','stove','offer','draw','answer','out'].includes(id))saved[id]=checkpoint(s);
});
const resume=(k='offer')=>replayTheater(saved[k]);
function move(j,n,x=0,y=0){
 while(n--)j.step({x,y});
}
const status=s=>[s.cash,s.p.hp,s.p.flasks,s.pin,s.tide.revision,s.tide.ledger,s.tide.chronicle,s.bag,s.done];
const copy=s=>structuredClone(status(s));
const begin=j=>{j.press('interact');assert.ok(fitState(j.s));};

test('the artisan accepts a real pull from the whole work surface; footsteps and the selected destination remain free',()=>{
 for(const x of [-31.09,-29.983,-29.119])for(const y of [35.281,36.464]){
  const a=resume(),b=resume();
  for(const j of [a,b]){
   for(const key of ['map','loc/Docks','accept','map'])j.press(key);
   walkTheater(j,[[x,y]]);
   assert.equal(j.s.pin,'Docks');
   assert.equal(signals(j.s)?.id,'keelFit');
  }
  const {s}=a,p=s.p,baseline=copy(s),angle=p.a;
  begin(a);assert.equal(p.a,angle);
  for(let i=0;i<31;i++){
   move(a,1,0,1);move(b,1,0,1);
   const u=b.s.p;
   assert.deepEqual([p.x,p.y,p.floor,p.a],[u.x,u.y,u.floor,u.a]);
  }
  assert.ok(fitState(s)?.seated);
  assert.equal(fitState(b.s),null);
  assert.equal(s.notes.filter(q=>q.clip==='peg').length,1);
  assert.deepEqual(status(s),baseline);
  assert.equal(s.panel,null);
  move(a,330);assert.equal(fitState(s),null);
  assert.equal(s.notes.filter(q=>q.clip==='peg').length,1);
 }
});

test('no timeout while waiting for the pull; reversing, releasing, combat inputs and a menu all work',()=>{
 const j=resume(),s=j.s;
 begin(j);move(j,630);
 assert.equal(fitState(s).draw,0);
 move(j,7,0,1);
 const half=fitState(s).draw;
 assert.ok(half>.35&&half<.8);
 move(j,6,0,-1);
 assert.ok(fitState(s).draw<half*.25);
 j.press('interact');
 assert.equal(fitState(s),null);
 assert.ok(!s.panel&&!s.toast);
 assert.equal(s.notes.filter(q=>q.clip==='peg').length,0);
 begin(j);move(j,30,-1,0);assert.equal(fitState(s),null);
 for(const key of ['map','pause','manual','bag','light','dash','guard']){
  const a=resume();begin(a);
  a.press(key);move(a,2);
  assert.equal(fitState(a.s),null,key);
  if(a.s.panel){
   a.press('back');assert.equal(fitState(a.s),null);
  }else assert.ok(a.s.p.swing||a.s.p.dodge||a.s.p.guard);
 }
 const arm=resume('draw');
 assert.equal(fitState(arm.s),null);
 assert.ok(validCheckpoint(checkpoint(arm.s)));
 move(arm,17,0,1);assert.equal(arm.s.notes.filter(q=>q.clip==='peg').length,0);
 const wrong=resume('Keel');
 Object.assign(wrong.s.p,{x:-30,y:36,floor:1.48});
 assert.notEqual(signals(wrong.s)?.id,'keelFit');
 const below=resume();below.s.p.floor=0;
 assert.notEqual(signals(below.s,true)?.id,'keelFit');
});

test('only an actually seen east trace and the released west latch change the response, including a return marked Docks',()=>{
 const j=resume(),s=j.s;
 const route=trace(s.p,'dockTrace').map(({x,y})=>[x,y]);
 function fit(pattern){
  const before=copy(s);
  begin(j);move(j,17,0,1);
  assert.ok(fitState(s)?.seated);assert.match(s.toast.msg,pattern);
  assert.deepEqual(status(s),before);
  j.press('map');j.press('map');
  walkTheater(j,[keelLanes[2][0]]);
 }
 fit(/刨花/);
 walkTheater(j,route);
 assert.equal(signals(s)?.id,'dockTrace');
 j.press('interact');j.press('accept');
 walkTheater(j,route.toReversed().concat([keelLanes[2][0]]));
 assert.equal(s.id,'Docks');assert.equal(s.tide.chronicle.trace,true);
 assert.ok(validCheckpoint(checkpoint(s)));
 fit(/旧槽/);
 const goods=[[-5.12,59.42],...westernJoin.slice(0,-1),[goodsLatch.x,goodsLatch.y]];
 walkTheater(j,route.concat([[0,57.8]],goods));
 assert.equal(signals(s)?.id,'westWing');
 j.press('interact');j.press('accept');
 walkTheater(j,[westernJoin.at(-1),...westernReturn.slice(2),[-39.41,58.63],[-40.58,54.67],
  [-39.2,52.39],[-37.85,44.28],keelLanes[0][0],keelLanes[0][1],keelLanes[2][1],keelLanes[2][0]]);
 assert.ok(s.tide.chronicle.westWing&&validCheckpoint(checkpoint(s)));
 fit(/泊潮坞接手/);
});

test('the working line runs from the fixed eye to the real wrist, and a loaded rib touches the bow without crossing a foot',async()=>{
 const {show,named,point,bounds}=await actorStage(),j=resume(),s=j.s;
 const lot=lots.find(q=>q.name===keelApron.name);
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 const local=timberSeat.map((v,i)=>v-timberHeel[i]);
 const seat={x:timberSeat[0],z:timberSeat[1],y:timberSeat[2]};
 function trialGap(){return gap(point('KeelTrialRib',...local),seat);}
 function clearance(){
  const shelf=clearanceMesh(),v=new T.Vector3();
  for(const id of ['KeelTrialRib','KeelMouldLoft','KeelBowLine','KeelOpenHull']){
   const m=named(id),p=m.geometry.attributes.position;
   for(let i=0;i<p.count;i+=3)
    shelf.add([0,1,2].map(k=>v.fromBufferAttribute(p,i+k).applyMatrix4(m.matrixWorld).toArray()));
  }
  for(let x=-33.5;x< -25.71;x+=.061)for(let y=34.52;y<38.48;y+=.057){
   if(!within(lot,x,y,s.p.r))continue;
   const h=keelRise(y,x);
   assert.ok(!shelf.heights(x,y).some(a=>a>h+.122&&a<h+2.04),[x,y,h].join(' '));
  }
 }
 show(s);
 const home=trialGap(),base=bounds('KeelTestStrip');
 const high=bounds('KeelWoodBender').top;
 assert.ok(home>.6&&home<.73&&base.bottom<1.5&&base.top>2.26);
 assert.equal(named('KeelHandLine'),undefined);
 clearance();
 begin(j);move(j,24);
 let last=home;
 for(let i=0;i<14;i++){
  for(const reduced of [false,true]){
   show(s,reduced,reduced?.465:1.778);
   const line=point('KeelHandLine',0,1,0);
   const palm=point('ArmL',-.101,-.343+.074*Math.cos(.54),.34+.074*Math.sin(.54));
   assert.ok(gap(point('KeelHandLine'),benchEye)<.0001);
   assert.ok(gap(line,palm)<.0001&&gap(palm,tether(s))<.0001);
   // Turning the whole body with the stick used to hide the rope under
   // the head. The raised palm and the lowered sword must both clear it.
   const blade=bounds('Moonblade_surface');
   assert.ok(palm.x-point('Visor').x>.677&&palm.z>s.p.floor+1.05);
   assert.ok(blade.bottom>s.p.floor+.104&&blade.top<s.p.floor+1.074);
   assert.ok(named('Pilgrim').matrixWorld.elements[10]<-.88);
   const distance=trialGap();
   assert.ok(distance<=last+.0001);
   last=distance;
  }
  if(i===7)clearance();
  move(j,1,0,1);
 }
 assert.equal(fitState(s)?.seated,true);
 show(s);assert.ok(bounds('KeelWoodBender').top<high-.1);
 move(j,58);
 show(s);
 assert.ok(trialGap()<.0001&&bounds('KeelTestStrip').top<1.511);
 assert.equal(named('KeelHandLine'),undefined);
 assert.equal(tether(s),null);
 clearance();
 const fresh=resume('draw').s;
 show(fresh,true);
 assert.ok(Math.abs(trialGap()-home)<.0001);
 assert.equal(named('KeelHandLine'),undefined);
 assert.deepEqual(bounds('KeelTestStrip'),base);
});
