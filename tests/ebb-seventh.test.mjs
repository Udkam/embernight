import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { passage } from './ebb-pilot.mjs';
import { habit } from './pilot.mjs';
import { Crossing } from '../src/game/ebb/crossing.js';
import { activeBell,bellCue,bellReach } from '../src/game/ebb/seventh-score.js';
import { bellPlan } from '../src/game/ebb/courts.js';
import { touched } from '../src/game/ebb/paint.js';
import { impact } from '../src/game/contact.js';
import { checkpoint,validCheckpoint } from '../src/game/tide/record.js';
import { ahead,clear,cos,direction,dist,lineFree,pathAround,PI,sin } from '../src/game/land.js';


const quad={seed:216,order:[3,5,1,2],slots:[0,2,3,5],collect:false,ending:'remember'};
const full={seed:214,order:[5,0,4,1,3,2],ending:'answer'};
const active=s=>s.fight.strokes?.find(z=>z.id===activeBell(s)?.live?.mark);
const boss=s=>s.enemies.find(e=>e.hp>0&&e.model==='Anchorite');
function receipt(j,key){
 const sv=checkpoint(j.s);
 assert.ok(validCheckpoint(sv),key+' checkpoint');
 if(process.env.BELL_PROOF)writeFileSync(resolve(process.env.BELL_PROOF,'23-'+key+'.json'),JSON.stringify(sv));
 return sv;
}
function pulse(j,inpt={}){
 j.step(inpt);j.s.notes.length=0;
}
function until(j,yes,inpt={},limit=900){
 for(let n=0;n<limit&&!yes();n++)pulse(j,typeof inpt==='function'?inpt(n):inpt);
 assert.ok(yes(),JSON.stringify({q:activeBell(j.s)?.live,hero:[j.s.p.x,j.s.p.y,j.s.p.hp],end:j.s.ending,panel:j.s.panel?.type,phase:boss(j.s)?.phase,clock:j.s.fight?.timer}));
}
const ticks=(j,n,i)=>{for(let k=0;k<n;k++)pulse(j,i)};
function direct(p,a){
 return {x:cos(a),y:sin(a),aim:a,intent:'look'};
}
function walk(j,q,r=.743,limit=420){
 until(j,()=>dist(j.s.p,q)<r,()=>{
   const p=j.s.p,seam=pathAround(j.s.id,p,q)[0]||q;
   return direct(p,direction(p,seam));
 },limit);
}
let fixture;
function from(snap){
 const j=new Crossing(snap.state.seed,snap,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');return j;
}
function loaded(){
 fixture??=passage({...full,stop:'DryHeart-start',snap:['DryHeart-start']}).images[0][1];
 return from(fixture);
}
function go(j,name){
 until(j,()=>activeBell(j.s).live?.name===name&&active(j.s)?.t>.16,{},2900);
 return activeBell(j.s).live;
}
function place(j,p,a=0){
 assert.ok(clear(p,.45,j.s.id),'fixture body is physically supported');
 Object.assign(j.s.p,p,{a,kx:0,ky:0,blink:0,swing:null,lag:0,charge:0,buffer:[],stun:0,dodge:null});
}

test('the title-to-ending tapes play only the actually acquired four or six seals, once each and never over another hit',()=>{
 for(const recipe of [quad,full]){
  const expected=recipe.order,heard=[],coda=[],hold=new Set();
  const v=passage({...recipe,snap:['chamber','DryHeart-start','DryHeart-coda','answer'],inspect(s){
   const u=activeBell(s);if(!u)return;
   const z=active(s);
   if(z?.bellMark!=null&&!heard.includes(z.bellMark))heard.push(z.bellMark);
   if(u.live&&z&&!z.fired){
     const visible=s.fight.strokes.filter(w=>!w.cut&&!w.paperSafe&&!w.hit);
     assert.ok(visible.length<=1||u.live.name==='listen'&&visible.every(w=>w.listen==='double')&&
       visible[0].life<visible[1].wind,'no overlapping damaging fields: '+visible.map(w=>w.kind+':'+w.t.toFixed(2)));
     assert.ok(!s.enemies.some(q=>q.attack&&q.attack.stage!=='recover'));
   }
   if(u.credit)hold.add(u.credit);
   if(z?.coda&&z.fired&&!coda.length)coda.push(u.order.length,z.fired);
  }});
  for(const [id,sv] of v.images)if(process.env.BELL_PROOF)
    writeFileSync(resolve(process.env.BELL_PROOF,'23-natural-'+expected.length+'-'+id+'.json'),JSON.stringify(sv));
  assert.deepEqual(heard,expected);assert.deepEqual(coda,[expected.length,true]);
  assert.equal(v.j.s.tide.arc.epilogue,recipe.ending);
  assert.ok(v.bouts.find(b=>b.id==='DryHeart'&&b.won&&b.duration<80));
 }
});

test('all six authored marks respond to different real commands; actions and rotation are persisted',()=>{
 const j=loaded(),s=j.s,u=activeBell(s);
 for(const name of u.order.map(i=>['cut','slip','vent','shove','back','bend'][i])){
   const q=go(j,name),z=active(s),a=direction(s.p,q.p);
   switch(name){
    case 'cut':case 'shove': {
      const look=dist(s.p,q.p)>3.36?direction(s.p,q.p):a;
      if(dist(s.p,q.p)>3.36)walk(j,q.p,2.6,95);
      receipt(j,'verb-'+name);
      if(name==='cut'){j.press('light',look,'look');ticks(j,48,{aim:look,intent:'look'});}
      else{j.press('heavy',look,'look');ticks(j,74,{heavy:true,aim:look,intent:'look'});ticks(j,46,{aim:look,intent:'look'});}
      break;
    }
    case 'slip':{
      if(dist(s.p,q.p)>3.6)walk(j,q.p,2.1,95);
      const f=direction(s.p,q.p);receipt(j,'verb-'+name);
      j.press('dash',f,'look');ticks(j,28,direct(s.p,f));break;
    }
    case 'vent':case 'bend':{
      walk(j,q.p,.77,121);assert.ok(bellReach(s));
      receipt(j,'verb-'+name);
      const w=z.a;
      j.press('interact');ticks(j,10);
      if(name==='vent')assert.ok(z.cut);
      else{assert.ok(!z.cut);assert.ok(Math.abs(Math.abs(z.a-w)-PI*.5)<.004);assert.ok(dist(s.p,z)>1.39);}
      break;
    }
    case 'back':{
      walk(j,q.side,.74,126);const f=direction(s.p,q.p);
      receipt(j,'verb-'+name);
      j.press('light',f,'look');ticks(j,47,{aim:f,intent:'look'});break;
    }
   }
   assert.ok(q.reply,name+' did not respond; '+JSON.stringify({p:[s.p.x,s.p.y],q,t:z.t,wind:z.wind,swing:s.p.swing?.key}));
   assert.ok(u.answers.length<=u.order.length);
 }
 until(j,()=>u.answers.length===6);
 assert.deepEqual(u.answers,Array(6).fill('answer'));
 const sv=receipt(j,'all-six-answered'),clone=from(sv);
 assert.deepEqual(activeBell(clone.s).answers,u.answers);
 let changed=structuredClone(clone.s);changed.fight.bellScore.order.reverse();
 assert.ok(!validCheckpoint(checkpoint(changed)));
});

function forcedPhase(j,kind){
 // Control only: same actual gate/field implementation. Seed the fighter's
 // history and lethal surplus to isolate the correct chosen verb and route.
 const s=j.s,u=activeBell(s);
 u.borrow=kind;
 if(kind)s.tide.arc.bellBorrow=kind;
 boss(s).windCD=90;until(j,()=>u.answers.length===u.order.length,()=>{s.p.parryGlow=.23;return {};},3300);s.p.parryGlow=0;
 pulse(j,{});
 const e=boss(s);
 impact(s,e,{damage:10000,bypass:true,cast:true});
 until(j,()=>boss(s)?.phase===2&&!boss(s).phaseTime,{},360);place(j,{x:548,y:3.18},-PI/2);boss(s).windCD=25;
 return u;
}
test('borrowed bridge physically answers with a held heavy; both routes walk their refuge with zero dash and zero pulse damage',()=>{
 for(const kind of [null,'bridge']){
   const j=loaded(),s=j.s,u=forcedPhase(j,kind);
   if(kind){
     const q=go(j,'echo'),f=direction(s.p,q.p);
     assert.match(bellCue(s),/铺过墨河/);
     receipt(j,'echo-ready');
     j.press('heavy',f,'look');ticks(j,70,{heavy:true,aim:f,intent:'look'});ticks(j,39,{aim:f,intent:'look'});
     assert.ok(q.reply);
     until(j,()=>u.short);
     receipt(j,'echo-reply');
   }
   const q=go(j,'coda'),z=active(s),hp=s.p.hp,steps=s.p.steps;
   assert.equal(s.fight.coda.station===-1,!!kind);
   assert.ok(!kind?dist(bellPlan,q.p)>14.6:dist(bellPlan,q.p)<13);
   receipt(j,kind?'short-route':'long-route');
   walk(j,q.p,1.38,560);
   until(j,()=>s.fight.coda.done,{},560);
   assert.equal(s.p.hp,hp);assert.equal(s.p.steps,steps);assert.ok(z.rested&&!z.hit);
 }
});

test('lethal credit pays once after one real final pulse; staying outside is still punishable and old mid-bell save remains old',()=>{
 const j=loaded(),s=j.s,u=forcedPhase(j,null);
 const e=boss(s);
 go(j,'coda');const z=active(s);
 assert.ok(touched(z,s.p,.08)&&dist(s.p,z)>3.8);
 assert.ok(!e.attack);
 const hp=s.p.hp,stats=s.stats.kills;
 impact(s,e,{damage:10000,bypass:true,cast:true});
 assert.equal(e.hp,1);assert.ok(u.cashIn);
 receipt(j,'outside-ready');
 until(j,()=>!e.hp,{},780);
 assert.ok(z.hit&&s.p.hp<hp&&s.p.hp>0);
 assert.equal(s.stats.kills,stats+1);
 ticks(j,139);assert.equal(s.stats.kills,stats+1);
 const sv=JSON.parse(readFileSync(new URL('./fixtures/bell21-coda.json',import.meta.url),'utf8'));
 assert.ok(validCheckpoint(sv));const old=from(sv);
 assert.equal(activeBell(old.s),undefined);
 const start=old.s.fight;
 until(old,()=>old.s.fight!==start,n=>habit({s:old.s,press:k=>old.press(k)},'arc',n),3500);
 assert.ok(old.s.done.DryHeart);
});
