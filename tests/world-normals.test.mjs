import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {sluiceTrip} from './ebb-sluice-replay.mjs';

// Inspect the actual material, then mirror its normal operation in Three.
// The lighting test does not compile GLSL or claim to sample GPU pixels.
function projection(t){
 const light=lighting({info:{}});
 t.after(()=>light.dispose());
 const vertex=light.material().vertexShader;
 const source=vertex.match(/\bN\s*=\s*normalize\s*\(([^;]+)\)\s*;/)?.[1].replace(/\s+/g,'');
 if(source==='mat3(modelMatrix)*normal')return (n,m)=>n.transformDirection(m);
 assert.match(source,/^\(?normalMatrix\*normal\)?\*mat3\(viewMatrix\)$/);
 return (n,m,mv,back)=>n.applyMatrix3(mv).transformDirection(back);
}
function compare(mesh,view,project){
 const m=mesh.matrixWorld,normals=mesh.geometry.attributes.normal;
 const modelView=mesh.modelViewMatrix.clone().multiplyMatrices(view,m);
 const mv=mesh.normalMatrix.clone().getNormalMatrix(modelView),back=view.clone().transpose();
 const n=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),sun=new T.Vector3(-.55,1,.44).normalize();
 const world=n.clone(),expected=n.clone(),old=n.clone(),sign=Math.sign(m.determinant());
 let error=0,prior=0,lightShift=0;
 for(let i=0;i<normals.count;i++){
  // Independent reference: a normal must stay perpendicular to both
  // tangent directions after the canopy folds around its local handle.
  n.fromBufferAttribute(normals,i).normalize();
  if(Math.abs(n.x)<.9)x.set(1,0,0);else x.set(0,1,0);
  x.cross(n);y.crossVectors(n,x);
  x.transformDirection(m);y.transformDirection(m);
  expected.crossVectors(x,y).normalize().multiplyScalar(sign);
  old.copy(n).transformDirection(m);
  project(world.copy(n),m,mv,back);
  error=Math.max(error,world.distanceTo(expected));
  prior=Math.max(prior,old.distanceTo(expected));
  lightShift=Math.max(lightShift,Math.abs(Math.max(0,old.dot(sun))-Math.max(0,expected.dot(sun))));
 }
 assert.ok(error<1e-6,mesh.name+' normal error '+error);
 return {prior,lightShift};
}

test('world light follows the physical ribs during a snip and reopening without turning the gate or blade',async t=>{
 const actors=await actorStage(),j=sluiceTrip(110),project=projection(t);
 const camera=new T.OrthographicCamera(-15,15,9,-9,.1,72);
 const walk=(n,x,y)=>{for(let i=0;i<n;i++)j.step({x,y});};
 j.press('dash');walk(22,1,0);
 for(const [i,look] of [[0,[0,22,24]],[1,[24,37,13]]]){
  if(i)walk(72,0,-1);
  actors.show(j.s,!!i,i?390/844:16/9);
  camera.position.set(...look);camera.lookAt(new T.Vector3(0,0,0));camera.updateMatrixWorld();
  const sample=name=>compare(actors.named(name),camera.matrixWorldInverse,project);
  const folded=sample('BrollySilk_skin');
  assert.ok(folded.prior>1&&folded.lightShift>.7);
  assert.ok(sample('Moonblade_surface').prior<1e-6);
  assert.ok(sample('SunkenGate_surface').prior<1e-6);
 }
 walk(198,0,0);actors.show(j.s);
 const opened=compare(actors.named('BrollySilk_skin'),camera.matrixWorldInverse,project);
 assert.ok(opened.prior<.15);
});
