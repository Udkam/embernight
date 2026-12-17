import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {movement,incoming,parts} from '../src/game/tide/music.js';
import {bookStrokes} from '../src/game/ebb/record-hand.js';
import {clockFor,nocturnes,suites} from '../src/game/ebb/program.js';
import {cycles,paces} from '../src/game/tide/soundbank.js';

test('one real Remember scene moves from blank page through the scored nib to the same continuous aftermath',()=>{
 const v=passage({seed:216,ending:'remember',order:[3,5,1,2],slots:[0,2,3,5],collect:false,playWake:true,
  snap:['answer','wakeStart','endDeep','returnDeep']});
 const state=k=>v.images.find(([x])=>x===k)[1];
 const c=new Crossing(216,state('wakeStart'),{},{});c.resume();
 assert.equal(movement(c.s),'bookBefore');
 for(let n=0;c.s.cut&&c.s.cut.index===0&&n<370;n++)c.step({});
 assert.equal(c.s.cut.index,1);
 assert.equal(movement(c.s),'bookPen');
 while(c.s.cut&&c.s.cut.elapsed<bookStrokes.at(-1).to+.162)c.step({});
 assert.equal(movement(c.s),'bookNamed');
 while(c.s.cut)c.step({});
 assert.equal(movement(c.s),'bookRest');
 const tab=new Crossing(216,state('returnDeep'),{},{});tab.resume();
 assert.equal(movement(tab.s),'vowWay');
 const pre=new Crossing(216,state('answer'),{},{});pre.resume();
 assert.deepEqual(incoming(pre.s,movement(pre.s)),['bookBank','bookInk']);
 const skip=new Crossing(216,state('wakeStart'),{},{});skip.resume();skip.press('skip');
 assert.equal(movement(skip.s),'bookRest');
 assert.deepEqual([skip.s.p.x,skip.s.p.y,skip.s.p.hp,skip.s.cash,skip.s.tide.arc.decisions],
  [c.s.p.x,c.s.p.y,c.s.p.hp,c.s.cash,c.s.tide.arc.decisions]);
});
test('the quiet cue and its answer each use the same two authored, length-aligned stems and not the battle roll',()=>{
 for(const k of ['bookBefore','bookPen','bookNamed','bookRest']){
  assert.equal(clockFor[k],'nameless-folio');
  assert.ok(parts[k]&&suites[k].bookBank);
 }
 assert.equal(cycles.bookBank,80/3);assert.equal(cycles.bookBank,cycles.bookInk);
 assert.equal(paces.bookBank,72);assert.equal(paces.bookBank,paces.bookInk);
 assert.ok(suites.bookPen.bookBank<suites.bookBefore.bookBank);
 assert.ok(suites.bookNamed.bookInk>suites.bookPen.bookInk);
 assert.deepEqual(nocturnes.find(n=>n.title==='一行迟到')?.takes,['空行','落笔','写完']);
 for(const name of ['bookBank','bookInk']){
  const bytes=readFileSync(new URL('../src/assets/audio/tide/'+name+'.mp3',import.meta.url));
  assert.ok(bytes.length>200000&&bytes.length<340000);
 }
});
test('legacy record replay and the three other ending cue identities are untouched',()=>{
 const s={run:true,id:'DryHeart',tide:{chronicle:{modern:false},arc:{epilogue:'remember'}},cut:{name:'finalBook'}};
 assert.equal(movement(s),'vowQuiet');
 for(const [scene,k] of [['finalGo','vowWay'],['finalEcho','vowCoda'],['finalSeat','vowWay']]){
  s.cut.name=scene;
  s.tide.chronicle.modern=true;
  assert.equal(movement(s),k);
 }
});
