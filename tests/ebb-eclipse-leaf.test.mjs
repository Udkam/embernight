import test from 'node:test';
import assert from 'node:assert/strict';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {eclipseLeafState} from '../src/game/ebb/eclipse-leaf-set.js';

test('the eclipse register reveals the actual old letter only after victory, even on older boards',()=>{
  const p=letter('Umbra'),s={id:'Umbra',p,tide:{arc:{readings:[]},ledger:{}}};
  assert.equal(eclipseLeafState(s),'closed');
  s.tide.ledger.undertowUmbra='won';
  assert.equal(eclipseLeafState(s),'waiting');
  assert.equal(deepSignal(s)?.id,'letter');
  s.fight={key:'encoreUmbra'};
  assert.equal(eclipseLeafState(s),'closed');
  s.fight=null;
  s.tide.arc.readings.push('Umbra');
  assert.equal(eclipseLeafState(s),'filed');
  assert.notEqual(deepSignal(s)?.id,'letter');
});

