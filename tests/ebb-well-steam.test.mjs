import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drawWellSteam,foremostSteam} from '../src/game/ebb/well-steam-sight.js';

test('the imminent actual steam beat keeps the active shelter, not the veiled or consumed beat',()=>{
 const a={kind:'steam',shape:'saucer',t:1.4,wind:1.83,life:2.18}, b={...a,wind:3.78,life:4.12,veiled:1.66};
 assert.equal(foremostSteam([b,a]),a);
 assert.equal(foremostSteam([b,{...a,hit:true}]),null);
 b.t=1.7;assert.equal(foremostSteam([b,{...a,hit:true}]),b);
});
test('even overlapping safety leaves each clip the steam out instead of refilling their overlap',()=>{
 const rules=[],calls=[];
 const c={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(m){rules.push(m);},stroke(){calls.push('batch');}};
 const d={c,shape(){},segment(){},text(){}};
 const z={kind:'steam',shape:'saucer',leaves:[{u:0,v:0,r:2.69},{u:.9,v:1,r:2.69}]};
 assert.equal(drawWellSteam(d,z,(x,y)=>[x,y],[[-5,-5],[5,-5],[5,5],[-5,5]],true,false,.55),true);
 assert.deepEqual(rules,[undefined,'evenodd','evenodd']);assert.deepEqual(calls,['batch']);
});
