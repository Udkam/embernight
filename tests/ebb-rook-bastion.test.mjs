import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside,tideLand,dist} from '../src/game/land.js';
import {lots,within,surveyFoot} from '../src/game/terrain.js';
import {layPlot} from '../src/game/terrain-stage.js';
import {walkLine} from '../src/game/street-route.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,keyhole,islands} from '../src/game/ebb/delta.js';
import {deepGuide,deepTask} from '../src/game/ebb/passage.js';
import {rookByway,rookInvert} from '../src/game/ebb/rook-bastion-way.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {rookBastionCheckpoint,rookBastionReplay,drainWalk,rookApproach} from './ebb-rook-bastion-replay.mjs';

const race=crossings.GillsToTurret.machine,lot=lots.find(q=>q.outline===rookByway.outline);
const account=s=>[s.cash,s.stats.coins,s.stats.kills,s.stats.fights,s.p.openRoutes,s.tide.ledger,
 s.tide.arc.pledges,s.tide.arc.readings,s.tide.arc.cleared,keyhole(s,'Turret'),keyhole(s,'Bells')];
function pin(j,id){
 j.press('map');j.press('loc/'+id);j.press('accept');j.press('map');
 assert.equal(j.s.pin,id);
}

test('the drum drain joins only the level south foot and leaves both old walls and the Gills entry intact',()=>{
 const mesh=clearanceMesh();
 layPlot(mesh,lot);
 let stepped=0,overlap=0;
 for(let y=lot.y0+.03;y<lot.y1;y+=.081)for(let x=lot.x0+.03;x<lot.x1;x+=.081){
  if(!within(lot,x,y,.014))continue;
  const q=gradeProfile(race,x,y),p={x,y},floor=rookInvert(y,x);
  assert.ok(!inside(areas.Turret,p,.02)&&!inside(areas.Bells,p,.02));
  if(q.edge>0){
   assert.equal(q.floor,0);assert.equal(floor,0);overlap++;
  }
  if(inside(areas.Gills,p,.394))assert.ok(q.edge>.394);
  if(!within(lot,x,y,.39))continue;
  assert.ok(tideLand.support(p,.39,{floor}));
  assert.ok(Math.abs(p.floor-floor)<.001);
  assert.ok(mesh.heights(x,y).some(h=>Math.abs(h-floor)<.025),[x,y,floor]);
  stepped++;
 }
 assert.ok(stepped>9000&&overlap>175);
 for(const [x,y,h] of race.points){
  if(h>=-.02)continue;
  assert.equal(surveyFoot({x,y},.01,h),null);
  assert.equal(gradeSupport({x,y},.377,h).way.slug,'GillsToTurret');
 }
 for(const [x,y] of [[214,86.3],[219.3,86.1],[229.57,92.17],[214.4,80.4],[215,59]]){
  for(const floor of [0,-.782])assert.ok(!tideLand.support({x,y},.377,{floor}));
 }
});

test('ordinary shoes can steer 24 cm to either side in both directions, including under the west drum',()=>{
 const j=rookBastionReplay('inlet'),before=structuredClone(account(j.s));
 assert.ok(keyhole(j.s,'Turret')&&keyhole(j.s,'Bells'));
 for(const side of [-.24,.24]){
  const points=[...drainWalk,...rookApproach].map(([x,y],i)=>i<3||i>=9?[x+side,y]:[x,y+side]);
  const step=(s,h)=>{
   const onOldRace=gradeSupport(s.p,s.p.r)?.way.slug==='GillsToTurret';
   assert.ok(Math.abs(s.p.floor-h)<(onOldRace?.045:.025)&&!s.fight&&!s.panel&&!s.cut&&!s.death);
  };
  walkTheater(j,points,step);
  assert.equal(j.s.id,'Turret');
  assert.deepEqual(account(j.s),before);
  walkTheater(j,points.toReversed(),step);
  assert.equal(j.s.id,'Bells');
  assert.deepEqual(account(j.s),before);
 }
});

test('a low reload and a visit to the gill landing give no key, contest, journal or reward',()=>{
 const cp=rookBastionCheckpoint('sump'),a=structuredClone(account(cp.state));
 const j=replayTheater(cp);
 assert.equal(j.s.p.floor,-.782);
 assert.equal(tideLand.support({x:j.s.p.x,y:j.s.p.y},.377,{floor:0}),false);
 walkTheater(j,[...drainWalk.slice(5),[232.08,98.72]]);
 assert.equal(j.s.id,'Gills');
 for(let n=0;n<155;n++)j.step({});
 assert.deepEqual(account(j.s),a);
 assert.ok(dist(j.s.p,islands.Gills)>5.942&&!j.s.fight);
 const k=replayTheater(checkpoint(j.s));
 walkTheater(k,[...drainWalk.toReversed()]);
 assert.equal(k.s.id,'Bells');
 assert.deepEqual(account(k.s),a);
 assert.ok(validCheckpoint(checkpoint(k.s)));
});

function follow(j,to,goal){
 const {s}=j,p=s.p;
 let moving=0;
 for(let t=0;t<180;t++){
  if(inside(areas[to],p,.394)&&s.id===to){assert.ok(moving>3);return;}
  const g=deepGuide(s);
  assert.ok(g?.surveyed&&g.line?.length,[p.x,p.y,s.id]);
  assert.equal(g.to,to);assert.equal(g.goal,goal);
  assert.deepEqual(g.pos,g.line[0]);
  assert.equal(g.clue,deepTask(s));
  if(t%7===0)assert.ok(walkLine(p,g.line),'no line across the retaining wall');
  const d=dist(g.pos,p),x=(g.pos.x-p.x)/d,y=(g.pos.y-p.y)/d;
  assert.ok(d>.01);
  for(let k=0;k<Math.min(6,Math.floor(d*11)+1);k++){
   j.step({x,y});assert.ok(!s.fight&&!s.cut&&!s.death);moving++;
  }
 }
 assert.fail('no dry exit for '+to);
}
test('the player can follow a pin to the low fork, reverse with a distant errand, or take either old bank',()=>{
 const j=rookBastionReplay('sump');
 pin(j,'Gills');assert.ok(deepGuide(j.s).pos.x>j.s.p.x);
 pin(j,'Firetrail');assert.ok(deepGuide(j.s).pos.x<j.s.p.x);
 follow(j,'Bells','Firetrail');
 assert.equal(j.s.pin,'Firetrail');
 const k=rookBastionReplay('drum');pin(k,'Gills');follow(k,'Gills','Gills');
 pin(k,'Bells');walkTheater(k,[drainWalk.at(-1)]);
 follow(k,'Bells','Bells');
 const north=rookBastionReplay('ramp');pin(north,'Turret');follow(north,'Turret','Turret');
});
