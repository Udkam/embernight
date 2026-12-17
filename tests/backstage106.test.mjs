import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {areas,clear,move,tideLand} from '../src/game/land.js';
import {crossings,creeks,crossWays,roadAllowed,routeTo} from '../src/game/ebb/delta.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {juryFrame,audienceSeat,wickRoster} from '../src/game/ebb/backstage.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {curtainPoint} from '../src/game/ebb/cinema.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {banks} from '../src/game/ebb/banks.js';

test('an actual late fly-tower lever links the dye vat to the wings, and both directions can be saved',()=>{
 const v=passage({order:[1],finish:false,snap:['rig106-before','rig106-open','rig106-arrived','rig106-returned'],sideTrip({s,roam,walk,command,mark}){
  const lane=crossings.WingWashLane, q=lane.silk.points.find(p=>p[2]<-.7);
  const p={x:q[0],y:q[1],floor:q[2],bridge:'ns',openRoutes:crossWays(s),r:.393};
  assert.ok(!roadAllowed(s,lane));assert.equal(gradeSupport(p),null);
  assert.ok(routeTo('Wings','Tint',s).length>=2);
  roam('Wick');walk({x:areas.Wick.x+audienceSeat[0],y:areas.Wick.y+audienceSeat[1]},.66);
  assert.equal(deepSignal(s)?.id,'wickRoster');const cash=s.cash;
  for(let i=0;i<2;i++){
   command('interact');assert.equal(s.panel.title,wickRoster.name);command('accept');
  }
  assert.ok(s.tide.arc.wickRoster);assert.equal(s.cash,cash);assert.ok(!roadAllowed(s,lane));
  roam('Wings');mark('rig106-before');
  roam('ReelFoyer');walk(curtainPoint(s),.53);command('interact');
  assert.ok(roadAllowed(s,lane));assert.equal(routeTo('Wings','Tint',s).length,1);
  roam('Wings');mark('rig106-open');
  roam('Tint',[creeks.Wings.find(q=>q.path===lane)]);assert.equal(s.id,'Tint');mark('rig106-arrived');
  roam('Wings',[creeks.Tint.find(q=>q.path.slug===lane.slug)]);assert.equal(s.id,'Wings');mark('rig106-returned');
  assert.equal(s.p.floor,0);
 }});
 assert.equal(v.images.filter(([key,s])=>key.startsWith('rig106')&&validCheckpoint(s)).length,4);
});

test('two backstage sections match rendered walkable elevation, with authentic endpoint flats',()=>{
 assert.ok(banks.Wick.list.some(x=>x.type==='LyricQuay'));
 assert.ok(banks.Tint.list.some(x=>x.type==='SilkGate'&&x.x>0&&x.y>7));
 for(const id of ['WickToWings','WingWashLane']){
  const o=crossings[id],drawing=clearanceMesh();buildBackstage(drawing,o);
  for(const road of [o.silk.points,o.silk.points.toReversed()]){
   const [a,...rest]=road,p={x:a[0],y:a[1],floor:0,r:.392,bridge:'ns',openRoutes:4};
   let peak=0,low=0;
   for(const [x,y] of rest){
    const n=Math.ceil(Math.hypot(x-p.x,y-p.y)/.13),dx=(x-p.x)/n,dy=(y-p.y)/n;
    for(let i=0;i<n;i++){
     const at={x:p.x+dx,y:p.y+dy},h=p.floor;move(p,dx,dy);
     assert.ok(Math.hypot(p.x-at.x,p.y-at.y)<.047&&Math.abs(p.floor-h)<.127,JSON.stringify([id,p,at,h]));
     if(Math.abs(p.floor)>.48)assert.ok(drawing.heights(p.x,p.y).some(z=>Math.abs(z-p.floor)<.115),JSON.stringify([id,p]));
     peak=Math.max(peak,p.floor);low=Math.min(low,p.floor);
    }
   }
   assert.ok(id==='WickToWings'?peak>1.03:low<-.71);assert.equal(p.floor,0);
  }
 }
});
test('a wider jury stage retains the old approach and makes both side flanks real standing ground',()=>{
 const o=areas.Judges;
 const far={x:o.x-17.38,y:o.y-.83,r:.393,floor:0,bridge:'ns'};
 assert.ok(tideLand.support({...far},far.r,far));
 assert.ok(clear({x:o.x+17.38,y:o.y-.83},.393,'Judges'));
 assert.ok(!clear({x:o.x+21.1,y:o.y-.83},.393,'Judges'));
 const f=juryFrame(o,{x:o.x+1,y:o.y+.59},{x:o.x-2.752,y:o.y-3.43},16/9);
 let count=0,n=0;
 for(let i=.5;i<128;i++)for(let j=12.5;j<62;j++){
  const x=f.x+(i/128-.5)*f.w,y=f.z+((j/72-.5)*f.w*9/16-.675*Math.cos(f.phi))/Math.sin(f.phi);
  n++;if(clear({x,y},.393,'Judges'))count++;
 }
 assert.ok(count/n>.77&&count/n<.985,count/n);
});
