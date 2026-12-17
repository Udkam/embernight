import test from 'node:test';
import assert from 'node:assert/strict';
import {hearthHit} from '../src/game/ebb/duet.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

test('a furnace cannot trip a charge behind, outside or past a real wall',()=>{
  const origin={x:0,y:0},mouth={x:6,y:0,r:1.279};
  assert.equal(hearthHit(origin,0,4.7,mouth),null);
  assert.equal(hearthHit(origin,Math.PI,10,mouth),null);
  assert.equal(hearthHit(origin,0,12,{...mouth,y:1.28}),null);
  assert.ok(Math.abs(hearthHit(origin,0,8,mouth)-4.721)<.0001);
  const a=1.124;
  assert.ok(Math.abs(hearthHit(origin,a,8,{...mouth,x:6*Math.cos(a),y:6*Math.sin(a)})-4.721)<.0001);
});
test('visible counterplay changes the stage, lowers actual injury and survives reload',()=>{
  const scenario={above:true,rim:true,back:true,seed:214,stop:'Flue-won'};
  const baseline=passage({...scenario,snap:['Apron-pleat1','Flue-off','Flue-trail']});
  const rebuttal=passage({...scenario,counterplay:true,snap:['Apron-raised','Flue-lined','Flue-caught']});
  const rec=(v,id)=>v.bouts.find(q=>q.id===id);
  for(const k of ['Apron','Flue']){
    assert.ok(rec(rebuttal,k).won);assert.ok(rec(baseline,k).won);
    assert.ok(rec(rebuttal,k).hurt<=rec(baseline,k).hurt);
  }
  // This reconstruction reaches the curtain fight at a stronger baseline.
  // A zero/zero result still must cut more real curtains and save time.
  assert.ok(rec(rebuttal,'Apron').raised>(rec(baseline,'Apron').raised||0));
  assert.ok(rec(rebuttal,'Apron').duration<rec(baseline,'Apron').duration);
  assert.ok(rec(rebuttal,'Flue').hurt<rec(baseline,'Flue').hurt);
  assert.ok(rec(rebuttal,'Apron').raised>=2);assert.ok(rec(rebuttal,'Flue').bankShots>0);
  // A longer collision run can touch a flue incidentally; deliberate baiting must still do better.
  assert.ok(rec(rebuttal,'Flue').bankShots>(rec(baseline,'Flue').bankShots||0));
  assert.equal(baseline.images.length,3);assert.equal(rebuttal.images.length,3);
  for(const [at,q] of [...baseline.images,...rebuttal.images]){
    assert.ok(validCheckpoint(q),at);
    const j=new Crossing(214,q,{},{});j.resume();
    const b=j.s.fight,lines=b.strokes||[],active=lines.filter(z=>!z.cut);
    if(at==='Apron-pleat1'){
      assert.equal(active.filter(z=>z.kind==='curtain').length,2);
      for(const line of active.filter(z=>z.hanger))assert.ok(active.some(c=>c.curtain===line.id&&c.id===line.hanger));
    }
    if(at==='Apron-raised'){
      assert.equal(active.filter(q=>q.kind==='curtain').length,1);
      assert.equal(active.filter(q=>q.kind==='wire').length,1);
    }
    if(at==='Flue-lined'||at==='Flue-off'){
      const strike=j.s.enemies.find(e=>e.boss).attack;
      assert.ok(b.furnace&&strike.locked);
      assert.equal(!!strike.caught,at==='Flue-lined');
      const invalid=structuredClone(j.s);
      invalid.fight.furnace.r=20;assert.equal(validCheckpoint(checkpoint(invalid)),false);
    }
    if(at==='Flue-caught')assert.ok(!b.furnace&&!active.some(q=>q.kind==='cinder'));
    if(at==='Flue-trail')assert.ok(active.some(q=>q.kind==='firing'));
    const i=j.s.panel.items.findIndex(q=>q.key==='wake');
    assert.ok(i>=0);j.press('#'+i);
    const delay=j.s.countdown;
    for(let n=0;n<delay+95;n++)j.step({});
    assert.ok(validCheckpoint(checkpoint(j.s)),at);
  }
});
