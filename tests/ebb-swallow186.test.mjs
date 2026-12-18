import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {swallowPose,articulateSwallow} from '../src/game/ebb/swallow-actors.js';

function held(id){return Object.freeze({id:47,flank:1,attack:Object.freeze({id,stage:'wind',wind:.726,winded:.677})});}
test('long dart and near wing-cut held frames have different tilt, wing sweep and fork spread',()=>{
 const straight=swallowPose(held('swiftV'),1,true),near=swallowPose(held('splitWing'),1,true);
 assert.ok(straight.pitch<-.25&&near.pitch>.16);
 assert.ok(straight.sweep>near.sweep+.5);
 assert.ok(near.fold>straight.fold+.38);
 assert.ok(straight.tail>near.tail+.75);
 assert.deepEqual(straight,swallowPose(held('swiftV'),12,true));
 assert.deepEqual(near,swallowPose(held('splitWing'),12,true));
});
test('forks, wings and head really are physical articulated roots; no game state is driven by the pose',()=>{
 const b=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),d=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 const names=['Body','Head','WingL','WingR','TailL','TailR'];
 const fake=Object.fromEntries(names.map(n=>[n,{rotation:{set(...q){[this.x,this.y,this.z]=q;}}}]));
 for(const n of names)assert.ok(d.nodes.some(x=>x.name==='Forktail'+n),'missing physical '+n);
 const state=held('swiftV'),root={position:{x:17,y:.8,z:23}};
 articulateSwallow(state,root,n=>fake[n],2,true);
 assert.ok(fake.TailR.rotation.y>0&&fake.TailL.rotation.y<0);
 assert.ok(fake.WingL.rotation.y<-.5&&fake.WingR.rotation.y>.5);
 assert.equal(root.position.x,17);assert.equal(root.position.z,23);
 assert.ok(root.position.y<1.02);
 assert.equal(state.attack.winded,.677);
});
