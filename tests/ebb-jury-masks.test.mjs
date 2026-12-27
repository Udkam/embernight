import test from 'node:test';
import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,clear,dist,local} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';
import {juryLights,tribunalBeat} from '../src/game/ebb/jury-director.js';
import {juryHint,jurySource,juryLightMap,inMaskShadow,lampFootprint,litCast,maskRacks} from '../src/game/ebb/jury-mask.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {maskTrip,firstLamp,hoodTrip,juryArchive,juryArchiveOptions} from './ebb-jury-replay.mjs';

const touches=(z,p)=>touched(z,p,p.r*.226);
function assertCovered({j,z},side,hp){
 const s=j.s,p=s.p;
 assert.ok(z.t>=z.wind&&litCast(z));
 assert.equal(s.p.hp,hp);
 assert.ok(inMaskShadow(z,p));
 assert.ok(lampFootprint(z,p));
 assert.ok(touches({...z,juryMask:undefined},p),'the old unbroken beam really reaches the traveller');
 assert.ok(!touches(z,p));
 assert.match(juryHint(s),/面具|影里/);
 assert.ok(validCheckpoint(checkpoint(s)));
 const ray=juryLightMap(z,p).shade.find(q=>q.index===side);
 assert.ok(ray);
 assert.deepEqual(ray.pole,local(s.id,maskRacks()[side]));
 // Sweep the actual clear, lit board across both tangents in centimetres.
 // Only the centre of the player may enter these bands.
 const open=[];
 for(let i=-160;i<=160;i++){
  const r={x:ray.pole.x+1.94*ray.ux-i*.01*ray.uy,
   y:ray.pole.y+1.94*ray.uy+i*.01*ray.ux,r:p.r};
  if(!clear(r,r.r,s.id)||!touches({...z,juryMask:undefined},r))continue;
  if(!touches(z,r))open.push(i);
 }
 // One end of the eastern fan ends inside the east shadow. Do not count
 // already-safe positions outside the light as newly protected points.
 assert.ok(open.length-1>=102,'at least 1.02m covered inside the beam');
 for(let i=-57;i<=57;i++){
  const r={x:ray.pole.x+1.94*ray.ux-i*.01*ray.uy,
   y:ray.pole.y+1.94*ray.uy+i*.01*ray.ux,r:p.r};
  assert.ok(clear(r,r.r,s.id)&&!touches(z,r),'clear for at least 1.5 body widths');
 }
 assert.equal(open.length,open.at(-1)-open[0]+1);
 assert.ok(open.includes(0));
 // The shield applies just to this light, never to the other strikes.
 for(const kind of ['shadow','echo'])assert.ok(touches({...z,shape:'disc',x:p.x,y:p.y,r:1.54,kind},p));
}
test('both surveyed blocks extinguish the first fan, two near misses and standing still take exactly 21',()=>{
 assert.deepEqual(maskRacks(),areas.Judges.props.filter(([,,r])=>r===.83));
 assert.ok(Math.abs(maskRacks()[0][0]+8.498)<.001);
 for(const side of [0,1]){
  const safe=maskTrip(side),miss=maskTrip(side,{outside:true,ticks:191});
  assertCovered(safe,side,74);
  assert.ok(dist(safe.j.s.p,miss.j.s.p)<.8);
  assert.ok(touches(miss.z,miss.j.s.p));
  for(let i=0;i<5;i++)miss.j.step({});
  assert.ok(miss.z.hit&&!litCast(miss.z));
  assert.equal(miss.j.s.p.hp,53);
  assert.doesNotMatch(juryHint(miss.j.s)||'',/遮光|影里/);
 }
 const {j,z}=firstLamp();
 assert.equal(j.s.p.hp,74);
 for(let n=0;n<196&&j.s.p.hp===74;n++)j.step({});
 assert.equal(j.s.enemies[0].attack.id,'verdict');
 assert.equal(j.s.p.hp,53);
 assert.ok(z.t<z.wind&&touches(z,j.s.p),'the charge lands first on a stationary target');
 for(let n=0;n<24;n++)j.step({});
 assert.equal(j.s.p.hp,53);
 assert.ok(!z.hit&&litCast(z),'the rush grants its normal brief protection, never a second debit');
});

test('paper ears allow five ticks to correct the west walk, the sixth still costs exactly one hit',()=>{
 assertCovered(maskTrip(2),0,74);
 for(let delay=1;delay<=5;delay++)assertCovered(maskTrip(2,{delay}),0,74);
 const {j,z}=maskTrip(2,{delay:6});
 assert.ok(z.hit);
 assert.equal(j.s.p.hp,53);
});

test('phase two throws a true shadow from each opposite hood, an echo far away does not drive the traveller out',()=>{
 for(const side of [0,1]){
  const {j,z}=hoodTrip(side,323);
  assert.ok(j.s.fight.strokes.some(q=>q.kind==='echo'&&dist(q,j.s.p)>7));
  assert.equal(z.juryLamp,1-side);
  assert.deepEqual(jurySource(z),local('Judges',juryLights[1-side]));
  assert.match(juryHint(j.s),/遮光/);
  for(let i=323;i<440;i++)j.step({});
  assertCovered({j,z},side,68);
  assert.equal(tribunalBeat(j.s).activeLine,z);
 }
});

test('walking out during the lit hold hurts once after resuming either cast, staying put in shadow does not',()=>{
 for(const side of [0,1])for(const {j} of [maskTrip(side),hoodTrip(side,440)]){
  const cp=checkpoint(j.s);
  for(const y of [0,1]){
   const g=replayTheater(cp),s=g.s,z=s.fight.strokes.find(q=>q.kind==='judgment');
   for(let i=0;i<28;i++)g.step({x:0,y});
   assert.equal(s.p.hp,j.s.p.hp-y*21);
   assert.equal(z.hit,!!y);
   if(z.juryLamp!=null)assert.equal(!!tribunalBeat(s).activeLine,!y);
   assert.ok(validCheckpoint(checkpoint(s)));
  }
 }
});

// A current playthrough exercises the same walks, but cannot certify a 223 save.
const oldIntro='223-qa-Judges-intro';
test('223 original intro restores before the first judgment',juryArchiveOptions(oldIntro),()=>{
 const old=juryArchive(oldIntro);
 assert.equal(old.s.id,'Judges');
 assert.ok(validCheckpoint(checkpoint(old.s)));
 old.press('skip');
 for(let n=0;n<620&&!old.s.fight;n++)old.step({});
 assert.equal(old.s.fight?.key,'undertowJudges');
});

const oldLamp='225-judge-lamp-1';
test('225 legacy projections resume without masks',juryArchiveOptions(oldLamp),()=>{
 const old=juryArchive(oldLamp),s=old.s,z=s.fight.strokes.find(litCast);
 assert.equal(s.fight.juryMasks,undefined);
 assert.equal(juryLightMap(z,s.p).shade.length,0);
 for(let i=0;i<107;i++)old.step({});
 assert.equal(s.p.hp,68);
 assert.equal(tribunalBeat(s).activeLine,z);
 old.step({});
 assert.equal(s.p.hp,47);
 assert.ok(!litCast(z)&&!tribunalBeat(s).activeLine);
});

const oldProjectiles='247-old-Judges-first-projectiles-native';
test('247 native projectiles keep their echo without masks',juryArchiveOptions(oldProjectiles),()=>{
 const native=juryArchive(oldProjectiles);
 assert.equal(native.s.fight.juryMasks,undefined);
 assert.ok(native.s.fight.strokes.some(q=>q.kind==='echo'));
});

test('mismatched casts are rejected before play',()=>{
 for(const {j} of [maskTrip(),hoodTrip()]){
  for(const mutate of [
   (b,z)=>delete z.juryMask,(b,z)=>delete b.juryMasks,
   (b,z)=>z.juryLamp='length',(b,z)=>z.x+=.04,(b,z)=>z.juryMask=2,
   (b,z)=>z.kind='echo',
  ]){
   const state=structuredClone(j.s),b=state.fight;
   mutate(b,b.strokes.find(litCast));
   assert.equal(validCheckpoint(checkpoint(state)),false);
  }
 }
});
