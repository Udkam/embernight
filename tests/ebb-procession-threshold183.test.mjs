import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {processionWay} from '../src/game/ebb/lantern-arcade-way.js';
import {lanternArcadeMesh} from '../src/game/ebb/lantern-arcade-set.js';

const road=crossings[processionWay],g=road.lantern;
test('optional tread to the lion stays on the same fixture coordinates and grade on both old shores',()=>{
 assert.equal(road.street,'HourDrum');assert.equal(road.end,'LongWatch');assert.ok(!road.gate);
 assert.ok(g.points.every(q=>q[2]===0));
 assert.ok(gradeProfile(g,178,-11.86).edge>.4);
 assert.ok(gradeProfile(g,180.5,-10).edge>3.6);
 assert.equal(road.width,4.162);
});
test('the low side landmarks do not put any mesh into the player corridor',()=>{
 let structure=0,cover=0,paint=0;
 const sink={facet(){paint++;}};
 const wall={facet(poly){for(const [x,y,z] of poly){
  structure++;
  assert.ok(gradeProfile(g,x,z).edge<-.10,'post enters clear tread '+[x,y,z]);
 }}};
 lanternArcadeMesh(sink,wall,{facet(){cover++;}},road);
 assert.ok(paint>200);assert.ok(structure>120);assert.equal(cover,0);
});
