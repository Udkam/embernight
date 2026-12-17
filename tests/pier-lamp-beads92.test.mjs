import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {task} from '../src/game/tide/story.js';
import {mothVolley,mothWings} from '../src/game/moth-volley.js';

const frames=(j,n,keys={})=>{for(let i=0;i<n;i++)j.step(keys);};
const until=(j,when,n=660)=>{
 for(let k=0;k<n;k++){
  if(when(j.s))return;
  j.step({});
 }
 assert.fail('missing timed state '+JSON.stringify(j.s.enemies?.map(e=>[e.model,e.attack?.id,e.darts])));
};
const actual=s=>s.enemies.find(e=>e.hp>0&&e.model==='Moth');
const shots=(s,id)=>s.shots.filter(q=>q.owner===id&&!q.ally);
function arrival(){
 const j=new Crossing(214,null,{},{});
 j.press('accept');
 const s=j.s;
 assert.equal(s.cut?.name,'kindle');j.press('skip');
 frames(j,224,{y:-1});
 assert.equal(s.fight?.key,'pier');
 j.press('light');frames(j,98,{light:true});
 frames(j,43,{y:1});
 until(j,s=>actual(s)?.attack?.id==='lateGlow'&&actual(s).attack.stage==='wind'&&!actual(s).attack.locked);
 assert.equal(s.p.hp,110);
 return j;
}
function resume(snap){
 assert.ok(validCheckpoint(snap));
 const j=new Crossing(snap.state.seed,snap,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let k=0;(j.s.transition||j.s.countdown>0)&&k<240;k++)j.step({});
 return j;
}

test('ordinary fresh inputs lead to two real lamp beads, with the second wing still loaded after the first launches',()=>{
 const j=arrival(),s=j.s,e=actual(s),opening=mothVolley(e);
 assert.equal(opening.beat,'wind');
 assert.equal(shots(s,e.id).length,0);assert.match(task(s),/两颗/);
 until(j,()=>mothVolley(e)?.beat==='aim-set');
 const aiming=mothVolley(e);
 const a=mothWings(aiming,-1),b=mothWings(aiming,1);
 assert.notEqual(Math.abs(a[1]),Math.abs(b[1]));
 until(j,()=>shots(s,e.id).length===1);
 const launched=shots(s,e.id)[0],pending=mothVolley(e);
 assert.equal(launched.speed,7.29);assert.equal(pending.beat,'second-held');
 assert.match(task(s),/还有一颗/);
 const lead=mothWings(pending,pending.handed),lag=mothWings(pending,-pending.handed);
 assert.ok(lead[1]*pending.handed<0&&lag[1]*-pending.handed>0);
 until(j,()=>shots(s,e.id).some(q=>q.speed===9.455));
 const later=shots(s,e.id).find(q=>q.speed===9.455);
 assert.notEqual(launched.id,later.id);assert.ok(later.t<launched.t);
 assert.equal(mothVolley(e),null);
 assert.ok(validCheckpoint(checkpoint(s)));
});

test('a live checkpoint preserves the second bead but an actual side walk after lock avoids it',()=>{
 const origin=arrival();until(origin,s=>mothVolley(actual(s))?.beat==='aim-set');
 const saved=checkpoint(origin.s);
 const j=resume(saved),e=actual(j.s),x=j.s.p.x;
 assert.equal(mothVolley(e)?.beat,'aim-set');
 frames(j,48,{x:1});frames(j,70);
 assert.ok(j.s.p.x>x+2);
 assert.equal(j.s.p.hp,110);
 const control=resume(saved),target=actual(control.s);
 until(control,s=>mothVolley(target)?.beat==='second-held');
 const live=checkpoint(control.s),b=resume(live),again=actual(b.s);
 assert.equal(mothVolley(again)?.beat,'second-held');
 until(b,s=>shots(s,again.id).some(q=>q.speed===9.455));
 assert.equal(mothVolley(again),null);
});

test('stoop, no active spell, stun and death do not advertise a second lamp bead',()=>{
 const attack={id:'lateGlow',stage:'recover',left:.6},e={model:'Moth',hp:100,darts:.2,attack,side:1};
 assert.equal(mothVolley(e)?.beat,'second-held');
 for(const event of [{hp:0},{stagger:1},{stun:.1},{darts:0},{attack:null},{attack:{id:'stoop',stage:'wind',left:.27}}])
  assert.equal(mothVolley({...e,...event}),null);
 const held={...e,side:-1};
 assert.deepEqual(mothWings(mothVolley(e),1).map(Math.abs),mothWings(mothVolley(held),-1).map(Math.abs));
});
