import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {driftBeacon,driftCueFrame} from '../src/game/ebb/drift-guide.js';
import {driftHeight,driftClue} from '../src/game/ebb/drift.js';
import {dist,direction,cos,sin,combatClear,lineFree} from '../src/game/land.js';

const archive=JSON.parse(readFileSync(new URL('./ebb-drift-crest73.json',import.meta.url)));
function scene(delay){
 assert.ok(validCheckpoint(archive));
 const j=new Crossing(214,archive,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 for(let k=0;k<delay;k++)j.step({});
 return j;
}
function crossing(j,goal,dash=false){
 const s=j.s,q=s.fight.drift,no=q.steps,hp=s.p.hp,foe=s.enemies[0].hp;
 if(dash)j.press('dash');
 for(let n=0;n<198&&q.steps===no;n++){
   const a=goal?direction(s.p,goal):0,walk=dash||goal&&dist(s.p,goal)>.018;
   j.step(walk?{x:cos(a),y:sin(a)}:{});
 }
 assert.equal(q.steps,no+1);
 assert.equal(s.enemies[0].hp,foe);
 return s.p.hp-hp;
}
test('the real same crest keeps reachable walking windows, even after the committed dash in the oldest archive',()=>{
 for(const n of [0,36,123]){
  const j=scene(n),s=j.s,p=s.p;
  const a=driftBeacon(s);
  assert.equal(a?.kind,'roof');
  assert.ok(!n?!!p.dodge:!p.dodge);
  assert.ok(combatClear(s.id,p,a.z,p.r)&&lineFree(s.id,p,a.z,p.r));
  assert.ok(a.walk<=a.d+.001);
  assert.match(driftClue(s),/白檐还有落脚处/);
  assert.equal(crossing(j,a.z),0);
  assert.ok(driftHeight(s,p)>=s.fight.drift.water+.163);
 }
});
test('a genuine last false recommendation becomes directionless, while real timed dash and flood damage are unchanged',()=>{
 const j=scene(126),s=j.s;
 assert.ok(s.fight.drift.floodMark>.051&&s.fight.drift.floodMark<.054);
 assert.equal(driftBeacon(s),null);
 // No edge arrow or standing icon when the remaining ordinary strides cannot
 // reach safe support. The crest remains: this is not an invulnerability fix.
 assert.equal(driftCueFrame(s,p=>[p.x*2,p.y*2],{w:334,h:706,portrait:true}),null);
 assert.match(driftClue(s),/掐准再冲/);
 assert.equal(crossing(j,{x:340.9962,y:190.00730677740697}),-23);
 assert.equal(crossing(scene(126),null,true),0);
});
