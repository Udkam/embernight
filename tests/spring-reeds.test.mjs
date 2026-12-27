import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {canalMirror} from '../src/game/canal-mirror.js';
import {springReeds} from '../src/game/ebb/spring-reeds.js';
import {callSpring,springFrame,watchSeason} from '../src/game/ebb/spring-season.js';

const p={x:227.51,y:-91.2,floor:1.31,z:.12};
const sunrise={x:223,z:-104,radius:16,pulseRadius:16,strength:.91};
function stage(){
 const scene=new T.Scene(),draw=springReeds(scene);
 function show(f={},s={},time=2.5){
  draw({spring:true,p,...s},time,{quality:2,vista:1,bloom:.6,sunrise,...f});
  const active=[];
  scene.traverseVisible(m=>{if(m.isMesh&&m.geometry.drawRange.count)active.push(m);});
  return active;
 }
 const first=show(),all=[];
 scene.traverse(m=>{if(m.isMesh)all.push(m);});
 assert.ok(first.length&&all.length<=5);
 return {scene,draw,show,all,mat:first[0].material};
}

test('Shore batches stay in the main pass even while the canal temporarily tags reflective meshes',t=>{
 const {scene,draw,all,mat}=stage();
 t.after(()=>draw.dispose());
 let faces=0;
 for(const m of all){
  assert.ok(m.material===mat&&!m.castShadow);
  assert.equal(m.layers.mask,1<<paintOnlyLayer);
  assert.ok(!m.geometry.attributes.color);
  faces+=m.geometry.index.count/3;
 }
 assert.ok(!mat.transparent||mat.side!==T.DoubleSide||mat.forceSinglePass);
 assert.ok(faces>=30000&&faces<=50000,'loaded triangles '+faces);
 let reflected;
 const mirror=canalMirror({
  getRenderTarget(){},getClearColor(c){return c;},getClearAlpha(){return 1;},
  setRenderTarget(){},setClearColor(){},clear(){},
  render(world,eye){reflected=all.filter(m=>m.layers.test(eye.layers)).length;}
 },true);
 t.after(()=>mirror.dispose());
 mirror.render(scene,new T.OrthographicCamera(),new T.Group(),true,2.5,false,[]);
 assert.equal(reflected,0);
 t.diagnostic(all.length+' shore batches, '+faces+' loaded triangles');
});

test('Quality changes trim whole triangles without rebuilding or uploading the planted banks',t=>{
 const {show,all,draw,scene,mat}=stage();
 const buffers=all.map(m=>{
  const g=m.geometry;
  const attrs=[g.index,...Object.values(g.attributes)].map(a=>[a,a.array,a.version]);
  return {m,g,attrs};
 });
 const counts=[0,1,2,0].map(quality=>show({quality}).reduce((sum,m)=>{
  const {drawRange:{start,count},index}=m.geometry;
  assert.ok(start>=0&&start%3===0&&count%3===0&&start+count<=index.count);
  return sum+count/3;
 },0));
 assert.ok(counts[0]>0&&counts[0]<counts[1]&&counts[1]<counts[2]&&counts[3]===counts[0],String(counts));
 t.diagnostic('Visible triangles at the ferry by quality '+counts.slice(0,3).join(' / '));
 for(const [f,s] of [[{wardrobe:true},{}],[{home:{}},{}],[{},{spring:false}],[{vista:0},{p:{...p,x:0,y:0}}]]){
  assert.equal(show(f,s).length,0);
  assert.ok(show().length);
 }
 let materials=0,geometries=0;
 mat.addEventListener('dispose',()=>materials++);
 for(const {m,g,attrs} of buffers){
  assert.ok(m.geometry===g&&m.material===mat);
  const current=[g.index,...Object.values(g.attributes)];
  assert.ok(attrs.every(([a,data,v],i)=>current[i]===a&&a.array===data&&a.version===v));
  g.addEventListener('dispose',()=>geometries++);
 }
 draw.dispose();
 assert.equal(materials,1);
 assert.equal(geometries,0);
 assert.ok(all.every(m=>scene.getObjectById(m.id)===m));
});

test('Grass tracks player height and the wave independently, then freezes and resumes with the scene clock',t=>{
 const {show,mat,draw}=stage();
 t.after(()=>draw.dispose());
 const {traveller,moment,sweep,motion,bloom,vista}=mat.uniforms;
 const y=traveller.value.y;
 const values=()=>[moment.value,motion.value,bloom.value,vista.value,...sweep.value.toArray()];
 const normal=[2.5,1,.6,1,223,-104,16,.91];
 assert.deepEqual(values(),normal);
 assert.deepEqual([traveller.value.x,traveller.value.z],[p.x,p.y]);
 const next={...p,x:231,y:-96,floor:p.floor+1};
 assert.ok(show({vista:.31,bloom:.2,sunrise:null},{p:next},4).length);
 assert.deepEqual([moment.value,vista.value,bloom.value,sweep.value.w],[4,.31,.2,0]);
 assert.deepEqual([traveller.value.x,traveller.value.z],[next.x,next.y]);
 assert.ok(Math.abs(traveller.value.y-y-1)<1e-6);
 assert.ok(show({reduced:true}).length);
 assert.deepEqual([moment.value,motion.value,sweep.value.w],[0,0,0]);
 show();
 assert.deepEqual(values(),normal);
});

test('A replay bends reeds at the travelling crest while the entire shore stays in bloom',t=>{
 const {show,draw,mat}=stage();
 t.after(()=>draw.dispose());
 const {sweep,pulse,bloom}=mat.uniforms;
 const s={p,spring:true,run:true,now:0,tide:{ledger:{undertowAurora:'won'},arc:{cleared:['undertowAurora']}}};
 watchSeason(s);
 s.now=9;
 assert.ok(callSpring(s));
 for(const age of [.38,1.5,4]){
  s.now=9+age;
  watchSeason(s);
  const f={mode:'play',x:p.x,y:p.floor,z:p.y,theta:0,phi:.2,w:24,h:14};
  springFrame(s,f,16/9);
  assert.ok(f.sunrise.strength>0&&f.sunrise.pulseRadius<186);
  for(const quality of [0,1,2]){
   assert.ok(show({...f,quality},s,s.now).length);
   assert.deepEqual([bloom.value,sweep.value.z,sweep.value.w,pulse.value],[1,186,f.sunrise.strength,f.sunrise.pulseRadius]);
  }
 }
});
