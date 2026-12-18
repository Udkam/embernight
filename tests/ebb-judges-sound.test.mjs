import test from 'node:test';
import assert from 'node:assert/strict';
import {shutterBreath} from '../src/game/ebb/program.js';
import {parts,scoreClock,envelope,movement} from '../src/game/tide/music.js';

test('live judgement lamp lowers the backing only during its cue and keeps the original instruments and clock',()=>{
  const z={kind:'judgment',shape:'lane',juryLamp:1,t:.69,wind:1.08,life:1.375};
  const s={run:true,id:'Judges',p:{floor:0},enemies:[{hp:610,boss:true,phase:2,maxHp:1486}],
    tide:{ledger:{},arc:{}},fight:{strokes:[z]}};
  assert.equal(movement(s),'veilShutter');
  assert.equal(scoreClock('veilShutter'),scoreClock('veilStorm'));
  assert.equal(scoreClock('veilShutter'),scoreClock('veilLast'));
  assert.deepEqual(Object.keys(parts.veilShutter),Object.keys(parts.veilStorm));
  assert.ok(Object.keys(parts.veilStorm).every(k=>parts.veilShutter[k]<parts.veilStorm[k]));
  assert.ok(envelope('veilStorm','veilShutter')<.1);
  for(const c of [{t:.2},{t:1.30},{cut:true},{juryLamp:null},{shape:'wedge'}]){
    assert.equal(shutterBreath({...s,fight:{strokes:[{...z,...c}]}}),false);
  }
  assert.equal(shutterBreath({...s,id:'Wings'}),false);
  assert.equal(shutterBreath({...s,fight:{waiting:true,strokes:[z]}}),false);
});
