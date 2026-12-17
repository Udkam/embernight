import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {duet,duetBill,crossInk} from '../src/game/ebb/pair.js';
import {doubleId,doubleGate,pairGap} from '../src/game/ebb/pair-layout.js';
import {crossings,creeks,crossWays,finished,roadAllowed} from '../src/game/ebb/delta.js';
import {ahead,local,clear,direction,dist,PI,cos,sin,lineFree} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';
import {lockCandidate} from '../src/game/intent.js';

const tour={order:[0,1],slots:[0,1,3,5],collect:false,prepareReturn:true,finish:false,cinema:true,duet:true,counterplay:true};
const proof=(s,name)=>{
 const p=checkpoint(s);assert.ok(validCheckpoint(p),name);
 if(process.env.DUET_PROOF)writeFileSync(resolve(process.env.DUET_PROOF,'22A-'+name+'.json'),JSON.stringify(p));
 return p;
};
const tick=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const until=(j,f,i={},timeout=720)=>{
 for(let k=0;k<timeout;k++){if(f())return;j.step(i);}
 assert.fail('duet did not reach the requested moment '+JSON.stringify(duet(j.s)));
};
const box=(x,y)=>local(doubleId,[x,y]);
const names=s=>s.enemies.map(e=>e.model);
function control(){
 const j=passage({...tour,seed:214,stop:'FoldStage-start'}).j,s=j.s;
 s.countdown=0;s.transition=0;s.toast=null;
 Object.assign(s.p,box(0,0),{a:0,kx:0,ky:0,blink:3,steps:2,dashCD:0,guard:0,stun:0});
 for(const [i,e] of s.enemies.entries()){
   Object.assign(e,box(i?4.75:-4.53,-4.85),{gather:0,windCD:25,think:4,kx:0,ky:0});
 }
 return j;
}

test('two ordinary campaign tapes earn both defeat orders, with mutually distinct active survivors and one payment',()=>{
 for(const [seed,first,soloField] of [[214,'ink','curtainDuet'],[841,'lamp','inkDuet']]){
   const poses=new Set();let scene=false,release=false,last=false,twoWind=0;
   const v=passage({...tour,seed,snap:['FoldStage-start','duet-bill'],
    skirmish({s}){
     const q=duet(s),e=q?.first&&s.enemies.find(k=>k.hp>0);
     if(!e||q.echoes)return;
     // Put the remaining performer's new answer in the recording instead
     // of executing it during its first breath. Only real movement is used.
     for(const shift of [0,.696,-.696,PI*.5,-PI*.5]){
       const a=direction(e,s.p)+shift;
       if(clear(ahead(s.p,a,1.33),.54,s.id))return {x:cos(a),y:sin(a)};
     }
     return {};
    },
    inspect(s){
     const q=duet(s);if(!q)return;
     const current=s.enemies.filter(e=>e.hp&&['wind','live'].includes(e.attack?.stage)).length;
     twoWind=Math.max(twoWind,current);
     for(const m of names(s))poses.add(m);
     if(q.scene&&!scene){scene=true;proof(s,'Duo-preview-'+first);}
     if(q.releases&&!release){release=true;proof(s,'Duo-release-'+first);}
     if(q.first&&q.echoes&&!last){
       last=true;assert.equal(q.first,first);
       assert.ok(s.fight.strokes.some(z=>z.kind===soloField));
       proof(s,'Duo-survivor-'+first);
     }
    },
    sideTrip({s,roam,walk,command,wait,mark}){
     assert.ok(finished(s,doubleId)&&s.tide.arc.foldRead);
     assert.equal(s.tide.arc.foldFirst,first);
     assert.equal(crossWays(s)&doubleGate,doubleGate);
     for(const target of ['LampCinema',doubleId]){
       const p=creeks[s.id].find(q=>q.path.slug==='FoldedStageWalk');assert.ok(p&&roadAllowed(s,p.path));
       roam(target,[p]);assert.equal(s.id,target);mark('duet-road-'+target);
     }
     const cash=s.cash;walk(duetBill(s),.54);command('interact');wait(31);assert.equal(s.cash,cash);
    }});
   assert.equal(v.j.s.id,'Sounding');
   assert.deepEqual([...poses].sort(),['Lampcutter','Shanshui']);
   assert.ok(scene&&release&&last,JSON.stringify({seed,first,scene,release,last}));assert.ok(twoWind<=1,'both may move, never wind up at once');
   const fight=v.bouts.find(k=>k.id===doubleId);assert.ok(fight?.won);
   for(const [name,p] of v.images){
     assert.ok(validCheckpoint(p));
     if(process.env.DUET_PROOF)writeFileSync(resolve(process.env.DUET_PROOF,'22A-'+name+'-'+first+'.json'),JSON.stringify(p));
   }
 }
});

test('holding only a light attack without a guard closes no shortcut or reward on defeat',()=>{
 const v=passage({...tour,seed:214,debug:true,battleStyle:{[doubleId]:'hold'},retries:0});
 assert.match(v.error?.message||'',/lost FoldStage/);
 const b=v.bouts.find(x=>x.id===doubleId);
 assert.ok(!b.won&&b.hurt>=110&&b.guards===0);
 assert.equal(v.j.s.done.FoldStage,undefined);
 assert.equal(v.j.s.tide.arc.foldRead,undefined);
});

test('white lane traversal and a dashed cable are different physical counters',()=>{
 const j=control(),s=j.s,q=duet(s);
 until(j,()=>!!q.scene);
 const m=q.scene,from=ahead(m.mid,m.a+PI*.5,-1.99),to=ahead(m.mid,m.a+PI*.5,1.83);
 assert.ok(clear(from,.49,s.id)&&clear(to,.49,s.id)&&lineFree(s.id,from,to,.31));
 Object.assign(s.p,from,{blink:0,a:direction(from,to),kx:0,ky:0});
 proof(s,'Duo-gap-ready');
 const hp=s.p.hp,theta=direction(from,to);
 until(j,()=>q.gaps===1,{x:cos(theta),y:sin(theta)},188);
 assert.equal(s.p.hp,hp);assert.ok(m.crossed);
 until(j,()=>q.releases===1);
 const rails=s.fight.strokes.filter(z=>z.pairCast);
 assert.equal(rails.length,4);
 assert.ok(!rails.some(z=>touched(z,m.mid,.29)));
 assert.ok(rails.some(z=>touched(z,ahead(m.mid,m.a,pairGap+.88),.23)));
 proof(s,'Duo-gap-safe');

 const v=control(),t=v.s,q2=duet(t);until(v,()=>!!q2.scene);
 const k=q2.scene,goal=k.cable;
 const a=[0,PI*.25,PI*.5,PI,PI*1.5,PI*1.75].find(a=>{
   const p=ahead(goal,a+PI,1.69),z=ahead(goal,a,1.5);
   return clear(p,.55,t.id)&&lineFree(t.id,p,z,.406)&&Math.abs(Math.sin(a-k.a))>.426;
 });
 assert.notEqual(a,undefined);
 Object.assign(t.p,ahead(goal,a+PI,1.69),{a,kx:0,ky:0,steps:2,dashCD:0,charge:0});
 assert.equal(lockCandidate(t,goal,12),false);
 proof(t,'Duo-wire-ready');
 v.press('dash',a,'look');tick(v,37,{x:cos(a),y:sin(a),aim:a,intent:'look'});
 assert.equal(q2.cuts,1);assert.equal(k.light,true);assert.equal(k.ink,false);
 until(v,()=>q2.releases===1);
 assert.ok(t.fight.strokes.filter(z=>z.pairCast).every(z=>z.kind==='inkDuet'));
 proof(t,'Duo-wire-cut');

 const blade=control(),clean=blade.s,q3=duet(clean);until(blade,()=>!!q3.scene);
 const offer=q3.scene,ink=crossInk(offer);
 const look=[0,PI*.25,PI*.5,PI,PI*1.5].find(a=>{
   const p=ahead(ink,a+PI,1.789);
   return clear(p,.54,clean.id)&&lineFree(clean.id,p,ink,.29);
 });
 assert.notEqual(look,undefined);
 Object.assign(clean.p,ahead(ink,look+PI,1.789),{a:look,kx:0,ky:0,buffer:[],swing:null});
 proof(clean,'Duo-inktip-ready');
 blade.press('light',look,'look');tick(blade,46,{aim:look,intent:'look'});
 assert.equal(q3.cuts,1);assert.equal(offer.ink,true);assert.equal(offer.light,false);
 until(blade,()=>q3.releases===1);
 assert.ok(clean.fight.strokes.filter(z=>z.pairCast).every(z=>z.kind==='curtainDuet'));
});

test('a focused finishing tap transfers the lock to the other visible performer outside the attack distance, without a chase',()=>{
 for(const first of [0,1]){
   const j=control(),s=j.s,[near,far]=first?s.enemies.slice().reverse():s.enemies;
   Object.assign(s.p,box(0,0),{a:0,keep:null,buffer:[]});
   Object.assign(near,box(2.19,0),{hp:1,phase:2,phaseTime:0,transform:false,stun:2.8,gather:0});
   Object.assign(far,box(-7.43,.4),{hp:far.maxHp,phase:1,phaseTime:0,transform:false,stun:2.8,gather:0});
   assert.ok(dist(s.p,far)>6.98);
   proof(s,'Duo-nearest-ready-'+first);
   j.press('lock',0,'look');assert.equal(s.locked,near.id);
   j.press('light',0,'look');until(j,()=>near.hp<=0,{},102);
   assert.equal(s.locked,far.id);assert.ok(dist(s.p,far)>6.98);
   assert.ok(s.p.x>=box(0,0).x,'the hero does not chase the retargeted enemy');
   assert.ok(!s.p.dodge&&far.hp===far.maxHp);
   proof(s,'Duo-nearest-kept-'+first);
 }
});
