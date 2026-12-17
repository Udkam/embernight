import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {foldBeat} from '../src/game/ebb/paper-director.js';

test('the painted gate opens before the rehearsal boat moves, including two explicit reduced-motion compositions',()=>{
 const closed=foldBeat(.38),split=foldBeat(1.754),moving=foldBeat(2.59);
 assert.equal(closed.inkGap,0);assert.equal(closed.boat,0);
 assert.equal(split.inkGap,1);assert.equal(split.boat,0);
 assert.equal(moving.inkGap,1);assert.ok(moving.boat>.35&&moving.boat<.65);
 const first=foldBeat(.6,true,true),second=foldBeat(2.11,true,false);
 assert.equal(first.inkGap,0);assert.equal(first.boat,0);
 assert.equal(second.inkGap,1);assert.equal(second.boat,.85);
});
test('the dry channel and unlisted paper witness are original, separately addressable groups',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const name of ['InkOpenSheet60','InkAcrossTheFold60','InkFoldLipNear60','InkFoldLipFar60',
  'InkUnlistedWitness60','InkBlankPass60','ScrollKeel','RiverPaperWeir'])
  assert.equal(nodes.filter(q=>q.name===name).length,1,name);
});
