import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {ahead,dist,direction,cos,sin,lineDist} from '../src/game/land.js';
import {cableRead} from '../src/game/tide/haul-cue.js';
import {cable,haulLimits,hooked} from '../src/game/tide/foes.js';
import {habit} from './pilot.mjs';

let fixture;
voyage({journey:Crossing,seed:214,route:'rush',stop:'tow',onMark:(n,s)=>{if(n==='tow')fixture=checkpoint(s);}});
function begin(){
 const j=new Crossing(214,fixture,{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let k=0;k<250&&(j.s.countdown||j.s.transition);k++)j.step({});
 return j;
}
const worker=s=>s.enemies.find(e=>e.model==='Hauler');
const idle=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
function waitForWind(j,goal=null){
 const s=j.s,e=worker(s);
 for(let n=0;n<260;n++){
  const a=e.attack;
  if(a?.id==='moor'&&a.locked&&a.stage==='wind')return a;
  if(a?.id==='moor')assert.equal(cableRead(s,e,a),null);
  const d=goal&&dist(s.p,goal)>.22?direction(s.p,goal):null;
  j.step(d==null?{}:{x:cos(d),y:sin(d)});
 }
 assert.fail('No genuine locked winch');
}

test('two rails, a real rounded tip and the slack hole match the current cable, and the previous hit still pulls',()=>{
 const j=begin(),s=j.s;
 assert.notEqual(s.toast?.msg,'靠近曳索工，钩索便会松开。');
 const e=worker(s),a=waitForWind(j),q=cableRead(s,e,a);
 assert.equal(q.state,'lane');
 assert.ok(hooked(s,e,a));
 assert.equal(q.rail.length,2);
 assert.equal(q.half,haulLimits.half);assert.equal(q.slack,haulLimits.slack);
 const c=cable(e,a,s.id);
 assert.deepEqual(c.to,q.to);
 for(const edge of q.rail)for(const p of edge)assert.ok(Math.abs(lineDist(p,a.origin,c.to)-haulLimits.half)<1e-7);
 for(const tip of q.tip)assert.ok(Math.abs(dist(tip,c.to)-haulLimits.half)<1e-7);
 for(const gap of q.gap)assert.ok(Math.abs(dist(gap,a.origin)-haulLimits.slack)<1e-7);
 const start={...s.p};idle(j,76);
 assert.equal(s.p.hp,98);assert.ok(dist(start,s.p)>3.7);
 assert.equal(s.tide.snags,undefined);
});

test('ordinary late sidestep leaves the locked band without invulnerability or changing the announced path',()=>{
 const j=begin(),s=j.s,e=worker(s),a=waitForWind(j),q=cableRead(s,e,a),start={...s.p};
 idle(j,11);idle(j,33,{y:1});
 assert.ok(dist(start,s.p)>1.13);
 assert.equal(s.p.steps,start.steps);assert.equal(s.p.dodge,null);
 assert.ok(!hooked(s,e,a));assert.deepEqual(q,cableRead(s,e,a));
 idle(j,32);assert.equal(s.p.hp,110);
});

test('lure it onto the physical stump, then take the existing punish window without reducing incoming threat',()=>{
 const j=begin(),s=j.s,e=worker(s),a=waitForWind(j,{x:-25,y:19}),q=cableRead(s,e,a),start={...s.p};
 assert.equal(q.state,'snag');assert.equal(q.wall,'stump');assert.equal(q.rail.length,0);
 const wall=cable(e,a,s.id).post;
 assert.ok(Math.abs(dist(wall,q.to)-wall.r-.105)<1e-7);
 assert.ok(!hooked(s,e,a));
 idle(j,69);
 assert.equal(s.p.hp,110);assert.equal(dist(start,s.p),0);
 assert.equal(s.tide.snags,1);assert.ok(e.stagger>1);
 assert.equal(e.hp,e.maxHp);assert.ok(validCheckpoint(checkpoint(s)));
 assert.equal(cableRead(s,e),null);
});

test('short release never draws a false line past the real rounded cap or adds a second rectangle',()=>{
 const j=begin(),s=j.s,e=worker(s),a=waitForWind(j);
 // Exercise geometry at two legal snapshots: in the real battle the same
 // locked data is produced when a hero moves inward just before the lock.
 for(const [d,state] of [[.83,'slack'],[1.27,'lane']]){
   const locked={...a,aim:ahead(a.origin,a.a,d)};
   const q=cableRead(s,e,locked);
   assert.equal(q.state,state);assert.equal(q.rail.length,0);
   if(state==='lane'){
     const c=cable(e,locked,s.id);
     assert.ok(q.tip.every(p=>dist(p,locked.origin)>=haulLimits.slack-1e-7));
     assert.ok(q.tip.every(p=>Math.abs(dist(p,c.to)-haulLimits.half)<1e-7));
   }
 }
});

test('both real evasion options still leave an achievable full win with one legitimate settlement',()=>{
 for(const route of ['walk','snag']){
   const j=begin(),s=j.s;
   waitForWind(j,route==='snag'?{x:-25,y:19}:null);
   if(route==='walk'){idle(j,11);idle(j,33,{y:1});}
   else idle(j,66);
   for(let n=0;n<2650&&s.fight;n++){
     const input=habit({s,press:k=>j.press(k)},'arc',n);
     j.step(input);
     if(s.death)assert.fail(route+' died after the known opening');
   }
   assert.equal(s.tide.ledger.tow,'won');
   assert.equal(s.tide.arc.cleared.filter(x=>x==='tow').length,1);
   assert.equal(s.stats.fights,2);
   assert.ok(s.results.gain>0&&s.p.hp>0);
 }
});
