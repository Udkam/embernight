import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {thalweg} from '../src/game/ebb/ink-channel.js';
import {feeds,outlet} from '../src/game/ebb/ink-outlet.js';
import {mountInkFlow} from '../src/game/ebb/ink-flow.js';
import {deepTask,deepSignal,deepGuide} from '../src/game/ebb/passage.js';
import {inkPass} from './ebb-ink-outlet-replay.mjs';
import {inkFirst} from './ebb-ink-run-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

function batch(){
 const v=[];
 return {facet(p){
  for(let i=2;i<p.length;i++)v.push(...p[0],...p[i-1],...p[i]);
 },bake(m){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));
  return new T.Mesh(g,m);
 }};
}

test('the high shoulder carries water over its true surveying mark and the three seals lie on their own cuts',()=>{
 for(const to of feeds){
  const path=thalweg(to),q=outlet(to),offer=path.pose(3.024);
  assert.ok(Math.hypot(offer.x-q.x,offer.y-q.y)<.001);
  assert.ok(path.length>path.landing+4);
  let last=0,high=0;
  for(let i=0;i<path.length;i+=.066){
   const p=path.pose(i);
   assert.ok(Math.abs(path.find(p)-i)<1e-5);
   assert.ok(Math.abs(p.h-last)<.071);last=p.h;high=Math.max(high,p.h);
   assert.ok(p.h>.035);
   for(const d of [-.42,.42]){
    const z=path.pose(i,d);
    assert.ok(Math.abs(Math.hypot(p.x-z.x,p.y-z.y)-.42)<1e-6);
   }
  }
  assert.ok(to==='Moonpool'?high>1.04:high<.09);
 }
});

test('single drifting wick, correct seal, active foam and no leftover projection after each replay',()=>{
 const root=new T.Group(),paint=mountInkFlow(root,batch,lighting({info:{}}));
 const draw=(s,reduced=false,fold=false)=>paint(s,s.now,{reduced},fold);
 const get=n=>root.getObjectByName(n);
 for(const to of feeds){
  inkPass(to,{visit(key,j){
   const s=j.s;draw(s);
   if(key==='offer'){
    assert.ok(get('Sealed'+to).visible&&!get('Released'+to).visible);
    assert.ok(!deepSignal(s,true)&&!deepGuide(s));
    assert.ok(deepTask(s).includes('轻斩'));
   }
   if(key==='raised'||key==='offer'){
    assert.ok(!get('RunningInk'+to)?.visible);return;
   }
   if(key==='break'){
    assert.ok(get('Released'+to).visible&&!get('Sealed'+to).visible);
    assert.ok(!deepGuide(s));
    assert.ok(deepTask(s).startsWith('顺水'));
    const pulse=get('RunningInk'+to).material.uniforms.flood.value;
    assert.ok(pulse.y>=3.024&&pulse.y<3.71);
   }
   if(key==='run'||key==='cue'){
    const p=get('RunningInk'+to),m=p.material.uniforms;
    assert.ok(p.visible&&feeds.every(k=>k===to||!get('RunningInk'+k)?.visible));
    assert.equal(get('Afloat').visible,key==='run');
    assert.equal(m.flood.value.z,key==='run'?0:1);
    draw(s,true);
    assert.equal(m.flood.value.x,0);assert.ok(m.flood.value.y>m.bow.value.x);
    const pose=get('Afloat').position.toArray();
    paint(s,s.now+2.31,{reduced:true});
    assert.deepEqual(get('Afloat').position.toArray(),pose);
   }
  }});
 }
 root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.attributes;
  assert.ok(g.position.count>8&&g.position.array.every(Number.isFinite));
  if(o.name.startsWith('RunningInk')){
   assert.equal(g.currentSpan.count,g.position.count);
   assert.ok(g.currentSpan.array.every(Number.isFinite));
  }
 });
 const s=replayTheater(inkFirst()).s;
 draw(s);assert.ok(feeds.every(k=>!get('RunningInk'+k).visible));
 draw(s,false,true);assert.ok(!get('WrittenWaters').visible);
 draw({...s,done:{}});assert.ok(!get('WrittenWaters').visible);
});
