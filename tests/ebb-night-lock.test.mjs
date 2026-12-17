import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {creeks,crossings,finished,roadAllowed,deltaWaves} from '../src/game/ebb/delta.js';
import {lockCourt,lockKey,lockHarbor,lockLocal,lockPads,onLockPad,watch} from '../src/game/ebb/lock-layout.js';
import {watchState,shiftCard,lockCrank,wetPoint} from '../src/game/ebb/lock-watch.js';
import {lockCraft} from '../src/game/ebb/lock-craft.js';
import {lockSurfaceState} from '../src/game/ebb/lock-water.js';
import {lockCandidate} from '../src/game/intent.js';
import {ahead,clear,cos,direction,dist,lineFree,pathAround,PI,sin} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';
import {touchSlots} from '../src/game/tide/ribbon.js';
import {sameNightOrders} from './night-lock-replay.mjs';

const tour={seed:214,order:[3],slots:[0,1,2,3,4,5],rim:true,nightLock:true,collect:false,finish:false,prepareReturn:true,counterplay:true};
const proof=(s,name)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),name);
 if(process.env.LOCK_PROOF)writeFileSync(resolve(process.env.LOCK_PROOF,'24-'+name+'.json'),JSON.stringify(q));
 return q;
};
function tick(j,n,input={}){
 for(let i=0;i<n;i++){j.step(input);j.s.notes.length=0;}
}
function until(j,goal,input={},limit=920){
 for(let k=0;k<limit&&!goal();k++)tick(j,1,typeof input==='function'?input(k):input);
 assert.ok(goal(),JSON.stringify({stage:watchState(j.s)?.scene,time:j.s.fight?.timer,phase:j.s.enemies.map(e=>e.phase),actors:j.s.enemies.map(e=>e.model)}));
}
function control(){
 const j=passage({...tour,stop:'FloodOffice-start'}).j,s=j.s;
 s.countdown=0;s.transition=0;s.toast=null;
 Object.assign(s.p,lockLocal([-.71,2.83]),{a:0,kx:0,ky:0,buffer:[],blink:0,stun:0});
 for(const [i,e] of s.enemies.entries())
  Object.assign(e,lockLocal([i?5.98:-5.47,-5.3]),{gather:0,windCD:29,think:3.31,kx:0,ky:0});
 return j;
}
function park(s,p,a=0){
 assert.ok(clear(p,.45,s.id));
 Object.assign(s.p,p,{a,kx:0,ky:0,stun:0,hurt:0,blink:0,dodge:null,guard:0,buffer:[],swing:null,charge:0,lag:0});
}
const water=s=>s.fight.strokes?.find(z=>z.kind==='riseWater');
const mark=s=>s.fight.strokes?.find(z=>z.kind==='fallWeight');
function walk(j,target,goal=.76,limit=260){
 const s=j.s;
 until(j,()=>dist(s.p,target)<goal,()=>{
   const q=pathAround(s.id,s.p,target)[0]||target,a=direction(s.p,q);
   return {x:cos(a),y:sin(a)};
 },limit);
}
test('genuinely different physical cast, pivots and tower, one route across the lock in both directions',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),doc=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
 const roots=doc.scenes[0].nodes.map(i=>doc.nodes[i].name);
 assert.deepEqual(deltaWaves[lockKey],[watch]);
 for(const name of [...watch,'NightSluiceWorks','SluiceSaltTread','SluiceFieldDial','SluiceFieldPlummet'])
   assert.equal(roots.filter(x=>x===name).length,1);
 for(const name of ['SluiceDialHandle','SluiceJamFork'])assert.ok(doc.nodes.some(q=>q.name===name));
 for(const name of watch)for(const joint of ['Body','Head','ArmL','ArmR','LegL','LegR','Plate'])
  assert.ok(doc.nodes.some(q=>q.name===name+joint),name+joint);
 assert.ok(doc.nodes.some(q=>q.name==='NightSluiceSpool'));
 assert.equal(new Set(watch).size,2);
 for(const [x,y,rx,ry] of lockPads){
   assert.ok(clear(lockLocal([x,y]),.48,lockCourt)&&onLockPad(lockLocal([x,y]),.2));
   assert.equal(onLockPad(lockLocal([x,y+ry+.08])),false);
 }
 assert.ok(roadAllowed(null,crossings.WatchHandoffWalk));
});

test('ordinary full-input runs win both orders; surviving rules and the one paper reward are different',()=>{
 // These full Chapter IV input tapes cover both actual kill orders and let
 // the living partner get far enough into their distinct solo pattern.
 for(const [seed,order,solo] of [[79,'weight','driftPin'],[981,'gauge','hingeSweep']]){
  const seen=new Set();let max=0,setup=false,finish=false;
  const v=passage({...tour,seed,snap:['FloodOffice-start','nightLock-card'],
  skirmish({s}){
    const q=watchState(s),e=s.enemies.find(k=>k.hp>0);
    if(q?.first!==order||finish||!e)return;
    // Use actual footwork to leave room for the surviving partner to show
    // the new move; a stronger/shorter player combo should not hide it.
    const away=direction(e,s.p);
    for(const bend of [0,.67,-.67,PI*.5,-PI*.5]){
      const a=away+bend;
      if(clear(ahead(s.p,a,.96),.49,s.id))return {x:cos(a),y:sin(a)};
    }
    return {};
  },inspect(s){
    const q=watchState(s);if(!q)return;
    const z=s.fight.strokes||[];
    max=Math.max(max,s.enemies.filter(e=>e.hp&&['wind','live'].includes(e.attack?.stage)).length);
    for(const f of z)seen.add(f.kind);
    assert.ok(!['fallWeight','riseWater'].every(k=>z.some(w=>w.kind===k&&w.t>=w.wind&&!w.hit)), 'weight and flood must not damage in the same instant');
    if(q.scene?.stage===0&&!setup){setup=true;proof(s,'handoff-'+order);}
    if(z.some(f=>f.kind===solo)&&!finish){finish=true;proof(s,'survivor-'+order);}
  },sideTrip({s,walk,roam,command,wait}){
    assert.ok(s.tide.arc.lockSigned&&s.tide.arc.lockFirst===order);
    const prior=s.cash;walk(shiftCard(s),.52);command('interact');wait(26);assert.equal(s.cash,prior);
    for(const next of [lockHarbor,lockCourt]){
     const way=creeks[s.id].find(q=>q.path.slug==='WatchHandoffWalk');assert.ok(way&&roadAllowed(s,way.path));
     roam(next,[way]);assert.equal(s.id,next);
    }
  }});
  assert.ok(v.bouts.some(b=>b.id===lockCourt&&b.won));
  assert.equal(v.j.s.id,'Sounding');
  assert.ok(max<=1&&setup&&finish&&seen.has('riseWater')&&seen.has(solo),Array.from(seen).join(','));
  assert.equal(lockCraft(v.j.s),null);
  for(const [id,q] of v.images)if(process.env.LOCK_PROOF)
    writeFileSync(resolve(process.env.LOCK_PROOF,'24-'+id+'-'+order+'.json'),JSON.stringify(q));
 }
 const q=passage({...tour,battleStyle:{FloodOffice:'hold'},debug:true,retries:0});
 assert.ok(!q.bouts.find(b=>b.id===lockCourt)?.won);
 assert.match(q.error?.message,/lost FloodOffice/);
 assert.ok(!finished(q.j.s,lockCourt)&&!q.j.s.tide.arc.lockSigned);
});

test('interact really reverses the hydraulic track, heavy brake really suppresses the weight, white stone is a third answer',()=>{
 const j=control(),s=j.s,q=watchState(s);
 until(j,()=>q.scene&&s.fight.timer-q.scene.since>.155);
 const m=q.scene,side=m.row;
 assert.ok(pathAround(s.id,s.p,m.wheel).length);
 walk(j,m.wheel,.818,125);assert.ok(lockCrank(s));
 assert.ok(touchSlots(s,{w:450,h:892,portrait:true,small:true},null).some(v=>v.key==='interact'&&v.label==='改水'));
 const visible=lockCraft(s);assert.ok(visible.wheelOpen);assert.equal(visible.wheel,m.wheel);assert.equal(visible.weight,m.p);
 assert.equal(lockSurfaceState(s),null);
 proof(s,'crank-ready');j.press('interact');assert.equal(q.diverted,1);assert.equal(m.row,-side);
 const directed=lockCraft(s);assert.equal(directed.heading,-visible.heading);assert.ok(directed.turned&&!directed.wheelOpen);
 until(j,()=>!!water(s));const moved=water(s);assert.equal(moved.flood,-side);
 assert.equal(lockSurfaceState(s).side,moved.flood);assert.equal(lockSurfaceState(s).bank,moved.dry);
 tick(j,3);assert.equal(lockSurfaceState(s,true).phase,0);assert.ok(lockSurfaceState(s).phase>0);
 assert.equal(wetPoint(moved,lockLocal([0,side*3.1]),.07),false);
 assert.ok(wetPoint(moved,lockLocal([0,-side*3.1]),.07));
 proof(s,'crank-diverted');

 const brake=control(),r=brake.s,t=watchState(r);
 until(brake,()=>t.scene&&r.fight.timer-t.scene.since>.161);
 const k=t.scene,g=direction(r.p,k.p),start=ahead(k.p,g+PI,1.947);
 assert.ok(lineFree(r.id,start,k.p,.397));park(r,start,g);
 proof(r,'brake-ready');brake.press('heavy',g,'look');tick(brake,55,{aim:g,intent:'look'});
 assert.equal(t.braked,1);assert.equal(k.counter,'brake');assert.ok(!mark(r));
 until(brake,()=>!!water(r));
 assert.equal(water(r).power,13);assert.ok(!mark(r));
 assert.ok(lockCraft(r).brake&&lockCraft(r).lift>1.45);
 assert.equal(lockSurfaceState(r).bank,water(r).dry);proof(r,'brake-relief');

 for(const stand of [true,false]){
  const c=control(),f=c.s,u=watchState(f);
  until(c,()=>!!water(f));const z=water(f);
  const p=stand?lockPads.find(x=>Math.sign(x[1])===z.flood).slice(0,2):[0,z.flood*4.37];
  park(f,lockLocal(p));const before=f.p.hp;
  assert.equal(touched({...z,t:z.wind},f.p,.08),!stand);
  proof(f,stand?'dry-stone-ready':'wet-channel-ready');
  until(c,()=>z.fired);
  assert.equal(before-f.p.hp,stand?0:27);
 }
});

test('the same unmodified battle checkpoint can be won in both orders by public game inputs',()=>{
 const scene=passage({...tour,seed:981,stop:'FloodOffice-start'});
 const old=checkpoint(scene.j.s);assert.ok(validCheckpoint(old));
 const original=JSON.stringify(old);
 const both=sameNightOrders(old);
 assert.equal(JSON.stringify(old),original);
 for(const result of both){
  assert.ok(result.win);
  assert.equal(result.first[0],result.order);assert.equal(result.ledger,result.order);
  assert.ok(result.styles.includes(result.order==='gauge'?'hingeSweep':'driftPin'));
 }
});

test('the original roles stay outside each other’s re-lock, and a real focused finishing tap does not chase',()=>{
 for(const first of [0,1]){
   const j=control(),s=j.s,[near,far]=first?s.enemies.slice().reverse():s.enemies;
   park(s,lockLocal([0,0]),0);
   Object.assign(near,lockLocal([2.05,0]),{hp:1,phase:2,phaseTime:0,transform:false,stun:2.8,gather:0});
   Object.assign(far,lockLocal([-7.23,.33]),{hp:far.maxHp,phase:1,phaseTime:0,transform:false,stun:2.8,gather:0});
   assert.ok(lineFree(s.id,s.p,far,.34));assert.ok(dist(s.p,far)>7.1);
   proof(s,'nearest-ready-'+first);
   j.press('lock',0,'look');assert.equal(s.locked,near.id);
   j.press('light',0,'look');until(j,()=>near.hp<=0,{},102);
   assert.equal(s.locked,far.id);assert.ok(dist(s.p,far)>7.1);
   assert.ok(s.p.x>=lockLocal([0,0]).x&&!s.p.dodge);assert.equal(far.hp,far.maxHp);
   assert.notEqual(far.model,near.model);assert.ok(lockCandidate(s,far,13));
   assert.equal(lockCraft(s),null);
   proof(s,'nearest-live-'+first);
 }
});
