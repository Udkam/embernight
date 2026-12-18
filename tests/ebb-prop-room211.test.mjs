import test from 'node:test';
import assert from 'node:assert/strict';
import {islands} from '../src/game/ebb/delta.js';
import {banks,shoreProps} from '../src/game/ebb/banks.js';
import {buildPropRoomPiece,loosePropGate,propRoom} from '../src/game/ebb/prop-room-set.js';

test('prop-room working silhouettes both stay within original actual obstruction circles',()=>{
 const parts=islands[propRoom].props;
 const kinds=[];
 for(const part of parts){
  const [cx,cy,r,tag]=part,faces=[];
  buildPropRoomPiece({facet:(vertices,colour)=>faces.push([vertices,colour])},part,Math.sign(cx));
  assert.equal(tag,'obelisk');
  assert.ok(faces.length>40);
  const points=faces.flatMap(([q])=>q);
  assert.ok(points.every(([x,h,z])=>Math.hypot(x-cx,z-cy)<r&&h>=0));
  assert.ok(points.some(([,h])=>h===0));
  kinds.push(faces.map(([,colour])=>colour).join(','));
 }
 assert.notEqual(...kinds);
});
test('only the detached prop-room fallback gate is suppressed, not the banks or approach models',()=>{
 const o=islands[propRoom];
 assert.deepEqual(shoreProps(o),[]);
 const marked=banks[o.id].shelf.filter(q=>q.ny<=.142).filter(q=>loosePropGate(o,q));
 assert.deepEqual(marked.map(q=>q.i),[1]);
 assert.ok(!banks.Apron.shelf.some(q=>loosePropGate(islands.Apron,q)));
});