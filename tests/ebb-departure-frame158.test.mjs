import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {spillGate,spillReady} from '../src/game/ebb/warm-tail.js';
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

const root=process.env.EAVES_FIXTURE;
test('a genuine pre-low-channel bowl save derives only the repair proved by its original ledger',{skip:!root},()=>{
 const cp=JSON.parse(readFileSync(root+'/28-home-wakeStart.json','utf8'));
 assert.equal(cp.state.p.openRoutes,0);
 assert.ok(spillReady(cp.state));
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 assert.equal(j.s.p.openRoutes&spillGate,spillGate);
 assert.equal(j.s.cut.name,'finalSeat');assert.equal(j.s.tide.arc.epilogue,'home');
 const extra=structuredClone(j.s);extra.p.openRoutes|=8388608;
 assert.ok(!validCheckpoint(checkpoint(extra)),'forged unknown routed bit still rejected');
 const unearned=structuredClone(j.s);unearned.tide.arc.workshops=unearned.tide.arc.workshops.filter(x=>x!=='TwinPots');
 assert.ok(!validCheckpoint(checkpoint(unearned)),'mark without source award still rejected');
 for(let i=0;i<850&&j.s.cut;i++)j.step({});
 assert.equal(j.s.panel?.title,'第七只碗');
});
