import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {guide,signals} from '../src/game/tide/story.js';
import {echoTiming,strikeTube,tubeGesture,tubePose} from '../src/game/tide/pipe-echo.js';

let below,above;
voyage({journey:Crossing,seed:214,route:'reply',stop:'below',
 onMark:(name,s)=>{if(name==='below')below=checkpoint(s);if(name==='steps')above=checkpoint(s);}});
function restore(p,settings={}){
  assert.ok(validCheckpoint(p));
  const j=new Crossing(p.state.seed,p,settings);
  j.resume();if(j.s.panel?.type==='wake')j.press('accept');
  for(let n=0;n<260&&(j.s.countdown||j.s.transition);n++)j.step({});
  return j;
}
function idle(j,n){for(let k=0;k<n;k++)j.step({});}
const progress=s=>[s.id,s.p.x,s.p.y,s.p.floor,s.p.hp,s.cash,s.tide.route,s.tide.signal,s.tide.revision];

test('the actual two downstair pipe calls remain separated, leaving the reply space unfilled even with zero motion',()=>{
  const j=restore(below);assert.equal(tubePose(j.s).stage,'waiting');
  // The original save has heard this call; replay the production timing
  // function on its live renderer state, not a fabricated second checkpoint.
  strikeTube(j.s,'call');
  assert.deepEqual(tubePose(j.s).leaves,[0,0,0]);
  idle(j,35);assert.deepEqual(tubePose(j.s).leaves,[1,0,0]);
  assert.deepEqual(tubePose(j.s,true).leaves,[1,0,0]);
  idle(j,72);assert.deepEqual(tubePose(j.s,true).leaves,[1,1,0]);
  assert.equal(tubePose(j.s).stage,'waiting');
  assert.equal(j.s.tide.signal,false);
  assert.equal(j.s.tide.route,null);
  assert.equal(signals(j.s)?.id,'answer');
  const deck=restore(above);strikeTube(deck.s,'call');assert.equal(tubePose(deck.s),null);
});

test('a true input replies once before the visible answer; no extra progress, reward, route or saved animation',()=>{
  const spoken=restore(below),silent=restore(below,{filmCaptions:false});
  idle(spoken,20);idle(silent,20);
  assert.equal(tubeGesture(silent.s),0);
  for(const j of [spoken,silent]){
    j.press('interact');
    const s=j.s;assert.equal(s.tide.signal,true);assert.equal(s.tide.route,'reply');
    assert.equal(s.p.bridge,'ns');assert.equal(guide(s)?.signal,'eastRiser');
    assert.equal(tubePose(s).stage,'knock');
    assert.equal(tubePose(s).leaves[2],0);
    assert.equal(s.notes.filter(q=>q.clip==='note'&&q.delay===echoTiming.return).length,1);
  }
  assert.match(spoken.s.toast.msg,/我听见了/);
  assert.doesNotMatch(silent.s.toast?.msg||'',/我听见了/);
  assert.deepEqual(progress(spoken.s),progress(silent.s));
  idle(silent,25);assert.ok(tubeGesture(silent.s)>.32);
  assert.equal(tubeGesture(silent.s,true),0);
  const qp=checkpoint(silent.s);assert.ok(validCheckpoint(qp));
  assert.ok(!Object.hasOwn(qp.state,'pipeEcho'));
  const returned=restore(qp);assert.equal(tubePose(returned.s).stage,'received');
  assert.deepEqual(tubePose(returned.s).leaves,[1,1,1]);
  assert.equal(tubePose(returned.s).lever,0);
  idle(silent,75);assert.equal(tubePose(silent.s).stage,'unfold');
  const forward=tubePose(silent.s).leaves[2];assert.ok(forward>0&&forward<1);
  idle(silent,65);assert.deepEqual(tubePose(silent.s).leaves,[1,1,1]);
  const before=progress(silent.s);silent.press('interact');
  assert.deepEqual(progress(silent.s),before);
  assert.equal(tubePose(silent.s).stage,'received');
  assert.equal(tubeGesture(silent.s),0);
});

test('an actual step can continue straight toward the east stair while the reply mechanism unfolds',()=>{
  const j=restore(below);idle(j,20);j.press('interact');
  const p=j.s.p,x=p.x,signal=j.s.tide.signal,revision=j.s.tide.revision;
  for(let k=0;k<77;k++)j.step({x:1});
  assert.ok(p.x>x+2.7);assert.equal(p.floor,-3.6);
  assert.equal(tubeGesture(j.s),0);
  assert.equal(j.s.tide.signal,signal);
  assert.equal(j.s.tide.revision,revision);
  assert.equal(guide(j.s)?.signal,'eastRiser');
});
