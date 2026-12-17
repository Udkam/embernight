import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,creeks,crossWays,roadAllowed} from '../src/game/ebb/delta.js';
import {serviceHome,serviceEnd,serviceSlug,serviceHandle,serviceGate,serviceNote} from '../src/game/ebb/machine-cut.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {buildMachineWay} from '../src/game/ebb/machine-set.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {areas,inside,dist,direction} from '../src/game/land.js';

const opts={seed:214,order:[4],finish:false,collect:false};
const route=crossings[serviceSlug];
function freeze(s){const q=checkpoint(s);assert.ok(validCheckpoint(q));return q;}
function reload(q){const j=new Crossing(q.state.seed,q,{},{});j.resume();return j;}
function walk(j,q,near=.28){
 for(let i=0;i<1180;i++){
  const p=j.s.p;if(dist(p,q)<near)return;
  const a=direction(p,q);j.step({x:Math.cos(a),y:Math.sin(a)});
 }
 assert.fail(JSON.stringify([j.s.id,j.s.p.x,j.s.p.y,j.s.p.floor,q]));
}
test('a real service lever opens both ends, lower path saves and returns, public street is unaffected',()=>{
 const j=passage({...opts,stop:'Counter-won'}).j,s=j.s,old=freeze(s);
 const points=route.points.map(([x,y])=>({x,y})),bay={x:areas[serviceHome].x+13.9,y:areas[serviceHome].y+9.94};
 assert.ok(!roadAllowed(s,route)&&!gradeSupport({x:251.54,y:40.6,floor:-1.23,openRoutes:0}));
 assert.ok(roadAllowed(s,crossings.WinderToCounter));
 assert.ok(inside(areas[serviceHome],bay,.37));
 walk(j,serviceHandle,.73);j.press('interact');
 assert.equal(s.panel.title,serviceNote.name);j.press('accept');
 assert.equal(crossWays(s)&serviceGate,serviceGate);freeze(s);
 for(const p of points.slice(0,3))walk(j,p);
 assert.ok(s.p.floor< -1.05);
 const q=freeze(s),rd=reload(q);assert.ok(rd.s.p.floor< -1.05&&rd.s.p.openRoutes&serviceGate);
 for(const p of points.slice(3))walk(rd,p);
 walk(rd,bay,1.12);assert.equal(rd.s.id,serviceHome);assert.equal(rd.s.p.floor,0);
 for(const p of points.toReversed())walk(rd,p);
 walk(rd,serviceHandle,.73);assert.equal(rd.s.id,serviceEnd);
 assert.equal(rd.s.p.floor,0);assert.ok(roadAllowed(rd.s,route));freeze(rd.s);
 const back=reload(old);assert.ok(!roadAllowed(back.s,route),'old save does not get privileged access');
 assert.ok(creeks[serviceHome].some(z=>z.path.slug===serviceSlug&&z.to===serviceEnd));
});
test('shared surface is real mesh, support on both slopes and no dip in the public approach',()=>{
 const drawing=clearanceMesh();buildMachineWay(drawing,route);
 for(const [x,y,floor] of route.machine.points){
  assert.ok(drawing.heights(x,y).some(z=>Math.abs(z-floor)<.12),[x,y,floor]);
 }
 assert.equal(crossings.WinderToCounter.machine,undefined);
 assert.ok(inside(areas.Winder,{x:areas.Winder.x+17.6,y:areas.Winder.y+4},.39));
});
