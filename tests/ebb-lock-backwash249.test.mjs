import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {direction,dist} from '../src/game/land.js';
import {lockCraft} from '../src/game/ebb/lock-craft.js';
import {catchesPlummet,lockClock,lockExposed,lockHint} from '../src/game/ebb/lock-watch.js';
import {lockLocal,lockCourt,lockKey} from '../src/game/ebb/lock-layout.js';
function lock(){
 const e={id:1,model:'GateWeight',hp:100,poise:100,stun:0,lockAct:0,...lockLocal([-2,1.1])};
 const g={id:2,model:'TideGaugeKeeper',hp:100,poise:100,stun:0,lockAct:0,...lockLocal([3,2.45])};
 const m={stage:2,counter:'divert',since:2,stepped:false,row:-1,p:lockLocal([.43,-2.8]),wheel:lockLocal([-.63,2.2])};
 const q={reverseCatch:1,scene:m,seq:1,n:1};
 const z={kind:'riseWater',nightField:1,shape:'sluice',flood:-1,t:1.16,wind:1.13,life:1.671,dry:.59};
 const s={id:lockCourt,p:{...lockLocal([-.6,3.23]),hp:100},enemies:[e,g],
   fight:{key:lockKey,id:lockCourt,timer:5.28,lockWatch:q,strokes:[z]},fx:[],notes:[],serial:0,seed:214,stream:214,kick:{},fields:[]};
 return {e,g,m,q,z,s};
}
test('the redirected water stalls the weight only when it reaches the actual dropped hardware',()=>{
 const {e,g,m,q,z,s}=lock();
 assert(catchesPlummet(s,q,m,e,z));
 z.t=z.wind-.01;assert(!catchesPlummet(s,q,m,e,z));z.t=z.wind+.01;
 m.p=lockLocal([-6.18,-4.69]);assert(!catchesPlummet(s,q,m,e,z));
 m.p=lockLocal([1,2]);assert(!catchesPlummet(s,q,m,e,z));
 m.p=lockLocal([.43,-.35]);assert(catchesPlummet(s,q,m,e,z),'the real wet-side lip can be reached before the centre');
 m.p=lockLocal([.43,-2.8]);m.counter='brake';assert(!catchesPlummet(s,q,m,e,z));
 m.counter='divert';delete q.reverseCatch;assert(!catchesPlummet(s,q,m,e,z));q.reverseCatch=1;
 lockClock(s);
 assert.equal(e.stun,1.136);assert.equal(g.stun,0);
 assert.equal(m.jammedAt,5.28);assert.equal(s.p.hp,100);
 assert.equal(e.hp,100);assert.equal(g.hp,100);
 assert.equal(z.dry,.59);assert.equal(z.flood,-1);
 s.fight.timer=5.38;e.stun=.91;
 lockClock(s);
 assert.equal(e.stun,.91,'the same pulse cannot reset the recovery');
 assert.equal(m.jammedAt,5.28);
});

const root=process.env.EAVES_FIXTURE;
test('real wet-side recovery outlasts the water without prolonging stun or preserving its hardware',{skip:!root},()=>{
 const old=JSON.parse(readFileSync(root+'/249-new-wet-plummet-jam-native.json','utf8').replace(/^\uFEFF/,''));
 const open=q=>{assert.ok(validCheckpoint(q));const j=new Crossing(q.state.seed,q,{});j.resume();
   if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});return j;};
 const j=open(old),s=j.s,op=s.enemies.find(e=>e.model==='GateWeight');
 assert.ok(lockCraft(s).jammed&&lockExposed(s).e===op);
 let approachTick=0;for(;approachTick<110&&s.fight.lockWatch.scene;approachTick++)j.step({});
 const t=s.fight.timer;
 assert.equal(lockCraft(s),null,'water and plummet draw from original scene only');
 assert.match(lockHint(s),/砣声还没站稳/);
 assert.ok(lockExposed(s).remaining>.26&&lockExposed(s).remaining<.28);
 const wet=checkpoint(s),reloaded=open(wet);
 assert.ok(Math.abs(lockExposed(reloaded.s).remaining-lockExposed(s).remaining)<.001);
 const dry=structuredClone(s);delete dry.fight.lockWatch.last.exposedUntil;
 assert.equal(lockExposed(dry),null,'unrelated stun or older last scene cannot claim wet snag');
 const gone=structuredClone(s);gone.enemies.find(e=>e.model==='GateWeight').hp=0;
 assert.equal(lockExposed(gone),null);
 const fake=structuredClone(s);fake.fight.lockWatch.last.exposedUntil+=2;
 assert.ok(!validCheckpoint(checkpoint(fake)));
 const startingHP=op.hp,hero=s.p.hp;
 let damageAt=null;
 for(let i=0;i<44;i++){
   const a=direction(s.p,op);
   if(lockExposed(s)&&dist(s.p,op)<3.3&&(approachTick+i)%5===0)j.press('light');
   j.step({x:Math.cos(a),y:Math.sin(a)});
   if(damageAt==null&&op.hp<startingHP)damageAt=s.fight.timer;
 }
 assert.ok(damageAt>t&&damageAt-t<.269,JSON.stringify({damageAt,t,health:op.hp,startingHP}));
 assert.equal(s.p.hp,hero);
 assert.equal(lockExposed(s),null);
});
