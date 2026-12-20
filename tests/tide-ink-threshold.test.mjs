import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {areas,move,dist,combatClear,tideLand,lineDist} from '../src/game/land.js';
import {inkThresholds,paintInkThresholds} from '../src/game/tide/ink-threshold.js';
import {vapor} from '../src/game/vapor.js';
import {inkThresholdReplay} from './tide-ink-threshold-replay.mjs';
import {inkReplay} from './tide-ink-wash-replay.mjs';
import {groveReplay} from './tide-grove-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';

const gap=(g,p)=>Math.min(...g.parts.map(q=>lineDist(p,q.a,q.b)));
const upper=()=>({room:'Grove',mode:'play'});
const pop=(s,frame=upper())=>{
 const ribbons=[];
 const used=paintInkThresholds(s,frame,areas[s.id],{ribbon(...points){ribbons.push(points);}});
 return {used,ribbons};
};

function inspect(s){
 const {id,p}=s,{r}=p,room=areas[id],gates=inkThresholds(s);
 assert.deepEqual(gates.map(g=>g.parts.map(q=>room.bounds.indexOf(q.edge))),id==='Grove'?
  [[1],[2,3],[4],[8,9]]:[[3,4,5],[6,7],[8,9],[9,10]]);
 // The old absent chapel is not a closed path. The two neighbouring Ink
 // exits share a polygon edge but remain separated by a rock shoulder.
 if(id==='Grove'){
  const [north,,east]=gates;
  assert.ok(north.parts[0].length>8.4&&north.parts[0].length<8.7);
  assert.ok(east.parts[0].length>4.13&&east.parts[0].length<4.39);
  assert.ok(gates.every(g=>gap(g,room.paths.find(q=>q.to==='Chapel').start)>9));
 }else{
  assert.ok(dist(gates[2].parts.at(-1).b,gates[3].parts[0].a)>1.87);
  assert.ok(gates[0].parts.reduce((n,q)=>n+q.length,0)>9);
 }
 const passed=new Set();
 let measured=0,climb=0;
 for(const [i,wall]of room.bounds.entries()){
  const {nx,ny,x,y}=wall,length=dist(wall,room.edge[(i+1)%room.edge.length]);
  for(let d=.11;d<length;d+=.138){
   const start={x:x+d*ny,y:y-d*nx};
   const free={x:start.x+(r+.281)*nx,y:start.y+(r+.281)*ny,
    r,floor:0,bridge:p.bridge,groveRoot:p.groveRoot};
   if(!combatClear(id,p,free))continue;
   const blocked={...free};
   const depth=q=>(q.x-start.x)*nx+(q.y-start.y)*ny;
   // A held stick can slide around a corner. Intersect the actual
   // swept path with the court edge rather than extending a facing ray.
   let hit;
   for(let n=0;n<22;n++){
    const before={...free};
    move(free,-nx*.055,-ny*.055,null,true);
    move(blocked,-nx*.055,-ny*.055,id,true);
    if(depth(before)>0&&depth(free)<=0){
     const t=depth(before)/(depth(before)-depth(free));
     hit={x:before.x+t*(free.x-before.x),y:before.y+t*(free.y-before.y)};
    }
   }
   assert.ok(depth(blocked)>=r-.001,'combat clip '+id+' '+i);
   if(depth(free)>=-.075)continue;
   const gate=gates.find(g=>gap(g,hit)<.023);
   assert.ok(gate,[id,i,hit.x,hit.y].join(' '));
   passed.add(gate);measured++;climb=Math.max(climb,free.floor);
  }
 }
 assert.ok(measured>125);assert.equal(passed.size,4);
 if(id==='Ink')assert.ok(climb>1.1,'the exposed high bank was not replaced with a flat approach');
 for(const {parts,rows}of gates){
  for(let i=1;i<parts.length;i++)assert.ok(dist(parts[i-1].b,parts[i].a)<.009);
  for(const row of rows){
   // The shadow is inside the edge. Reconstruct the centre of each
   // section from the two ends of the base and check the real height.
   const [x,y,h]=row[0],[u,v]=row[2],t=.081/(.248+.081);
   const point={x:x+(u-x)*t,y:y+(v-y)*t};
   let floor=0;if(tideLand.support(point,.011,p))floor=point.floor;
   assert.ok(Math.abs(h-floor-.031)<.013);
   assert.ok(row[5][2]<floor+.666);
  }
 }
}

test('Grove and Ink stop the same footsteps that would leave by all eight real gaps, including folded and raised banks',()=>{
 const checked=[];
 inkReplay('return',(k,s)=>{
  if(k==='shoal-shellRun-live'||k==='paper-paint'){inspect(s);checked.push(s.id);}
 });
 assert.deepEqual(checked,['Grove','Ink']);
});

test('the opening paper duel stops a held stick within one foot of each distinct exit',()=>{
 for(const [i,side]of ['east','cargo','reed','west'].entries()){
  const {j:{s}}=inkThresholdReplay(side);
  const gates=inkThresholds(s),nearest=gap(gates[i],s.p);
  assert.ok(Math.abs(nearest-s.p.r)<.022,[side,nearest].join(' '));
  assert.equal(s.p.floor,0);
  assert.ok(s.p.groveRoot&&s.p.hp>0);
  assert.equal(s.fight.key,'paper');
 }
});

test('on one real effect batch the cord stays quiet, disappears on victory and yields to the original route on legacy loads',async t=>{
 const actor=await actorStage(),scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,9,-9,.1,72),fx=vapor(scene);
 t.after(()=>fx.dispose());
 const draw=(s,quiet=false)=>{
  const p=s.p,frame={x:p.x,z:p.y,w:32,h:18,center:{x:p.x,z:p.y,w:32,depth:18},
   room:s.id,mode:'play',reduced:quiet,theta:0,phi:.823};
  camera.position.set(p.x,20,p.y+20);
  camera.lookAt(new T.Vector3(p.x,0,p.y));camera.updateMatrixWorld();
  fx.draw(s,s.played,frame,actor.show(s,quiet),camera);
  const batch=scene.children.find(o=>o.material.blending===T.NormalBlending&&o.geometry.attributes.position.count>2000);
  const g=batch.geometry,count=g.drawRange.count;
  assert.ok(count<g.attributes.position.count*.81);
  return {count,base:g.attributes.position.array.slice(0,count*3),tint:g.attributes.pigment.array.slice(0,count*4)};
 };
 const frames=[];
 const read=(k,s)=>{
  if(!['lead','shoal-result','paper-paint','hart-recall','hart-result'].includes(k))return;
  const frame={...upper(),room:s.id},record=pop(s,frame);
  if(k.endsWith('result')){
   assert.equal(record.ribbons.length,0);assert.deepEqual(inkThresholds(s),[]);
   assert.equal(draw(s).count,0);
  }else{
   const old={...s,tide:{...s.tide,chronicle:{...s.tide.chronicle,modern:false}}};
   assert.equal(pop(old,frame).used,false);
   assert.equal(pop(s,{...frame,room:'Hunt'}).ribbons.length,0);
   assert.equal(pop(s,{...frame,river:true}).ribbons.length,0);
   assert.equal(pop({...s,cut:{mode:'replay'}},frame).ribbons.length,0);
   assert.equal(pop(s,{...frame,reduced:true}).ribbons.length,record.ribbons.length);
   const n=record.ribbons.length*6;
   assert.ok(n>1200);
   const bright=draw(s),legacy=draw(old),quiet=draw(s,true);
   assert.ok(bright.count>=n&&legacy.count<n);
   assert.deepEqual(bright.base.slice(0,3*n),quiet.base.slice(0,3*n));
   assert.deepEqual(bright.tint.slice(0,4*n),quiet.tint.slice(0,4*n));
  }
  frames.push(k);
 };
 groveReplay('well',read);inkReplay('return',read);
 assert.deepEqual(frames,['lead','shoal-result','paper-paint','hart-recall','hart-result']);
});
