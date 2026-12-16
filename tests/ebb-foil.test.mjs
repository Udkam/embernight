import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {counterPositions,marketPost,foilStage} from '../src/game/ebb/foil.js';
import {counterRoom,counterEntry,foilGate} from '../src/game/ebb/foil-layout.js';
import {crossWays,crossings,creeks,finished,roadAllowed} from '../src/game/ebb/delta.js';
import {local,clear,lineFree,direction,ahead,dist,PI} from '../src/game/land.js';
import {lockCandidate} from '../src/game/intent.js';

const trial={seed:214,order:[4],slots:[0,1,2,3,4,5],rim:false,market:true,collect:false,finish:false,prepareReturn:true,counterplay:true};
const record=(s,name)=>{
 const p=checkpoint(s);assert.ok(validCheckpoint(p),name);
 if(process.env.FOIL_PROOF)writeFileSync(resolve(process.env.FOIL_PROOF,'21-'+name+'.json'),JSON.stringify(p));
 return p;
};
const tick=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const until=(j,q,limit=371)=>{
 for(let k=0;k<limit;k++){if(q())return;j.step({});}
 assert.fail('wait in '+j.s.id+' '+JSON.stringify(foilStage(j.s)));
};
function control(){
 const w=passage({...trial,stop:'DebtStall-start'}),j=w.j,s=j.s;
 s.countdown=0;s.transition=0;s.toast=null;s.fight.special=90;
 const e=s.enemies[0];
 Object.assign(e,local(s.id,[6.23,3.36]),{phaseTime:0,gather:0,windCD:90,think:2,kx:0,ky:0});
 Object.assign(s.p,local(s.id,[-2.63,-3.65]),{a:PI,blink:4,steps:2,kx:0,ky:0,charge:0,dashCD:0,guardCD:0});
 return j;
}
function offer(j,index){
 const b=j.s.fight;b.domain=index;b.special=.008;b.attacker=0;
 const e=j.s.enemies[0];e.stun=0;e.attack=null;
 until(j,()=>!!b.counterfoil?.order);
 return b.counterfoil.order;
}
function slash(j,a,n=76){
 j.press('light',a,'look');tick(j,n,{aim:a,intent:'look'});
}

test('enter before the old watch opens, win both phases, return the real receipt, and physically cross the former gate in both directions',()=>{
 let choice=null;
 const v=passage({...trial,snap:['market-window','DebtStall-start','DebtStall-change','market-post'],
   inspect(s){
     if(s.id!==counterRoom||!s.fight.counterfoil?.order)return;
     if(!choice&&s.enemies[0]?.phase>=2){choice=s.fight.counterfoil.order.turn;record(s,'Market-phase-two');}
   },
   sideTrip({s,roam,mark,walk,command,wait}){
 assert.ok(finished(s,counterRoom)&&!s.done.LongWatch);
     assert.equal(s.tide.arc.marketOpen,true);assert.equal(s.tide.arc.marketReceipt,true);
     assert.equal(crossWays(s)&(foilGate.reopened|foilGate.toll),foilGate.toll|foilGate.reopened);
     assert.ok(roadAllowed(s,crossings.PaidLanternRoad));
     for(const dest of ['LongWatch',counterRoom]){
       const arc=creeks[s.id].find(x=>x.path.slug==='PaidLanternRoad');assert.ok(arc);
       roam(dest,[arc]);assert.equal(s.id,dest);mark('receipt-bridge-'+dest);
     }
     const cash=s.cash;walk(marketPost(s),.51);command('interact');wait(24);assert.equal(s.cash,cash);
   }});
 assert.equal(v.j.s.id,'Sounding');assert.ok(choice&&v.bouts.find(q=>q.id===counterRoom)?.won);
 for(const [name,p] of v.images){
   assert.ok(validCheckpoint(p));
   if(process.env.FOIL_PROOF)writeFileSync(resolve(process.env.FOIL_PROOF,'21-'+name+'.json'),JSON.stringify(p));
 }
});

test('only three actual settled action enums survive a save; no global mirror history can influence them',()=>{
 const j=control(),s=j.s;
 s.recorded=['finish','cross','draw'];
 assert.equal(foilStage(s),undefined);
 j.press('guard',PI,'look');tick(j,62);
 assert.deepEqual(foilStage(s).actions,['brace']);
 j.press('dash',PI,'look');tick(j,51,{x:-1});
 assert.deepEqual(foilStage(s).actions,['brace','step']);
 slash(j,PI);
 assert.deepEqual(foilStage(s).actions,['brace','step','empty']);
 slash(j,PI);assert.deepEqual(foilStage(s).actions,['step','empty','empty']);
 const cp=record(s,'Three-settled');
 const fresh=new Crossing(s.seed,cp,{},{});fresh.resume();
 assert.deepEqual(fresh.s.fight.counterfoil.actions,['step','empty','empty']);
 const broken=structuredClone(s);broken.fight.counterfoil.actions.push('guarded');
 assert.equal(validCheckpoint(checkpoint(broken)),false);
});

test('an intentional empty swing makes one real opening and does not repeat during its breath budget',()=>{
 const j=control(),s=j.s,e=s.enemies[0],b=s.fight;
 slash(j,PI);
 const o=offer(j,0);assert.equal(o.list[o.idx],'empty');
 record(s,'Market-whiff');
 until(j,()=>!b.counterfoil.order);
 assert.equal(b.counterfoil.empty,1);assert.equal(b.counterfoil.casts,0);assert.ok(e.stun>.5);
 offer(j,0);until(j,()=>!b.counterfoil.order);
 assert.equal(b.counterfoil.empty,1);assert.equal(b.counterfoil.casts,0);
});

test('direction samples the player only at the tear; the copied line remains fixed afterwards',()=>{
 const j=control(),s=j.s,b=s.fight,e=s.enemies[0];
 j.press('dash',PI,'look');tick(j,59,{x:-1});
 const o=offer(j,0),before=direction(e,s.p);
 Object.assign(s.p,local(s.id,[2.13,-5.51]),{kx:0,ky:0});
 record(s,'Market-aim');
 const aim=direction(e,s.p);assert.ok(Math.abs(aim-before)>.246);
 until(j,()=>!b.counterfoil.order);
 const hit=b.counterfoil.last;
 assert.equal(hit.key,o.list[o.idx]);assert.ok(Math.abs(hit.a-direction(hit,s.p))<.014);
 assert.ok(Math.abs(hit.a-before)>.244);
 const a=b.strokes.filter(q=>q.foilCast).map(q=>q.a);
 tick(j,31,{x:1});
 assert.deepEqual(b.strokes.filter(q=>q.foilCast).map(q=>q.a),a);
 record(s,'Market-locked-line');
});

test('a real second-phase swing rips the highlighted receipt and substitutes another action; paper does not take a lock',()=>{
 const j=control(),s=j.s,b=s.fight,e=s.enemies[0];
 j.press('guard',PI,'look');tick(j,62);
 j.press('dash',PI,'look');tick(j,51,{x:-1});
 slash(j,PI);
 Object.assign(e,{phase:2,phaseTime:0,transform:false,stun:0});
 const o=offer(j,2),i=o.idx,k=o.list[i],at=counterPositions()[i];
 const a=[0,PI*.5,PI,PI*1.5].find(a=>{
   const p=ahead(at,a+PI,2.153);return clear(p,.62,s.id)&&lineFree(s.id,p,at,.29);
 });
 assert.notEqual(a,undefined);
 assert.equal(lockCandidate(s,at,12),false);
 Object.assign(s.p,ahead(at,a+PI,2.153),{a,blink:4,buffer:[],swing:null,charge:0});
 record(s,'Market-cut-ready');
 slash(j,a,47);
 assert.equal(o.cut,i);assert.notEqual(o.list[o.idx],k);
 assert.equal(b.counterfoil.rewrites,1);record(s,'Market-redacted');
 until(j,()=>!b.counterfoil.order);
 assert.equal(b.counterfoil.last.key,o.list[o.idx]);
});
