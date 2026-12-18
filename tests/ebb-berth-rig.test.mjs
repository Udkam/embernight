import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {berthRig} from '../src/game/ebb/drift-stage.js';
import {mooringPos,crankLocal,driftGates} from '../src/game/ebb/drift-layout.js';

test('the old winch leads to the real DriftMooring rail, with a slack coil off the approach',()=>{
 const lane=crossings.DriftMooring,[x,y]=mooringPos;
 const rig=berthRig(lane,x,y);
 assert.deepEqual(rig.open[0],rig.closed[0]);
 assert.ok(Math.hypot(rig.spool[0]-crankLocal.x,rig.spool[2]-crankLocal.y)<.75);
 assert.notDeepEqual(rig.closed.at(-1),rig.anchor);
 const [[a,b],[u,v]]=lane.points,L=Math.hypot(u-a,v-b);
 const ax=rig.anchor[0]+x-a,az=rig.anchor[2]+y-b;
 const along=(ax*(u-a)+az*(v-b))/L,across=(ax*(v-b)-az*(u-a))/L;
 assert.ok(Math.abs(along-2.1)<1e-9&&Math.abs(across-(lane.width/2-.25))<1e-9);
 assert.equal(lane.gate,driftGates.rig);
 assert.equal(roadAllowed(null,lane),false);
 for(const pt of [rig.grooved,rig.throat,...rig.closed.slice(3)])assert.ok(pt[1]<.05);
});
