import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {run} from './pilot.mjs';
import {voyage} from './tidal-pilot.mjs';
import {walkTheater} from './ebb-theater-replay.mjs';

const {show,named}=await actorStage();
const first=run(['Docks','Chapel']).s;
const bypass=voyage({seed:214,journey:Crossing,letter:true,style:'arc',bypass:true,route:'turn',stop:'reed'}).j;
const river=walkTheater(bypass,[[-17.04,38.42]]).s;
// Old lamps are not a separate stage effect. Check the actual output to
// reflections and motes, including the sign of the original warm/cold light.
const staticLamp=q=>'oldPierLamp' in q;
const glass=q=>staticLamp(q)&&q.x> -25.74&&q.x< -15.44&&q.y>34&&q.y<37.79;
const points=(s,which)=>show(s).lamps.filter(which).map(l=>[l.x,l.y,l.z,l.w]);

test('the first Chapel windows stop reflecting in the rope yard and return intact on the same renderer',()=>{
 assert.equal(first.id,'Chapel');
 const lamps=points(first,glass);
 assert.ok(named('ChapelFresco_surface')&&lamps.some(q=>q[3]<0)&&lamps.some(q=>q[3]>0));
 assert.equal(river.id,'Steps');
 assert.deepEqual(points(river,glass),[]);
 assert.ok(!named('ChapelFresco_surface'));
 assert.deepEqual(points(first,glass),lamps);
 assert.deepEqual(points(river,glass),[]);
});

test('real off-screen emitters follow visibility and detachment without losing the working street lights',()=>{
 const outside=q=>staticLamp(q)&&q.y>41&&q.y<41.3&&q.x-river.p.x>13;
 const external=points(river,outside),street=points(river,q=>!staticLamp(q));
 assert.ok(external.length&&street.length);
 const bridge=named('Way0_surface'),parent=bridge.parent;
 try {
   bridge.visible=false;
   assert.deepEqual(points(river,outside),[]);
   assert.deepEqual(points(river,q=>!staticLamp(q)),street);
   bridge.visible=true;
   assert.deepEqual(points(river,outside),external);
   parent.remove(bridge);
   assert.deepEqual(points(river,outside),[]);
 } finally {
   bridge.visible=true;
   if(!bridge.parent)parent.add(bridge);
 }
 assert.deepEqual(points(river,outside),external);
});
