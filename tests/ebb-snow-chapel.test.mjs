import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {Vector3} from '../src/vendor/three.min.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {crystalReplay} from './ebb-crystal-arrival.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {liveHearth} from '../src/game/ebb/ice-hearth-set.js';
import {netTension} from '../src/game/ebb/snow-chapel-veil.js';
import {crossings,finished,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {areas,dist,inside,lineDist} from '../src/game/land.js';

const fixture=JSON.parse(readFileSync(new URL('./ebb-ice-clasp75-fixture.json',import.meta.url),'utf8'));
const {show,named,point}=await actorStage();
function saved(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});
 j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
function apply(j,row){
 if(typeof row==='string'){j.press(row);return;}
 const [n,x,y,m]=row;
 for(let i=0;i<n;i++)j.step({x,y,light:!!(m&1),heavy:!!(m&2),guard:!!(m&4)});
}
function seeHearth(s){
 const p=liveHearth(s),{lamps}=show(s);
 const heat=named('ChapelNave').material.uniforms.snowHearth.value;
 const hot=named('SnowChapel').children.filter(q=>q.visible&&q.getObjectByName('SnowHearthEmber')?.visible);
 assert.equal(hot.length,p?.iceStep?1:0);
 assert.equal(heat[3],p?1:0);
 const sources=lamps.filter(q=>q.z===.711&&q.w===1.53);
 assert.equal(sources.length,p?1:0);
 if(p){
  assert.ok(dist(sources[0],p)<.001);
  assert.deepEqual(heat.slice(0,3),[p.x,p.y,p.r]);
  if(p.iceStep)assert.ok(dist(point('SnowHearthEmber'),p)<.001);
 }
 assert.ok(!named('SnowHearthGrate')&&!named('SnowHearthPlinth'));
 return p;
}
test('only one physical stove heats, then the exposed clasp returns the light to the first grate',()=>{
 const a=saved(fixture.preview);
 const original=seeHearth(a.s);
 assert.equal(original.iceStep,1);
 assert.ok(!named('IceFurnacePin75'));
 const j=saved(fixture.ready),next=seeHearth(j.s);
 assert.equal(next.iceStep,2);
 assert.ok(named('IceFurnacePin75')&&dist(original,next)>5);
 for(const row of fixture.anchor.tape.slice(0,fixture.anchor.beat))apply(j,row);
 const back=seeHearth(j.s);
 assert.ok(back.iceThawed&&dist(back,original)<.001);
 assert.ok(!named('IceFurnacePin75')&&named('IceFurnaceExposed75'));
 for(const row of fixture.anchor.tape.slice(fixture.anchor.beat))apply(j,row);
 assert.ok(seeHearth(j.s).rested);
 for(let i=0;i<120&&j.s.fight.strokes.includes(back);i++)j.step({});
 assert.equal(seeHearth(j.s),null);
 const late=saved(fixture.late);
 for(const row of fixture.lateTape)apply(late,row);
 const struck=seeHearth(late.s);
 assert.ok(struck.hit);
 for(let i=0;i<120&&late.s.fight.strokes.includes(struck);i++)late.step({});
 assert.equal(seeHearth(late.s),null);
});

const streets=['MuzzleToCrystal','SnowdriftToCrystal','CrystalToAirlock','RoofLanding'];
const routes=streets.map(key=>{
 const way=crossings[key],p=way.points.map(([x,y])=>({x,y}));
 return way.winter?pt=>gradeProfile(way.winter,pt.x,pt.y):pt=>({
  floor:0,edge:way.width*.5-Math.min(...p.slice(1).map((z,i)=>lineDist(pt,p[i],z)))
 });
});
function vertices(name,fn){
 const group=named(name);
 assert.ok(group,name);
 const v=new Vector3();
 group.traverse(node=>{
  if(!node.visible||!node.isMesh)return;
  const a=node.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(node.matrixWorld);
   fn({x:v.x,y:v.z},v.y);
  }
 });
}
function checkOutside(name){
 vertices(name,(p,h)=>{
  if(h>.22)for(const id of ['Crystal','Muzzle','Snowdrift'])assert.ok(!inside(areas[id],p,.005),name+' '+id);
  for(const [i,route] of routes.entries()){
   const {floor,edge}=route(p);
   if(edge>.006)assert.ok(h<=floor+.22,name+' '+streets[i]);
  }
 });
}
test('the net, eaves and ice ridges leave all four surveyed ways open, and each obstruction stays inside its old footprint',()=>{
 show(saved(fixture.ready).s);
 for(const key of ['ChapelFrame','ChapelGable','ChapelEmptyNet','SnowIntake_MuzzleToCrystal','SnowIntake_SnowdriftToCrystal'])checkOutside(key);
 const anchors=new Set();
 vertices('ChapelWinches',(p,h)=>{
  if(h<.128)return;
  const anchor=areas.Crystal.walls.find(q=>dist(p,q)<=q.r);
  assert.ok(anchor);anchors.add(anchor);
 });
 assert.equal(anchors.size,4);
 vertices('ChapelRoofCatch',(p,h)=>assert.ok(h<.22||!inside(areas.Crystal,p,.005)));
});
const veil=()=>named('ChapelEmptyNet').geometry.attributes.position.array.slice();
test('a pulling shoulder tightens only the lower mesh, and reduced motion releases it without moving the tell',()=>{
 const j=saved(fixture.preview),e=j.s.enemies.find(q=>q.model==='SnowBride');
 assert.ok(netTension(e)>.1);
 show(j.s,true);
 const rest=veil();
 show(j.s);
 const taut=veil();
 show(j.s);
 assert.deepEqual(veil(),taut);
 let change=0;
 for(let i=1;i<rest.length;i+=3){
  if(rest[i]>5.94)assert.equal(taut[i],rest[i]);
  change=Math.max(change,taut[i]-rest[i]);
 }
 assert.ok(change>.391);
 const p=point('SnowHearthEmber');
 show(j.s,true,390/844);
 assert.deepEqual(veil(),rest);
 assert.deepEqual(point('SnowHearthEmber'),p);
});

const archive=process.env.EAVES_FIXTURE;
const local={skip:!archive};
const loaded=name=>JSON.parse(readFileSync(resolve(archive,name),'utf8'));
function replay(mode,steps){
 const {tape,marks,source,seed}=crystalReplay(mode);
 const j=new Crossing(seed,loaded(source),{},{});
 j.resume();
 let head=0;
 for(const [key,fn] of Object.entries(steps)){
  assert.ok(marks[key]>=head,key);
  while(head<marks[key])apply(j,tape[head++]);
  fn(j.s);
 }
}
test('the shared northern sill stays low across the entire wolf tell and both walked corners, then the old west road restores the truss',local,()=>{
 function low(s){
  assert.equal(s.id,'Muzzle');
  show(s);
  assert.ok(named('ChapelNave')&&named('SnowIntake_MuzzleToCrystal'));
  assert.ok(!named('ChapelGable')&&!named('ChapelEmptyNet'));
  let top=0;
  vertices('ChapelFrame',(p,h)=>{
   if(p.x>=317.36&&p.x<=328.71&&p.y<119.84)top=Math.max(top,h);
  });
  assert.ok(top>.65&&top<.92);
 }
 const ready=loaded('235-Wolf-native-first-victory.json');
 for(const [n,x] of [[160,1],[200,.7]]){
  const j=saved(ready);
  apply(j,[n,x,1,0]);
  assert.ok(j.s.p.x>318&&j.s.p.y>111&&inside(areas.Muzzle,j.s.p));
  low(j.s);
 }
 const wolf=saved(loaded('235-Wolf-before-fight-legitimate.json'));
 apply(wolf,[360,.35,1,0]);
 assert.ok(wolf.s.fight&&wolf.s.enemies[0].attack);
 low(wolf.s);
 const j=saved(ready);
 apply(j,[245,.35,1,0]);
 show(j.s);
 assert.ok(named('ChapelGable')&&named('ChapelEmptyNet'));
 assert.equal(named('ChapelGable').material.uniforms.fade.value,1);
 low(wolf.s);
 show(saved(fixture.ready).s,true,390/844);
 assert.ok(named('ChapelEmptyNet'));
 assert.equal(named('ChapelGable').material.uniforms.fade.value,1);
});
test('wolf walk, mobile refuge, paired stoves and a skipped victory render settle into the same hanging net as the saved return',local,()=>{
 let raised,fallen;
 replay('wolf',{
  cut(s){assert.equal(s.p.floor,0);},
  aisle(s){
   show(s);
   raised=veil();
   assert.ok(named('ChapelRoofCatch')&&!named('ChapelEnvelope')&&!named('ChapelRoofTiles'));
  },
  warm(s){
   const heat=seeHearth(s);
   assert.ok(heat&&!heat.iceStep);
  },
  paired(s){assert.equal(seeHearth(s).iceStep,1);},
  pin(s){assert.equal(seeHearth(s).iceStep,2);},
  fallen(s){
   assert.ok(finished(s,'Crystal'));show(s);
   fallen=veil();
   assert.ok(named('ChapelEnvelope'));
   for(let i=0;i<fallen.length;i+=3){
    if(raised[i]<-1&&raised[i+1]>5.9)assert.ok(fallen[i+1]<2.79);
    if(raised[i]>1.61&&raised[i+1]>5.9)assert.equal(fallen[i+1],raised[i+1]);
   }
   assert.notDeepEqual(fallen,raised);
   checkOutside('ChapelEmptyNet');
  },
  home(s){assert.equal(s.id,'Muzzle');}
 });
 replay('return',{
  cut(s){assert.ok(s.p.floor<-.98);},
  aisle(s){show(s);assert.deepEqual(veil(),fallen);},
  note(s){show(s);assert.ok(named('ChapelEnvelope'));},
  taken(s){show(s);assert.ok(!named('ChapelEnvelope'));},
  reverse(s){assert.ok(s.p.floor<-.98);},
  home(s){assert.equal(s.id,'Snowdrift');}
 });
});
test('the salt entrance is reversible and a defeat cannot drop the net before a successful retry',local,()=>{
 replay('salt',{
  cut(s){assert.ok(s.p.floor<-.98);},
  aisle(s){assert.equal(s.id,'Crystal');},
  reverse(s){assert.ok(s.p.floor<-.98);},
  home(s){assert.equal(s.id,'Snowdrift');}
 });
 let before;
 replay('retry',{
  bride(s){show(s);before=veil();},
  'Crystal-lost'(s){assert.equal(s.p.hp,0);show(s);},
  'Crystal-retry'(s){show(s);assert.ok(s.p.hp>0);assert.deepEqual(veil(),before);},
  home(s){assert.ok(finished(s,'Crystal'));assert.equal(s.id,'Muzzle');}
 });
});
test('the split after the third cable walks both directions through the watch, and neither axle nor still endings show a roof',local,()=>{
 const open=s=>{
  assert.ok(roadAllowed(s,crossings.RoofLanding)&&!roadAllowed(s,crossings.AxleLanding));
  assert.equal(s.p.floor,0);
  show(s);
  assert.ok(named('ChapelRoofTiles')&&!named('ChapelRoofCatch'));
 };
 replay('roof',{
  openTimber:open,
  crossing(s){
   open(s);assert.ok(named('WatchHandoffWalkTread'));
   const q=crossings.WatchHandoffWalk.points.map(([x,y])=>({x,y}));
   vertices('ChapelRoofTiles',(p,h)=>{
    if(h<=-.011)return;
    assert.ok(!inside(areas.Crystal,p,.005)&&!inside(areas.DriftDeck,p,.005));
    const margin=Math.min(...q.slice(1).map((z,i)=>lineDist(p,q[i],z)));
    assert.ok(margin>=crossings.WatchHandoffWalk.width*.5-.008);
   });
  },
  sideWest(s){open(s);assert.ok(s.p.x<330);},
  sideEast(s){open(s);assert.ok(s.p.x>337.31);},
  openTiles:open,
  openRim:open,
  openInside(s){assert.equal(s.id,'Crystal');open(s);},
  returnRim:open,
  returnInside(s){assert.equal(s.id,'DriftDeck');}
 });
 for(const [name,result] of [['240-old-axle-mid-office-native.json','fast'],['239-Drift-still-after-note-native.json','still'],
  ['238-native-Drift-arrival-wide.json',undefined]]){
  const s=saved(loaded(name)).s;
  assert.equal(s.tide.arc.driftResult,result);
  assert.equal(roadAllowed(s,crossings.AxleLanding),result==='fast');
  assert.ok(!roadAllowed(s,crossings.RoofLanding));
  show(s);
  assert.ok(!named('ChapelRoofTiles'));
  if(named('ChapelFrame'))assert.ok(named('ChapelRoofCatch'));
 }
});
