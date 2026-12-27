import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {tideLand} from '../src/game/land.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {mountDewPavilion} from '../src/game/ebb/dew-pavilion.js';
import {deltaBatch as batch} from '../src/game/ebb/stage.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {letter} from '../src/game/ebb/passage.js';
import {useSpringFoot} from '../src/game/ebb/spring-paths.js';

const city=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const gl=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(city.buffer.slice(city.byteOffset,city.byteOffset+city.byteLength),'');
const parts=Object.fromEntries(gl.scene.children.map(o=>[o.name,o])),room=islands.Dewfall;
function pavilion(spring){
 const view=mountDewPavilion(room,batch,lighting({info:{}},spring),parts,letter(room.id),spring);
 const get=name=>view.group.getObjectByName(name);
 return {get,positions:name=>get(name).geometry.attributes.position,draw:(s,reduced=false)=>view.draw(s,s.now,{reduced})};
}

test('only the spring rail carries one curved leaf, and retracting the canopy clears the original return',()=>{
 const old=pavilion(),fresh=pavilion(true);
 const width=p=>Math.max(...p)-Math.min(...p);
 const span=v=>width(Array.from(v.positions('DewRail').array).filter((_,i)=>i%3===0));
 assert.ok(span(fresh)>1.5&&span(fresh)<2&&span(old)>5);
 for(const name of ['DewAwning','DewRail','PaperRoof','TiedPaper']){
  const a=fresh.positions(name),full=name==='PaperRoof';
  let overhang=false;
  function check({x,y,z}){
   assert.ok(Number.isFinite(x+y+z));
   const p=useSpringFoot({x:x+room.x,y:z+room.y,floor:null,openRoutes:full?0:0x7fffffff});
   if(y>.082&&tideLand.support(p,.218,p))
    assert.ok(y<p.floor+.046||y>=p.floor+2.14,[name,p.x,y,p.y].join('/'));
   if(y>1.9&&gradeProfile(crossings.PaperGoesHome.nursery,p.x,p.y).edge>0)overhang=true;
  }
  for(let i=0;i<a.count;i+=3){
   const center=new T.Vector3();
   for(let j=0;j<3;j++){
    const p=new T.Vector3().fromBufferAttribute(a,i+j);
    check(p);center.add(p);
   }
   check(center.multiplyScalar(1/3));
  }
  assert.equal(overhang,full,name);
 }
 for(const roof of ['PaperRoof','TiedPaper']){
  const budget=v=>['DewAwning','DewRail',roof].reduce((n,k)=>n+v.positions(k).count,0);
  assert.ok(budget(fresh)<=budget(old));
 }
});

test('the spring page keeps its wind, cutaway, guide, reading and return behaviour independent of the artwork',()=>{
 const {s}=visitGarden(214,{},{spring:true}),{get,draw}=pavilion(true);
 s.id=room.id;s.tide.ledger[room.key]='won';s.now=1;
 const wind=get('DewRail').material.uniforms.pageWind;
 const guide=get('DewCopyGuide89'),ink=get('DewReturnInk89'),desk=get('DewCopyDesk89');
 draw(s);
 assert.equal(get('PaperRoof').visible,true);
 assert.equal(get('TiedPaper').visible,false);
 assert.ok(desk.visible&&!ink.visible&&wind.value>0);
 const start=guide.position.clone();
 s.tide.arc.readings.push(room.id);
 draw(s);s.now+=.2;draw(s);
 assert.ok(start.distanceTo(guide.position)>.1);
 s.now+=2;draw(s,true);
 assert.ok(ink.visible);
 assert.equal(wind.value,0);
 s.tide.chronicle.paperHome='return';
 s.fight={};
 const before=structuredClone(s);
 draw(s);
 assert.ok(!desk.visible&&!get('PaperRoof').visible&&get('TiedPaper').visible);
 assert.equal(wind.value,0);
 assert.ok(get('DewRail').material.uniforms.clearance.value>1.5);
 assert.deepEqual(structuredClone(s),before);
});
