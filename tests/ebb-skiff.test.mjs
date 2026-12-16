import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {canAsk,lead,awake} from '../src/game/ebb/skiff.js';
import {prerequisite,nextErrand,uncollected,marginNote,carries} from '../src/game/ebb/pursuit.js';
import {names,books,ribbons,heart,islands,last,keyhole} from '../src/game/ebb/delta.js';
import {letter,deepGuide} from '../src/game/ebb/passage.js';
import {guide,signals} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {dist} from '../src/game/land.js';
import {voyage} from './tidal-pilot.mjs';
import {passage} from './ebb-pilot.mjs';

const saved=JSON.parse(readFileSync(new URL('./ebb-06-watch.json',import.meta.url)));
const wait=(j,n)=>{for(let i=0;i<n;i++)j.step({});};
function act(j,k){
  const n=j.s.panel.items.findIndex(q=>q.key===k&&!q.disabled);
  assert.ok(n>=0,k);j.press('#'+n);
}
test('asking in open space and waiting can never make a choice, move a hero, or stamp a save',()=>{
  const j=new Crossing(214,null,{},{});j.press('accept');
  const q=checkpoint(j.s);
  assert.ok(validCheckpoint(q));assert.ok(!canAsk(j.s));
  j.press('skip');wait(j,32);
  const s=j.s,here={...s.p};
  const arc=structuredClone(s.tide.arc);
  assert.equal(s.id,'Docks');assert.ok(!signals(s)&&canAsk(s)&&!awake(s));
  j.press('interact');assert.equal(awake(s),true);assert.match(s.toast.msg,/纸船/);
  assert.equal(guide(s).goal,'Steps');
  wait(j,940);
  assert.equal(awake(s),true);assert.equal(dist(s.p,here),0);
  assert.equal(s.pin,null);assert.equal(s.tide.route,null);assert.deepEqual(s.tide.arc,arc);
  const save=checkpoint(s);assert.ok(validCheckpoint(save));
  const next=new Crossing(214,save,{},{});next.resume();
  assert.equal(awake(next.s),false);
  assert.ok(!JSON.stringify(save.state).includes('"still":'));
});
test('the pilot follows the west stairs underneath, without changing the ns bridge or its pickup',()=>{
  const {j,error}=voyage({journey:Crossing,route:'turn',letter:true,bell:true,style:'arc',stop:'steps'});
  assert.ifError(error);
  const s=j.s;assert.equal(s.id,'Steps');assert.ok(canAsk(s)&&!signals(s));
  j.press('interact');const route=guide(s);
  assert.equal(route.signal,'answer');assert.equal(route.line.at(-1).floor,-3.6);
  assert.ok(route.line.some(q=>q.x<-7));
  const n=lead(s.p,route.line,3);
  assert.ok(n.x<s.p.x);
  assert.equal(s.tide.route,null);assert.equal(s.p.bridge,'ns');assert.equal(s.tide.signal,false);
  const b=lead({x:0,y:0},[{x:1,y:0},{x:1,y:3,floor:-3.6}],2.5);
  assert.deepEqual([b.x,b.y,b.floor],[1,1.5,-1.8]);
});
test('readable letters, actual pickup sockets and navigation agree on every address',()=>{
  const all=names.filter(carries);
  assert.equal(all.length,48);
  assert.deepEqual(names.filter(letter),all);
  const v=passage({seed:214,order:[0],slots:[0],stop:'Washbank-won'});
  const s=v.j.s;
  assert.ok(uncollected(s,s.id));assert.match(marginNote(s,s.id),/寄笺/);
  const route=deepGuide(s);
  assert.ok(route.local);
  assert.ok(dist(route.line.at(-1),letter(s.id))<.01);
  const good=checkpoint(s);assert.ok(validCheckpoint(good));
  const completed=passage({seed:214,order:[0],slots:[0],stop:'Washbank-done'}).j.s;
  assert.equal(uncollected(completed,s.id),false);assert.equal(marginNote(completed,s.id),'');
  assert.equal(nextErrand(completed).id,books[0].rows[1][0]);
});
test('picking seek in a fully explored pre-mail journal goes to the unsent letter, not an empty bridge',()=>{
  const q=saved.find(([k])=>k==='marketReturn')[1],old=structuredClone(q);
  const j=new Crossing(214,q,{},{});j.resume();const s=j.s;
  assert.equal(s.id,'Haven');assert.equal(nextErrand(s).mail,'mail/index/0');
  assert.equal(guide(s).signal,'stall');
  for(let n=0;n<96&&!signals(s);n++)j.step({x:-.7071,y:-.7071});
  assert.equal(signals(s)?.id,'stall');
  j.press('interact');act(j,'descend');wait(j,89);assert.equal(s.id,heart);
  j.press('interact');act(j,'seek');
  assert.equal(s.panel?.leaf?.scene,'address');assert.equal(s.pin,null);
  assert.ok(validCheckpoint(checkpoint(s)));assert.deepEqual(q,old);
});
test('even by side entrances a closed court points at an actionable key',()=>{
  const j=new Crossing(214,null,{},{});j.press('accept');j.press('skip');
  const s=j.s;
  for(const q of [...books,...ribbons]){
    for(const [id] of q.rows)if(keyhole(s,id)){
      const toward=prerequisite(s,id);
      assert.ok(islands[toward]&&toward!==last);
      assert.equal(keyhole(s,toward),'',id+' -> '+toward);
    }
  }
  assert.equal(prerequisite(s,last),heart);
});
