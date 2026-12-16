import test from 'node:test';
import assert from 'node:assert/strict';
import { voyage } from './tidal-pilot.mjs';
import { RiverJourney } from '../src/game/tide/river.js';
import { checkpoint, validCheckpoint } from '../src/game/tide/record.js';
import { account, lastLine, manifest } from '../src/game/tide/script.js';
import { limit } from '../src/game/tide/keeper.js';
import { guide, landmark } from '../src/game/tide/story.js';
import { tideLand } from '../src/game/land.js';

const step = (j,n,input={}) => { for (let i=0;i<n;i++) j.step(input); };
function resume(data) {
  assert.ok(validCheckpoint(data));
  const j=new RiverJourney(1981,data);
  j.press('accept');
  assert.equal(j.s.seed,data.state.seed);
  return j;
}
const wake = (j) => {
  assert.equal(j.s.panel.type,'wake');
  j.press('accept');
  assert.equal(j.s.countdown,192);
  step(j,192);
};
const runs = {};
const cache = (key,opts) => runs[key] ??= voyage({...opts,captures:true});
const west = () => cache('west',{route:'turn',letter:true,chime:true,bell:true,full:true});
const east = () => cache('east',{route:'reply',loss:['tow','hunt'],chime:true,letter:true,full:true});

test('the upper crossing changes the prop, clears both burners and stops with a record, without an ending',()=>{
  const {j,records:[report],marks,saveds}=west();
  assert.ok(marks.kindle<marks.choice && marks.ashore<marks.teeth && marks.eclipse<marks.night);
  assert.equal(j.s.tide.route,'turn');
  assert.equal(j.s.p.bridge,'ew');
  assert.equal(j.s.tide.stageSeen,2);
  assert.equal(j.s.tide.stopped,true);
  assert.equal(j.s.panel.type,'finish');
  assert.equal(j.s.ending,null);
  assert.deepEqual(j.s.seals,['hound']);
  assert.equal(report.finished,true);
  assert.equal(report.receipt,true);
  assert.equal(report.bell,'return');
  assert.ok(report.parryFollowups);
  assert.equal(report.battles.length,5);
  assert.equal(saveds.filter((d)=>!validCheckpoint(d)).length,0);
  const k=resume(saveds.at(-1));
  k.press('#1');
  assert.equal(k.s.panel.type,'folio');
  k.press('loc/Steps');
  k.press('warp');
  assert.equal(k.s.id,'Haven');
  k.press('map');
  assert.equal(k.s.panel.type,'finish');
  k.press('pause');
  assert.equal(k.s.panel.type,'finish');
  assert.ok(!k.encounter('hunt'));
});

test('a hurt party survives twice in different ways. The rescue never duplicates the Hound or its seal',()=>{
  const {j,records:[r],saveds}=east();
  assert.ok(r.companionRescue && r.chime && r.receipt);
  assert.equal(r.relay,'opened');
  assert.equal(r.wavesBlocked,1);
  assert.equal(r.seal,false);
  assert.equal(j.s.tide.ledger.tow,'lost');
  assert.equal(j.s.tide.ledger.hunt,'lost');
  assert.equal(j.s.p.sluice,true);
  assert.equal(j.s.bag.length,3);
  const entry=saveds.find(({state:s})=>s.tide.relaying);
  const k=resume(entry);
  k.press('accept');
  assert.equal(k.s.panel.type,'confirm');
  k.press('accept');
  const p=k.s.p;
  step(k,limit+2);
  assert.equal(k.s.tide.relaying.tick,0,'the player, not a loading screen, starts the clock');
  k.press('light');
  step(k,72,{x:1,heavy:true});
  assert.equal(p.swing,null);
  assert.equal(p.charge,0);
  assert.equal(k.s.tide.relaying.tick,72);
  k.press('map');
  step(k,216);
  assert.equal(k.s.tide.relaying.tick,72);
  k.press('map');
  const restore=resume(checkpoint(k.s));
  wake(restore);
  assert.equal(restore.s.tide.relaying.tick,72);
  step(restore,limit);
  assert.equal(restore.s.tide.relayResult,'missed');
  assert.equal(restore.s.p.sluice,false);
  assert.equal(restore.s.id,'Hunt');
  restore.press('interact');
  assert.equal(restore.s.p.sluice,true);
  assert.ok(!restore.encounter('hunt'));
  assert.deepEqual(restore.s.seals,[]);
});

test('retiring, missing the gate and taking the boat all lead to the counter by the east embankment',()=>{
  for(const [route,relay,want] of [['turn',null,'manual'],['reply','withdrawn','withdrawn'],['reply','missed','missed']]) {
    const {j,records:[rec],marks}=voyage({route,relay,loss:['tow','shoal','watch','hunt']});
    assert.equal(rec.seal,false);
    assert.equal(rec.relay,want);
    assert.ok(marks.fallback<marks.open && marks.open<marks.dyke && marks.dyke<marks.end);
    assert.deepEqual(j.s.bag.length,1);
    assert.equal(rec.battles.filter(b=>b.outcome==='lost').length,4);
    assert.equal(j.s.tide.reward,null);
    assert.equal(j.s.ending,null);
  }
});

test('early market, the loft approach and the west shortcut stay distinct with ordinary movement controls',()=>{
  const rush=voyage({route:'rush',style:'return',seed:363});
  assert.ok(rush.marks.early<rush.marks.tow);
  assert.ok(rush.j.s.tide.meal);
  assert.equal(rush.j.s.form,'tide');
  const loft=voyage({route:'reply',loft:true,style:'return',seed:478});
  assert.ok(loft.marks.below<loft.marks.loft && loft.marks.loft<loft.marks.tow);
  const bypass=voyage({route:'turn',bypass:true,seed:189,style:'hold'});
  assert.ok(!bypass.marks.pier && bypass.marks.reed<bypass.marks.tow);
  assert.equal(new Set([rush,loft,bypass].map(({j})=>lastLine(j.s.tide))).size,3);
});

test('two halves stay paired across a reload. A second look never pays twice',()=>{
  const {j}=voyage({route:'reply',letter:true,chime:true,stop:'receipt'});
  const before=j.s.cash, flasks=j.s.p.maxFlasks;
  const k=resume(checkpoint(j.s));
  const t=k.s.tide;
  assert.ok(t.cargoPaired && t.musicPaired);
  assert.equal(k.pair(),'');
  k.press('interact');
  k.press('#1');
  assert.equal(k.s.panel.type,'talk');
  assert.equal(k.s.cash,before);
  assert.equal(k.s.p.maxFlasks,flasks);
  assert.equal(account(t),account(j.s.tide));
  assert.notEqual(manifest({...t,mark:1-t.mark}),manifest(t));
});

test('the bridge, the entrance cut and the actual phase change continue from their exact ticks',()=>{
  const {saveds}=west();
  const mid=saveds.find(({state:s})=>s.tide.turn>100);
  const rotating=resume(mid);
  assert.equal(rotating.s.tide.turn,mid.state.tide.turn);
  step(rotating,432-mid.state.tide.turn);
  assert.equal(rotating.s.p.bridge,'ew');
  assert.equal(rotating.s.tide.turns,1);
  const film=saveds.find(({state:s})=>s.cut?.name==='teeth' && s.cut.elapsed>0);
  const k=resume(film);
  assert.equal(k.s.cut.elapsed,film.state.cut.elapsed);
  k.press('skip');
  assert.equal(k.s.fight.key,'hunt');
  assert.equal(k.s.enemies.length,1);
  const night=saveds.find(({state:s})=>s.enemies[0]?.phaseTime>.3 && s.tide.stageSeen===2);
  const fight=resume(night);
  wake(fight);
  assert.equal(fight.s.enemies[0].phaseTime,night.state.enemies[0].phaseTime);
  step(fight,Math.ceil(night.state.enemies[0].phaseTime*120)+95);
  assert.deepEqual(fight.s.fight.lamps,[0,0]);
  assert.equal(fight.s.enemies[0].collar,2);
  assert.equal(fight.s.stats.fights,5);
  for (const {state:s} of saveds.filter(({state:s})=>!s.fight))
    assert.ok(tideLand.support({...s.p},.02,s.p));
});

test('failed critical writing during the opening supports both retry and a fully playable temporary run',()=>{
  let failing=true,writes=0,backup;
  const j=new RiverJourney(137,null,{},{
    save:()=>{ writes++;return !failing; },export:value=>{backup=value;},
  });
  j.press('accept');
  assert.equal(j.s.panel.type,'write');
  j.press('#1');
  assert.ok(validCheckpoint(backup));
  failing=false;
  j.press('accept');
  assert.equal(j.s.panel,null);
  assert.equal(j.s.cut.name,'kindle');
  failing=true;
  j.press('skip');
  assert.equal(j.s.panel.type,'write');
  j.press('#2');
  const attempts=writes;
  step(j,179,{y:-1});
  assert.equal(j.s.fight.key,'pier');
  assert.equal(j.s.panel,null);
  assert.equal(writes,attempts);
  j.press('pause');
  assert.equal(j.s.saved,false);
  j.press('#4');
  assert.ok(validCheckpoint(backup));
  assert.equal(backup.state.fight.key,'pier');
});

test('a recalculated checksum cannot restore a broken path, forged crest, missing targets or wrong opponent',()=>{
  const {saveds}=west();
  const midst=saveds.find(({state:s})=>s.enemies[0]?.attack && s.p.swing);
  for (const change of [
    s=>{s.p.swing.touched=null;},s=>{s.p.x=81;},s=>{s.p.walk=null;},
    s=>{delete s.enemies[0].attack.origin;},s=>{s.enemies[0].route=[null];},
    s=>{s.fight.waves=[['Warden']];},s=>{s.tide.history=null;},s=>{s.seals=['hound'];},
    s=>{s.p.sluice=true;},s=>{s.tide.stopped=true;},s=>{s.tide.relay=true;},
  ]) {
    const s=structuredClone(midst.state);
    change(s);
    assert.equal(validCheckpoint(checkpoint(s)),false);
  }
});

test('the map remembers the folded page and follows the audible pipe on the lower level',()=>{
  const j=new RiverJourney(214);
  j.press('accept');j.press('skip');
  const {s}=j;
  assert.equal(landmark(s,'Steps'),null);
  Object.assign(s.p,{ x:0,y:38.83 });
  j.explore();j.explore();
  assert.ok(s.heard.rap);
  j.press('map');j.press('accept');
  assert.equal(s.pin,'Steps');
  const cursor=s.panel.cursor;
  j.navigate(1,0);j.navigate(0,1);j.navigate(-1,0);
  assert.equal(s.panel.cursor,cursor);
  j.navigate(1,0);assert.equal(s.panel.scroll,1);
  j.press('map');
  assert.equal(guide(s).line.at(-1).floor,-3.6);
  Object.assign(s.p,{ x:0,y:29,floor:0 });
  j.explore();assert.equal(s.pin,'Steps');
  s.p.floor=-3.6;
  j.explore();assert.equal(s.pin,null);
  j.interact();assert.equal(landmark(s,'Steps').key,'turn');
});
