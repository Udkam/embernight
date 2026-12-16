import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {pieces,ledgerCards,stock,tickets} from '../src/game/ebb/armory.js';
import {armFit,fitContact,stepFit} from '../src/game/ebb/fitplay.js';
import {inkCover,bracedInk,squadWitness} from '../src/game/ebb/squad.js';
import {heart} from '../src/game/ebb/delta.js';

const menu=(j,key)=>{
  const i=j.s.panel?.items.findIndex(x=>x.key===key&&!x.disabled);
  assert.ok(i>=0,key+' '+j.s.panel?.title);
  j.press('#'+i);
};
const restore=q=>{assert.ok(validCheckpoint(q));const j=new Crossing(q.state.seed,q,{},{});j.resume();return j;};
const short={seed:214,order:[0],slots:[0,1,3,5],finish:false,collect:false,prepareReturn:true};
test('choose, cancel, pay, re-equip, and continue a real bench checkpoint without duplicate debit',()=>{
  const v=passage({...short,fitting:'brine',style:'return',snap:['returnedBench','forged']});
  const s=v.j.s,r=s.tide.arc.rack;
  assert.equal(s.id,heart);
  assert.deepEqual(r,{on:'brine',owned:{brine:'trial'},picked:['trial']});
  assert.deepEqual(tickets(s),['reed']); // a finished borough earned another paper claim
  const j=restore(v.images.at(-1)[1]),p=j.s;
  const gold=p.cash;
  j.press('interact');menu(j,'fittings');menu(j,'fitting/shuttle');
  // Closing a quote commits neither the money nor the paper claim.
  j.press('pause');
  assert.equal(p.cash,gold);assert.ok(!p.tide.arc.rack.owned.shuttle);
  menu(j,'fitting/shuttle');menu(j,'fittingPay/shuttle');
  assert.equal(p.cash,gold-pieces.shuttle.cost);
  assert.equal(p.tide.arc.rack.on,'shuttle');
  assert.equal(p.tide.arc.rack.owned.shuttle,'gold');
  assert.deepEqual(tickets(p),['reed']);
  menu(j,'fitting/shuttle');assert.ok(!p.panel.items.some(x=>x.key==='fittingPay/shuttle'));
  menu(j,'fittingsBack');menu(j,'fitting/brine');menu(j,'fittingFit/brine');
  assert.equal(p.cash,gold-pieces.shuttle.cost);
  assert.equal(restore(checkpoint(p)).s.tide.arc.rack.on,'brine');
  const fault=structuredClone(p);fault.tide.arc.rack.picked.push('trial');
  assert.equal(validCheckpoint(checkpoint(fault)),false);
});

test('two real input routes fit distinct pieces and earn a distinct result in the same ink duel',()=>{
  const brine=passage({...short,fitting:'brine',style:'return'});
  const shuttle=passage({...short,fitting:'shuttle',style:'arc'});
  const br=brine.bouts.find(r=>r.id==='Landscape'),sh=shuttle.bouts.find(r=>r.id==='Landscape');
  assert.ok(br.fit>0&&sh.fit>0);
  assert.ok(br.guards>sh.guards);
  assert.notEqual(br.hurt,sh.hurt);
  assert.equal(brine.j.s.id,heart);assert.equal(shuttle.j.s.id,heart);
  // This asserts the effects appeared, not that one build is stronger for all players.
  const quiet=brine.bouts.slice(0,2),press=shuttle.bouts.slice(0,2);
  // The rebuilt Washbank pair really performs the charge if left alone.
  // A pressing route breaks it; the original stone bridge still joins.
  assert.ok(quiet.every(v=>v.ink?.joined>=1));
  assert.equal(quiet.find(v=>v.id==='Washbank').ink.cut,undefined);
  assert.ok(press.find(v=>v.id==='Washbank').ink.cut>=1);
  assert.ok(press.reduce((v,r)=>v+(r.ink?.stopped||0),0)>=2);
  assert.ok(press.reduce((v,r)=>v+(r.ink?.cut||0),0)>=1);
});
test('every unlocked piece and each location bonus appears in the player cabinet',()=>{
  const v=passage({seed:214,above:true,rim:true,back:true,ending:'answer',fitting:'brine',collect:true});
  const s=v.j.s,rows=ledgerCards(s);
  assert.equal(rows.filter(q=>q.key.startsWith('keepsake/')).length,6);
  assert.equal(rows.filter(q=>q.key.startsWith('stamp/')).length,6);
  assert.ok(rows.find(q=>q.title==='纳潮扣').tag.includes('佩用中'));
  for(const key of Object.keys(pieces))assert.ok(stock(s,key),key);
});
test('fit pulses consume only their own real typed trigger, with a per-wave cap',()=>{
  // Unit probe with controlled input state, not a claim about route balance.
  const make=on=>({tide:{arc:{rack:{on}}},fight:{key:'undertowBlotter',index:0,timer:2},p:{steps:1,reload:.3,focus:51}});
  const enemy={id:9,hp:13,boss:false,stun:0,attack:{stage:'wind',left:.67}};
  const heavy={damage:12,melee:true,heavy:true};
  let s=make('brine');assert.equal(fitContact(s,enemy,heavy,false,false,2),null);
  armFit(s,'parry',enemy);
  assert.equal(fitContact(s,{...enemy,id:7},heavy,false,false,2),null);
  assert.equal(fitContact(s,enemy,heavy,true,false,2),null);
  assert.equal(fitContact(s,enemy,heavy,false,false,2).poise,38);
  s=make('shuttle');armFit(s,'evade',enemy);
  assert.equal(fitContact(s,enemy,{...heavy,heavy:false,drift:true},false,false,2).name,'借步环');assert.equal(s.p.steps,2);
  s=make('stone');assert.equal(fitContact(s,enemy,{...heavy,move:'quake'},false,false,2).poise,46);assert.equal(s.p.focus,43);
  s=make('white');stepFit(s);stepFit(s);assert.equal(stepFit(s),null);assert.equal(s.p.focus,67);
  s=make('reed');fitContact(s,enemy,{...heavy,heavy:false},false,false,2);assert.equal(enemy.attack,null);
  s=make('kiln');assert.equal(fitContact(s,enemy,{...heavy,special:true},false,false,2),null);
  armFit(s,'oil');assert.equal(fitContact(s,enemy,{...heavy,special:true},false,false,2).name,'瓷炉盏');assert.equal(s.p.focus,63);
});
