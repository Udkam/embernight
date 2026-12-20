import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {voyage} from './tidal-pilot.mjs';
import {turningWellReplay,atWellMark} from './turning-well-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {tideLand} from '../src/game/land.js';
import {byway,station} from '../src/game/tide/ground.js';
import {quays} from '../src/game/tide/paths.js';
import {freightRoad,section} from '../src/game/tide/town-layout.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const seed=214,bypass={seed,letter:true,style:'arc',bypass:true,route:'turn',stop:'reed'};
const old=voyage(bypass).j.s;
const upper=checkpoint(voyage({...bypass,journey:Crossing}).j.s);
const freight=turningWellReplay('freight');
const {show,named}=await actorStage();

test('walk the original first-tide bypass before the pier lesson, then approach the grove and return to the wharf',()=>{
 const entrance=replayTheater(upper);
 assert.ok(!entrance.s.tide.ledger.pier&&!entrance.s.p.keelRamp&&!entrance.s.p.freight);
 assert.equal(entrance.s.id,'Steps');
 const road=quays.Reed.points,turn=[[-11.32,29],[-17.15,29],[-22.58,22.32]];
 const level=s=>{assert.equal(s.p.floor,0);assert.ok(!s.panel&&!s.fight&&!s.cut);};
 walkTheater(entrance,road.slice(0,-1).reverse(),level);
 assert.equal(entrance.s.id,'Docks');
 const start=replayTheater(checkpoint(entrance.s));
 walkTheater(start,[...road,...turn.slice(0,-1)],level);
 assert.equal(start.s.id,'Steps');
 assert.equal(start.s.tide.route,null);
 walkTheater(start,turn.slice(-1),level);
 assert.equal(start.s.id,'Grove');
 assert.equal(start.s.tide.route,'rush');
 assert.ok(!start.s.p.freight);
 const back=replayTheater(checkpoint(start.s));
 walkTheater(back,[...turn.slice(0,-1).reverse(),...road.toReversed()],level);
 assert.equal(back.s.id,'Docks');
 assert.equal(back.s.tide.route,'rush');
 assert.ok(!back.s.tide.ledger.pier&&validCheckpoint(checkpoint(back.s)));
});

test('the same bridgehead has a locked freight stair and an open deck, then two real underpasses after the pipe',()=>{
 const shut=atWellMark(freight,'gateClosed'),q=shut.s.p;
 assert.ok(!q.freight&&q.x> -11.34&&q.floor===-3.6);
 const blocked={x:-11.82,y:29};
 assert.ok(!tideLand.support({...blocked},q.r,q));
 assert.ok(tideLand.support({...blocked},q.r,{...q,floor:0}));
 const low=atWellMark(freight,'freight');
 assert.ok(low.s.p.freight&&low.s.p.floor< -3.5);
 walkTheater(low,[[-15.95,38.41]]);
 assert.ok(low.s.p.floor< -3.31);
 const lower=checkpoint(low.s);
 assert.ok(validCheckpoint(lower));
 const high=replayTheater(upper);
 walkTheater(high,[[-15.95,38.41]]);
 assert.equal(high.s.p.floor,0);
 assert.ok(Math.hypot(high.s.p.x-low.s.p.x,high.s.p.y-low.s.p.y)<.231);
 const home=replayTheater(lower);
 show(home.s);
 assert.ok(named('RopewalkCauseway').material.uniforms.peel.value< -3.31);
 assert.equal(named('RopewalkBerths').material.uniforms.peel.value,0);
 walkTheater(home,freightRoad.points.slice(5));
 assert.equal(home.s.id,'Docks');assert.equal(home.s.p.floor,0);
 walkTheater(home,freightRoad.points.slice(0,-1).reverse(),(s,h)=>assert.ok(Math.abs(s.p.floor-h)<.17));
 assert.equal(home.s.p.floor,-3.6);
 assert.ok(validCheckpoint(checkpoint(home.s)));
 assert.equal(atWellMark(freight,'underAgain').s.p.floor,-3.6);
 show(high.s);assert.equal(named('RopewalkCauseway').material.uniforms.peel.value,0);
});

function measure(name){
 const obj=named(name),m=clearanceMesh(),u=new T.Vector3();
 assert.ok(obj,name);
 const pos=obj.geometry.attributes.position,index=obj.geometry.index;
 for(let i=0;i<(index?.count??pos.count);i+=3){
  const tri=[i,i+1,i+2].map(k=>u.fromBufferAttribute(pos,index?index.getX(k):k).applyMatrix4(obj.matrixWorld).toArray());
  m.add(tri);
 }
 return m;
}

test('baked stone, masonry, eaves and comb leave the width of Reed and both cargo arches usable',()=>{
 const {s}=replayTheater(upper),p=s.p;
 show(s);
 const meshes=['RopewalkCauseway','RopewalkShoes','RopewalkBerths','RopewalkPlaiter'].map(measure);
 let above=0,below=0,both=0;
 for(let x=-25.411;x< -9.46;x+=.146)for(let y=19.86;y<60.21;y+=.159){
  const q={x,y},f=section(freightRoad,x,y);
  const deep=f.edge>.038&&f.floor<-.118;
  const turn=x< -14.17&&station(q,.025,p)===0;
  const walk=turn||byway(q,.045)?.id==='Reed';
  if(!walk&&!deep)continue;
  const z=meshes.flatMap(m=>m.heights(x,y));
  if(deep){
   assert.ok(!z.some(h=>h>f.floor+.073&&h<f.floor+2.45),JSON.stringify({q,f,z}));
   below++;
  }
  if(!walk||!tideLand.support(q,p.r,p))continue;
  assert.ok(meshes[0].heights(x,y).some(h=>Math.abs(h)<.051),JSON.stringify({q,z}));
  assert.ok(!z.some(h=>h>.099&&h<2.368),JSON.stringify({q,z}));
  above++;if(deep)both++;
 }
 assert.ok(above>4300&&below>2300&&both>520,JSON.stringify({above,below,both}));
});

test('the window worker braces the comb while the feet stay down; the original nets, lamps and street return on reload',()=>{
 const j=replayTheater(upper);walkTheater(j,[[-17.04,38.42]]);
 const gone=q=>q.z===.94&&q.w===1.14&&q.y>25.21&&q.x< -16.9;
 const oldView=show(old);
 assert.ok(oldView.lamps.some(gone));
 const assets=['Houseboats_skin','Elbow_skin','PierReed_skin'];
 assert.ok(assets.every(k=>named(k)));
 const view=show(j.s);
 assert.ok(!view.lamps.some(gone)&&!assets.some(k=>named(k)));
 const east=named('RopewalkEasternWindows');
 assert.ok(east.geometry.index.count>0);
 const pos=east.geometry.attributes.position,index=east.geometry.index,v=new T.Vector3();
 for(let i=0;i<index.count;i+=7)assert.ok(v.fromBufferAttribute(pos,index.getX(i)).applyMatrix4(east.matrixWorld).x>0);
 const plaiter=named('RopewalkPlaiter'),stroke=()=>plaiter.geometry.attributes.position.array.slice();
 show(j.s,true);const rest=stroke();
 for(let n=0;n<47;n++)j.step({});
 show(j.s);const draw=stroke();
 let hand=0,foot=0;
 for(let i=0;i<rest.length;i+=3){
  const dx=Math.abs(draw[i]-rest[i]);
  if(rest[i+1]<.26)foot=Math.max(foot,dx);
  if(rest[i+1]>1.17&&rest[i+1]<1.36&&rest[i+2]>1.125)hand=Math.max(hand,dx);
 }
 assert.equal(foot,0);assert.ok(hand>.107,hand);
 show(j.s,true);assert.deepEqual(stroke(),rest);
 show(old);assert.ok(assets.every(k=>named(k))&&!named('RopewalkBerths')&&!named('RopewalkEasternWindows'));
 show(j.s);assert.equal(named('RopewalkPlaiter'),plaiter);assert.deepEqual(stroke(),draw);
});

test('the submerged backdrop remains below the canal from the cargo lane and the old warehouse keeps its material on a legacy return',()=>{
 const low=atWellMark(freight,'freight').s;
 const lip=()=>named('DockWorkQuarter104').children[0].material.uniforms.loadingLip.value;
 show(old);assert.equal(lip(),0);
 show(low);assert.equal(lip(),1);
 const reef=named('RopewalkWaterstone'),raw=reef.parent.getObjectByName('Silhouette_surface');
 const crest=o=>{
  const p=o.geometry.attributes.position,v=new T.Vector3();let top=-Infinity;
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);
   if(Math.abs(v.x+21.66)<.621&&Math.abs(v.z-40.273)<.621)top=Math.max(top,v.y);
  }
  return top;
 };
 assert.ok(!raw.visible&&crest(raw)>-.71);
 assert.ok(crest(reef)< -4.246&&crest(reef)> -4.4);
 assert.equal(reef.geometry.index,raw.geometry.index);
 show(old);assert.ok(raw.visible&&!named('RopewalkWaterstone'));
 assert.equal(lip(),0);
 show(low);assert.equal(named('RopewalkWaterstone'),reef);
 assert.equal(reef.geometry.index,raw.geometry.index);
});
