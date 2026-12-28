import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springFields,springFieldAt} from '../src/game/ebb/spring-fields.js';
import {buildFieldGround} from '../src/game/ebb/spring-field-set.js';
import {driftView,driftWater} from '../src/game/ebb/spring-petal-drift.js';
import {mountDrift} from '../src/game/ebb/spring-petal-drift-view.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const field=springFields.find(q=>q.id==='DyeFlat');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
function stage(t,east=false){
 const j=visitGarden(214,{},{spring:true}),{s}=j;
 const scene=new Scene(),drift=mountDrift(scene);
 t.after(()=>drift.dispose());
 const show=(opts={},time=s.now)=>drift.draw(s,time,{mode:'play',...opts});
 show();
 assert.equal(scene.children.length,0);
 walkTheater(j,east?[...field.points.slice(0,7),[258.94,-74.3]]:
  [...field.points.slice(0,5),[257.15,-74.3]]);
 j.step({});show();
 const root=scene.getObjectByName('SpringPetalDrift');
 const [ring,cloth,flower]=['DyeEddy','WaxSilk','WhiteCamellia'].map(n=>root.getObjectByName(n));
 return {j,s,scene,root,drift,show,ring,cloth,flower};
}

test('两向低伏时绢边展开在左爪外面，松手后只随花移动回转',t=>{
 for(const east of [false,true]){
  const {j,s,show,cloth,flower}=stage(t,east);
  j.press('interact');
  for(let n=0;n<90;n++)j.step({});
  show();
  const a=s.p.a,dx=Math.cos(a),dz=Math.sin(a);
  assert.ok(east?dx<-.95:dx>.95);
  const {position:p,uv}=cloth.geometry.attributes;
  for(let i=0;i<p.count;i++){
   if(uv.getX(i)<.71)continue;
   const x=p.getX(i),z=p.getZ(i);
   assert.ok(x*dx+z*dz>.47);
   assert.ok(x*dz-z*dx>.075);
  }
  near(cloth.position.x,flower.position.x);near(cloth.position.z,flower.position.z);
  let before=driftView(s);
  for(let n=91;n<=226;n++){
   j.step(n<=165?{}:{x:dx,y:dz});
   const q=driftView(s);
   assert.ok(Math.abs(q.thread-before.thread)<=1.16*Math.hypot(q.x-before.x,q.z-before.z)+1e-7);
   before=q;
  }
  assert.ok(Math.cos(before.thread-a)<-.92);
 }
});

test('晒色滩三件实物按需生成，按互动的同刻与回看读同一帧，退出后不重复释放',t=>{
 const {j,s,scene,root,drift,show,ring,cloth,flower}=stage(t);
 assert.ok(root.visible&&ring.visible&&!cloth.visible);
 for(const item of root.children){
  assert.equal(item.layers.mask,1<<paintOnlyLayer);
  assert.ok(item.material.depthTest&&item.material.forceSinglePass);
 }
 const start=flower.position.clone();
 j.press('interact');show();
 assert.ok(flower.position.equals(start));
 for(let n=1;n<=90;n++)j.step({});
 show();
 const q=driftView(s);
 near(flower.position.x,q.x);near(flower.position.z,q.z);near(flower.position.y,s.p.floor+.26);
 assert.ok(cloth.visible&&flower.geometry.index.count>600);
 const pos=cloth.geometry.attributes.position,version=pos.version;
 const snapshot=structuredClone(s);
 show({},999);show({},-999);
 assert.equal(pos.version,version);
 assert.deepEqual(structuredClone(s),snapshot);
 j.press('pause');
 for(let n=0;n<20;n++){j.step({});show();}
 assert.equal(pos.version,version);
 for(const opts of [{atlas:true},{frontGarden:true},{wardrobe:true},{mode:'title'},{scroll:{}}]){
  show(opts);assert.ok(!root.visible);
  show();assert.ok(root.visible);
 }
 let materials=0,geometries=0;
 for(const mesh of root.children){
  mesh.material.addEventListener('dispose',()=>materials++);
  mesh.geometry.addEventListener('dispose',()=>geometries++);
 }
 drift.dispose();drift.dispose();show();
 assert.deepEqual([materials,geometries,scene.children.length],[3,0,0]);
});

// Sample the cut-and-triangulated bed, including its negative 12 mm offset.
function surface(){
 const triangles=[];
 buildFieldGround({facet(face,colour,top){
  if(top)for(let i=1;i<face.length-1;i++)triangles.push([face[0],face[i],face[i+1]]);
 }},field);
 return (x,z)=>{
  for(const [a,b,c] of triangles){
   const dx=x-a[0],dz=z-a[2];
   if(Math.abs(dx)>.5||Math.abs(dz)>.5)continue;
   const ax=b[0]-a[0],az=b[2]-a[2],bx=c[0]-a[0],bz=c[2]-a[2];
   const det=ax*bz-az*bx;
   if(Math.abs(det)<1e-9)continue;
   const u=(bz*dx-bx*dz)/det,v=(ax*dz-az*dx)/det;
   if(u>=0&&v>=0&&u+v<=1)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
  }
  assert.fail('outside the shoal '+[x,z]);
 };
}

test('靛水出舟、朱水点灯，两幅旧绢的系角与花心重合，整幅贴在真实水床上',t=>{
 const at=surface();
 for(const blue of [true,false]){
  const {j,s,show,ring,cloth,flower}=stage(t);
  j.press('interact');
  const move=blue?{x:-Math.SQRT1_2,y:-Math.SQRT1_2,digital:true}:{x:1,digital:true};
  for(let n=1;n<=450;n++){
   j.step(n<=150||n>(blue?240:296)?{}:move);
   if(n%4===0)show();
  }
  show();
  assert.equal(driftView(s).dye,blue?'blue':'red');
  assert.ok(cloth.visible&&ring.visible);
  const u=cloth.material.uniforms;
  assert.equal(u.kind.value,blue?-1:1);
  near(u.colourIn.value,1);
  for(const item of [cloth,ring]){
   const {position:p,uv}=item.geometry.attributes;
   for(let i=0;i<p.count;i++){
    const x=item.position.x+p.getX(i),z=item.position.z+p.getZ(i),y=p.getY(i);
    assert.ok(springFieldAt(x,z)?.wet>.4);
    const h=y-at(x,z);
    assert.ok(h>.003&&h<.122,item.name+' at '+[x,y,z]+' above bed '+h);
    if(item===cloth&&!uv.getX(i)&&uv.getY(i)===.5){
     near(x,flower.position.x);near(y,flower.position.y);near(z,flower.position.z);
    }
   }
  }
 }
});

test('减动停掉花的摇曳与水丝，跳帧和连续绘制保持同一花心与同一幅绢',t=>{
 const {j,s,root,show,cloth,flower}=stage(t);
 const other=new Scene();
 const sampled=mountDrift(other);
 t.after(()=>sampled.dispose());
 j.press('interact');
 for(let n=1;n<=450;n++){
  j.step(n>150&&n<297?{x:1,digital:true}:{});
  show();
  if(![51,90,130,212,308,450].includes(n))continue;
  sampled.draw(s,-1,{mode:'play'});
  const b=other.getObjectByName('WhiteCamellia');
  assert.ok(b.position.equals(flower.position));
  assert.deepEqual(other.getObjectByName('WaxSilk').geometry.attributes.position.array,
   cloth.geometry.attributes.position.array);
 }
 show({reduced:true});
 const stop=cloth.geometry.attributes.position.array.slice();
 for(let n=0;n<31;n++){j.step({});show({reduced:true});}
 assert.deepEqual(cloth.geometry.attributes.position.array,stop);
 assert.equal(flower.rotation.x,0);assert.equal(flower.rotation.z,0);
 assert.ok(root.visible);
});

test('举花时水珠挂在绢边，归水后余波留在落点。跳拍与减动不额外发射',t=>{
 const {j,s,show,ring,cloth}=stage(t);
 const other=new Scene(),sample=mountDrift(other);
 t.after(()=>sample.dispose());
 const water=ring.geometry,{position:p,wash}=water.attributes;
 const fabric=cloth.geometry.attributes.position;
 const points=g=>1+Math.max(...g.index.array.subarray(0,g.drawRange.count));
 const top=g=>Math.max(...Array.from({length:points(g)},(_,i)=>g.attributes.position.getY(i)))-s.p.floor;
 let start,highest=0;
 j.press('interact');
 for(let n=1;n<=271;n++){
  j.step(n>171?{x:-1,digital:true}:{});
  show();
  const hit=driftWater(s),count=points(water);
  assert.ok(count<=p.count&&count<=wash.count&&water.drawRange.count<=water.index.count);
  assert.ok(water.drawRange.count%3===0&&p.array.every(Number.isFinite)&&wash.array.every(Number.isFinite));
  highest=Math.max(highest,water.drawRange.count/3);
  if(n<51||n>=269)assert.equal(hit,null);
  else{
   if(!start)start=hit;
   near(hit.x,start.x);near(hit.z,start.z);
  }
  if(n>=74&&n<=97){
   // Point 2 is on the outer hem, two weft rows from the knot.
   let gap=Infinity;
   for(let i=0;i<count;i++)gap=Math.min(gap,Math.hypot(
    p.getX(i)-fabric.getX(2),p.getY(i)-fabric.getY(2),p.getZ(i)-fabric.getZ(2)));
   assert.ok(gap<1e-6,'loose drop at '+n);
  }
  if(n===90||n===147)assert.ok(top(water)>.18);
  if(![51,90,147,191,254].includes(n))continue;
  sample.draw(s,0,{mode:'play'});
  const cold=other.getObjectByName('DyeEddy').geometry;
  assert.equal(points(cold),count);
  assert.deepEqual(cold.attributes.position.array,p.array);
  assert.deepEqual(cold.attributes.wash.array.slice(0,count*4),wash.array.slice(0,count*4));
  sample.draw(s,1e4,{mode:'play',reduced:true});
  assert.ok(top(cold)<.04);
 }
 assert.ok(highest<=272&&highest>200);
});
