import assert from 'node:assert/strict';
import test from 'node:test';
import {clear,inside,areas,dist} from '../src/game/land.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {groveBank} from '../src/game/tide/grove-bank.js';
import {section} from '../src/game/tide/town-layout.js';
import {inkSlabs,buildWashBed,buildWashRock,buildWashRim,buildEmptyInkstone} from '../src/game/tide/ink-wash-land.js';
import {inkCue,reflectedSpill} from '../src/game/tide/ink-wash-read.js';
import {task,signals} from '../src/game/tide/story.js';
import {displayedNotice} from '../src/game/hud.js';
import {inkReplay} from './tide-ink-wash-replay.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

test('only the two original inkstones obstruct combat, with the basin still continuous under the washed invitation',()=>{
 const bed=clearanceMesh(),invitation=clearanceMesh();
 buildWashBed(bed);buildWashRock(bed);buildWashRim(bed);
 buildEmptyInkstone(invitation);
 assert.equal(inkSlabs.length,2);
 for(const {x,y} of inkSlabs){
  assert.ok(bed.heights(x,y).some(h=>h>.18));
  assert.ok(!clear({x,y},.04,'Ink'));
 }
 const {x:cx,y:cy,foot}=areas.Ink;
 assert.ok(clear({x:cx,y:cy},.41,'Ink'));
 assert.ok(invitation.heights(cx,cy).some(h=>h>.13));
 for(let x=-90;x< -56;x+=.161)for(let y=10;y<40;y+=.157){
  if(clear({x,y},.07,'Ink')){
   const hits=bed.heights(x,y);
   assert.ok(hits.some(h=>Math.abs(h+.018)<.001));
   assert.ok(hits.every(h=>h<.125||h>2.24),[x,y,hits].join(' '));
  }
  if(!inside(areas.Ink,{x,y},.02)&&x< -62.46)continue;
  if(Math.hypot(x-cx,y-cy)>foot)assert.equal(invitation.heights(x,y).length,0);
  if(x>=-62.46){
   const q=section(groveBank,x,y);
   if(q.edge>.07)assert.ok(bed.heights(x,y).every(h=>h<q.floor+.12||h>q.floor+2.23));
  }
 }
});

test('a real misdirected slash recovers with the same short warning, standing guard still hurts and walking clear is enough',()=>{
 let point;
 for(const part of ['wait','guard','leave']){
  const seen=[];
  let hp=0;
  inkReplay(part,(k,s)=>{
   if(!['hart-reflection','spill','foot','burst','dry'].includes(k))return;
   const e=s.enemies[0];
   seen.push(k);
   assert.ok(validCheckpoint(checkpoint(s)));
   if(k==='hart-reflection'){
    assert.match(task(s),/红签.*鹿影/);assert.ok(e.image);
    assert.equal(reflectedSpill(e),undefined);
   }else if(k==='spill'){
    assert.ok(!e.image);assert.equal(s.fight.falseHits,1);
    const q=reflectedSpill(e);
    assert.ok(q&&q.r===2.292&&q.life===.779);
    if(point)assert.ok(dist(point,q)<.001);else point={x:q.x,y:q.y};
    hp=s.p.hp;
    assert.match(task(s),/误击鹿影/);
    assert.ok(!displayedNotice(s));
    const save=checkpoint(s),r=new Crossing(s.seed,save,{});
    r.resume();
    assert.equal(task(r.s),task(s));assert.ok(validCheckpoint(checkpoint(r.s)));
    const legacy={...s,tide:{...s.tide,chronicle:{...s.tide.chronicle,modern:false}}};
    assert.equal(inkCue(legacy),null);assert.equal(displayedNotice(legacy),legacy.toast);
   }else if(k==='foot'){
    assert.equal(s.p.hp,hp);
    assert.match(task(s),part==='leave'?/已出墨圈/:/走出脚下/);
   }else{
    assert.equal(reflectedSpill(e),undefined);
    assert.doesNotMatch(task(s),/误击|已出墨圈/);
    assert.equal(hp-s.p.hp,part==='leave'?0:17);
   }
  });
  assert.deepEqual(seen,['hart-reflection','spill','foot','burst','dry']);
 }
});

test('a real pair of invitations, original spoils and the on-foot return still keep the bell optional',()=>{
 const seen=[];
 inkReplay('return',(k,s)=>{
  if(!['Ink','paper-paint','paper-result','hart-parry','hart-recall','still','fork','grove'].includes(k))return;
  seen.push(k);assert.ok(validCheckpoint(checkpoint(s)));
  if(k==='Ink')assert.equal(signals(s)?.id,'ward');
  if(k==='paper-paint')assert.match(task(s),/墨团狸近身/);
  if(k==='paper-result')assert.ok(s.tide.ledger.paper==='won'&&!s.tide.ledger.hart&&!s.done.Ink);
  if(k==='hart-parry')assert.match(task(s),/回澜/);
  if(k==='hart-recall')assert.match(task(s),/旧脚印/);
  if(['still','fork','grove'].includes(k)){
   assert.ok(s.done.Ink&&!s.panel&&!s.fight&&!s.tide.chime);
   assert.equal(s.tide.ledger.hart,'won');
   assert.equal(s.id,k==='still'?'Ink':'Grove');
   if(k==='fork')assert.ok(s.p.floor>.72);
   if(k==='grove')assert.equal(s.p.floor,0);
   assert.equal(inkCue(s),null);
  }
 });
 assert.equal(seen.length,8);
});
