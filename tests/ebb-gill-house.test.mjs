import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {areas,dist,ahead,inside,tideLand,clear} from '../src/game/land.js';
import {lots,within} from '../src/game/terrain.js';
import {gradePlan,gradeProfile} from '../src/game/ebb/graded-path.js';
import {rookByway} from '../src/game/ebb/rook-bastion-way.js';
import {crossings,islands,creeks} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {wheelAt} from '../src/game/ebb/gillwheel-set.js';
import {gillraceWork} from '../src/game/ebb/gillrace-print.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {drainWalk} from './ebb-rook-bastion-replay.mjs';
import {walkTheater,replayTheater} from './ebb-theater-replay.mjs';
import {gillHouseCheckpoint,gillHouseReplay} from './ebb-gill-house-replay.mjs';

const {show,named,point,bounds}=await actorStage();
const a=areas.Gills,o=islands.Gills;
const step=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const account=s=>[s.cash,s.stats.coins,s.stats.fights,s.stats.kills,s.p.hp,s.p.openRoutes,
 s.tide.ledger,s.tide.arc.readings,s.tide.arc.workshops];
function mesh(...roots){
 const q=clearanceMesh(),p=new Vector3();
 for(const root of roots)root.traverseVisible(m=>{
  if(!m.isMesh)return;
  const pos=m.geometry.attributes.position,idx=m.geometry.index;
  for(let i=0;i<(idx?.count||pos.count);i+=3){
   q.add([0,1,2].map(k=>p.fromBufferAttribute(pos,idx?idx.getX(i+k):i+k).applyMatrix4(m.matrixWorld).toArray()));
  }
 });
 return q;
}

test('the intake keeps both old collision feet and exposes every usable bit of the fighting floor',()=>{
 show(gillHouseReplay('read').s);
 const deck=mesh(named('GillCaulk')),room=mesh(named('GillHouse'),named('GillOutfall'));
 assert.equal(named('GillCaulk').material.uniforms.printGain.value,0);
 assert.ok(deck.heights(gillraceWork.x,gillraceWork.y).some(h=>Math.abs(h)<.01));
 assert.ok(bounds('GillHood').bottom<ebbEstuarySurface&&bounds('GillHood').top>4);
 for(let x=220;x<242;x+=.092)for(let y=95;y<119;y+=.092){
  if(!inside(a,{x,y},.015))continue;
  assert.ok(deck.heights(x,y).some(h=>Math.abs(h)<.011),'no surface under foot at '+[x,y]);
  if(clear({x,y},.014,o.id))assert.ok(room.heights(x,y).every(h=>h<.058),'raised curb '+[x,y]);
 }
 for(const wall of a.walls){
  const name=wall.x<o.x?'GillSaddle':'GillSocket';
  const s=mesh(named(name));
  assert.ok(bounds(name).top<1.48);
  for(let i=0;i<37;i++){
   const t=2*Math.PI*i/37,h=ahead(wall,t,wall.r*.91),q=ahead(wall,t,wall.r+.009);
   assert.ok(s.heights(h.x,h.y).some(z=>z>.083),'missing seat at '+[h.x,h.y]);
   assert.ok(s.heights(q.x,q.y).every(z=>z<.04),'hidden projection at '+[q.x,q.y]);
  }
 }
});

test('the old drum drain and the graded landings keep their signed clearance, including the northwest elbow',()=>{
 show(gillHouseReplay('outfall').s);
 const hood=mesh(named('GillHood'),named('GillBlower'),named('GillOutfall'));
 const lot=lots.find(q=>q.outline===rookByway.outline);
 let neck=0;
 for(let x=222;x<233;x+=.042)for(let y=93;y<98;y+=.042){
  if(!within(lot,x,y,.016))continue;
  if(x>228.2&&x<231&&y>95.4&&y<96.76)neck++;
  assert.ok(hood.heights(x,y).every(h=>h<.023),'blocked drain '+[x,y]);
 }
 assert.ok(neck>200);
 for(const {path} of creeks.Gills){
  const g=gradePlan(path);if(!g)continue;
  const [l,r,b,t]=g.bounds;
  for(let x=Math.max(l,219);x<Math.min(248,r);x+=.128)for(let y=Math.max(b,93);y<Math.min(127,t);y+=.128){
   const q=gradeProfile(g,x,y);
   if(q.edge<.044)continue;
   assert.ok(hood.heights(x,y).every(h=>h<q.floor+.047),path.slug+' encroachment '+[x,y]);
  }
 }
 const j=gillHouseReplay('neck'),before=structuredClone(account(j.s));
 assert.ok(dist(j.s.p,o)>5.942&&!j.s.fight&&!j.s.tide.ledger[o.key]);
 step(j,155);
 walkTheater(j,drainWalk.toReversed());
 assert.equal(j.s.id,'Bells');
 assert.deepEqual(account(j.s),before);
 assert.ok(validCheckpoint(checkpoint(j.s)));
});

test('the keel bank turns on a single joint, admits both full-width shoulders and keeps the old return',()=>{
 show(gillHouseReplay('bank').s);
 const q=mesh(named('GillOutfall')),way=crossings.KeelboneToGills;
 for(let i=1;i<way.points.length;i++){
  const [u,v]=way.points[i-1],[x,y]=way.points[i],yaw=Math.atan2(y-v,x-u);
  for(let k=0;k<=180;k++)for(const side of [-1,0,1]){
   const d=(way.width*.5-.382)*side;
   const r=u+(x-u)*k/180-Math.sin(yaw)*d,t=v+(y-v)*k/180+Math.cos(yaw)*d;
   const height=Math.max(...q.heights(r,t));
   assert.ok(height>-.021&&height<.024,'sliver at scarf '+[r,t,height]);
  }
 }
 const j=gillHouseReplay('bank'),before=structuredClone(account(j.s));
 walkTheater(j,[[263.28,101.45]]);
 assert.equal(j.s.id,'Keelbone');
 const home=replayTheater(checkpoint(j.s));
 walkTheater(home,[[252.831,104.777],[240.61,105.47]]);
 assert.equal(home.s.id,o.id);
 assert.deepEqual(account(home.s),before);
 assert.ok(!home.s.fight&&validCheckpoint(checkpoint(home.s)));
});

function pin(a,b){
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.0001,'separated crank pin');
}
function attitude(){
 return [named('GillworksRotor171').rotation.z,named('GillCam').rotation.z,
  named('GillHide').scale.x,point('WellFish1'),point('WellTail1'),named('WellTail1').rotation.y];
}
test('the old sealed float alone drives the bearing. A reload and reduced motion clear all previous movement',()=>{
 for(const [tag,reduced,running] of [['shaft',false,true],['idle',false,false],['shaft',true,false],['shaft',false,true]]){
  const j=gillHouseReplay(tag),s=j.s,record=checkpoint(s);
  const draw=()=>{
   show(s,reduced,390/844);
   const old=wheelAt(s,s.now,reduced);
   assert.equal(old.live,tag==='shaft');
   assert.equal(old.speed,running?.467:0);
   assert.equal(named('GillCam').rotation.z,old.angle);
   assert.equal(named('GillworksRotor171').rotation.z,old.angle);
   pin(point('GillCam',.426),point('GillLink',2.686));
   pin(point('GillSlider'),point('GillLink'));
   pin(point('GillSlider'),point('GillHide',1));
   if(!running)for(let i=0;i<3;i++)assert.ok(!named('GillBreath'+i));
   return attitude();
  };
  const pose=draw();
  assert.deepEqual(checkpoint(s).state,record.state);
  step(j,210);
  if(running)assert.notDeepEqual(draw(),pose);
  else assert.deepEqual(draw(),pose);
  show(replayTheater(record).s,reduced);
  assert.deepEqual(attitude(),pose);
 }
 show(gillHouseReplay('neck').s);
 assert.ok(!named('GillBlower')&&!named('GillworksRotor171'));
});

test('each fish surfaces once per revolution and the whole shoal stays under open water, clear of combat',()=>{
 const j=gillHouseReplay('well'),s=j.s,before=structuredClone(account(s));
 show(s);
 const pool=mesh(named('GillWater')),hood=mesh(named('GillHood'),named('GillRunner'));
 const level=bounds('GillWater').top;
 assert.ok(level<-.41&&level>ebbEstuarySurface);
 const breathed=[0,0,0],above=[false,false,false],p=new Vector3();
 for(let k=0;k<2*Math.PI/.467*120;k+=18){
  show(s);
  const gears=mesh(named('GillCrank'));
  for(let i=0;i<3;i++){
   const fish=named('WellFish'+i),high=!!named('GillBreath'+i);
   if(high&&!above[i])breathed[i]++;
   above[i]=high;
   const shine=named('GillWater').material.uniforms.gillBodies.value[i];
   assert.equal(fish.position.x,shine.x);
   assert.equal(fish.position.z,shine.y);
   fish.traverseVisible(m=>{
    if(!m.isMesh)return;
    const q=m.geometry.attributes.position;
    for(let k=0;k<q.count;k++){
     p.fromBufferAttribute(q,k).applyMatrix4(m.matrixWorld);
     assert.ok(!inside(a,{x:p.x,y:p.z},0),'fish on the deck');
     assert.ok(pool.heights(p.x,p.z).length,'fish beyond the well');
     for(const face of [hood,gears])assert.ok(face.heights(p.x,p.z).every(h=>h<p.y),'fish crossed a caisson');
    }
   });
  }
  step(j,18);
 }
 assert.deepEqual(breathed,[1,1,1]);
 assert.deepEqual(account(s),before);
 assert.ok(validCheckpoint(checkpoint(s)));
 for(const [x,y] of [[219.87,115.43],[222.43,117.67],[224.61,119.8]]){
  assert.equal(tideLand.support({x,y},.377,{floor:0}),false);
 }
});

test('a committed bite, wall-limited foam and a historical pre-cap attack never acquire decorative targets',()=>{
 const j=gillHouseReplay('entry'),wall=gillHouseReplay('wall'),old=gillHouseReplay('legacy');
 const foam=s=>s.fight.strokes.find(q=>q.kind==='foam');
 const fight=s=>{
  show(s);
  assert.ok(!named('GillShoal')&&!named('GillPaper'));
  assert.equal(named('GillWater').material.uniforms.slipAir.value.z,1);
 };
 show(gillHouseReplay('well',303).s);
 assert.ok(named('GillBreath0'));
 step(j,62);fight(j.s);assert.equal(foam(j.s).reach,0);
 step(j,152);fight(j.s);assert.equal(j.s.p.hp,101);
 step(j,65);assert.equal(j.s.p.hp,88);
 fight(wall.s);
 const attack=wall.s.enemies.find(q=>q.model==='GlowShark').attack;
 assert.ok(attack.locked&&attack.reach<1.7);
 step(wall,85);fight(wall.s);
 assert.ok(Math.abs(foam(wall.s).reach-attack.reach)<.001);
 fight(old.s);
 assert.ok(foam(old.s).reach>8&&foam(old.s).wakeCap==null);
 assert.ok(validCheckpoint(checkpoint(old.s)));
});

test('only the actual unread letter leaves the socket, independent of the repair and the shoal',()=>{
 for(const tag of ['dry','won','letter','read','entry','neck','letter']){
  const j=gillHouseReplay(tag),s=j.s;
  show(s);
  assert.equal(!!named('GillPaper'),['dry','won','letter'].includes(tag));
  if(tag!=='letter')continue;
  const q=letter(o.id),ink=mesh(named('GillPaper'));
  assert.deepEqual(deepSignal(s)?.pos,q);
  assert.ok(ink.heights(q.x,q.y).length);
  j.press('interact');assert.equal(s.panel?.type,'talk');j.press('accept');step(j,14);
  show(s);
  assert.ok(!named('GillPaper')&&named('GillSocket'));
  assert.equal(s.tide.arc.readings.filter(id=>id===o.id).length,1);
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});
