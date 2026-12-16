import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {engage} from '../src/game/opposition.js';
import {areas,direction,dist,local} from '../src/game/land.js';
import {hazard,delayedCut,addBell} from '../src/game/contact.js';
import {checkpoint} from '../src/game/tide/record.js';
import {lockWitness} from '../src/game/lock-memory.js';
import {lockCandidate} from '../src/game/intent.js';
import {moves} from '../src/game/catalog.js';

// The arena is arranged for repeatability. Damage, cut timing, AI steps,
// lock input, and victory are the real Crossing simulation.
function trial(aimHelp=1,nextWave=false){
 const j=new Crossing(214,null,{aimHelp},{});
 j.press('accept');j.press('skip');
 const s=j.s,id='Washbank';
 s.id=id;s.seen[id]=true;s.cut=null;s.panel=null;s.countdown=0;
 Object.assign(s.p,local(id),{a:0,floor:0,bridge:0});
 engage(s,id,{key:'undertowWashbank',authored:false,waves:[['Tadpole','Inkstone','Kite'],...(nextWave?[['Kite']]:[])]});
 const [a,b,c]=s.enemies,p=s.p;
 for(const [e,x,y,hp] of [[a,1.91,0,1],[b,3.02,1.386,120],[c,-4.32,-1.41,120]]){
   Object.assign(e,local(id,[x,y]),{a:Math.PI,hp,stun:19,gather:0,poise:59});
 }
 return {j,s,p,a,b,c};
}
function turnUntil(j,condition,input=()=>({light:true})){
 for(let i=0;i<240;i++){
   j.step(input(i));
   if(condition())return;
 }
 assert.fail('No event within 240 input steps');
}
test('a held normal light combo advances its explicit lock once, and next light actually hits the new body',()=>{
 for(const level of [0,1,2]){
  const {j,s,p,a,b}=trial(level);
  j.press('lock',0,'look',a.id);
  assert.equal(s.locked,a.id);
  turnUntil(j,()=>!a.hp);
  assert.equal(s.locked,b.id);
  const old=p.swing,hp=b.hp;
  turnUntil(j,()=>b.hp<hp);
  assert.notEqual(p.swing,old);
  assert.equal(p.swing.target,b.id);
 }
});
test('two enemies cut down by one stroke give the only living eligible body one lock',()=>{
 const {j,s,p,a,b,c}=trial();
 Object.assign(b,local(s.id,[1.94,.432]),{hp:1});
 j.press('lock',0,'look',a.id);
 turnUntil(j,()=>!a.hp);
 assert.equal(b.hp,0);
 assert.equal(s.locked,c.id);
 assert.equal(p.swing?.beat,1);
});

const ash=(s,e,delay=.023)=>delayedCut(s,'shadow',e,0,.2,.81,50,delay);
test('only fresh explicit aim can override the closest target; movement, stale aim and storage order cannot',()=>{
 for(const pointed of [true,false])for(const reverse of [true,false]){
  const {j,s,p,a,b,c}=trial();
  if(reverse)s.enemies.reverse();
  j.press('lock',0,'look',a.id);
  const look=direction(p,c);
  const raw={x:-1,y:0,aim:look,over:c.id,light:true,...(pointed?{pointed:{id:c.id,angle:look}}:{})};
  turnUntil(j,()=>!a.hp,()=>raw);
  assert.equal(s.locked,(pointed?c:b).id);
  assert.equal(lockWitness(s).serial,1);
 }
});
test('a scheduled cut advances once and the next death chains; a current dash never redirects its feet',()=>{
 const {j,s,p,a,b,c}=trial();
 j.press('lock',0,'look',a.id);
 ash(s,a,.013);
 j.press('dash',0,'move');j.step({x:1});
 assert.ok(p.dodge);
 const yaw=p.dodge.a;
 turnUntil(j,()=>!a.hp,()=>({x:1}));
 assert.equal(p.dodge.a,yaw);
 assert.equal(lockWitness(s).reason,'kill');
 assert.equal(lockWitness(s).from,a.id);assert.equal(s.locked,b.id);
 b.hp=1;ash(s,b);
 turnUntil(j,()=>!b.hp,()=>({}));
 assert.equal(s.locked,c.id);assert.deepEqual([lockWitness(s).from,lockWitness(s).to,lockWitness(s).serial],[b.id,c.id,2]);
});
test('release and new deliberate hard target beat the scheduled damage; ordinary free aim cannot gain a lock',()=>{
 for(const kind of ['release','switch','free']){
   const {j,s,a,c}=trial();
   if(kind!=='free')j.press('lock',0,'look',a.id);
   ash(s,a);
   if(kind==='release')j.press('lock');
   if(kind==='switch')j.press('lock',-2.5,'look',c.id);
   turnUntil(j,()=>!a.hp,()=>({}));
   assert.equal(s.locked,kind==='switch'?c.id:0);
   assert.equal(lockWitness(s),null);
 }
});
test('live loss behind a post, a boss changing phase, and living but removed are not kills',()=>{
 for(const cause of ['wall','phase','removed']){
   const {j,s,p,a}=trial();
   j.press('lock',0,'look',a.id);
   if(cause==='wall'){
     const w=areas[s.id].walls[0];
     const dx=w.x-p.x,dy=w.y-p.y,n=Math.hypot(dx,dy);
     Object.assign(a,{x:w.x+dx/n*(w.r+1),y:w.y+dy/n*(w.r+1)});
   }
   if(cause==='phase'){
     a.boss=true;Object.assign(a,{phase:2,phaseTime:.68,leap:.68,depart:{x:a.x,y:a.y},land:{x:a.x+.2,y:a.y}});
   }
   if(cause==='removed')s.enemies=s.enemies.filter(z=>z!==a);
   j.step({});
   assert.ok(a.hp>0);
   assert.equal(s.locked,0);
   assert.equal(lockWitness(s),null);
 }
});
test('geometry, range 12, camera and absent bodies do not fall back to a fake, bell or later spawn',()=>{
 for(const cause of ['wall','range','screen','gather','phase','ineligible']){
  const {j,s,p,a,b,c}=trial();
  let screen;
  c.decoy=true;addBell(s,local(s.id,[1.1,2]),'Fixture gong');
  if(cause==='wall'){
   const w=areas[s.id].walls[0],dx=w.x-p.x,dy=w.y-p.y,n=Math.hypot(dx,dy);
   Object.assign(b,{x:w.x+dx/n*(w.r+1),y:w.y+dy/n*(w.r+1)});
  }else if(cause==='range'){
   Object.assign(p,local(s.id,[-7.5,0]));Object.assign(b,local(s.id,[6.75,0]));
   Object.assign(a,local(s.id,[-5.5,0]));
   assert.ok(dist(p,b)-b.r>12&&dist(p,b)-b.r<=14);
  }else if(cause==='screen')screen=e=>e!==b;
  else if(cause==='gather')b.gather=2;
  else if(cause==='phase')Object.assign(b,{phaseTime:1,leap:1,depart:{x:b.x,y:b.y},land:{x:b.x+.1,y:b.y}});
  else b.targetable=false;
  j.press('lock',0,'look',a.id,screen);assert.equal(s.locked,a.id);
  ash(s,a);
  turnUntil(j,()=>!a.hp,()=>({screen}));
  assert.equal(s.locked,0,cause);
  b.targetable=true;b.gather=0;b.phaseTime=0;
  for(let n=0;n<8;n++)j.step({});
  assert.equal(s.locked,0,cause+' later');
 }
});
test('a nearby boss is eligible and nearest beats the old enemy class',()=>{
 const {j,s,a,b}=trial();
 b.boss=true;
 j.press('lock',0,'look',a.id);
 ash(s,a);
 turnUntil(j,()=>!a.hp,()=>({}));
 assert.equal(s.locked,b.id);
});
test('kill relay reaches the nearest clear target fully outside J, even behind, without moving or attacking',()=>{
 const {j,s,p,a,b,c}=trial();
 Object.assign(b,local(s.id,[8.02,0]));
 Object.assign(c,local(s.id,[-5.89,0]));
 for(const q of [b,c])assert.ok(lockCandidate(s,q,12),q.id+' must be visible and reachable by locking');
 const light=Math.max(...[moves.cut,moves.draw,moves.finish].map(q=>q.reach+q.slide));
 assert.ok(dist(p,c)-c.r>light+1&&dist(p,b)>dist(p,c));
 assert.ok(Math.abs(direction(p,c))>2.8&&Math.abs(direction(p,b))<.01);
 j.press('lock',0,'look',a.id);
 const pos=[p.x,p.y];
 ash(s,a);
 turnUntil(j,()=>!a.hp,()=>({}));
 assert.equal(s.locked,c.id);
 assert.deepEqual([p.x,p.y],pos);
 assert.equal(p.dodge,null);assert.equal(p.swing,null);
 for(let i=0;i<24;i++)j.step({});
 assert.deepEqual([p.x,p.y],pos);
 assert.equal(s.locked,c.id);
 assert.equal(p.dodge,null);assert.equal(p.swing,null);
 assert.equal(c.hp,120,'the lock did not attack');
});
test('pause freezes the pending cut; checkpoint, death and the next wave do not inherit hard targets',()=>{
 const {j,s,p,a,b,c}=trial(1,true);
 j.press('lock',0,'look',a.id);
 const frozen=s.now;ash(s,a);j.press('pause');
 for(let i=0;i<25;i++)j.step({});
 assert.ok(a.hp>0&&s.now===frozen);
 assert.equal(s.locked,a.id);
 assert.equal(checkpoint(s).state.locked,0);
 j.press('pause');
 a.hp=b.hp=c.hp=1;
 ash(s,b);ash(s,c);
 for(let t=0;t<240&&s.fight.index===0;t++)j.step({});
 assert.equal(s.fight.index,1);assert.equal(s.locked,0);
 assert.ok(s.enemies.some(e=>e.hp));
 const q=trial();
 q.j.press('lock',0,'look',q.a.id);
 q.p.hp=1;q.p.blink=0;
 ash(q.s,q.a,.002);hazard(q.s,q.p,'jet',.29,.94,{delay:.002,hostile:true});
 q.j.step({});
 assert.equal(q.a.hp,0);assert.equal(q.p.hp,0);
 assert.equal(q.s.locked,0);assert.equal(lockWitness(q.s),null);
});
