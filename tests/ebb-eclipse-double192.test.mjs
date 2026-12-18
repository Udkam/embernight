import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {lunarFront} from '../src/game/ebb/brush.js';

test('the farther eclipse beat never obscures the current escape side, even if rendered out of array order',()=>{
 const next={kind:'umbra',shape:'wedge',wind:2.844,life:3.177,t:.94};
 const early={...next,wind:1.394,life:1.728};
 assert.equal(lunarFront('Umbra',[next,early]),early);
 assert.equal(lunarFront('Umbra',[next,{...early,t:1.7,hit:true}]).wind,early.wind);
 assert.equal(lunarFront('Umbra',[next,{...early,t:1.74}]),next);
 assert.equal(lunarFront('Umbra',[next,{...early,cut:true}]),next);
 assert.equal(lunarFront('Epicycle',[early,next]),null);
});

test('actual naturally captured shadows were about 1.45s apart and opposite',{skip:!process.env.EAVES_FIXTURE},()=>{
 const p=readFileSync(process.env.EAVES_FIXTURE+'/192-actual-Umbra-double.json','utf8');
 const s=JSON.parse(p).state,marks=s.fight.strokes.filter(q=>q.kind==='umbra'&&q.t<q.wind);
 assert.equal(s.id,'Umbra');assert.equal(s.enemies[0].phase,2);
 assert.equal(marks.length,2);
 const first=lunarFront(s.id,marks);
 assert.ok(Math.abs(marks[1].wind-first.wind-1.45)<1e-12);
 assert.ok(Math.abs(marks[1].a-first.a-Math.PI)<1e-12);
});
