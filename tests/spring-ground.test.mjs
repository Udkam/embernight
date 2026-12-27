import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gardenSurface} from '../src/game/ebb/garden-slate.js';
import {springSlates,springDew} from '../src/game/ebb/spring-ground.js';
import {springWater} from '../src/game/ebb/spring-water.js';
import {siltyFloor} from '../src/game/ebb/mayfly-silt.js';
import {mountSpringPath} from '../src/game/ebb/spring-paths-set.js';
import {dawnEarth} from '../src/game/ebb/petal-landing.js';
import {dawnFloor,silverImage} from '../src/game/ebb/aurora-water.js';
import {writingStones,washedTimber} from '../src/game/ebb/dew-inkwash.js';

function setup(t,spring){
 const light=lighting({info:{}},spring);
 t.after(()=>light.dispose());
 return light;
}

function addedFields(light){
 const base=light.material().uniforms;
 return m=>Object.keys(m.uniforms).filter(key=>!Object.hasOwn(base,key));
}

function inOrder(source,...tokens){
 let last=-1;
 for(const token of tokens){
  const next=source.indexOf(token,last+1);
  assert.ok(next>last,'missing or out of order: '+token.slice(0,48));
  last=next;
 }
}

function singleGround(m){
 const source=m.fragmentShader;
 assert.ok(source.includes(springSlates));
 assert.equal(source.split('vec3 washedBank(').length,2);
 assert.equal(source.split('vec3 gardenSlates(').length,2);
 inOrder(source,'float grit(','vec3 washedBank(','vec3 gardenSlates(','void main()');
 assert.equal(gardenSurface(source),source);
}

test('only spring landings opt into the new stonework and ordinary writing retains its original courses',t=>{
 const old=setup(t,false),spring=setup(t,true);
 for(const kind of [0,1,2,3,4]){
  const m=spring.material(kind);
  assert.ok(!m.fragmentShader.includes('gardenSlates('));
  assert.ok(!m.fragmentShader.includes(springDew));
 }
 const paved=siltyFloor(old.material()),ink=writingStones(old.material());
 assert.match(paved.fragmentShader,/vec2 closest=/);
 assert.match(ink.fragmentShader,/float course=floor\(stone/);
 assert.ok(!ink.fragmentShader.includes('gardenSlates('));
 assert.ok(!paved.fragmentShader.includes(springSlates));
 const fresh=siltyFloor(spring.material());
 singleGround(fresh);
 assert.doesNotMatch(fresh.fragmentShader,/vec2 closest=/);
 assert.deepEqual(addedFields(spring)(fresh),addedFields(old)(paved));
 inOrder(fresh.fragmentShader,'mud=gardenSlates(','mix(mud,ink,water)');
});

test('the ramp, basin and its three reflections use one world field underneath water, ink and combat marks',t=>{
 const light=setup(t,true),high=light.material();
 dawnEarth(high);
 singleGround(high);
 const water=springWater({bankOpen:{value:0},bankInk:{value:null},bankSize:{value:null}});
 const floor=dawnFloor(light.material(),false,{spring:water.pondUniforms});
 singleGround(floor);
 assert.equal(floor.uniforms.homeBloom,water.homeBloom);
 inOrder(floor.fragmentShader,'pondPaint(q,edge)','pondReflection(c,world.xz');
 for(const layer of [0,1,2]){
  const mirror=silverImage(light.material(),floor,layer);
  singleGround(mirror);
  assert.equal(mirror.uniforms.dawnWake,floor.uniforms.dawnWake);
  assert.equal(mirror.uniforms.dawnWater,floor.uniforms.dawnWater);
 }
 for(const reach of [0,1,2,3]){
  const material=light.material();
  if(reach===1)dawnFloor(material,true);
  if(reach>1)washedTimber(material);
  const m=writingStones(material,reach),f=m.fragmentShader;
  singleGround(m);
  assert.equal(m.uniforms.dewFoot.value,reach);
  assert.doesNotMatch(f,/float course=floor\(stone/);
  assert.doesNotMatch(springDew,/\b(?:grit|hash|texture2D|gardenSlates)\(/);
  inOrder(f,'float wet=',springDew,'mix(slate,waterInk,water)','surface=mix(surface,darkened','if(wick.w>.001)');
 }
});

// Hold the new surveyed paths fixed while changing only the paint selector.
// The old world still uses different bridges, whose counts do not apply.
function routes(light){
 const draws=[],fields=addedFields(light);
 function batch(){
  let triangles=0;
  return {facet(points){triangles+=points.length-2;},bake(m){
   const node=new Group();node.material=m;
   draws.push([triangles,fields(m)]);
   return node;
  }};
 }
 const north=mountSpringPath(crossings.MayflyToPetals,batch,light);
 const east=mountSpringPath(crossings.MayflyToDewfall,batch,light);
 return {draws,trail:north.getObjectByName('SpringSeedSlope').material,
  deck:east.getObjectByName('SpringWetWeir').material,ridge:north.getObjectByName('SpringRidge').material};
}

test('the new slope and weir preserve their batches and leave the timber ridge unpaved',t=>{
 const ordinary=routes(setup(t,false)),spring=routes(setup(t,true));
 assert.deepEqual(spring.draws,ordinary.draws);
 assert.ok(spring.draws.every(([n])=>n>0));
 singleGround(spring.trail);
 singleGround(spring.deck);
 assert.match(spring.deck.fragmentShader,/float fibre=/);
 assert.ok(!spring.ridge.fragmentShader.includes('gardenSlates('));
});

test('both quality levels share the stone outlines, while low skips the last fine ink pass',t=>{
 const light=setup(t,true),m=siltyFloor(light.material());
 const threshold=Number(springSlates.match(/if\(shadeStep<([.\d]+)\)/)[1]);
 light.resize(1600,900,false);
 assert.ok(m.uniforms.shadeStep.value<threshold);
 light.resize(678,381,true);
 assert.ok(m.uniforms.shadeStep.value>=threshold);
 const [base,detail]=springSlates.split('if(shadeStep<');
 assert.match(base,/float joint=/);
 assert.match(base,/float wetEdge=/);
 assert.match(base,/float nursery=/);
 assert.match(detail,/float mark=/);
 // grit calls hash four times. Count the per-fragment work and prohibit
 // hidden loops, additional samplers or dependence on a reflection mesh.
 const code=springSlates.replace(/\/\/[^\n]*/g,'');
 assert.doesNotMatch(code,/\b(?:for|while|texture2D|uniform|time|N|world|paint)\b/);
 const hashes=s=>4*(s.match(/\bgrit\(/g)?.length??0)+(s.match(/\bhash\(/g)?.length??0);
 assert.ok(hashes(base)<=14);
 assert.ok(hashes(springSlates)<=18);
});
