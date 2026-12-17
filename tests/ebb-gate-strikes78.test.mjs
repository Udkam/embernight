import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {gateHands,gateTrack} from '../src/game/tide/gate-strikes.js';
import {inArc,onScreenLine} from '../src/game/contact.js';
import {ahead,cos,sin,dist,direction,wrap} from '../src/game/land.js';
import {patterns} from '../src/game/catalog.js';

const saved=JSON.parse(readFileSync(new URL('./ebb-gate-strikes78-fixture.json',import.meta.url)));
const resume=(tag)=>{
 const entry=saved[tag];
 assert.ok(validCheckpoint(entry));
 const j=new Crossing(214,entry,{},{});
 j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
};
const watch=j=>j.s.enemies.find(q=>q.hp&&q.model==='Twins');
const wait=(j,n,i={})=>{for(let f=0;f<n;f++)j.step(i);};
function threatened(j){
 const {p}=j.s,a=watch(j).attack,spec=patterns[a.id];
 return onScreenLine(j.s,a.origin,p)&&inArc(a.origin,a.a,spec.reach,spec.spread,p,p.r*.891);
}
test('natural watch phase two anticipates the elbow that strikes; each gold parry keeps its original clock',()=>{
 for(const [tag,hand,hp] of [['first-click',1,85],['second-click',-1,73]]){
  const j=resume(tag),e=watch(j);
  assert.deepEqual(gateHands(e.attack.id),[hand]);
  assert.equal(e.side,hand);
  assert.equal(e.attack.cue,true);
  wait(j,11);j.press('guard');wait(j,25,{guard:true});
  assert.equal(j.s.p.hp,hp);
  assert.ok(j.s.p.parryGlow>.35);
  assert.ok(e.hp<e.maxHp);
 }
});
test('the unlocked withdrawal of the face does not suggest a floor direction; the committed slab follows the damaging angle',()=>{
 const wind=resume('red-before-lock'), read=resume('red-commit');
 assert.deepEqual(gateHands(watch(wind).attack.id),[-1,1]);
 assert.deepEqual(gateTrack(wind.s,watch(wind).attack,patterns.floodgate),[]);
 const a=watch(read).attack, lines=gateTrack(read.s,a,patterns.floodgate);
 assert.equal(lines.length,5);
 for(const {part,from,to,length} of lines){
  assert.ok(Math.abs(wrap(direction(a.origin,to)-a.a)-part*patterns.floodgate.spread)<1e-9);
  assert.ok(dist(a.origin,to)<=patterns.floodgate.reach+1e-9);
  assert.ok(onScreenLine(read.s,a.origin,to));
  assert.ok(dist(from,to)===length||Math.abs(dist(from,to)-length)<1e-10);
 }
 const rebuilt=resume('red-commit');
 assert.deepEqual(gateTrack(rebuilt.s,watch(rebuilt).attack,patterns.floodgate),lines);
 assert.ok(validCheckpoint(checkpoint(read.s)));
 assert.deepEqual(gateTrack(read.s,{...a,stage:'recover'},patterns.floodgate),[]);
});
test('a real Hunt column interrupts the visible rays using the same obstruction rule as the blow',()=>{
 const j=resume('red-commit'),a={...watch(j).attack,origin:{x:-38.32,y:-10.02},a:0};
 // This target/heading is a deliberately isolated geometry case, not a
 // recorded player move. The column itself is the existing Hunt collider.
 const to=ahead(a.origin,a.a,patterns.floodgate.reach);
 assert.ok(!onScreenLine(j.s,a.origin,to));
 const lines=gateTrack(j.s,a,patterns.floodgate), ray=lines.find(r=>r.part===0);
 assert.ok(ray.length<4);
 assert.ok(onScreenLine(j.s,a.origin,ray.to));
 assert.ok(!onScreenLine(j.s,a.origin,ahead(ray.to,a.a,.04)));
 assert.ok(lines.some(r=>r.length>5.9),'column must not erase the other side');
});
test('real player inputs: red cannot be parried, turning late can clear the slab on both sides',()=>{
 const idle=resume('red-commit'), hold=resume('red-commit');
 assert.ok(threatened(idle));
 wait(idle,61);wait(hold,28);hold.press('guard');wait(hold,33,{guard:true});
 assert.equal(idle.s.p.hp,50);
 assert.equal(hold.s.p.hp,50);
 assert.equal(hold.s.p.parryGlow,0);
 for(const side of [-1,1]){
  const j=resume('red-commit'),a=watch(j).attack.a,s=j.s;
  wait(j,14);
  const previous=[s.p.x,s.p.y];
  j.press('dash');wait(j,21,{x:-side*sin(a),y:side*cos(a)});
  assert.ok(!threatened(j));
  assert.ok(dist(s.p,{x:previous[0],y:previous[1]})>4);
  wait(j,26);
  assert.equal(s.p.hp,73);
  assert.equal(watch(j).hp,677);
 }
});
