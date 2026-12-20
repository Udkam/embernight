import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {Vector3} from '../src/vendor/three.min.js';
import {areas,inside,dist,lineDist} from '../src/game/land.js';
import {islands,creeks,finished,crossings} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface as sea} from '../src/game/ebb/depth.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {lampFoot} from '../src/game/ebb/fallen-sand.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {dustCheckpoint,dustReplay,dustTape} from './ebb-fallen-beach-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const o=islands.Dust,{show,named,point,bounds}=await actorStage();
const near=(a,b,t=1e-5)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);
const ink=()=>named('StarSand').material.uniforms;
const spot=([x,y])=>({x,y});
const reload=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return replayTheater(cp);};
function vertices(key,visit){
 const mesh=named(key),p=mesh.geometry.attributes.position,v=new Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
  visit({x:v.x,y:v.z,z:v.y});
 }
}

test('the first crossing from Sounding still triggers at the old door, clears two waves and leaves three open exits',()=>{
 const j=dustReplay('hub'),s=j.s;
 for(const [from,to] of [['hub','bend'],['bend','door']]){
  playArcade(j,dustTape(from,to));
  assert.ok(!s.fight&&!finished(s,o.id));
  assert.ok(dist(s.p,dustCheckpoint(to).state.p)<1e-4);
  show(s);near(ink().starShore.value.w,0);assert.ok(!named('StarSlitNote'));
 }
 assert.equal(s.id,'Dust');
 playArcade(j,dustTape('door','start'));
 assert.equal(s.fight.key,'undertowDust');assert.deepEqual(s.enemies.map(e=>e.model),['Comet','Lune']);
 playArcade(j,dustTape('start','second'));
 assert.deepEqual(s.enemies.map(e=>e.model),['Lens','Comet']);
 playArcade(j,dustTape('second','center'));
 assert.ok(finished(s,o.id)&&!s.fight);assert.equal(s.p.hp,110);
 assert.ok(!s.tide.arc.readings.includes(o.id));
 assert.equal(dustReplay('street').s.id,'Sounding');assert.equal(dustReplay('sight').s.id,'Sight');
 const north=dustReplay('neck');
 walkTheater(north,[crossings.DustToMoonpool.points[2]]);
 assert.equal(north.s.id,'Moonpool');
});

test('the wreck sinks into the inlet without a quay, raised lip, false obstruction or bridge overlap',()=>{
 const s=dustReplay('sight').s;show(s);
 assert.ok(named('DrownedShade'));
 const group=named('StarSand').parent;
 for(const k of ['MoonQuay','GiltArc','ReedFerry'])assert.equal(group.getObjectByName(k),undefined);
 assert.ok(bounds('StarSand').top<.009&&bounds('StarSand').bottom<sea);
 assert.ok(bounds('DrownedShade').bottom<sea&&bounds('DrownedShade').top<2.29);
 const legs=creeks.Dust.flatMap(({path})=>path.points.slice(1).map((v,i)=>[spot(path.points[i]),spot(v),path.width/2]));
 let wet=0,visible=0;
 vertices('DrownedShade',q=>{
  if(q.z<=sea){wet++;return;}
  assert.equal(inside(areas.Dust,q,0),false);
  for(const [a,b,r] of legs)assert.ok(lineDist(q,a,b)>r+.5);
  visible++;
 });
 assert.ok(wet>30&&visible>90);
 show(dustReplay('note').s);
 const walls=areas.Dust.walls;
 assert.equal(walls.length,3);
 for(const k of ['LampBallast','PinholeLamp'])vertices(k,q=>{
  assert.ok(walls.some(w=>dist(q,w)<w.r+.001));
 });
 for(const w of walls){
  let radius=0,high=0;
  vertices('LampBallast',q=>{if(dist(q,w)<w.r+.001){radius=Math.max(radius,dist(q,w));high=Math.max(high,q.z);}});
  assert.ok(radius>.75&&high>.724&&high<1.06);
 }
});

test('the cracked lamp follows the shoe due south and goes dark in the real ballast shadow',()=>{
 const j=dustReplay('center'),s=j.s;
 for(const name of ['won','center','note','shell']){
  const p=dustReplay(name).s;show(p,true,390/844);
  const q=lampFoot(o,p),{starShore,starLens}=ink();
  near(starShore.value.z,0);near(starShore.value.w,1);
  assert.ok(q.z+o.y>p.p.y+.21&&dist({x:o.x+q.x,y:o.y+q.z},p.p)<.65);
  near(starLens.value.z,q.x);near(starLens.value.w,q.z);
  // Extend the mesh's own bore: its intersection with the sand belongs
  // to the player, not to the note, arena centre or old survey marker.
  const a=point('PinholeLamp'),b=point('PinholeLamp',0,0,1),t=(a.z-.008)/(a.z-b.z);
  near(a.x+(b.x-a.x)*t,q.x+o.x);near(a.y+(b.y-a.y)*t,q.z+o.y);
 }
 walkTheater(j,[[o.x+4.95,o.y+8.02]]);show(s);near(ink().starShore.value.w,0);
 walkTheater(j,[[o.x+7.33,o.y+7.84]]);show(s);near(ink().starShore.value.w,1);
 show(dustReplay('turn').s);near(ink().starShore.value.w,0);
});

test('the star rubbing is on the authentic signal, leaves once, and never returns in an encore',()=>{
 const j=dustReplay('note'),s=j.s;
 show(s);assert.ok(named('StarSlitNote'));assert.ok(dist(s.p,letter(o.id))<.12);
 assert.equal(deepSignal(s).id,'letter');
 j.press('interact');assert.equal(s.panel.type,'talk');show(s);
 assert.ok(!named('StarSlitNote'));j.press('#0');
 const after=reload(s);
 assert.equal(after.s.tide.arc.readings.filter(id=>id===o.id).length,1);
 assert.notEqual(deepSignal(after.s)?.id,'letter');
 walkTheater(after,[[o.x,o.y]]);show(after.s);near(ink().starShore.value.w,1);
 after.press('interact');
 const again=after.s.panel.items.findIndex(q=>q.key==='encore');
 assert.ok(again>=0);after.press('#'+again);
 assert.equal(after.s.fight.key,'encoreDust');show(after.s);
 near(ink().starShore.value.w,0);assert.ok(!named('StarSlitNote'));
});

const legacy=process.env.EAVES_FIXTURE+'/220-pilot-Sight-won.json';
test('a 220 return through Sight keeps the original reading and can still follow the lamp',
 {skip:!existsSync(legacy)},()=>{
 const cp=JSON.parse(readFileSync(legacy,'utf8').replace(/^\uFEFF/,''));
 assert.ok(validCheckpoint(cp));
 const j=replayTheater(cp),s=j.s,q=letter(o.id);
 assert.ok(finished(s,o.id)&&s.tide.arc.readings.includes(o.id));
 walkTheater(j,[...crossings.DustToSight.points.slice().reverse(),[o.x,o.y],[q.x,q.y]]);
 show(s);assert.equal(s.id,'Dust');assert.ok(!s.fight&&!named('StarSlitNote'));
 assert.ok(!deepSignal(s));near(ink().starShore.value.w,1);
 assert.ok(validCheckpoint(checkpoint(s)));
});
