import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {bankPreview,sightOfBank,bankLine,bankReceiver,bankCache} from '../src/game/ebb/bank-cues.js';
import {dewPair} from '../src/game/ebb/dew-bloom.js';
import {inkResidue} from '../src/game/ebb/ink-borrow.js';
import {touched} from '../src/game/ebb/paint.js';
import {dist,direction,ahead,cos,sin,PI} from '../src/game/land.js';
import {lockCandidate} from '../src/game/intent.js';
import {passage} from './ebb-pilot.mjs';

const {arena} = JSON.parse(readFileSync(new URL('./ebb-dew89-fixture.json',import.meta.url)));
const close=(a,b,eps=1e-6)=>Math.abs(a-b)<=eps;
function paused(slot=arena){
 assert.ok(validCheckpoint(slot));
 const j=new Crossing(slot.state.seed,slot,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;(j.s.transition||j.s.countdown>0)&&i<240;i++)j.step({});
 assert.equal(j.s.id,'Dewfall');
 return j;
}
const hold=(j,n,keys={})=>{for(let i=0;i<n;i++)j.step(keys);};
const until=(j,condition,max=400)=>{
 for(let i=0;i<max;i++){
  if(condition(j.s))return;
  j.step({});
 }
 assert.fail('timed out: '+JSON.stringify(sightOfBank(j.s)));
};
const seen=s=>[s.p.hp,sightOfBank(s).finished];
const circles=s=>(s.fight?.strokes||[]).filter(z=>z.bankPetal&&!z.cut);
const im=q=>({x:q.x,y:q.y,r:q.r});
function encounter(){
 const j=paused();until(j,s=>bankPreview(s)?.petals?.length===2,160);
 assert.ok(validCheckpoint(checkpoint(j.s)));
 assert.equal(j.s.p.hp,109);
 return j;
}
function walk(j,dest,n=95){
 for(let i=0;i<n&&dist(j.s.p,dest)>.17;i++){
  const a=direction(j.s.p,dest);j.step({x:cos(a),y:sin(a)});
 }
}

test('both predictions are fixed before the two real roles create the two exact same circles',()=>{
 const j=encounter(),s=j.s,view=bankPreview(s),saved=checkpoint(s);
 assert.equal(view.a.model,'Radical');assert.equal(view.b.model,'Seedling');
 assert.equal(view.locked,true);assert.ok(dist(...view.petals)>3.45);
 assert.ok(view.petals.every(p=>!lockCandidate(s,p,10)&&!s.enemies.some(e=>e===p)));
 assert.match(bankLine(s),/双芽/);
 const rev=paused(saved);assert.deepEqual(bankPreview(rev.s).petals,view.petals);
 hold(rev,32,{x:1});
 assert.deepEqual(bankPreview(rev.s).petals,view.petals);
 until(rev,s=>circles(s).length===2);
 const z=circles(rev.s);assert.deepEqual(z.map(im),view.petals.map(im));
 assert.deepEqual(z.map(z=>z.owner),[view.a.id,view.b.id]);
 assert.deepEqual(z.map(z=>[z.wind,z.power]),[[.522,21],[.938,16]]);
 assert.ok(validCheckpoint(checkpoint(rev.s)));
});

test('separate hit clocks punish standing on either center, while a normal step through the gap works',()=>{
 const mid=checkpoint(encounter().s);
 const waiting=paused(mid);const p=bankPreview(waiting.s).petals;
 until(waiting,s=>s.p.hp<109);assert.deepEqual(seen(waiting.s),[88,1]);
 const late=paused(mid);hold(late,35);walk(late,p[1]);
 assert.ok(dist(late.s.p,p[1])<.2);
 until(late,s=>circles(s).length===2&&circles(s)[0].t>circles(s)[0].wind);
 assert.equal(late.s.p.hp,109);
 assert.ok(!touched(circles(late.s)[0],late.s.p,.114));
 assert.ok(touched(circles(late.s)[1],late.s.p,.114));
 until(late,s=>s.p.hp<109);
 assert.deepEqual(seen(late.s),[93,1]);assert.equal(circles(late.s)[1].hit,true);
 const go=paused(mid);hold(go,38);walk(go,ahead(go.s.p,0,2.55));
 until(go,s=>circles(s).length===2&&circles(s)[1].t>circles(s)[1].wind);
 assert.deepEqual(seen(go.s),[109,1]);
 assert.ok(circles(go.s).every(z=>!z.hit&&!touched(z,go.s.p,.114)));
});

test('a physical light cut interrupts both blooms and leaves the original borrowable residue',()=>{
 const j=encounter(),s=j.s,old=bankPreview(s);
 hold(j,12);
 j.press('light',PI*.5,'look');hold(j,25,{aim:PI*.5,intent:'look'});
 assert.ok(old.petals.length===2&&!bankPreview(s));assert.equal(sightOfBank(s).broken,1);
 assert.equal(inkResidue(s)?.kind,'petal');
 hold(j,165);
 assert.deepEqual(circles(s),[]);
 assert.equal(s.p.hp,109);
 assert.ok(validCheckpoint(checkpoint(s)));
});

test('a late re-aim request does not move an already drawn live pair',()=>{
 const j=encounter(),s=j.s,q=sightOfBank(s),view=bankPreview(s),cast=q.scene;
 // Ask the targeting planner the same question as a queued charged answer.
 // This is a protocol-edge fixture, not a claim of a native charge-press map route.
 const queued=ahead(view.petals[0],0,2.19);
 q.pending=queued;
 assert.deepEqual(bankPreview(s).petals,view.petals);
 assert.deepEqual(dewPair(s,{...cast,front:queued},queued)[0],{...dewPair(s,{...cast,front:queued})[0]});
 assert.ok(!close(dewPair(s,{...cast,front:queued},queued)[0].x,view.petals[0].x));
 assert.ok(validCheckpoint(checkpoint(s)));
 until(j,s=>circles(s).length===2);
 assert.deepEqual(circles(s).map(im),view.petals.map(im));
 assert.deepEqual(q.pending,queued);assert.ok(close(q.next-s.fight.timer,1.07,.009));
 assert.ok(!q.opening);
});

test('an imported live pair from before fixed fronts has a valid target and no state migration',()=>{
 const j=encounter(),s=j.s;
 const q=sightOfBank(s),prior=bankPreview(s);
 q.scene.front=null; // Older published checkpoint shape, not developer warp.
 const snapshot=checkpoint(s);
 assert.ok(validCheckpoint(snapshot));
 const old=paused(snapshot);
 assert.deepEqual(bankPreview(old.s).petals,prior.petals);
 until(old,s=>circles(s).length===2);
 assert.deepEqual(circles(old.s).map(im),prior.petals.map(im));
});
test('the real cut, charge and pacing route now opens the cache after victory, but only when aimed at its grille',()=>{
 for(const opens of [true,false]){
  const j=encounter(),s=j.s,b=s.fight,q=sightOfBank(s),goal=bankReceiver(s);
  hold(j,12);j.press('light',PI*.5,'look');hold(j,25,{aim:PI*.5,intent:'look'});
  assert.ok(inkResidue(s));assert.equal(q.broken,1);
  const a=direction(inkResidue(s),goal)+(opens?0:.77),input={aim:a,intent:'look'};
  hold(j,24,input);j.press('heavy',a,'look');hold(j,74,{...input,heavy:true});hold(j,34,input);
  assert.equal(q.borrowed,1);assert.ok(!inkResidue(s)&&q.pending&&!q.opening);
  const aim={...q.pending},dest={x:s.p.x+3,y:s.p.y+2};
  let telegraph;
  for(let i=0;i<870&&!q.finished;i++){
    const preview=bankPreview(s);
    if(preview){telegraph??=preview.petals;assert.deepEqual(preview.petals,telegraph);}
    const d=direction(s.p,dest);
    j.step(dist(s.p,dest)>.28?{x:cos(d),y:sin(d)}:{});
  }
  assert.equal(q.finished,1);assert.equal(q.calls,2);
  assert.ok(telegraph&&dist(aim,telegraph[0])<.5);
  assert.deepEqual(circles(s).map(im),telegraph.map(im));
  assert.equal(q.opening,opens);
  const pre=checkpoint(s);assert.ok(validCheckpoint(pre));
  if(!opens)continue;
  const v=passage({fromCheckpoint:pre,finish:false,collect:false,sideTrip({s,battle,walk,command,wait}){
    const plunder=()=>s.tide.arc.bankFinds||[];
    battle('Dewfall');assert.ok(s.tide.arc.openedBanks.includes('Dewfall'));
    const cache=bankCache(s);assert.ok(cache&&!plunder().includes('Dewfall'));
    walk(cache.pos,.543);
    const coins=s.cash;
    command('interact');
    assert.ok(plunder().includes('Dewfall'));
    assert.ok(!bankCache(s));
    assert.equal(s.cash,coins+17);
    if(s.panel?.type==='talk')command('accept');
    wait(17);assert.equal(plunder().filter(id=>id==='Dewfall').length,1);
  }});
  assert.equal(v.j.s.id,'Dewfall');assert.ok(validCheckpoint(checkpoint(v.j.s)));
 }
});
