import test from 'node:test';
import assert from 'node:assert/strict';
import {departureFrame,wakeSkiff,departure,dawnLine} from '../src/game/ebb/dawn-mooring.js';
import {wakeScenes,wakeChoices} from '../src/game/ebb/farewell.js';
test('the departure camera follows the original moving skiff without writing gameplay pose or shortening the farewell',()=>{
 const room={x:548,y:0,id:'DryHeart'};
 for(const portrait of [true,false])for(let i=0;i<=44;i++){
   const u=i/44,q=wakeSkiff(u),f=departureFrame(room,u,u,portrait);
   assert.ok(Math.abs(f.x-q.x-room.x)<.39&&Math.abs(f.z-q.z-room.y)<.75);
   assert.ok(f.w>6.8&&f.w<10.55);
   assert.ok(f.phi>.17);
 }
 assert.equal(wakeChoices.letgo,'finalGo');
 assert.deepEqual(wakeScenes.finalGo.map(q=>q[1]),[1.456,2.781]);
 assert.equal(departure(1.1,0,false).depart,0);
 assert.ok(departure(1.72,1,false).depart>0);
 assert.equal(departure(.3,1,true).depart,.82);
 const a=dawnLine({loose:1,depart:.82},0),b=dawnLine({loose:1,depart:.82},1);
 assert.ok(a.every((q,k)=>Math.abs(q-b[k])<1e-8));
});
