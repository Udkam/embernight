import test from 'node:test';
import assert from 'node:assert/strict';
import {eclipseTurn,poseEclipseTurn} from '../src/game/ebb/eclipse-pose.js';
const pose={model:'Eclipse',phase:2,phaseTime:.71,leap:1.25,x:219,y:-18,depart:{x:219,y:-18},land:{x:222,y:-22},hp:808,owner:48};
test('old phase clock drives a compact gather before release, never moves authoritative gameplay',()=>{
 const initial=structuredClone(pose),normal=eclipseTurn(pose),quiet=eclipseTurn(pose,true);
 assert.ok(normal.fold>quiet.fold&&normal.fold>.6);
 const end=eclipseTurn({...pose,phaseTime:.32});
 assert.ok(end.spread>normal.spread&&end.turn<0);
 assert.equal(eclipseTurn({...pose,phaseTime:0}),null);
 assert.equal(eclipseTurn({...pose,phase:1}),null);
 assert.equal(eclipseTurn({...pose,model:'Strings'}),null);
 const blank=()=>({rotation:{x:0,y:0,z:0}});
 const body=blank(),head=blank(),parts={ArmL:blank(),ArmR:blank(),TailL:blank(),TailR:blank()};
 assert.ok(poseEclipseTurn(pose,body,head,id=>parts[id],false));
 assert.ok(body.rotation.x>.38&&head.rotation.x<0);
 assert.ok(parts.ArmL.rotation.z<0&&parts.ArmR.rotation.z>0);
 assert.deepEqual(pose,initial);
});