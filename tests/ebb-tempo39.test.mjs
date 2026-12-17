import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {room,addBell,artCost} from '../src/game/contact.js';
import {dist,local,nearestSafe} from '../src/game/land.js';
import {Crossing} from '../src/game/ebb/crossing.js';

const opts={seed:214,order:[4],slots:[0,1],finish:false,collect:false,stop:'Winder-start'};
const run=(j,n)=>{for(let i=0;i<n;i++)j.step({});};
const until=(j,ready,limit=320)=>{
 for(let n=0;n<limit;n++){if(ready())return;run(j,1);}
 throw Error('condition '+JSON.stringify(j.s.enemies.map(e=>[e.model,e.hp,e.attack?.id,e.attack?.stage,e.attack?.left,e.windCD])));
};
const save=(s,id)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),id);
 if(process.env.TEMPO_PROOF)writeFileSync(resolve(process.env.TEMPO_PROOF,'39-'+id+'.json'),JSON.stringify(q));
 return q;
};
function base(){
 const j=passage(opts).j,s=j.s,p=s.p;
 assert.equal(room(s),'Winder');s.countdown=s.transition=s.freeze=s.slow=0;s.toast=null;
 s.form='tide';s.bag=[];s.fight.timer=s.fight.clock=1.09;s.fight.attacker=0;s.fight.strokes=[];
 Object.assign(p,local(s.id,[0,2.43]),{a:-Math.PI/2,kx:0,ky:0,blink:0,stun:0,charge:0,focus:100,hp:100,
  artCD:0,clone:0,twin:0,dashCD:0,guard:0,buffer:[],swing:null,counter:0,evade:0});
 for(const [i,e] of s.enemies.entries())
  Object.assign(e,nearestSafe(s.id,local(s.id,[i%2?-6.43:7.91,-7.57+i*.73]),.91),{gather:0,windCD:27,think:4.6,
   kx:0,ky:0,ai:'idle',attack:null,stun:0,stagger:0,poise:e.maxPoise});
 return j;
}
function attack(late=false){
 const j=base(),s=j.s,e=s.enemies.find(q=>q.model==='Pendulum');
 assert.ok(e&&!e.armor&&!e.sentry&&e.maxPoise>65);
 Object.assign(e,local(s.id,[.04,.3]),{a:Math.PI/2,windCD:0,think:0});
 until(j,()=>e.attack?.stage==='wind'&&(!late||e.attack.left<=.566));
 assert.ok(e.attack.left>(late?.421:.7),'still a real windup long enough for the comparison '+e.attack.left);
 return {j,e};
}
function prep(a){
 const {j,e}=a,s=j.s,p=s.p;
 const hp=e.hp,name=e.attack.id,focus=p.focus;
 j.press('art');run(j,1);
 assert.ok(p.swing?.tempo39);
 until(j,()=>e.hp<hp,100);
 return {attack:e.attack?.id,stage:e.attack?.stage,name,damage:hp-e.hp,focusSpent:focus-p.focus,fx:s.fx.some(z=>z.msg==='来招未断')};
}
test('real Starfall still does the identical damage: early Q interrupts, late Q leaves the committed windup alive',()=>{
 const early=attack(),late=attack(true);
 save(early.j.s,'early-wind');save(late.j.s,'late-wind');
 const a=prep(early),b=prep(late);
 assert.equal(a.attack,undefined);assert.equal(b.attack,b.name);assert.equal(b.stage,'wind');
 assert.equal(a.damage,b.damage);assert.equal(b.focusSpent,artCost(late.j.s));
 assert.equal(b.fx,true);assert.equal(a.fx,false);
 save(late.j.s,'late-committed');
});
test('a real poise break still cancels, and an already armed older checkpoint finishes on the old rule',()=>{
 const brittle=attack(true);brittle.e.poise=1;save(brittle.j.s,'broken-poise');
 const real=prep(brittle);
 assert.equal(real.attack,undefined);assert.ok(brittle.e.stagger>0);
 const j=attack(true).j,s=j.s;j.press('art');run(j,1);assert.equal(s.p.swing.tempo39,true);
 delete s.p.swing.tempo39;const old=save(s,'armed-old-art');
 const revived=new Crossing(old.state.seed,old,{},{});revived.resume();
 if(revived.s.panel?.type==='wake')revived.press('accept');
 const e=revived.s.enemies.find(e=>e.model==='Pendulum'),before=e.hp;
 until(revived,()=>e.hp<before,390);
 assert.ok(!e.attack);
});
test('committed tells also survive a genuine wide Hound landing, not only Starfall',()=>{
 const {j,e}=attack(true),s=j.s;
 run(j,12);s.p.echoCD=0;save(s,'late-pounce');
 const hp=e.hp,name=e.attack.id;
 j.press('interact');run(j,1);assert.equal(s.p.swing?.key,'pounce');
 until(j,()=>e.hp<hp,109);
 assert.equal(e.attack?.id,name);assert.equal(e.attack?.stage,'wind');
});
function bellsOnly(mode){
 const j=base(),s=j.s,p=s.p;p.focus=40;
 const q=addBell(s,local(s.id,[.038,.698]),'验收应声钟');
 q.hp=q.maxHp=mode==='break'?10:240;
 if(mode==='mix'){
  const e=s.enemies[0];Object.assign(e,local(s.id,[-.2,.47]));
  assert.ok(dist(p,e)<2.2);
 }
 return {j,q};
}
test('big bells retain the break reward but tapping them and mixed contacts do not create extra cutting focus',()=>{
 for(const [mode,ending] of [['only',40],['break',57],['mix',43]]){
  const {j,q}=bellsOnly(mode),p=j.s.p,prior=q.hp;save(j.s,'bell-'+mode);
  j.press('light');until(j,()=>q.hp<prior,137);
  assert.equal(p.focus,ending,mode);
 }
});
