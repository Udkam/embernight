import test from 'node:test';
import assert from 'node:assert/strict';
import {paintLionFuse} from '../src/game/ebb/lion-fuse-sight.js';

const outline=Array.from({length:45},(_,i)=>[Math.cos(i*Math.PI/22)*7,Math.sin(i*Math.PI/22)*4]);
function paint(t,reduced=false){
 const calls=[];
 const d=Object.fromEntries(['shape','segment','text','circle'].map(f=>[f,(...a)=>calls.push([f,...a])]));
 const z=Object.freeze({beat:3,x:0,y:0,t,wind:1});
 paintLionFuse(d,z,p=>[p.x,p.y],outline,t,t>=1,reduced);
 return calls;
}

test('unlit, lit, and live firecrackers retain their exact collision perimeter and local beat',()=>{
 for(const t of [.21,.83,1.05]){
  const commands=paint(t);
  assert.deepEqual(commands[0][1],outline);
  assert.equal(commands.find(x=>x[0]==='text')[1],'3');
 }
 assert.ok(paint(.83).filter(x=>x[0]==='segment').length>paint(.21).filter(x=>x[0]==='segment').length);
 assert.notEqual(paint(1.11)[1][2],paint(.83)[1][2]);
});
test('reduced motion keeps the wick and live boundary but removes traveling sparks',()=>{
 assert.ok(paint(1.11).some(x=>x[0]==='circle'));
 assert.ok(!paint(1.11,true).some(x=>x[0]==='circle'));
 assert.equal(paint(.83,true)[1][1],outline);
 assert.equal(paint(1.11,true)[1][1],outline);
});
