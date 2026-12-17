import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {artCost,impact} from '../src/game/contact.js';
import {lockedFoe,selectMark,underCursor} from '../src/game/intent.js';
import {huntRoom,huntBoss,huntAnswer,huntMotion,newHunt,leaveLure} from '../src/game/ebb/reed-hunt.js';

const tour={order:[3],slots:[0,3,5],collect:false,finish:false};
test('a trace follows only the moving body, and taking a paid bait interrupts normal close tracking',()=>{
 const t=newHunt(0);t.hidden=true;t.until=3.46;
 const e={x:1,y:1},p={x:3,y:1},see=()=>true;
 huntMotion(t,0,e);huntMotion(t,.15,e);assert.equal(t.trail.length,1);
 e.x=1.52;huntMotion(t,.22,e);assert.equal(t.trail.length,2);
 assert.equal(huntAnswer(t,.25,e,p,see),null,'dwell before revealing');
 assert.equal(huntAnswer(t,.68,e,p,see),'track');
 assert.equal(huntAnswer(t,.68,e,p,()=>false),null,'no through-wall exposure');
 assert.ok(leaveLure(t,.71,p));assert.equal(leaveLure(t,.74,p),false);
 assert.equal(huntAnswer(t,.76,e,p,see),null);
 e.x=1.72;assert.equal(huntAnswer(t,.8,e,p,see),'lure');
});

test('track and the equipped original veil both win through actual input from a normal save',()=>{
 for(const mode of ['track','lure']){
  let method=0,seen=0,hasCost=false;
  const v=passage({...tour,hunt:mode,snap:[huntRoom+'-hidden',huntRoom+'-done'],inspect(s){
   const b=s.fight,q=b.reedHunt;
   if(!q)return;
   if(q.cast&&s.form==='veil'&&s.p.clone>0&&s.p.artCD>0&&s.p.focus<=100-artCost(s)+.1)hasCost=true;
   if(q.hidden)seen++;
   if(q.open===mode)method++;
  }});
  assert.ok(seen&&method,v.bouts.at(-1).id+' '+mode);
  if(mode==='lure')assert.ok(hasCost,'real equip, focus deduction and existing cooldown');
  assert.ok(v.bouts.some(q=>q.id===huntRoom&&q.won));
  const files=Object.fromEntries(v.images),hidden=files[huntRoom+'-hidden'];
  assert.ok(validCheckpoint(hidden));
  const bad=structuredClone(hidden.state);
  bad.enemies.find(e=>e.model===huntBoss).targetable=true;
  assert.equal(validCheckpoint(checkpoint(bad)),false);
  const j=new Crossing(hidden.state.seed,hidden,{},{});j.resume();
  if(j.s.panel?.type==='wake')j.press('accept');
  const s=j.s,e=s.enemies.find(e=>e.model===huntBoss);
  assert.equal(lockedFoe(s),null);assert.equal(selectMark(s,s.p.a,100),null);
  assert.equal(underCursor(s,{},e),0,'aim indicator must not reveal the body');
  assert.equal(impact(s,e,{damage:50,stagger:10,heavy:true}),0,'no invisible hit');
  j.pause();const i=s.panel.items.findIndex(q=>q.key==='putOff');assert.ok(i>=0);
  j.press('#'+i);
  if(s.panel?.items.some(q=>q.key==='putOff'))j.press('#'+s.panel.items.findIndex(q=>q.key==='putOff'));
  assert.ok(!s.fight&&!s.enemies.length&&validCheckpoint(checkpoint(s)));
  assert.equal(files[huntRoom+'-done'].state.tide.ledger['undertow'+huntRoom],'won');
 }
});

test('loss restarts at the local weir without a hidden target or duplicate settlement',()=>{
 const v=passage({...tour,hunt:true,lose:huntRoom,snap:[huntRoom+'-retry',huntRoom+'-done']});
 assert.deepEqual(v.bouts.filter(q=>q.id===huntRoom).map(q=>q.won),[false,true]);
 const [loss,win]=v.images.map(r=>r[1].state);
 assert.equal(loss.id,huntRoom);assert.equal(loss.fight,null);
 assert.equal(loss.tide.ledger['undertow'+huntRoom],undefined);
 assert.equal(win.tide.ledger['undertow'+huntRoom],'won');
});
