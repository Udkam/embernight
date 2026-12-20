import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {handReplay,handCheckpoint,closeHand} from './ebb-hand-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {signals} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {handOffer,offerPending} from '../src/game/ebb/hand-offer.js';
import {supperPose} from '../src/game/tide/haven-supper.js';
import {skyReplay} from './ebb-sky-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const kinds=['boat','letter','lid'];
let cast;
async function load(){return cast??=await actorStage();}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const wait=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};

// Locate the cyan bead in the quantised production mesh independently
// of the socket math. A fresh render must not leave a one-frame offset.
function palm(cast){
 const arm=cast.named('ArmL_surface'),{position,color}=arm.geometry.attributes;
 const box=arm.geometry.boundingBox.clone().makeEmpty(),p=new T.Vector3();
 for(let i=0;i<position.count;i++){
  if(color.getY(i)>.85&&color.getZ(i)>.66&&color.getX(i)<.1)
   box.expandByPoint(p.fromBufferAttribute(position,i));
 }
 assert.ok(!box.isEmpty());
 box.getCenter(p).applyMatrix4(arm.matrixWorld);
 return {x:p.x,y:p.z,z:p.y};
}
function hold(s,cast){
 const v=handOffer(s);
 assert.ok(gap(palm(cast),v.palm)<.003);
 const grip=cast.point('Moonblade'),fist=cast.point('ArmR',.101,-.345,.324);
 assert.ok(gap(fist,grip)<.0001);
 assert.ok(cast.bounds('Moonblade').bottom>(s.p.floor||0)+.09);
 return v;
}

test('the same-tick talk redraw takes a real ship, page or lid with the left hand, then stays still',async()=>{
 const a=await load(),heights={};
 for(const kind of kinds){
  const j=handReplay(kind),s=j.s,first=checkpoint(s),q=signals(s);
  assert.equal(offerPending(s),false);
  a.show(s);
  const ready=hold(s,a);
  assert.equal(ready.kind,kind);assert.equal(ready.confirmed,false);
  assert.equal(ready.phase,0);assert.ok(ready.reach>0&&ready.reach<=.42);
  assert.deepEqual(checkpoint(s).state,first.state);
  assert.deepEqual(ready.point,q.pos);
  if(kind==='lid')assert.ok(!supperPose(s).lifted);
  const at=s.now;
  j.press('interact');
  assert.equal(s.panel.type,'talk');assert.equal(s.now,at);
  assert.equal(handOffer(s),null);assert.ok(offerPending(s));
  if(kind==='lid')assert.ok(supperPose(s).lifted);
  else assert.equal(s.tide.arc.readings.filter(id=>id===s.id).length,1);
  a.show(s);
  const taken=hold(s,a),p=s.p;
  assert.equal(offerPending(s),false);
  assert.ok(taken.confirmed);assert.equal(taken.kind,kind);
  assert.equal(taken.reach,1);assert.equal(taken.phase,.28/.98);
  heights[kind]=taken.palm.z-(p.floor||0);
  const tip=a.point('Moonblade',0,.498,1.801),grip=a.point('Moonblade');
  assert.ok((tip.x-grip.x)*Math.cos(p.a)+(tip.y-grip.y)*Math.sin(p.a)<-1);
  wait(j,82);a.show(s);
  assert.equal(s.now,at);
  assert.equal(offerPending(s),false);
  assert.deepEqual(handOffer(s),taken);
  closeHand(j);a.show(s);
  assert.ok(gap(hold(s,a).palm,taken.palm)<.031);
 }
 // The low paper well, a balanced boat and a high cooking lid are
 // three gestures. The same reach fraction does not mean the same hand.
 assert.ok(heights.letter+.18<heights.boat&&heights.boat+.1<heights.lid);
});

test('hold and recovery use game time, including pauses, reduced motion, narrow and sparse draws',async()=>{
 const a=await load();
 for(const kind of kinds){
  const turns=[1,2,4].map(every=>({j:handReplay(kind),every}));
  for(const {j} of turns){
   j.press('pause');assert.equal(j.s.panel.type,'pause');a.show(j.s);
   assert.equal(offerPending(j.s),false);assert.equal(handOffer(j.s),null);
   j.press('pause');
   j.press('interact');a.show(j.s);closeHand(j);
  }
  for(let i=1;i<=120;i++){
   const compared=[];
   for(const {j,every} of turns){
    j.step({});
    if(i%every)continue;
    const s=j.s;
    a.show(s,false,390/844);
    const v=handOffer(s);
    if(i<=80)assert.equal(v.reach,1);
    else if(i<118)assert.ok(v.reach>0&&v.reach<1);
    else assert.equal(v,null);
    if(v)compared.push(hold(s,a));
    if(i===44){
     j.press('pause');wait(j,12);assert.ok(!offerPending(s));
     j.press('pause');a.show(s);
     assert.deepEqual(handOffer(s),v);
    }
   }
   for(const v of compared.slice(1))assert.deepEqual(v,compared[0]);
  }
  const quiet=handReplay(kind);
  quiet.press('interact');a.show(quiet.s,true,320/700);closeHand(quiet);
  wait(quiet,58);a.show(quiet.s,true,320/700);assert.equal(hold(quiet.s,a).reach,1);
  wait(quiet,63);a.show(quiet.s,true,320/700);assert.equal(handOffer(quiet.s),null);
 }
});

test('attacks, blocks and sidesteps cancel the pose immediately without changing normal commands or persisted state',async()=>{
 const a=await load();
 for(const [i,kind] of kinds.entries()){
  const j=handReplay(kind),control=replayTheater(handCheckpoint(kind));
  const key=['light','guard','dash'][i];
  for(const run of [j,control]){
   run.press('interact');
   if(run===j)a.show(j.s);
   closeHand(run);
  }
  const saved=checkpoint(j.s);
  assert.ok(validCheckpoint(saved));assert.deepEqual(saved.state,checkpoint(control.s).state);
  const fresh=replayTheater(saved);a.show(fresh.s);
  assert.equal(offerPending(fresh.s),false);
  if(kind==='lid')assert.equal(handOffer(fresh.s).confirmed,false);
  else{
   assert.equal(handOffer(fresh.s),null);assert.notEqual(signals(fresh.s)?.id,'letter');
   assert.equal(fresh.s.tide.arc.readings.filter(id=>id===fresh.s.id).length,1);
  }
  for(const run of [j,control]){run.press(key);run.step({x:1});}
  a.show(j.s);
  assert.ok(key==='light'?j.s.p.swing?.key==='cut':key==='guard'?j.s.p.guard:j.s.p.dodge);
  assert.equal(handOffer(j.s),null);assert.equal(offerPending(j.s),false);
  assert.deepEqual(checkpoint(j.s).state,checkpoint(control.s).state);
 }
 const fight=skyReplay('Epicycle-world');a.show(fight.s);
 assert.ok(fight.s.fight);assert.equal(handOffer(fight.s),null);
});

test('ordinary approaches present the boat on opposite sides without swivelling the boots or cursor',async()=>{
 const a=await load();
 for(let i=0;i<8;i++){
  const j=handReplay('boat'),s=j.s,p=s.p;
  wait(j,17,{x:Math.cos(i*Math.PI/4),y:Math.sin(i*Math.PI/4)});
  wait(j,24);
  assert.equal(signals(s)?.id,'letter');
  const heading=p.a,record=[p.x,p.y,p.a,p.floor];
  a.show(s);const rotation=a.named('Pilgrim').rotation.y;
  j.press('interact');closeHand(j);
  // A quick reader may have closed the sheet before a single GPU frame.
  assert.equal(offerPending(s),false);
  for(const quiet of [false,true]){
   a.show(s,quiet,quiet?390/844:1280/720);
   const v=hold(s,a),delta=v.palm.x-a.point('Visor').x;
   assert.equal(v.reach,1);
   assert.equal(a.named('Pilgrim').rotation.y,rotation);
   assert.deepEqual([p.x,p.y,p.a,p.floor],record);
   if(i===2||i===6)assert.ok(delta*Math.sign(-Math.sin(heading))>.58);
   else assert.ok(Math.abs(delta)>.33);
  }
  // Moving back through the pickup must not turn the wrist to the old socket.
  for(let n=0;n<120;n+=6){
   wait(j,6,{x:-Math.cos(i*Math.PI/4),y:-Math.sin(i*Math.PI/4)});
   a.show(s);
   if(handOffer(s))hold(s,a);
  }
 }
});

test('the lid and its vent settle on the same hand release, and loading never recreates the lift',async()=>{
 const a=await load(),j=handReplay('lid'),s=j.s;
 a.show(s);
 const lid=a.named('HavenLid'),rest=lid.position.y;
 j.press('interact');a.show(s);
 const raised=lid.position.y;
 assert.ok(raised>rest+.6);
 assert.ok(hold(s,a).palm.x-a.point('Visor').x>.47);
 closeHand(j);
 let height=raised,returned=0;
 for(let i=1;i<=123;i++){
  j.step({});a.show(s);
  const hand=handOffer(s),lift=hand?.reach||0;
  assert.ok(Math.abs(lid.position.y-rest-(raised-rest)*lift)<1e-5);
  assert.ok(Math.abs(lid.rotation.x-1.326*lift)<1e-5);
  assert.ok(lid.position.y<=height);
  if(lid.position.y<height)returned++;
  height=lid.position.y;
  if(i===93){
   const fresh=replayTheater(checkpoint(s));
   a.show(fresh.s);assert.equal(lid.position.y,rest);
   a.show(s);assert.equal(lid.position.y,height);
  }
 }
 assert.ok(returned>29);assert.equal(lid.position.y,rest);
 assert.equal(handOffer(s),null);
 j.press('interact');assert.equal(offerPending(s),true);
 a.show(s);assert.equal(lid.position.y,raised);
 // This flag is the original square's existing art selector, not a
 // forged quest result. Interaction still opens the legacy talk menu.
 const legacy=handReplay('lid');
 legacy.s.tide.chronicle.modern=false;
 a.show(legacy.s);assert.ok(!a.named('HavenLid'));assert.equal(handOffer(legacy.s),null);
 legacy.press('interact');assert.equal(legacy.s.panel.type,'talk');
 assert.equal(offerPending(legacy.s),false);
});

test('returning to an already opened stall by the ordinary surface route keeps the original menu and open lid',async()=>{
 const a=await load();
 passage({fromCheckpoint:handCheckpoint('boat'),collect:false,finish:false,
  sideTrip({s,warp,walk,command,menu,wait}){
   warp('Sounding');command('interact');menu('surface');wait(95);
   walk({x:-.4,y:.7},.51);assert.equal(signals(s)?.id,'stall');
   assert.ok(s.tide.arc.chapter);
   a.show(s);assert.ok(supperPose(s).lifted);assert.equal(handOffer(s),null);
   command('interact');assert.ok(s.panel.items.some(i=>i.key==='descend'));
   assert.equal(offerPending(s),false);
   a.show(s);assert.equal(handOffer(s),null);
  }});
});
