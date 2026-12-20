import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {mount as mountActors} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {refugeLayout,refugeGeometry} from '../src/game/tide/keel-yard-raft.js';
import {keelApron,keelRise} from '../src/game/tide/keel-yard-way.js';
import {safeOnDeck} from '../src/game/tide/traces.js';
import {patterns} from '../src/game/catalog.js';
import {meet} from '../src/game/tide/encore.js';
import {layPlot} from '../src/game/terrain-stage.js';
import {lots,within} from '../src/game/terrain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {keelYardReplay} from './tide-keel-yard-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const stops={};
for(const route of ['raise','retreat'])keelYardReplay(route,(tag,s)=>{
 if(['Keel','ark-winch-live','ark-holdfast','ark-holdfast-live','stove','sill','oldTurn','retry'].includes(tag)&&!stops[tag])
  stops[tag]=['stove','sill','oldTurn'].includes(tag)?replayTheater(checkpoint(s)).s:structuredClone(s);
});
test('the visible cane rim and actual last-tick damage share the same 2.11 m radius',()=>{
 for(const d of [1.8,2.107,2.113,2.5]){
  const s=structuredClone(stops['ark-holdfast-live']);
  const e=s.enemies[0],a=e.attack,q=a.rafts[0];
  assert.equal(q.r,2.11);
  const {p}=s,hp=p.hp;
  Object.assign(p,{x:q.x+d,y:q.y,blink:0});
  a.contact=false;a.live=patterns.holdfast.release-.001;
  assert.equal(safeOnDeck(p,a),d<q.r);
  meet(s,e,a,patterns.holdfast);
  assert.equal(hp-p.hp,d<q.r?0:patterns.holdfast.power);
 }
});

test('a restored overlap has a single external rim and no doubled inner plank',()=>{
 const s=structuredClone(stops['ark-holdfast']),a=s.enemies[0].attack,q=a.rafts[0];
 a.rafts=[q,{...q,x:q.x+2.142},{...q}];
 assert.ok(validCheckpoint(checkpoint(s)));
 const tiles=refugeLayout(a.rafts);
 assert.equal(tiles[2],null);
 const skins=[];
 for(const tile of tiles.filter(Boolean)){
  const skin=clearanceMesh();skins.push(skin);
  const {q}=tile,attr=refugeGeometry(tile).attributes;
  const p=attr.position;
  assert.ok(tile.lamps.length>0);
  const point=i=>[p.getX(i)+q.x,p.getY(i),p.getZ(i)+q.y];
  for(let k=0;k<p.count;k+=3){
   const tri=[point(k),point(k+1),point(k+2)];
   if(tri.every(v=>v[1]<.006))skin.add(tri);
   for(const [x,h,y] of tri){
    assert.ok(h>0&&h<.72);
    assert.ok(Math.hypot(x-q.x,y-q.y)<=q.r+.00001);
    assert.ok(tile.outside(x-q.x,y-q.y,-.00001));
   }
  }
 }
 for(let dx=-2.53;dx<4.55;dx+=.115)for(let dy=-2.43;dy<2.43;dy+=.103){
  const x=q.x+dx,y=q.y+dy;
  if(a.rafts.some(o=>Math.abs(Math.hypot(x-o.x,y-o.y)-o.r)<.002))continue;
  const n=skins.filter(skin=>skin.heights(x,y).length).length;
  assert.equal(n,+safeOnDeck({x,y},a),[dx,dy,n].join(' '));
 }
});

test('the upper deck is watertight at each change of slope, including the outside of the return',()=>{
 const lot=lots.find(o=>o.name===keelApron.name);
 const skin=clearanceMesh(),edge=new Map();
 const id=p=>p.map(n=>Math.round(n*1e6)).join('/');
 const tech={facet(poly,c,up){
  if(!up)return;
  skin.facet(poly,c,up);
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],k=[id(p),id(q)].sort().join('|');
   if(!edge.delete(k))edge.set(k,[p,q]);
  }
  for(let k=1;k<poly.length-1;k++){
   const mid=poly[0].map((v,j)=>(v+poly[k][j]+poly[k+1][j])/3);
   assert.ok(Math.abs(mid[1]+.009-keelRise(mid[2],mid[0]))<1e-6);
  }
 }};
 layPlot(tech,lot);
 // An unpaired edge belongs to the real shoreline, never the playing surface.
 for(const [p,q] of edge.values())
  assert.ok(!within(lot,(p[0]+q[0])/2,(p[2]+q[2])/2,.003),[p,q].join(' '));
 let n=0;
 for(let x=-35.62;x<-21;x+=.084)for(let y=34.55;y<50;y+=.091){
  if(!within(lot,x,y,.002))continue;
  n++;
  const h=skin.heights(x,y);
  assert.ok(h.length&&h.every(z=>Math.abs(z+.009-keelRise(y,x))<.0001),[x,y,h].join(' '));
 }
 assert.ok(n>13000);
});

async function load(path){
 globalThis.self ||= globalThis;
 const b=readFileSync(new URL('../src/game/'+path+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const active=o=>!!o&&o.visible&&(!o.parent||active(o.parent));
test('the same real rig swaps winning, rescued and combat saves without moving the workshop or leaking a refuge',async()=>{
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(load));
 const scene=new T.Scene(),light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(table,k)=>table[k]??={value:['wick','tang'].includes(k)?new T.Vector4():0}});
  return m;
 }};
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 const actors=mountActors(scene,base,light,stage);
 const at=k=>scene.getObjectByName(k);
 const show=(s,reduced=false,t=s.played)=>{
  const f={room:s.id,mode:'play',w:26,h:14.52,phi:.75,center:{x:s.p.x,z:s.p.y,w:26,depth:18},theta:0,actors:[],reduced};
  actors.draw(s,t,f);
  scene.updateMatrixWorld(true);
 };
 const vertex=name=>at(name).geometry.attributes.position.array.slice();
 function rafts(){
  const v=[];
  scene.traverse(o=>{if(o.name==='KeelBambooRaft'&&active(o))v.push(o);});
  return v;
 }
 show(stops.Keel);
 assert.ok(active(at('KeelOpenHull'))&&active(at('KeelRaisedPlanks')));
 assert.ok(!active(at('KeelStud0_skin'))&&!active(at('KeelStud1_skin')));
 const hull=vertex('KeelOpenHull'),house=vertex('KeelMouldLoft'),sling=vertex('KeelSling');
 show(stops['ark-winch-live']);
 const tight=vertex('KeelSling');
 assert.notDeepEqual(tight,sling);
 assert.ok(tight.every((v,k)=>v===sling[k]||k%3===0&&Math.abs(v-sling[k]-.381)<.00001));
 const live=structuredClone(stops['ark-holdfast-live']);
 live.enemies[0].attack.live=patterns.holdfast.release-.001;
 for(const s of [stops['ark-holdfast'],live]){
  const a=s.enemies[0].attack;
  show(s);
  assert.equal(rafts().length,a.rafts.length);
  for(const [i,m] of rafts().entries()){
   const q=a.rafts[i],p=m.geometry.attributes.position;
   assert.equal(m.material.uniforms.pier.value,0);
   assert.equal(m.material.uniforms.printGain.value,0);
   assert.deepEqual(m.parent.scale.toArray(),[1,1,1]);
   assert.equal(m.parent.position.x,q.x);assert.equal(m.parent.position.z,q.y);
   let edge=0;
   for(let k=0;k<p.count;k++){
    assert.ok(p.getY(k)+m.parent.position.y>.0279);
    edge=Math.max(edge,Math.hypot(p.getX(k),p.getZ(k)));
   }
   assert.ok(Math.abs(edge-q.r)<.00001);
  }
  show(s,true,0);show(s,true,.85);
  assert.ok(rafts().every(m=>m.parent.position.y===.031));
  assert.deepEqual(vertex('KeelSling'),sling);
 }
 live.enemies[0].attack.stage='recover';show(live);
 assert.equal(rafts().length,0);
 show(stops.stove);
 const street=at('Street · 半船巷');
 assert.ok(active(street)&&!active(at('KeelRaisedPlanks')));
 const man=vertex('KeelWoodBender');
 show(stops.stove,true);
 const quiet=vertex('KeelWoodBender');
 assert.notDeepEqual(man,quiet);
 show(stops.stove,true,4.23);
 assert.deepEqual(vertex('KeelWoodBender'),quiet);
 assert.deepEqual(vertex('KeelMouldLoft'),house);
 assert.deepEqual(vertex('KeelOpenHull'),hull);
 show(stops.oldTurn);
 assert.equal(rafts().length,0);assert.ok(!active(street)&&active(at('KeelRaisedPlanks')));
 assert.deepEqual(vertex('KeelSling'),sling);
 assert.deepEqual(vertex('KeelWoodBender'),quiet);
 show(stops.sill);
 assert.equal(at('Street · 半船巷'),street);
 assert.ok(active(street)&&!active(at('KeelRaisedPlanks')));
});
