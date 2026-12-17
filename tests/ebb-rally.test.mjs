import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {canEncore,quickRetries} from '../src/game/ebb/rally.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {signals,task,guide} from '../src/game/tide/story.js';
import {charmProgress,journeyGoal,marginNote} from '../src/game/ebb/pursuit.js';
import {areas} from '../src/game/land.js';
import {finished,heart,last,islands,names,reel} from '../src/game/ebb/delta.js';

const act=(j,k)=>{
  const at=j.s.panel?.items.findIndex(o=>o.key===k&&!o.disabled);
  assert.ok(at>=0,k+' / '+j.s.panel?.title);j.press('#'+at);
};
const replay=(j,data)=>{
  for(const x of data)if(typeof x==='string')j.press(x);else{
    const[n,x0,y,mask]=x;
    for(let i=0;i<n;i++)j.step({x:x0,y,light:!!(mask&1),heavy:!!(mask&2),guard:!!(mask&4)});
  }
};
const read=q=>{assert.ok(validCheckpoint(q));const j=new Crossing(q.state.seed,q,{},{});j.resume();return j;};
const fail=()=>voyage({seed:214,loss:['pier'],route:'turn',journey:Crossing,debug:true}).j;
const lossStep=(j)=>{for(let i=0;i<21000&&!j.s.panel;i++)j.step({});assert.equal(j.s.panel?.type,'retry');};
const walk=(j,x,y,t)=>replay(j,[[t,x,y,0]]);

test('cargo resolves ahead of parked retry; a real cross-and-return needs player confirmation',()=>{
  let j=fail();act(j,'settle');
  let s=j.s;
  assert.equal(signals(s)?.action,'再战');
  walk(j,.922,.387,108);
  assert.equal(signals(s)?.id,'letter');
  j.press('interact');
  assert.ok(s.tide.letter&&!s.fight&&!s.tide.ledger.pier);
  assert.equal(s.panel?.title,'半枚印');
  act(j,'resume');
  let r=s.tide.arc.rallies.pier;
  assert.equal(r.left,quickRetries);
  j=read(checkpoint(s));s=j.s;
  assert.ok(s.tide.letter&&s.tide.arc.rallies.pier.held);
  // West and north, from the real cargo peg to the quay's landing.
  for(let i=0;i<4&&s.id==='Docks';i++){
    if(Math.abs(s.p.x)>.57)walk(j,Math.sign(-s.p.x),0,109);
    for(let k=0;k<250&&s.id==='Docks';k++)j.step({x:Math.sign(-s.p.x)*.126,y:-.99});
  }
  assert.equal(s.id,'Steps');assert.ok(!s.fight);
  walk(j,0,1,400);
  assert.equal(s.id,'Docks');assert.ok(!s.fight);
  const mark=s.tide.arc.rallies.pier;
  for(let n=0;n<300&&signals(s)?.id!=='rally';n++){
    const x=mark.x-s.p.x,y=mark.y-s.p.y,len=Math.hypot(x,y);
    j.step({x:x/len,y:y/len});
  }
  assert.equal(signals(s)?.target,'pier');
  j.press('interact');assert.equal(s.panel?.rally,'pier');assert.ok(!s.fight);
  act(j,'rejoin');
  assert.equal(s.fight?.key,'pier');
  assert.equal(s.tide.arc.rallies.pier.left,quickRetries-1);
  assert.ok(!s.tide.ledger.pier&&validCheckpoint(checkpoint(s)));
});

test('two quick retries are finite across loading; only going to the safe landing grants another cycle',()=>{
  let j=fail(),s=j.s;
  const resources=()=>[s.cash,s.stats.kills,s.stats.coins,s.p.hp,s.p.flasks,s.p.focus];
  const old=resources();
  for(let n=quickRetries;n>0;n--){
    j=read(checkpoint(s));s=j.s;assert.equal(s.tide.arc.rallies.pier.left,n);
    act(j,'again');lossStep(j);assert.deepEqual(resources(),old);
  }
  j=read(checkpoint(s));s=j.s;
  assert.equal(s.panel.items.find(q=>q.key==='again'),undefined);
  assert.equal(s.tide.arc.attempts.pier,1+quickRetries);
  assert.ok(!s.tide.ledger.pier&&!s.done.Docks);
  act(j,'rallyHome');
  assert.ok(s.p.y>=59&&s.tide.arc.rallies.pier.fresh&&!s.fight);
  assert.ok(validCheckpoint(checkpoint(s)));
  assert.equal(s.tide.arc.rallies.pier.left,quickRetries);
  for(let k=0;k<250&&signals(s)?.id!=='rally';k++)j.step({x:0,y:-1});
  assert.equal(signals(s)?.id,'rally');
  j.press('interact');act(j,'rejoin');assert.equal(s.tide.arc.rallies.pier.left,quickRetries);
  assert.equal(s.tide.arc.attempts.pier,2+quickRetries);
  j.press('pause');act(j,'putOff');
  assert.ok(s.tide.arc.rallies.pier.held&&!s.fight&&validCheckpoint(checkpoint(s)));
});
test('legacy single-room withdrawals migrate without opening the parked fight or changing the file',()=>{
  const j=fail(),s=j.s;
  const q=structuredClone(s);
  const arc=q.tide.arc;
  delete arc.rallies;arc.defers='pier';arc.fallen=null;const old=checkpoint(q);
  const before=structuredClone(old);
  const revived=read(old),k=revived.s;
  assert.deepEqual(old,before);
  assert.equal(k.tide.arc.rallies.pier.left,quickRetries);
  assert.ok(k.tide.arc.rallies.pier.held&&!k.fight);
  assert.equal(signals(k)?.id,'rally');
});
test('before answering, the recall UI and direct combat entry both refuse all defeated court bosses',()=>{
  const route=passage({above:true,rim:true,collect:true,cinema:true,wharf:true,market:true,duet:true,nightLock:true,measure:true,hunt:true,exchange:true,stop:'answer',snap:['Landscape-done','answer']});
  assert.ok(route.j.s.tide.arc.verdictPending);
  const j=read(route.images[0][1]);
  const room=j.s;Object.assign(room.p,{x:areas.Landscape.x,y:areas.Landscape.y});
  // Pure eligibility probes cover the entire roster; the actual panel and
  // combat entry below are exercised with the real Landscape checkpoint.
  for(const id of names.filter(n=>islands[n].boss)){
    assert.ok(finished(route.j.s,id),id);
    assert.equal(canEncore(route.j.s,'encore'+id),false,id);
  }
  assert.equal(deepSignal(room)?.action,'重读');
  j.press('interact');assert.ok(!room.panel.items.some(o=>o.key==='encore'));
  assert.equal(j.encounter('encoreLandscape'),false);
  assert.ok(!room.fight);
  const after=read(route.images[1][1]);
  act(after,'vow/letgo');
  if(after.s.cut)after.press('skip');
  act(after,'hub');
  for(const id of names.filter(n=>islands[n].boss&&n!==last))assert.ok(canEncore(after.s,'encore'+id),id);
  assert.ok(canEncore(after.s,reel));
  assert.equal(canEncore(after.s,'encoreSounding'),false);
});
test('hunting, four seals, curtain, full charm and free exploration use real chapter data',()=>{
  let j=voyage({journey:Crossing,route:'turn',stop:'stall'}).j;
  assert.match(journeyGoal(j.s).clue,/碗盖/);
  assert.equal(j.s.p.sluice,true);
  const run=passage({above:true,rim:true,send:1,ending:'home',darkroom:true,back:true,
    snap:['Landscape-done','Apron-done','answer','returnDeep','marketReturn']});
  let q=run.images[1][1].state;
  assert.ok(!charmProgress(q).available);
  const copy=structuredClone(q);copy.tide.arc.readings=copy.tide.arc.readings.filter(id=>id!=='Apron');
  assert.doesNotMatch(marginNote(copy,'Apron'),/护符/);
  const pending=run.images[2][1].state;
  assert.match(journeyGoal(pending).clue,/答复/);
  const curtain=run.images[3][1].state;
  assert.equal(curtain.id,heart);assert.match(task(curtain),/暗房/);
  const end=run.images.at(-1)[1].state;
  assert.ok(journeyGoal(end).done);
  assert.equal(task(end),'夜巡已毕，可自由探索');
  assert.equal(guide(end),null);
});
