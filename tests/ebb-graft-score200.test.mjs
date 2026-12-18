import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {seedRootBreath} from '../src/game/ebb/program.js';
import {movement,scoreClock,parts} from '../src/game/tide/music.js';

test('the actual root window lowers existing faders and keeps each stem on the same transport',()=>{
 const z={kind:'graftBud',wind:1.3,t:.9,life:2.079};
 const s={id:'Aurora',fight:{strokes:[z]}};
 assert.equal(seedRootBreath(s),true);
 for(const k of Object.keys(parts.seedStorm))assert.ok(parts.seedRoot[k]<parts.seedStorm[k]);
 assert.deepEqual(Object.keys(parts.seedRoot),Object.keys(parts.seedStorm));
 assert.equal(scoreClock('seedRoot'),scoreClock('seedStorm'));
 for(const q of [{...z,cut:true},{...z,t:.5},{...z,t:1.62},{...z,kind:'flower'}])
  assert.equal(seedRootBreath({id:'Aurora',fight:{strokes:[q]}}),false);
 assert.equal(seedRootBreath({id:'Petals',fight:s.fight}),false);
});
test('a true previously saved bud enters and leaves the mix without imposing it on the rest of the battle',{skip:!process.env.EAVES_FIXTURE},()=>{
 const s=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/144-orchard-natural.json')).state;
 const z=s.fight.strokes.find(q=>q.kind==='graftBud');
 assert.equal(movement(s),'seedStorm');
 z.t=z.wind-.29;
 assert.equal(movement(s),'seedRoot');
 z.cut=true;
 assert.equal(movement(s),'seedStorm');
});
