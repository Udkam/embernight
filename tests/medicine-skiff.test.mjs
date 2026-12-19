import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {tideStage} from '../src/game/tide/stage.js';
import {skiffRail} from '../src/game/tide/pier-watch-stage.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {dist,tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint,validState} from '../src/game/tide/record.js';
import {skiffFloor,skiffSection,skiffReady} from '../src/game/tide/medicine-skiff.js';
import {timings} from '../src/game/tide/pressure.js';
import {buildMedicineSkiff,openSkiff} from '../src/game/tide/upper-procession.js';
import {trace} from '../src/game/tide/survey.js';
import {fromPier,medicineSkiffReplay,walkTo} from './medicine-skiff-replay.mjs';

const lip=[-5.95,44.55],basket=[-5.04,42.2],north=[-4.52,39.62],stair=[-7.66,39.29];
test('the real north rail opens across the ramp and leaves both lit ends in place',async()=>{
 const b=readFileSync(new URL('../src/game/tide/tide.glb',import.meta.url));
 const {scene:g}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const stage=tideStage(new T.Scene(),g,{material:()=>({uniforms:{peel:{},flash:{}}})});
 g.updateMatrixWorld(true);
 const south=stage.parts.South,gate=skiffRail(south),mesh=south.children[0];
 const rail=mesh.geometry;
 function hits(x,z){
   const {index,attributes:{position:p}}=mesh.geometry;
   const at=i=>new T.Vector3().fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
   let n=0;
   for(let j=0;j<(index?.count||p.count);j+=3){
    const a=at(j),b=at(j+1),c=at(j+2);
    if(Math.min(a.y,b.y,c.y)<.43||Math.max(a.y,b.y,c.y)>.502)continue;
    const cross=(u,v)=>(v.x-u.x)*(z-u.z)-(v.z-u.z)*(x-u.x);
    const d=[cross(a,b),cross(b,c),cross(c,a)];
    if(d.every(v=>v>=-.0001)||d.every(v=>v<=.0001))n++;
   }
   return n;
 }
 const across=()=>[-5.51,-5,-4.52,-4.09,-3.57].map(x=>hits(x,40.66));
 const closed=across();
 assert.ok(closed.every(n=>n>0));
 gate(fromPier('echo').j.s);
 assert.deepEqual(across(),[closed[0],0,0,0,closed[4]]);
 const cut=mesh.geometry;
 gate(fromPier('dock').j.s);
 assert.equal(mesh.geometry,rail);
 assert.deepEqual(across(),closed);
 gate(fromPier('echo').j.s);
 assert.equal(mesh.geometry,cut,'geometry is reused when the route reopens');
});
function start(){
 const {j}=fromPier('echo');
 for(const q of [[-5.44,47.17],lip])walkTo(j,...q);
 return j;
}

test('the shortcut cannot evade the first fight or open before the practice counterweight seats',()=>{
 const {j}=fromPier('dock'),s=j.s;
 for(let n=0;n<210&&!s.fight;n++)j.step({x:-.43,y:-.9});
 assert.equal(s.fight?.key,'pier');assert.ok(!s.p.skiff);
 for(let n=0;n<145;n++)j.step({x:-.15,y:-.98});
 assert.ok(s.fight&&s.p.y>=46);
 const closed=fromPier('quay').j;
 for(const q of [[-5.46,52.12],[-5.51,47.45],lip])walkTo(closed,...q);
 for(let i=0;i<85;i++){
  const p=closed.s.p,d=dist(p,{x:basket[0],y:basket[1]});
  closed.step({x:(basket[0]-p.x)/d,y:(basket[1]-p.y)/d});
  assert.equal(p.floor,0);
 }
 assert.equal(closed.s.id,'Docks');assert.ok(closed.s.p.y>42.4);
 for(const q of [[-1.28,42.88],[-1.48,39.54],stair])walkTo(closed,...q);
 assert.equal(closed.s.id,'Steps','original bridge still available');
 const run=fromPier('brake').j,view=run.s;
 run.press('guard');
 while(view.tide.pressure){
  const n=view.tide.pressure.tick;
  assert.equal(openSkiff(view,true),0);
  assert.equal(skiffReady(view),false);
  if(n<=timings.land)assert.equal(openSkiff(view,false),0);
  if(n===318)assert.ok(openSkiff(view,false)>.47&&openSkiff(view,false)<.55);
  run.step({});
 }
 assert.equal(view.tide.drop,'return');assert.ok(view.p.skiff);
 assert.equal(openSkiff(view,true),1);
 assert.equal(openSkiff(view,false),1);
});

test('a failed nonlethal practice still releases the skiff, leaving the story choice intact',()=>{
 const {j}=fromPier('brake'),s=j.s;
 // A hit pauses the world, including the winch, for several input ticks.
 for(let k=0;k<230&&s.tide.pressure;k++)j.step({});
 assert.equal(s.tide.drop,'hit');assert.ok(s.p.hp>0);
 assert.ok(skiffReady(s));assert.equal(s.p.skiff,true);
 for(const q of [[-5.14,49.1],lip,basket,north])walkTo(j,...q);
 assert.equal(s.id,'Steps');assert.ok(!s.tide.route&&!s.tide.turns);
 assert.equal(s.p.bridge,'ns');assert.ok(!s.tide.signal);
});

test('both ramps, a low-water reload, the original path and the new dry route have matching support',()=>{
 const {view}=medicineSkiffReplay();
 const j=start(),s=j.s;
 const oldBridge=[[-1.28,42.88],[-1.48,39.54],stair].reduce((n,p)=>n+walkTo(j,...p),0);
 assert.ok(view.basket.ticks+view.north.ticks+view.stair.ticks<oldBridge*.68);
 assert.equal(view.stair.where,'Steps');assert.ok(view.low.h<-.5);
 walkTo(j,...north);walkTo(j,-4.91,41.89);
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp));assert.ok(!Object.hasOwn(cp.state.p,'skiff'));
 const k=new Crossing(214,cp,{});k.resume();
 assert.ok(k.s.p.skiff&&k.s.p.floor<-.49);
 assert.equal(k.s.p.floor,s.p.floor);
 const route=trace(k.s.p,'turn');
 assert.ok(route.length&&route.at(-1).y<40);
 const before=structuredClone(cp.state);before.tide.drop=null;
 assert.equal(validState(before),false,'a closed boat cannot support the save');
 before.p.skiff=true;
 assert.equal(validState(before),false,'an injected player field cannot grant the crossing');
 walkTo(k,...lip);assert.equal(k.s.p.floor,0);assert.equal(k.s.id,'Docks');
});

test('deck artwork follows the slanted quay, blocks the rail, and permits uninterrupted forward and reverse dashes',()=>{
 const walkable=[];
 const b={facet(points,c,up){if(up)walkable.push(...points);}};
 for(const k of [-1,0,1])buildMedicineSkiff(b,k);
 assert.ok(walkable.length>600);
 for(const [x,h,z] of walkable)assert.ok(Math.abs(skiffFloor(x,z)-h)<.048);
 const j=start(),p=j.s.p;
 for(const sign of [-1,1]){
  const y=41.96,{center,half}=skiffSection(y);
  const x=center+sign*(half-p.r+.021);
  assert.ok(!tideLand.support({x,y},p.r,{...p,skiff:true,floor:skiffFloor(x,y)}));
 }
 walkTo(j,-5.04,43.64);
 for(const dir of [-1,1]){
  const start={x:p.x,y:p.y};let depth=0,error=0;
  j.step({x:-dir*.13,y:dir*.99});j.press('dash');
  for(let n=0;n<81;n++){
   const old=p.floor;
   j.step({x:-dir*.13,y:dir*.99});
   depth=Math.min(depth,p.floor);error=Math.max(error,Math.abs(p.floor-old));
   if(p.floor===0&&depth<-.52)break;
  }
  assert.ok(depth<-.52&&error<.22&&dist(p,start)>2.3,JSON.stringify([dir,depth,error,p.x,p.y]));
  if(dir<0){
   walkTo(j,...north);for(let t=0;t<102;t++)j.step({});
  }
 }
});
