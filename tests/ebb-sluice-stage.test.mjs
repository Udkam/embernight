import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {mount as mountActors} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {checkpoint} from '../src/game/tide/record.js';
import {sluiceTrip} from './ebb-sluice-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {oilRun} from './oil-yard-replay.mjs';
import {habit} from './pilot.mjs';

const scene=new T.Scene();
const visible=o=>!!o&&o.visible&&(!o.parent||visible(o.parent));
const named=name=>scene.getObjectsByProperty('name',name).find(visible);
let actors;
test.before(async()=>{
 globalThis.self||=globalThis;
 async function shipped(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
 }
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(shipped));
 const light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(o,k)=>o[k]??={value:['wick','tang'].includes(k)?new T.Vector4():0}});
  return m;
 }};
 actors=mountActors(scene,base,light,mountDelta(scene,ebb,light,tideStage(scene,tide,light)));
});
function show(s,reduced=false){
 const pose={x:s.p.x,z:s.p.y,w:26,phi:.75};
 actors.draw(s,s.now,{...pose,room:s.id,mode:'play',portrait:false,h:pose.w*9/16,center:{...pose,depth:19},theta:0,reduced});
 scene.updateMatrixWorld(true);
}
// The compressed GLB stores its wrist pivot above a second, scaled
// mesh. Using just the wrist origin would miss a floating knuckle.
function bottom(side){
 const mesh=named('TwinsFist'+side+'_skin'),p=mesh.geometry.attributes.position,v=new T.Vector3();
 let h=Infinity;
 for(let i=0;i<p.count;i++)h=Math.min(h,v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).y);
 return h;
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b);
const check=k=>k*named('SluiceCheck'+k).position.x;

test('the carrying wrist and the sliding check change sides together, both palms plant for the live floodgate',()=>{
 for(const [tag,side,k]of [['first-click','R',1],['second-click','L',-1]]){
  const {s}=sluiceTrip(0,tag);
  show(s);
  assert.ok(bottom(side)>.89&&bottom(side==='L'?'R':'L')<.22);
  assert.ok(check(k)>check(-k)+.08);
  show(s,true);
  near(check(k),check(-k));
  assert.ok(bottom(side)>bottom(side==='L'?'R':'L')+.4);
 }
 const j=sluiceTrip(0,'red-commit'),s=j.s;
 show(s);
 assert.ok(bottom('L')>1.4&&bottom('R')>1.4);
 let live=0;
 for(let i=1;i<=108;i++){
  j.step({});
  if(s.enemies.find(e=>e.hp).attack?.stage!=='live')continue;
  live++;
  show(s,i%2===0);
  for(const side of ['L','R']){
   const h=bottom(side);
   assert.ok(h>.002&&h<.05,h);
  }
  near(check(1),check(-1));
  if(i%2)near(check(1),.2);
 }
 assert.ok(live>24);
 show(s);
 assert.ok(bottom('L')>.4&&bottom('R')>.4);
 near(named('TwinsShrine').position.y,.336);
 assert.equal(s.p.hp,50);
});

test('only the cut umbrella closes, opens before recovery, and a reloaded stagger never replays the effect',()=>{
 function width(s){
  const saved=checkpoint(s);
  show(s);
  const silk=named('BrollySilk').scale.x;
  show(replayTheater(saved).s);
  return silk/named('BrollySilk').scale.x;
 }
 const j=sluiceTrip(110);
 j.press('dash');
 const sizes=[];
 for(let n=1;n<=238;n++){
  j.step(n<=22?{x:1,y:0}:{});
  if([1,11,27,161,193,203,213,222,230,238].includes(n))sizes.push(width(j.s));
 }
 assert.ok(sizes[0]<1&&sizes[0]>sizes[1]&&sizes[1]>sizes[2]&&sizes[2]<.3);
 near(sizes[2],sizes[3]);
 for(let i=4;i<sizes.length;i++)assert.ok(sizes[i]>sizes[i-1]);
 near(sizes.at(-1),1);
 const {j:b}=oilRun('watch'),s=b.s;
 for(let n=0;n<140&&s.fight.bells[0].hp;n++){
  const input=habit({s,press:key=>b.press(key)},'arc',n);
  for(let k=0;k<6;k++)b.step(input);
 }
 assert.equal(s.fight.bells[0].hp,0);
 assert.ok(!s.fight.snipped&&s.enemies[0].stagger);
 near(width(s),1);
});

test('the bell seat frees the knocker after victory while the beast gate remains shut',()=>{
 const first=sluiceTrip().s;
 show(first);
 assert.ok(named('SluiceSeat')&&named('SluiceHaulBeds'));
 assert.ok(!named('GateKnocker'));
 for(const k of [-1,1])near(check(k),0);
 const {s}=oilRun('gate').j;
 assert.ok(s.tide.ledger.watch&&!s.tide.ledger.hunt&&!s.fight);
 show(s);
 assert.ok(named('GateKnocker'));
 for(const k of [-1,1]){
  near(check(k),1.159);
  near(named('SluiceLeaf'+k).position.x,-43-k*3.31);
 }
 show(first);
 assert.ok(!named('GateKnocker'));
 for(const k of [-1,1])near(check(k),0);
});
