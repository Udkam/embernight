import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {passageAcoustics,acousticShelter} from '../src/game/tide/acoustic-space.js';
import {movement} from '../src/game/tide/music.js';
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
