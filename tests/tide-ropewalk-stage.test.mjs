import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../src/vendor/three.min.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {ropewalkReplay} from './tide-ropewalk-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {turningWellReplay,atWellMark} from './turning-well-replay.mjs';
import {voyage} from './tidal-pilot.mjs';
import {checkpoint} from '../src/game/tide/record.js';
import {tideLand} from '../src/game/land.js';
import {plat,within} from '../src/game/terrain.js';
import {section,freightRoad} from '../src/game/tide/town-layout.js';
import {ropeLane,ropeRise} from '../src/game/tide/ropewalk-way.js';

const {show,named,bounds}=await actorStage();
const north='RopewalkNorthMat',south='RopewalkSouthMat',street='Street · '+ropeLane.name;
function fabric(){
 return [bounds(north).bottom,bounds(south).bottom];
}
test('one real lift parts the two screens in sequence; a reload, reduced motion and a classic return do not replay the lift',()=>{
 const hem={},saved={};
 ropewalkReplay((key,s)=>{
  if(key==='shutSouth'||key==='part'||key==='loft')saved[key]=checkpoint(s);
  show(s);
  hem[key]=fabric();
  if(key==='part'){
   show(s,true,390/844);assert.ok(fabric().every(y=>y>2.54));
   show(s);assert.deepEqual(fabric(),hem[key]);
  }
 });
 assert.ok(hem.shutNorth.every(y=>y<-.18));
 assert.ok(hem.part[0]>hem.shutNorth[0]+.1&&hem.part[1]<-.18);
 assert.ok(hem.gather[0]>2.28&&hem.gather[1]<2);
 assert.ok(hem.openNorth.every(y=>y>2.54));
 show(replayTheater(saved.part).s);assert.deepEqual(fabric(),hem.openNorth);
 const frame=named(north),walk=named(street),profile=walk.geometry.attributes.position.array;
 show(replayTheater(saved.shutSouth).s);
 assert.deepEqual(fabric(),hem.shutNorth);
 assert.ok(!named(street));
 const rack=named('RopewalkRack');
 assert.equal(rack.material,walk.material);
 assert.deepEqual(rack.geometry.attributes.position.array,profile);
 show(voyage({seed:214,style:'arc',letter:true,bypass:true,stop:'reed'}).j.s);
 assert.ok(!named(north)&&!named(street)&&!named('RopewalkRack'));
 const low=atWellMark(turningWellReplay('freight'),'freight');
 show(low.s);assert.equal(named(north),frame);assert.equal(named(street),walk);
 assert.deepEqual(fabric(),hem.openNorth);
 assert.equal(walk.material.uniforms.peel.value,low.s.p.floor);
 show(replayTheater(saved.loft).s);assert.equal(walk.material.uniforms.peel.value,0);
});

function measured(key){
 const m=named(key),p=m.geometry.attributes.position,index=m.geometry.index;
 const v=new T.Vector3(),out=clearanceMesh();
 for(let i=0;i<(index?.count??p.count);i+=3){
  out.add([i,i+1,i+2].map(k=>v.fromBufferAttribute(p,index?index.getX(k):k).applyMatrix4(m.matrixWorld).toArray()));
 }
 return out;
}

test('the workshop, rack edges and gathered panels leave an unbroken walk above the original freight canal',()=>{
 const lot=plat(ropeLane),run=ropewalkReplay();
 for(const key of ['shutNorth','loft']){
  const {s}=atWellMark(run,key),p=s.p;
  show(s);
  const meshes=[p.reeved?street:'RopewalkRack','RopewalkCauseway','RopewalkShoes',
   'RopewalkBerths','RopewalkPlaiter','RopewalkFalls',north,south].map(measured);
  let walking=0,canal=0;
  for(let x=-23.3;x< -14.2;x+=.078)for(let y=25.25;y<43.47;y+=.085){
   const f=section(freightRoad,x,y),inside=p.reeved&&within(lot,x,y,p.r);
   const q={x,y},foot={bridge:p.bridge,reeved:p.reeved,floor:inside?ropeRise(y):0};
   const ok=tideLand.support(q,p.r,foot);
   if(!ok&&!inside&&f.edge<0)continue;
   const heights=meshes.flatMap(m=>m.heights(x,y));
   if(f.edge>.008){
    assert.ok(!heights.some(h=>h>f.floor+.065&&h<f.floor+2.45),JSON.stringify({x,y,f,heights}));
    canal++;
   }
   if(inside){
    assert.ok(ok);assert.ok(Math.abs(q.floor-ropeRise(y))<.001);
    const deck=meshes[0].heights(x,y),lip=meshes[1].heights(x,y);
    assert.ok(deck.some(h=>Math.abs(h+.036-q.floor)<.001)||lip.some(h=>Math.abs(h-q.floor)<.041));
    walking++;
   }
   if(ok)assert.ok(!heights.some(h=>h>q.floor+.093&&h<q.floor+2.376),JSON.stringify({x,y,heights}));
  }
  assert.ok(canal>4400,canal);
  assert.ok(p.reeved?walking>4300:walking===0,walking);
 }
});
