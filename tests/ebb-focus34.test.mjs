import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {artCost,artLock,artRest,addBell} from '../src/game/contact.js';
import {activeMoves,touchSlots} from '../src/game/tide/ribbon.js';
import {dist,local,nearestSafe} from '../src/game/land.js';

const options={seed:214,order:[0],slots:[0,1,2],finish:false,collect:false,stop:'Album-start'};
const ticks=(j,n)=>{for(let i=0;i<n;i++)j.step({});};
function arena(form,kind='three'){
 const j=passage(options).j,s=j.s,p=s.p;
 assert.equal(s.enemies.length,3);assert.ok(s.fight);
 s.countdown=0;s.transition=0;s.freeze=0;s.slow=0;s.form=form;s.bag=form==='veil'?['ink']:[];
 const near=nearestSafe(s.id,local(s.id,[0,2.11]),.45);
 Object.assign(p,near,{a:-Math.PI/2,kx:0,ky:0,blink:0,stun:0,charge:0,focus:100,artCD:0,clone:0,twin:0,dashCD:0,guard:0,buffer:[],swing:null,counter:0,evade:0});
 for(const [i,e] of s.enemies.entries()){
   const q=nearestSafe(s.id,local(s.id,[[-1.6,.23],[1.51,.43],[.14,-1.6]][i]),.72);
   Object.assign(e,q,{gather:0,windCD:28,think:4.6,kx:0,ky:0,ai:'idle',attack:null,stun:0,stagger:0});
   if(i===2&&kind!=='three'){
     Object.assign(e,nearestSafe(s.id,local(s.id,[6.87,-7.11]),.72));
     assert.ok(dist(e,p)>6.9,'third enemy really is outside the reach');
   }
 }
 if(kind==='bell'||kind==='break') {
   const bell=addBell(s,local(s.id,[.23,-1.53]),'验收应声钟');
   if(kind==='bell')bell.hp=bell.maxHp=200;
 }
 return j;
}
const hud=s=>activeMoves(s).find(x=>x.key==='art');
function track(j){
 const s=j.s,before={focus:s.p.focus,arts:s.stats.arts,hp:s.enemies.map(e=>e.hp),bell:s.stats.bells};
 j.press('art');ticks(j,105);
 return {focus:s.p.focus,hurt:s.enemies.map((e,i)=>before.hp[i]-e.hp),
   bells:s.stats.bells-before.bell,arts:s.stats.arts-before.arts,word:s.fx.find(x=>x.msg?.startsWith('返刀意'))?.msg};
}
function collect(s,id){
 if(!process.env.FOCUS_PROOF)return;
 const sv=checkpoint(s);assert.ok(validCheckpoint(sv),'reproducible timeout fixture '+id);
 writeFileSync(resolve(process.env.FOCUS_PROOF,'34-'+id+'.json'),JSON.stringify(sv));
}

test('one real Q, with three wounded enemies or two and a physical bell: only the former refunds Starfall',()=>{
 const three=arena('tide','three');collect(three.s,'three-ready');
 const a=track(three);
 assert.equal(a.arts,1);assert.equal(a.focus,100-artCost(three.s)+33);
 assert.ok(a.hurt.every(x=>x>0));assert.equal(a.word,'返刀意 +33');
 const two=arena('tide','bell');collect(two.s,'bell-ready');
 const b=track(two);
 assert.equal(b.arts,1);assert.equal(b.focus,100-artCost(two.s));
 assert.equal(b.hurt.filter(x=>x>0).length,2);assert.equal(b.word,undefined);
 assert.ok(two.s.fight.bells[0].hp<200);
 const broken=arena('tide','break');collect(broken.s,'break-ready');
 const c=track(broken);
 assert.equal(c.bells,1);assert.equal(c.focus,100-artCost(broken.s)+17,'preserve the actual bell break reward');
});

test('ready ring uses the true running clock; keyboard and touch cannot recast a living Afterimage',()=>{
 const j=arena('veil');collect(j.s,'veil-ready');const s=j.s,p=s.p,start=s.stats.arts;
 assert.ok(hud(s).ready&&hud(s).fill===1);
 j.press('art');ticks(j,4);assert.equal(s.stats.arts-start,1);
 assert.equal(p.focus,50);assert.ok(p.clone>5.9&&artLock(s)>artRest(s));
 const initial=hud(s);assert.equal(initial.seconds,'6.0');assert.ok(initial.fill>0&&initial.fill<.021);
 ticks(j,510);
 assert.ok(p.clone>1.5&&p.artCD===0);assert.ok(!hud(s).ready);
 const k=touchSlots(s,{w:482,h:820,portrait:true,small:false},null).find(q=>q.key==='art');
 assert.equal(k.seconds,hud(s).seconds);assert.equal(k.ready,false);
 j.press('art');ticks(j,7);assert.equal(s.stats.arts-start,1);assert.equal(p.focus,50);assert.ok(p.clone>1);
 ticks(j,222);assert.equal(p.clone,0);assert.equal(artLock(s),0);
 assert.ok(hud(s).ready);j.press('art');ticks(j,7);assert.equal(s.stats.arts-start,2);assert.equal(p.focus,0);
});

test('a plain art cooldown arc advances against 3.9 seconds, not the old two-second prototype',()=>{
 const j=arena('tide'),s=j.s;s.p.artCD=2.9;
 const a=hud(s);
 assert.equal(a.seconds,'2.9');assert.ok(Math.abs(a.fill-(1-2.9/3.9))<1e-8);
 s.p.artCD=3.9;assert.equal(hud(s).fill,0);assert.equal(hud(s).ready,false);
 s.p.artCD=.027;assert.equal(hud(s).seconds,'0.1');assert.equal(hud(s).ready,false);
 s.p.artCD=0;assert.equal(hud(s).seconds,0);assert.equal(hud(s).ready,true);
});
