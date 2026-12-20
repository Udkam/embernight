import assert from 'node:assert/strict';
import test from 'node:test';
import {ropewalkReplay} from './tide-ropewalk-replay.mjs';
import {atWellMark,turningWellReplay} from './turning-well-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {keelYardReplay} from './tide-keel-yard-replay.mjs';
import {voyage} from './tidal-pilot.mjs';
import {ropeLane,ropeRise,ropeTrack,ropesClear} from '../src/game/tide/ropewalk-way.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {tideLand,dist} from '../src/game/land.js';
import {drawRopeLane,drawExposedBank,plotTitle,drawCoasts} from '../src/game/ebb/shore-chart.js';
import {lens} from '../src/game/tide/atlas.js';
import {spans,followGrade} from '../src/game/tide/survey.js';
import {walkLine} from '../src/game/street-route.js';
import {within,plat,surveyFoot} from '../src/game/terrain.js';
import {lead} from '../src/game/ebb/skiff.js';
import {guidance} from '../src/game/libretto.js';
import {signals} from '../src/game/tide/story.js';

const saved={},read=(key,s)=>{saved[key]=checkpoint(s);};
ropewalkReplay(read);
const run=key=>replayTheater(saved[key]);
const reel=new Map();
function stage(route,point){
 if(!reel.has(route))reel.set(route,turningWellReplay(route));
 return atWellMark(reel.get(route),point);
}
const rack={x:-20.35,y:33.15,floor:.58};
function gate(s,open){
 const p=s.p;
 assert.equal(ropesClear(s),open);assert.equal(!!p.reeved,open);
 assert.equal(spans(p).includes(ropeTrack),open);
 assert.equal(tideLand.support({...rack},p.r,{...p,reeved:p.reeved,floor:.58}),open);
 assert.equal(!!surveyFoot(rack,.376,.58,0,p),open);
 const cp=checkpoint(s);
 assert.ok(!Object.hasOwn(cp.state.p,'reeved')&&validCheckpoint(cp));
}

test('both wet curtains stop a new arrival until a decision, without missing the children or changing the first route',()=>{
 for(const [key,x,y] of [['shutSouth',0,-1],['nearNorth',-.52,.85]]){
  const j=run(key),{s}=j;
  gate(s,false);assert.ok(s.heard.rap);
  // Holding north slides the traveller east along the original diagonal.
  // Check every actual footfall on the old land instead of a Y threshold.
  for(let k=0;k<179;k++){
   j.step({x,y});
   assert.ok(tideLand.support({...s.p},s.p.r,{bridge:s.p.bridge,floor:0}));
   assert.ok(dist(s.p,rack)>3.8);
  }
  assert.equal(s.p.floor,0);assert.equal(s.tide.route,null);
  assert.equal(s.tide.turns,0);assert.equal(s.tide.signal,false);
  gate(s,false);
 }
 const early=stage('rush','early');
 assert.equal(early.s.id,'Haven');gate(early.s,false);
 const home=run('firstGrove').s;
 assert.equal(home.tide.route,'rush');assert.ok(home.heard.rap&&home.seen.Grove);
 gate(home,true);
 const old=voyage({seed:214,letter:true,style:'arc',patrol:true,route:'turn',stop:'crossWest'}).j.s;
 assert.equal(old.tide.route,'turn');gate(old,false);
});

function steer(j,goal){
 const {s}=j,p=s.p;
 if(goal)for(const key of ['map','loc/'+goal,'accept','map'])j.press(key);
 assert.equal(s.pin,goal);
 let high=0;
 for(let k=0;k<940;k++){
  if(goal==='Steps'?!s.pin:goal?s.id===goal:p.floor===0)break;
  const g=guidance(s);assert.ok(g?.line?.length,[goal,s.id,p.x,p.y]);
  if(goal)assert.equal(g.goal,goal);
  else assert.equal(g.signal,'eastRiser');
  const m=lead(p,g.line,4.32+1.13*Math.sin(1.93*s.played)),d=dist(p,m);
  assert.ok(d>.001);
  // A player steers straight to the visible pilot, not through an
  // invisible list of sub-steps. Test the whole chord at foot scale.
  const foot={...p,skiff:p.skiff,groveRoot:p.groveRoot,keelRamp:p.keelRamp,reeved:p.reeved};
  for(let n=Math.ceil(d/.137),i=1;i<=n;i++){
   const q={x:p.x+(m.x-p.x)*i/n,y:p.y+(m.y-p.y)*i/n};
   assert.ok(tideLand.support(q,p.r,foot),JSON.stringify({goal,at:[p.x,p.y],m,q}));
   foot.floor=q.floor;
  }
  assert.ok(Math.abs(foot.floor-m.floor)<.031,JSON.stringify({foot:foot.floor,m}));
  j.step({x:(m.x-p.x)/d,y:(m.y-p.y)/d});
  if(p.floor>.53&&p.x>-22&&p.x< -18)high++;
 }
 if(goal){
  assert.equal(s.id,goal);assert.ok(high>=9,high);
 }else assert.ok(p.x>7&&p.x<9&&p.floor===0);
}

test('the pilot clears the old towing shoes and the two stair landings in both directions',()=>{
 for(const [from,to] of [['loft','Grove'],['loft','Docks'],['openNorth','Keel']])steer(run(from),to);
 const stairs=run('reverse');
 steer(stairs,'Steps');
 assert.equal(signals(stairs.s).id,'answer');assert.equal(stairs.s.p.floor,-3.6);
 steer(stage('freight','underAgain'),null);
});

test('withdrawal keeps the real Keel retry and the two old turns before a voluntary pin back to the forest',()=>{
 const trials={};
 keelYardReplay('retreat',(key,s)=>{if(['oldTurn','retry'].includes(key))trials[key]=checkpoint(s);});
 const j=replayTheater(trials.retry);
 assert.equal(signals(j.s).id,'rally');
 assert.equal(j.s.tide.ledger.ark,undefined);
 assert.ok(j.s.tide.arc.rallies.ark.held);
 j.press('interact');j.press('accept');
 assert.equal(j.s.fight.key,'ark');assert.equal(j.s.p.floor,0);
 assert.ok(!guidance(j.s)&&!j.s.p.keelRamp);
 for(const key of ['retry','oldTurn']){
  const left=replayTheater(trials[key]);
  assert.ok(!left.s.p.keelRamp);steer(left,'Grove');
  assert.equal(left.s.tide.ledger.ark,undefined);
  assert.ok(left.s.tide.arc.rallies.ark.held);
  assert.equal(left.s.tide.arc.rallies.ark.left,trials[key].state.tide.arc.rallies.ark.left);
 }
});

test('the first turn has to seat, a return turn stays open, and the tube opens the low gate independently',()=>{
 for(const [route,point,open] of [
  ['turn','release',false],['turn','pad',false],['turn','crossWest',true],
  ['reverse','returnTurn',true],['reverse','reopened',true],
  ['freight','gateClosed',false],['freight','knock',true],['freight','freight',true],
 ]){
  const j=stage(route,point),{s}=j;
  gate(s,open);
  const resume=replayTheater(checkpoint(s));
  gate(resume.s,open);
  assert.equal(!!s.p.freight,route==='freight'&&open);
  if(point==='pad'){
   assert.equal(s.tide.turn,383);
   for(let k=0;k<48;k++)resume.step({});
   gate(resume.s,false);
   resume.step({});gate(resume.s,true);assert.equal(resume.s.p.bridge,'ew');
  }
 }
});

test('the original two streets retain their elevations and the new shoulder has room for two-way steering',()=>{
 const lot=plat(ropeLane),q=run('oldEntry').s.p;
 let old=0,raised=0;
 for(let x=-22;x<-17.16;x+=.082)for(let y=25.61;y<43.34;y+=.093){
  if(!within(lot,x,y,.023))continue;
  const hit={x,y};
  if(tideLand.support(hit,.023,q)){
   assert.equal(ropeRise(y),0,[x,y]);old++;
  }else if(ropeRise(y)>0)raised++;
 }
 assert.ok(old>1700&&raised>2200);
 for(const side of [-1,1]){
  const path=ropeTrack.map(([x,y],k)=>{
   const a=ropeTrack[Math.max(0,k-1)],b=ropeTrack[Math.min(ropeTrack.length-1,k+1)];
   const u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v);
   return [x+side*.837*v/d,y-side*.837*u/d];
  });
  const j=run('firstGrove');
  const step=(s,h)=>assert.ok(!s.fight&&!s.panel&&Math.abs(s.p.floor-h)<.037);
  walkTheater(j,[...path,[-22.86,44.38]],step);
  const home=replayTheater(checkpoint(j.s));
  walkTheater(home,[...path.toReversed(),[-22.58,22.32]],step);
  assert.equal(home.s.id,'Grove');gate(home.s,true);
 }
 for(const path of [ropeTrack,ropeTrack.toReversed()]){
  for(let k=1;k<path.length;k++){
   const a=path[k-1],b=path[k];
   for(let n=0;n<=20;n++){
    const x=a[0]+(b[0]-a[0])*n/20,y=a[1]+(b[1]-a[1])*n/20;
    assert.ok(tideLand.support({x,y},1.316,{...q,reeved:true,floor:ropeRise(y)}),[x,y]);
   }
  }
 }
});

test('unadorned mid-slope saves carry the player both ways, while a copied flag, a floating save or an unseen forest cannot',()=>{
 for(const key of ['rise','loft','plait','reverse']){
  const j=run(key);gate(j.s,true);assert.equal(plotTitle(j.s),'晒缆里');
  assert.deepEqual([j.s.p.x,j.s.p.y,j.s.p.floor].map(Number),['x','y','floor'].map(k=>saved[key].state.p[k]));
 }
 for(const edit of [s=>s.p.reeved=true,s=>s.p.floor=0,s=>s.p.floor=.92,s=>s.tide.route=null,
  s=>s.seen.Grove=false,s=>s.tide.chronicle.modern=false]){
  const copy=structuredClone(saved.loft.state);edit(copy);
  assert.equal(validCheckpoint(checkpoint(copy)),false);
 }
 const below=stage('freight','freight').s;
 assert.equal(plotTitle(below),'井下货道');
 assert.ok(!surveyFoot(rack,.021,below.p.floor,0,below.p));
 for(const key of ['rise','loft','plait']){
  const p=run(key).s.p;
  for(const goal of ['Grove','Docks','Keel','Hunt','turn','answer','Haven']){
   const line=followGrade(p,goal);assert.ok(line.length&&walkLine(p,line),[key,goal]);
  }
 }
});

test('the dry overlay follows the surveyed path at both zooms and stays separate from flooded banks',()=>{
 for(const key of ['shutSouth','loft','oldEntry','reverse']){
  const j=run(key),{s}=j,p=s.p;
  const open=!!p.reeved;
  j.press('map');j.press('loc/Steps');
  for(const portrait of [false,true]){
   if(portrait)j.press('magnify');
   const v=lens(s.panel,portrait?{w:390,h:844,portrait}:{w:1280,h:720});
   const small=[],large=[],flood=[],painter=log=>({shape(ring){log.push(ring);},segment(){}});
   drawRopeLane(painter(large),p,v);
   drawExposedBank(painter(flood),p,v);
   drawCoasts(painter(small),s,(x,y)=>[x,y],3.14,p,32,34);
   assert.equal(flood.length,0);
   for(const [a,point] of [[small,([x,y])=>[x,y]],[large,([x,y])=>v.at({x,y})]]){
    const hit=ring=>ring.length===ropeLane.outline.length&&ring.every(([x,y],k)=>{
     const q=point(ropeLane.outline[k]);return Math.hypot(x-q[0],y-q[1])<.001;
    });
    assert.equal(a.some(hit),open);
   }
   assert.equal(large.some(l=>l.length===ropeTrack.length),open);
  }
 }
});
