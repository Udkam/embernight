import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {crossings,creeks,roadAllowed} from '../src/game/ebb/delta.js';
import {starMapPoint,starRoadPlan,lookAtStarRoad,mayflyStars} from '../src/game/ebb/star-road.js';
import {areas,clear,local,lineDist} from '../src/game/land.js';

test('the relief traces real open survey branches and never borrows the closed mirror route',()=>{
 const locked={tide:{arc:{},ledger:{},chronicle:{}},done:{Arcade:true},p:local('Arcade',starMapPoint),id:'Arcade'};
 const opened={...locked,tide:{...locked.tide,ledger:{undertowSight:true,undertowMoonpool:true},
  arc:{openedBanks:['Sight']}}};
 assert.ok(lookAtStarRoad(locked));assert.ok(!lookAtStarRoad({...locked,cut:{}}));
 assert.ok(!lookAtStarRoad({...locked,p:local('Arcade',[12.19,.35])}));
 const close=starRoadPlan(locked),open=starRoadPlan(opened);
 assert.equal(close.length,5);assert.equal(open.length,6);
 assert.ok(!close.some(q=>q.slug==='UnlitConstellation')&&roadAllowed(opened,crossings.UnlitConstellation));
 for(const {to,slug,points} of open){
  const next=areas[to],from=areas.Arcade;
  assert.equal(points.length,4,slug);
  const [goalX,goalY]=points.at(-1);
  assert.ok((goalX-starMapPoint[0])*(next.x-from.x)+(goalY-starMapPoint[1])*(next.y-from.y)>0,slug);
  assert.ok(points.every(q=>Math.abs(q[0]-starMapPoint[0])<2.66&&Math.abs(q[1]-starMapPoint[1])<2.06),slug);
 }
 const p=crossings.ArcadeToMayfly.points.slice(0,2).map(([x,y])=>({x,y}));
 for(const at of mayflyStars()) {
  const q=local('Arcade',at);
  assert.ok(clear(q,.41,'Arcade'));
  assert.ok(lineDist(q,...p)<2.06);
 }
});

test('the north discovery still takes a real route through the existing doorway after winning',()=>{
 const run=passage({seed:214,order:[5],slots:[0,1,2,4],collect:false,finish:false,sideTrip({s,walk,roam}){
  assert.equal(s.id,'Arcade');assert.ok(s.done.Arcade);
  const before=JSON.stringify([s.cash,s.tide.arc.readings,s.tide.arc.openedBanks]);
  walk(local('Arcade',starMapPoint),.39);assert.ok(lookAtStarRoad(s));
  assert.equal(JSON.stringify([s.cash,s.tide.arc.readings,s.tide.arc.openedBanks]),before);
  const edge=creeks.Arcade.find(q=>q.to==='Mayfly');assert.ok(edge);
  roam('Mayfly',[edge]);assert.equal(s.id,'Mayfly');
 }});
 assert.equal(run.j.s.id,'Mayfly');
});
