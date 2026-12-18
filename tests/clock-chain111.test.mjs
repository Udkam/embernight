import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {bellSights} from '../src/game/ebb/seventh-sights.js';
import {chainNote} from '../src/game/ebb/clock-chain.js';
import {dist,direction,cos,sin,PI} from '../src/game/land.js';

const route={seed:216,order:[3,5,1,2],slots:[0,2,3,5],collect:false,ending:'remember'};
const shots=new Map(),notes=[];
let ordinary;
function inputRoute(){
 ordinary??=passage({...route,inspect(s){
   const b=s.fight,u=b.bellScore,v=u?.live;
   if(v?.name!=='chain'||shots.has(v.beat))return;
   const z=b.strokes.find(q=>q.id===v.mark),sv=checkpoint(s);
   assert.ok(validCheckpoint(sv));
   shots.set(v.beat,sv);notes.push({at:b.timer,end:v.expires,wind:z.wind,z:{...z}});
 }});
 return ordinary;
}
function from(beat){
 inputRoute();
 const sv=shots.get(beat),j=new Crossing(sv.state.seed,sv,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let k=0;k<550&&j.s.countdown>0;k++)j.step({});
 assert.ok(!j.s.countdown);
 return j;
}
function until(j,fn,step=()=>({}),max=600){
 for(let i=0;i<max&&!fn();i++)j.step(step());
 assert.ok(fn(),'timed gameplay state was not reached');
}
const boss=s=>s.enemies.find(e=>e.model==='Anchorite'&&e.hp);

test('the whole chain is finite, spaced, recovers, then the actual fourth-seal route still resolves',()=>{
 const q=inputRoute();
 assert.deepEqual([...shots.keys()],[1,2,3,4]);
 notes.forEach((k,i)=>{
  if(i>0)assert.ok(k.at>notes[i-1].end+.286);
  assert.ok(k.wind>=.70);
 });
 assert.equal(q.j.s.tide.arc.epilogue,'remember');
 assert.ok(q.bouts.find(q=>q.id==='DryHeart'&&q.won));
});
test('a real first-rail hit does not lock the second action: after it a precise guard cuts the remaining chain',()=>{
 const j=from(1),s=j.s,b=s.fight,u=b.bellScore,hp=s.p.hp;
 until(j,()=>s.p.hp<hp);
 assert.equal(hp-s.p.hp,19);
 until(j,()=>u.live?.beat===2);
 assert.ok(!s.p.stun);
 const p=s.stats.perfect;
 until(j,()=>b.strokes.find(z=>z.clockBeat===2)?.t>=.657);
 j.press('guard');
 until(j,()=>u.chain.ended==='parry');
 assert.ok(s.stats.perfect>p);
 assert.equal(s.p.hp,hp-19);
 assert.ok(boss(s).stun>.73);
 assert.ok(!s.fight.strokes.some(z=>z.clockBeat>2));
});
test('terminal mark is locked to the saved ground; walking out preserves HP and opens a real response',()=>{
 for(const offset of [0,PI*.5]){
  const j=from(4),s=j.s,b=s.fight,u=b.bellScore,mark=b.strokes.find(z=>z.clockBeat===4),hp=s.p.hp;
  const points=[],fake={segment:(x0,y0,x1,y1)=>points.push([x0,y0],[x1,y1]),shape(){}};
  bellSights(fake,s,p=>[p.x,p.y]);
  assert.ok(points.length>=32);
  for(const [x,y] of points)assert.ok(Math.abs(dist({x,y},mark)-mark.r)<.00001);
  assert.match(chainNote(4),/出圈/);assert.doesNotMatch(chainNote(4),/背面/);
  const away=direction(boss(s),s.p)+offset;
  until(j,()=>dist(s.p,mark)>3.35,()=>({x:cos(away),y:sin(away)}));
  const where=[mark.x,mark.y];
  until(j,()=>u.chain.ended==='recover');
  assert.deepEqual([mark.x,mark.y],where);
  assert.equal(s.p.hp,hp);
  assert.ok(boss(s).stun>.75);
  assert.ok(u.next-b.timer>.9);
 }
});
