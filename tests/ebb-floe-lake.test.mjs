import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../src/vendor/three.min.js';
import {clear,tideLand} from '../src/game/land.js';
import {byway} from '../src/game/tide/ground.js';
import {lots,within} from '../src/game/terrain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands,crossings,roadAllowed,finished} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {floeLight,windows,footOnPlate,floeCaption} from '../src/game/ebb/floe-street.js';
import {floeSpans} from '../src/game/ebb/floe-road.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {floeReplay,floeTape} from './ebb-floe-replay.mjs';
import {catchReplay} from './ebb-catch-replay.mjs';

const o=islands.Float,note=letter(o.id),weir=crossings.BehindIceWeir;
const {named,show,bounds}=await actorStage();
const near=(a,b,d=1e-5)=>assert.ok(Math.abs(a-b)<d,a+' / '+b);
const restore=s=>{const q=checkpoint(s);assert.ok(validCheckpoint(q));return replayTheater(q);};

test('the original west approach can briefly light the eighth window before the fight, without taking the slip',()=>{
 const j=catchReplay('ice'),s=j.s;
 assert.equal(s.id,'Float');
 const {cash}=s;
 assert.equal(floeLight(s,note).light,1);
 show(s);assert.ok(named('FloeLitPressure')&&!named('FloeFoldedLetter'));
 j.press('interact');assert.ok(!s.panel&&!s.fight);
 assert.ok(!finished(s,'Float')&&!roadAllowed(s,weir));
 assert.equal(s.cash,cash);assert.deepEqual(s.tide.arc.readings,[]);
 walkTheater(j,[[295.23,64.554]]);
 const west=restore(s).s;
 show(west);
 assert.equal(floeLight(west,note).light,0);
 assert.ok(!named('FloeLitPressure')&&!named('FloeFoldedLetter'));
});

test('the unbroken eye path through ice reaches seven lit panes and one switched pane at a different depth',()=>{
 for(const [ratio,reduced] of [[390/844,true],[16/9,false]]){
  const s=floeReplay('centre').s;
  show(s,reduced,ratio);
  const top=named('FloeGlass'),street=named('FloeDrownedStreet'),m=street.material;
  assert.ok(top.material.transparent&&top.material.depthWrite);
  assert.equal(top.material.side,T.FrontSide);
  near(bounds(top.name).top,.002);near(bounds(top.name).bottom,.002);
  assert.ok(bounds(street.name).top<0&&bounds(street.name).bottom<-.97);
  const {uv,position:p}=street.geometry.attributes;
  const panes=[];
  for(let i=0;i<uv.count;i+=3){
   const glow=1-uv.getY(i);
   if(glow<.45)continue;
   for(let k=0;k<3;k++){
    const h=p.getY(i+k);assert.ok(h<-.28&&h>-1.03);
   }
   const x=p.getX(i),y=p.getZ(i);
   const index=windows.findIndex(([u,v])=>Math.hypot(u-x,v-y)<1.259);
   assert.ok(index!==-1);
   assert.equal(glow>.863,index===0);
   panes.push(index);
  }
  assert.equal(panes.length,16);
  assert.deepEqual([...new Set(panes)],[0,1,2,3,4,5,6,7]);
  assert.equal(m.uniforms.floeState,top.material.uniforms.floeState);
  assert.equal(m.uniforms.floeState.value.z,0);
  const start=floeReplay('start',110).s;
  show(start,reduced,ratio);
  assert.equal(m.uniforms.floeState.value.z,1);
  assert.ok(!named('FloeLitPressure')&&!named('FloeFoldedLetter'));
 }
});

test('weight on the cracked plate is temporary, collecting the original slip keeps the same lamp lit after leaving',()=>{
 const j=floeReplay('lane'),s=j.s;
 const tint=()=>{show(s);return named('FloeGlass').material.uniforms.floeState.value;};
 near(tint().x,0);
 let soft=0;
 const approach=[[note.x,note.y]];
 walkTheater(j,approach,s=>{
  const q=footOnPlate(s.p,note);if(q>0&&q<1)soft++;
 });
 assert.ok(soft>1);
 near(tint().x,1);near(tint().y,1);
 assert.equal(deepSignal(s)?.id,'letter');
 const original=restore(s);
 walkTheater(original,[[301.69,67.71]]);
 assert.equal(floeLight(original.s,note).light,0);
 const money=s.cash;
 j.press('interact');assert.ok(s.panel);j.press('#0');
 assert.equal(s.cash,money);assert.deepEqual(s.tide.arc.readings,['Float']);
 walkTheater(j,[[301.69,67.71]]);
 const back=restore(s);
 show(back.s,true,390/844);
 const v=named('FloeGlass').material.uniforms.floeState.value;
 near(v.x,1);near(v.y,0);
 assert.ok(!named('FloeFoldedLetter')&&!named('FloeLitPressure'));
 assert.ok(!roadAllowed(back.s,weir));
 show(original.s);
 near(v.x,0);assert.ok(named('FloeFoldedLetter'));
});

test('a prompt lifts as one touch region only if it covers a submerged paper pane',()=>{
 show(floeReplay('centre').s);
 const {uv,position:p}=named('FloeDrownedStreet').geometry.attributes;
 for(const [w,h,scale] of [[390,844,22],[1280,720,36]]){
  for(const [target,id] of [[o,'recall'],[note,'letter']]){
   const project=(q,z)=>({x:w*.5+(q.x-target.x)*scale,y:h*.61+((q.y-target.y)*.682-z*.731)*scale});
   const pos={x:w*.5,y:h*.61-2.397*scale};
   const overlap=q=>{
    for(let i=0;i<uv.count;i++)if(1-uv.getY(i)>.45){
     const a=project({x:o.x+p.getX(i),y:o.y+p.getZ(i)},p.getY(i));
     if(Math.abs(a.x-q.x)<123&&Math.abs(a.y-q.y)<27.99)return true;
    }
    return false;
   };
   const label=floeCaption(o,id,pos,project,154);
   // At a wide central stop there is already room beside the row.
   if(w===1280&&id==='recall'){
    assert.ok(!overlap(pos));assert.equal(label,pos);
    continue;
   }
   assert.ok(overlap(pos));
   assert.ok(!overlap(label)&&label.y<pos.y&&label.y>154);
   assert.equal(label.x,pos.x);
   assert.equal(floeCaption(o,id,label,project,154),label);
   assert.equal(floeCaption(o,'stall',pos,project,154),pos);
   assert.equal(floeCaption(o,id,pos,project,pos.y),pos);
  }
 }
});

test('two frozen seams match their bends, stop on the real bank and preserve every approach in both directions',()=>{
 const j=floeReplay('hub');
 playArcade(j,floeTape('hub','centre'));
 assert.ok(finished(j.s,'Crust')&&finished(j.s,'Float'));
 assert.ok(!finished(j.s,'Moraine')&&!finished(j.s,'Muzzle')&&!roadAllowed(j.s,weir));
 let walked=0;
 for(const [id,to] of [['CrustToFloat','Crust'],['MoraineToFloat','Moraine'],['FloatToMuzzle','Muzzle']]){
  const link=crossings[id];
  if(link.end==='Float'){
   const [first,last]=floeSpans(link);
   for(let k=0;k<=16;k++){
    const v=link.width*(k/16-.5);
    const a=first(1,v),b=last(1,v);
    for(let n=0;n<3;n++)near(a[n],b[n]);
    const [x,h,y]=last(0,v);
    const bank={x,y};
    near(h,-.026);
    assert.ok(clear(bank,.001,'Float'));
    assert.ok(!clear(bank,.22,'Float'));
   }
  }
  const path=link.street==='Float'?link.points:link.points.toReversed();
  const check=s=>{near(s.p.floor,0);assert.ok(!s.panel&&!s.fight);walked++;};
  walkTheater(j,path,check);assert.equal(j.s.id,to);
  assert.equal(restore(j.s).s.id,to);
  walkTheater(j,path.toReversed(),check);assert.equal(j.s.id,'Float');
 }
 assert.ok(walked>1730);
 assert.ok(!finished(j.s,'Moraine')&&!finished(j.s,'Muzzle')&&!roadAllowed(j.s,weir));
});

test('the rifts and torn rafters do not occupy a path, including an unreleased cable shortcut',t=>{
 show(floeReplay('centre').s);
 let seen=0;
 const rooms=['Float','Winder','Crust','Moraine','Muzzle','Keelbone'];
 for(const name of ['FloeWindwardBank','FloeHouse','FloePressureRidges','FloeUpperGable','FloeObstacles','FloeGlide','FloeBirchRunner']){
  const m=named(name),p=m.geometry.attributes.position;
  assert.ok(!m.geometry.index&&p.count>9);
  for(let i=0;i<p.count;i+=3){
   const [a,b,c]=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,i+k).applyMatrix4(m.matrixWorld));
   for(let j=0;j<=9;j++)for(let k=0;k<=9-j;k++){
    const h=(a.y*(9-j-k)+b.y*j+c.y*k)/9;if(h<.021)continue;
    seen++;
    const x=(a.x*(9-j-k)+b.x*j+c.x*k)/9,y=(a.z*(9-j-k)+b.z*j+c.z*k)/9;
    if(name==='FloeObstacles'){
     assert.ok(o.props.some(([u,v,r])=>Math.hypot(x-o.x-u,y-o.y-v)<=r+.001));continue;
    }
    const q={x,y};
    // tideLand.road covers the upper city only. Normal lower-town
    // roads have their own full-width test, even under the two mouths.
    if(rooms.some(id=>clear(q,.01,id))||tideLand.road(q,.001)||byway(q,.001,true,0x7fffffff)||
       gradeProfile(weir.winter,x,y).edge>0||lots.some(l=>within(l,x,y,.003)))
     assert.fail(name+' intersects the survey at '+[x,y,h]);
   }
  }
 }
 assert.ok(seen>90000);
 t.diagnostic(seen+' raised samples');
});
