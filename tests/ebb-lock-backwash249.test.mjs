import test from 'node:test';
import assert from 'node:assert/strict';
import {catchesPlummet,lockClock} from '../src/game/ebb/lock-watch.js';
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
