import assert from 'node:assert/strict';
import test from 'node:test';
import {streetFrame,groundAxes,groundAim} from '../src/game/street-frame.js';

function view(x,y,ratio=16/9,reduced=false,state={}){
 const home={x,z:y,phi:.766,theta:0,w:25};
 const s={p:{x,y},tide:{voyage:true},...state};
 return streetFrame(s,ratio,home,reduced);
}
test('sightlines descend to the bell, lift at the foot of the ramp and reveal the pump from above',()=>{
 const gate=view(189,30),deck=view(181,18),low=view(188,12),well=view(241,43);
 assert.ok(gate.z<25&&gate.x<188&&gate.phi<.48);
 assert.ok(deck.phi<low.phi-.08&&well.phi>low.phi+.18);
 assert.ok(gate.theta>0&&well.theta<0);
 assert.equal(view(189,30,16/9,true).theta,0);
 assert.equal(view(181,18,16/9,true).phi,view(189,30,16/9,true).phi);
 for(const state of [{fight:{}},{cut:{}},{tide:{voyage:true,relaying:true}},{tide:{voyage:true,turn:1}}]){
  assert.deepEqual(view(189,30,16/9,false,state),{x:189,z:30,phi:.766,theta:0,w:25});
 }
});
test('the hero remains inside the play area in landscape and portrait, with no jump as the road changes address',()=>{
 for(const ratio of [16/9,21/9,4/3,1,390/844,.87]){
  let previous=null;
  for(let i=400;i>=-160;i--){
   let y=i*.1;
   const x=188.4+.07*(y-15);
   const q=view(x,y,ratio);
   const [right,down]=groundAxes(x-q.x,y-q.z,-q.theta);
   const py=.5+down*Math.sin(q.phi)*ratio/q.w;
   assert.ok(Math.abs(right)<.31*q.w&&py>.2&&py<.769,[x,y,ratio,py]);
   if(previous){
    assert.ok(Math.abs(previous.theta-q.theta)<.019);
    assert.ok(Math.abs(previous.phi-q.phi)<.029);
    assert.ok(Math.abs(previous.w-q.w)<1.254);
   }
   previous=q;
  }
 }
});
test('the held keys, free-aim sticks and touch vectors agree across camera bearings',()=>{
 assert.equal(groundAim(null,.1),null);assert.equal(groundAim(undefined,.1),undefined);
 for(let i=-24;i<=24;i++){
  const yaw=i/100;
  for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1],[.4,-.6],[.1,.91],[-.2,-.7]]){
   const [u,v]=groundAxes(x,y,yaw);
   const [qx,qy]=groundAxes(u,v,-yaw);
   const aim=groundAim(Math.atan2(y,x),yaw);
   const norm=Math.hypot(x,y);
   assert.ok(Math.hypot(qx-x,qy-y)<1e-8);
   assert.ok(Math.hypot(u-norm*Math.cos(aim),v-norm*Math.sin(aim))<1e-8);
  }
 }
});
