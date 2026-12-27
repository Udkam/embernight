import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {tideLand} from '../src/game/land.js';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {useSpringFoot} from '../src/game/ebb/spring-paths.js';
import {coldFrame,rootsAndStone} from '../src/game/ebb/aurora-shore.js';
import {gardenPool} from '../src/game/ebb/aurora-garden.js';
import {dawnFloor,dawnLanding,silverImage} from '../src/game/ebb/aurora-water.js';
import {springFrameBank,springGardenTools} from '../src/game/ebb/spring-aurora-shore.js';
import {springPondMargin} from '../src/game/ebb/spring-aurora-bed.js';

const room=islands.Aurora;
function mesh(){
 const triangles=[];
 return {triangles,facet(points,colour,up,glow=0,shade=1){
  assert.ok(Number.isFinite(colour+glow+shade));
  for(let i=2;i<points.length;i++)triangles.push([points[0],points[i-1],points[i]]);
 }};
}
const bank=mesh(),rushes=mesh(),tools=mesh();
springFrameBank(room,bank,rushes);
springGardenTools(room,tools);

test('the shore and reed line stay clear of the spring survey including all three open landings',t=>{
 const p=useSpringFoot({openRoutes:0x7fffffff}),seen=new Set();
 function sample({x,y,z}){
  assert.ok(Number.isFinite(x+y+z));
  const key=x+','+y+','+z;
  if(seen.has(key))return;
  seen.add(key);
  p.x=room.x+x;p.y=room.y+z;p.floor=null;
  if(tideLand.support(p,.22,p))assert.ok(y<=p.floor+.042,'false shelf at '+key);
 }
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),normal=new Vector3();
 let count=0;
 for(const part of [bank,rushes,tools]){
  assert.ok(part.triangles.length);
  for(const [u,v,w]of part.triangles){
   a.fromArray(u);b.fromArray(v);c.fromArray(w);
   sample(a);sample(b);sample(c);sample(normal.copy(a).add(b).add(c).multiplyScalar(1/3));
   // Match the rejection threshold in stage.batch.
   assert.ok(b.sub(a).cross(c.sub(a)).length()>=.00001,'collapsed triangle');
   count++;
  }
 }
 let old=0;
 const original={facet(v){old+=v.length-2;}};
 coldFrame(room,original,original);rootsAndStone(room,original);
 assert.ok(count<old);
 t.diagnostic('ordinary / spring bank, plants and tools '+old+' / '+count+' triangles');
});

test('all four old contact discs still have visible, grounded objects inside their original footprints',()=>{
 const seats=room.props.map(()=>({high:0,low:Infinity,reach:0}));
 for(const triangle of tools.triangles)for(const [x,y,z]of triangle){
  const i=room.props.findIndex(([u,v,r])=>Math.hypot(x-u,z-v)<=r);
  assert.ok(i>=0,'object extends into play at '+[x,y,z]);
  const seat=seats[i],[u,v,r]=room.props[i];
  seat.high=Math.max(seat.high,y);
  seat.low=Math.min(seat.low,y);
  if(y>.02)seat.reach=Math.max(seat.reach,Math.hypot(x-u,z-v)/r);
 }
 assert.equal(seats.length,4);
 for(const {high,low,reach}of seats){
  assert.ok(high>.32&&high<1&&low<0);
  assert.ok(reach>.78);
 }
});

test('the same spring wet line survives the lighting hook on the pond, its images and approaches only',t=>{
 for(const spring of [false,true]){
  const light=lighting({info:{}},spring),pool=gardenPool(room);
  t.after(()=>light.dispose());
  const floor=dawnFloor(light.material(),false,pool);
  floor.uniforms.printGain={value:0};
  const materials=[floor,...[0,1,2].map(i=>silverImage(light.material(),floor,i))];
  for(const name of ['DewfallToAurora','PetalsToAurora','PaperInDawn']){
   const m=light.material();
   dawnLanding(m,crossings[name],null,pool);
   materials.push(m);
  }
  for(const m of materials){
   const source={fragmentShader:m.fragmentShader,vertexShader:m.vertexShader};
   m.onBeforeCompile(source);
   assert.equal(source.fragmentShader.split(springPondMargin).length,spring?2:1);
   assert.equal(m.uniforms.dawnWater,pool.water);
   assert.equal(m.uniforms.dawnWake,pool.wake);
  }
  assert.ok(!light.material().fragmentShader.includes(springPondMargin));
 }
});
