import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {traceKind,traceTouch,tracePlan,tracePoint,traceTravel,validTrace} from '../src/game/ebb/borrowed-ink-trace.js';
const root=process.env.EAVES_FIXTURE;
test('the water-ink master locks an actual old corner, dries behind the blade, and does not punish leaving it',{skip:!root},()=>{
 const cp=JSON.parse(readFileSync(root+'/153-organic-active.json','utf8'));
 assert.ok(validCheckpoint(cp));
 const z=cp.state.fight.strokes.find(z=>z.kind===traceKind),[a,b,c]=z.inkTrail,p=cp.state.p;
 assert.ok(validTrace(z));
 assert.equal(cp.state.fight.strokes.filter(z=>['seal','ink'].includes(z.kind)).length,0,'no painted verse obscures authored cue');
 assert.deepEqual(tracePoint(z,0),a);
 assert.deepEqual(tracePoint(z,z.reach),c);
 assert.ok(!traceTouch({...z,t:z.wind+.04},c,.08));
 assert.ok(traceTouch({...z,t:z.wind+traceTravel-.04},c,.08));
 assert.ok(!traceTouch({...z,t:z.wind+traceTravel-.04},a,.08),'dry first end no longer damages');
 assert.ok(z.inkTrail.slice(0,2).every(q=>cp.state.fight.footmarks.some(p=>q.x===p.x&&q.y===p.y)));
 assert.equal(tracePlan({...cp.state,fight:{footmarks:[p,p,p,p,p]}},cp.state.enemies[0],p),null);
 for(const mode of ['standing','leave']){
   const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
   if(j.s.panel?.type==='wake')j.press('accept');
   while(j.s.countdown)j.step({});
   const before=j.s.p.hp;
   for(let i=0;i<270;i++){
    j.step(mode==='leave'&&i<39?{x:0,y:-1}:{});
    if(i===55)assert.ok(validCheckpoint(checkpoint(j.s)),'armed reload at an ordinary instant');
   }
   assert.equal(j.s.p.hp,mode==='standing'?before-14:before);
 }
});
