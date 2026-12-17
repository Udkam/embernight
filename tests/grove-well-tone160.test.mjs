import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {areas,clear,tideLand} from '../src/game/land.js';
import {groveWellTone,installGroveWellTone} from '../src/game/tide/grove-well-tone.js';
const pits=areas.Grove.walls.filter(q=>q.type==='pit');
test('moonwood wells keep their actual rim shape and collision, only turning down well emission',()=>{
 for(const w of pits){
  const rim=groveWellTone(w.x+w.r-.09,w.y,-.13,[.73,.93],[.0,.44,.55]);
  const deep=groveWellTone(w.x,w.y,-2.3,[.73,.68],[.0,.44,.55]);
  assert.ok(rim&&rim.emissive<.17&&deep.emissive<.09);
  assert.equal(groveWellTone(w.x+w.r-.09,w.y,-.13,[.77,.014],[.34,.34,.34]),null);
  assert.equal(groveWellTone(w.x+w.r+1.2,w.y,.05,[.77,.65],[.34,.34,.34]),null);
  const p={...w,floor:0};
  assert.ok(!clear(p,.392,'Grove'));
  assert.ok(!tideLand.support(p,.392,p));
 }
 const w=pits[0],root=new T.Group();
 root.position.set(w.x,0,w.y);
 const g=new T.BufferGeometry();
 g.setAttribute('uv',new T.Float32BufferAttribute([.74,.07,.77,.02],2));
 g.setAttribute('position',new T.Float32BufferAttribute([w.r-.09,-.142,0,w.r+1.2,.051,0],3));
 g.setAttribute('color',new T.Float32BufferAttribute([.1,.4,.8,1,.2,.3,.4,1],4));
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial());root.add(mesh);
 const apply=installGroveWellTone({GroveStone:root});
 assert.equal(apply(true),1);
 assert.notEqual(mesh.geometry,g);
 assert.equal(mesh.geometry.getAttribute('uv').getY(1),g.getAttribute('uv').getY(1));
 assert.ok(mesh.geometry.getAttribute('uv').getY(0)>.82);
 assert.deepEqual(mesh.geometry.getAttribute('position').array,g.getAttribute('position').array);
 apply(false);assert.equal(mesh.geometry,g,'non-tide original stays byte-for-byte');
});
