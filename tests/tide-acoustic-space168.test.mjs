import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {passageAcoustics,acousticShelter} from '../src/game/tide/acoustic-space.js';
import {movement,scoreClock} from '../src/game/tide/music.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
const root=process.env.EAVES_FIXTURE;
const load=n=>JSON.parse(readFileSync(root+'/'+n+'.json','utf8'));
function oldProgress(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});return j;
}
test('true reloaded low dry passages do not pick the submerged mix or change either musical clock',{skip:!root},()=>{
 const s=oldProgress(load('166-actual-mid')).s,tea=oldProgress(load('163-old-low-flat')).s;
 const teaDry=acousticShelter(tea),clockDry=acousticShelter(s),a=movement(s);
 assert.equal(teaDry.place,'dry-canopy');assert.equal(clockDry.place,'dry-sluice');
 assert.ok(s.p.floor<-.78&&tea.p.floor<-.94);
 assert.deepEqual(passageAcoustics(s,a,false),{place:'dry-sluice',depth:1,water:.202,wind:5400,score:.792});
 assert.ok(teaDry.water<clockDry.water&&teaDry.wind<clockDry.wind&&teaDry.score>.83);
 assert.equal(movement(s),a);
 assert.deepEqual(passageAcoustics({...s,p:{...s.p,openRoutes:0}},a,false),{place:'water',score:1,wind:1409,water:.572},
  'a hypothetical closed route cannot claim a dry surface');
 assert.equal(passageAcoustics(s,a,true).water,0,'music desk ignores actual surf');
});
test('ordinary deep water, title and combat keep the existing mix targets',{skip:!root},()=>{
 const deep=load('93-reply').state;
 assert.ok(deep.p.floor< -3);
 assert.deepEqual(passageAcoustics(deep,movement(deep),false),{place:'water',score:1,wind:1409,water:.572});
 const straight=load('150-old149-Clappers-won').state;
 assert.equal(passageAcoustics(straight,movement(straight),false).water,.095);
 const fight=load('167-rook-existing-knock').state;
 const combat=passageAcoustics({...fight,fight:{}},'cogRun',false);
 assert.equal(combat.wind,1625);assert.equal(combat.score,1);assert.equal(combat.water,.057);
});

test('both banks of the actual iron intake screen wind only while the walker is below the original metal rims',{skip:!root},()=>{
 const points=[[266.84,140.93],[261.65,141.98],[254.68,143.11],[247.45,142.56],[242.09,142.05]];
 const walk=(j,[x,y])=>{
  const p=j.s.p;let ticks=0;
  while(Math.hypot(x-p.x,y-p.y)>.13&&ticks++<1000){
   const d=Math.hypot(x-p.x,y-p.y);j.step({x:(x-p.x)/d,y:(y-p.y)/d});
   assert.ok(!j.s.fight&&!j.s.panel);
  }
  assert.ok(ticks<1000);
 };
 for(const [source,banks] of [['155-legacy-airlock-both',['Airlock','Bronchus']],['230-BrassWhale-completed-native',['Bronchus','Airlock']]]){
  const original=load(source);assert.ok(validCheckpoint(original));
  let j=oldProgress(original),s=j.s;
  const path=banks[0]==='Airlock'?points:points.toReversed();
  const clock=scoreClock(movement(s)),cash=s.cash,hp=s.p.hp;
  const photo=()=>passageAcoustics(s,movement(s),false),crossed=new Set();
  for(const [i,spot] of [...path,...path.slice(0,-1).reverse()].entries()){
   walk(j,spot);
   assert.equal(scoreClock(movement(s)),clock);
   assert.deepEqual([photo().score,photo().water,s.cash,s.p.hp],[1,.095,cash,hp]);
   if(i===2||i===6){
    crossed.add(s.id);
    assert.ok(s.p.floor<-.56&&s.p.floor>-.66);
    assert.equal(photo().place,'iron-intake');
    assert.ok(photo().wind>=5055&&photo().wind<=5415);
    assert.equal(passageAcoustics(s,movement(s),true).water,0);
    assert.equal(passageAcoustics({...s,fight:{}},movement(s),false).place,null);
    const q=checkpoint(s),before=photo();assert.ok(validCheckpoint(q));
    j=oldProgress(q);s=j.s;assert.deepEqual(photo(),before);
   }else assert.deepEqual([photo().place,photo().wind],[null,6855]);
  }
  assert.deepEqual([...crossed],banks);
  assert.equal(s.id,banks[0]);
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});
