import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {groundLatch,holdPlantedFoot} from '../src/game/tide/stride-plant.js';
import {bootContact} from '../src/game/tide/first-motion.js';

test('a real stance latches one boot and releases on stop, a sharp turn, rewind or interruption',()=>{
 const update=groundLatch(),boots=[{x:1.25,y:2.02},{x:1.43,y:1.83}];
 const p={x:1,y:2,a:0.03,floor:.07,walk:0,speed:4.8},s={};
 const a=update(s,p,boots);assert.equal(a[0],null);assert.equal(a[1].x,1.43);
 p.x+=.15;p.walk+=.13;
 const moved=[{x:1.26,y:2.10},{x:1.48,y:1.94}];
 assert.equal(update(s,p,moved)[1].x,1.43);
 p.a+=.73;assert.equal(update(s,p,moved)[1].x,1.48);
 p.walk=0;assert.equal(update(s,p,boots)[1].x,1.43);
 assert.deepEqual(update(s,p,null),[null,null]);
 p.speed=.63;assert.deepEqual(update(s,p,boots),[null,null]);
});

test('two real rotations reduce drift with the authored boot equation without moving either leg pivot',()=>{
 const root=new T.Group(),thigh=new T.Group(),shin=new T.Group();
 root.add(thigh);thigh.add(shin);root.position.set(12,0,-9);thigh.position.set(.12,.89,.06);shin.position.set(0,-.34,0);
 shin.rotation.x=.26;
 const beforePos=shin.position.toArray(),rootPos=root.position.toArray();
 shin.updateWorldMatrix(true,false);const boot=bootContact(shin.matrixWorld.elements);
 const q=holdPlantedFoot(thigh,shin,{x:boot.x+.17,y:boot.z-.21,weight:1});
 assert.ok(q.moved&&q.after<q.before*.57,JSON.stringify(q));
 assert.deepEqual(shin.position.toArray(),beforePos);assert.deepEqual(root.position.toArray(),rootPos);
 const far=holdPlantedFoot(thigh,shin,{x:80,y:-9,weight:1});assert.equal(far.moved,false,'never stretch an unreachable limb');
});
