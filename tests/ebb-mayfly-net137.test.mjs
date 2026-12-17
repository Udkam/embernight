import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {buildObservatory} from '../src/game/ebb/observatory-set.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {creeks,crossWays,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {tideLand,move} from '../src/game/land.js';
import {netGate,netOpen,netWalk} from '../src/game/ebb/mayfly-net.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {starRoadPlan} from '../src/game/ebb/star-road.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';

function sample(s,id){
 const v=checkpoint(s);assert.ok(validCheckpoint(v),id);
 if(process.env.EMBER_NET_QA_DIR)writeFileSync(process.env.EMBER_NET_QA_DIR+'/137-'+id+'.json',JSON.stringify(v));
 return v;
}
test('returning to the genuine six-lamp sheet changes travel but does not invent another note award',()=>{
 passage({seed:214,order:[5],slots:[0,1,2,4],collect:false,finish:false,sideTrip({s,walk,roam,command,menu,battle}){
  const out=creeks.Arcade.find(q=>q.path.slug===netWalk),old=creeks.Arcade.find(q=>q.path.slug==='ArcadeToMayfly');
  assert.ok(s.done.Arcade&&roadAllowed(s,old.path)&&!netOpen(s)&&!roadAllowed(s,out.path));
  assert.equal(nightPassage(s,'Mayfly').closed.path.slug,netWalk);
  const mid=out.path.observatory.points.find(q=>q[2]>.82),p={x:mid[0],y:mid[1],floor:mid[2],openRoutes:0,r:.393,bridge:'ns'};
  assert.equal(tideLand.support({...p},p.r,p),false);
  roam('Mayfly',[old]);battle('Mayfly');assert.ok(!netOpen(s));
  walk(letter('Mayfly'),.37);assert.equal(deepSignal(s)?.id,'letter');
  sample(s,'Mayfly-real-won-no-letter');
  const before=s.tide.arc.readings.length;
  command('interact');menu('resume');
  assert.ok(netOpen(s)&&(s.p.openRoutes&netGate));
  assert.equal(s.tide.arc.readings.length,before+1);
  assert.ok(roadAllowed(s,old.path)&&roadAllowed(s,out.path));
  assert.ok(starRoadPlan(s).some(q=>q.slug===netWalk));
  const legacy=structuredClone(s);legacy.p.openRoutes=crossWays(s)&~netGate;
  const loaded=new Crossing(214,sample(legacy,'Mayfly-legacy-mask'),{},{});loaded.resume();
  assert.ok(loaded.s.p.openRoutes&netGate);
  const spoof={...legacy,p:{...legacy.p,openRoutes:legacy.p.openRoutes|524288}};
  assert.equal(validCheckpoint(checkpoint(spoof)),false);
  const back=creeks.Mayfly.find(q=>q.path.slug===netWalk);roam('Arcade',[back]);sample(s,'washed-up-Arcade');
  roam('Mayfly',[out]);assert.equal(s.id,'Mayfly');assert.equal(s.tide.arc.readings.length,before+1);
 }});
});

test('the reed shelf clears the live floor both ways and does not become a walking surface before the letter',()=>{
 const o=crossings[netWalk],drawing=clearanceMesh();buildObservatory(drawing,o);
 const data=[];
 for(const path of [o.observatory.points,o.observatory.points.toReversed()]){
  const [a,...rest]=path,p={x:a[0],y:a[1],floor:0,r:.392,bridge:'ns',openRoutes:netGate};
  let max=0,steps=0;
  for(const [x,y] of rest){
   const n=Math.ceil(Math.hypot(p.x-x,p.y-y)/.103),dx=(x-p.x)/n,dy=(y-p.y)/n;
   for(let j=0;j<n;j++){
    const at={x:p.x+dx,y:p.y+dy};move(p,dx,dy);
    assert.ok(Math.hypot(p.x-at.x,p.y-at.y)<.039,JSON.stringify([p,at]));
    if(p.floor>.24){
     const hits=drawing.heights(p.x,p.y);
     assert.ok(hits.some(h=>Math.abs(h-p.floor)<.112)&&!hits.some(h=>h>p.floor+.13&&h<p.floor+1.85),[p.x,p.y,p.floor,hits]);
    }
    max=Math.max(p.floor,max);steps++;
   }
  }
  assert.ok(max>.81&&p.floor===0,[max,p.floor]);data.push({max,steps});
 }
 if(process.env.EMBER_NET_QA_DIR)writeFileSync(process.env.EMBER_NET_QA_DIR+'/137-cross-section.json',JSON.stringify(data));
});
