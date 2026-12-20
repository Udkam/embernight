import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {areas,tideLand,inside,dist,ahead} from '../src/game/land.js';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {reedFront,reedWidth} from '../src/game/ebb/carillon-reeds.js';
import {hallTone} from '../src/game/ebb/reed-hall-tone.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {reedHallReplay,reedHallCheckpoint} from './ebb-reed-hall-replay.mjs';
import {whaleBellReplay} from './ebb-whale-bell-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const {show,named,bounds,point}=await actorStage(),o=islands.Bells;
function walkSurface(root){
 const mesh=clearanceMesh(),p=new Vector3();
 root.traverse(m=>{
  if(!m.isMesh||!m.visible)return;
  const pos=m.geometry.attributes.position;
  for(let j=0;j<pos.count;j+=3){
   const tri=[0,1,2].map(i=>p.fromBufferAttribute(pos,j+i).applyMatrix4(m.matrixWorld).toArray());
   mesh.add(tri);
  }
 });
 return mesh;
}

test('the open chamber stands beyond the bank, its sounding lid covers both the old floor and gallery inset',()=>{
 const s=reedHallReplay('arrive').s;
 show(s);
 assert.equal(named('ThirteenthReed'),undefined);
 const mesh=walkSurface(named('ReedHall')),casework=bounds('SoundingChamber');
 assert.ok(casework.top>4&&casework.bottom<ebbEstuarySurface);
 for(let x=o.x-20;x<o.x+16;x+=.108)for(let y=o.y-17;y<o.y+17;y+=.108){
  const hits=mesh.heights(x,y);
  if(inside(areas.Bells,{x,y},.015)){
   assert.ok(hits.some(h=>Math.abs(h)<.012),'a hole through the lid '+[x,y]);
  }
  if(hits.some(h=>h>.079)){
   assert.ok(!tideLand.support({x,y},.06,{floor:0,openRoutes:0xffffff},null),
    'a projecting baffle in the walk '+[x,y]);
  }
 }
 for(const [i,{x,y,r}] of areas.Bells.walls.entries()){
  assert.ok(dist(point('Bellows'+i),{x,y})<.001);
  assert.ok(!tideLand.support({x,y},.39,s.p,null));
  const body=walkSurface(named('Bellows'+i));
  for(let k=0;k<31;k++){
   const touch=ahead({x,y},k*Math.PI*2/31,r*.91);
   assert.ok(body.heights(touch.x,touch.y).some(h=>h>.08),'missing colliding heel');
  }
 }
});

test('the two level exits and both sides of the Rulewalk knee have usable width for the return trip',()=>{
 show(reedHallReplay('throat').s);
 const shell=walkSurface(named('SoundingChamber'));
 for(const id of ['BellsToFiretrail','Rulewalk']){
  const path=crossings[id],deck=walkSurface(named('Soundboard_'+id));
  for(let i=1;i<path.points.length;i++){
   const [x,y]=path.points[i-1],[a,b]=path.points[i],d=Math.hypot(a-x,b-y);
   for(let t=.01;t<1;t+=.017)for(let k=.38-path.width*.5;k<=path.width*.5-.38;k+=.075){
    const u=x+(a-x)*t-(b-y)*k/d,v=y+(b-y)*t+(a-x)*k/d;
    const height=Math.max(...deck.heights(u,v));
    assert.ok(Math.abs(height)<.06,'a gap or lip at '+[id,u,v]);
    if(id==='Rulewalk'&&i===1)assert.equal(shell.heights(u,v).length,0,'step below the old bridge');
   }
  }
 }
 const [near,far]=crossings.Rulewalk.points;
 for(const y of [85,85.25,85.47]){
  const x=near[0]+(y-near[1])*(far[0]-near[0])/(far[1]-near[1]);
  for(const k of [-1,1]){
   assert.equal(shell.heights(x+2.25*k,y).length,0);
   assert.ok(shell.heights(x+2.34*k,y).some(h=>h<0),'exposed block at the wet lip');
  }
 }
 assert.equal(reedHallCheckpoint('return').state.id,'Bells');
 for(const id of ['Turret','MeasureHall','Pendula']){
  assert.equal(reedHallCheckpoint(id).state.id,id);
  const s=reedHallCheckpoint('from'+id).state;
  assert.equal(s.id,'Bells');
  assert.equal(s.p.floor,0);
  assert.ok(s.tide.arc.readings.includes('Bells')&&!s.fight);
 }
});

const findReed=s=>s.fight.strokes.find(z=>z.kind==='countertone');
function checkSeat(j,seat,r){
 const s=j.s,before=checkpoint(s),z=findReed(s);
 assert.equal(z.reedSeat,seat);assert.equal(z.r,r);
 show(s);const tone=hallTone(s);
 assert.equal(tone.seat,seat);assert.ok(tone.lift>.39);
 assert.ok(named('ListeningLeaf').rotation.x>0);
 for(const i of [0,1,2]){
  assert.equal(named('FreeReeds'+i).rotation.x<-.22,i===seat);
 }
 const socket=point('Bellows'+seat);
 const port=ahead(z,z.a+Math.PI,o.props[seat][2]+.225);
 if(seat===1){
  assert.ok(dist(socket,port)>1.9&&dist(socket,port)<1.96);
  const channel=walkSurface(named('InlaidWindChannel'));
  for(let i=0;i<=10;i++){
   const x=socket.x+(port.x-socket.x)*i/10,y=socket.y+(port.y-socket.y)*i/10;
   if(i>=2)assert.ok(Math.abs(Math.max(...channel.heights(x,y)))<.04,'air slot must stay flush');
  }
  assert.ok(tideLand.support({...port},s.p.r,s.p,s.fight));
 }else assert.ok(dist(socket,port)<.001);
 assert.ok(validCheckpoint(before));assert.deepEqual(checkpoint(s).state,before.state);
 const restored=replayTheater(before).s;
 assert.deepEqual(hallTone(restored),tone);
 show(restored,true,390/844);
 assert.equal(named('FreeReeds'+seat).rotation.z,0);
}
test('the upper note uses the historical offset inlet, and the lower duet drives only the bag',()=>{
 const upper=reedHallReplay('north',94);
 // The chamber also serves the old full-width duet with no introductory solo.
 checkSeat(upper,1,upper.s.fight.reedOpening?1.28:reedWidth);
 checkSeat(reedHallReplay('south',94),2,reedWidth);
});

test('an archived west note still drives the horn without a borrowed introductory stroke',
 {skip:!process.env.EAVES_FIXTURE},()=>{
  checkSeat(whaleBellReplay('oldReed',94),0,reedWidth);
 });

test('the reply reaches the chamber after a full sidestep, but returning too early consumes it on the player',
 {skip:!process.env.EAVES_FIXTURE},()=>{
 for(const turn of [173,228]){
  const j=whaleBellReplay('oldReed'),s=j.s,health=s.p.hp;
  const first=findReed(s),answer=s.fight.strokes.find(z=>z.verbStep===2);
  const home={x:s.p.x,y:s.p.y},stepOut=ahead(home,first.a+Math.PI*.5,3.83);
  let heard=false;
  for(let n=0;n<322;n++){
   const q=n<turn?stepOut:home,d=dist(q,s.p);
   j.step(d>.05?{x:(q.x-s.p.x)/d,y:(q.y-s.p.y)/d}:{});
   const tone=hallTone(s);
   if(answer.t>=answer.wind&&reedFront(answer)[0]>0)assert.equal(tone,null);
   if(!tone?.answer)continue;
   assert.equal(reedFront(answer)[0],0);
   assert.equal(answer.hit,false);
   if(!heard){
    show(s);assert.ok(named('ListeningLeaf').rotation.x<0);
    const copy=checkpoint(s);assert.ok(validCheckpoint(copy));
    assert.deepEqual(hallTone(replayTheater(copy).s),tone);
   }
   heard=true;
  }
  assert.equal(first.hit,false);assert.equal(answer.hit,turn===173);
  assert.equal(heard,turn===228);
  assert.equal(s.p.hp,health-(turn===173?13:0));
  show(s);assert.equal(named('ListeningLeaf').rotation.x,0);
 }
});

test('defeat, retry and withdrawing to the threshold do not award the paper or repeat a stale note',()=>{
 for(const result of ['again','settle']){
  const j=reedHallReplay('north',96),s=j.s;
  show(s);assert.ok(named('ListeningLeaf').rotation.x>0);
  for(let n=0;n<730&&!s.panel;n++)j.step({});
  assert.equal(s.panel?.type,'retry');
  const i=s.panel.items.findIndex(q=>q.key===result);
  assert.ok(i>=0);j.press('#'+i);
  for(let n=0;n<176;n++)j.step({});
  show(s);assert.equal(hallTone(s),null);
  assert.equal(named('ListeningLeaf').rotation.x,0);
  assert.equal(named('ThirteenthReed'),undefined);
  assert.equal(!!s.fight,result==='again');
  assert.equal(s.tide.arc.rallies.undertowBells.held,result==='settle');
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});

test('the real letter lights at the live pickup only until read; a return by the fire lane keeps it gone',()=>{
 const paper=reedHallReplay('paper').s;
 const site=letter(o.id);
 show(paper);assert.equal(deepSignal(paper)?.id,'letter');
 assert.equal(paper.tide.ledger[o.key],'won');
 const mesh=walkSurface(named('ThirteenthReed'));
 assert.ok(mesh.heights(site.x,site.y).some(q=>q>.05));
 const phase=()=>named('SoundingChamber').material.uniforms.reedStrike.value.w;
 const lit=phase();
 show(paper,true,390/844);
 assert.equal(phase(),0);assert.equal(named('ListeningLeaf').rotation.x,0);
 show(paper);assert.equal(phase(),lit);
 for(const k of ['taken','neck','return']){
  const s=reedHallReplay(k).s;
  assert.equal(s.tide.arc.readings.filter(r=>r===o.id).length,1);
  assert.notEqual(deepSignal(s)?.id,'letter');
  show(s);assert.equal(named('ThirteenthReed'),undefined);
 }
});
