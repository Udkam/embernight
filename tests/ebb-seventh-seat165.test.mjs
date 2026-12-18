import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {wakeHome,wakeScenes,wakeCues,wakeMode} from '../src/game/ebb/farewell.js';
import {bowlMotion,ordinaryBowls,seatPoint,seatTable,seatScore,spoonLip,potPivot,potFoot} from '../src/game/ebb/seventh-seat.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {applySeatFoot,seatBlocked} from '../src/game/ebb/seat-foot.js';
import {islands,heart} from '../src/game/ebb/delta.js';
import {tideLand,move} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
const {hypot,cos,sin}=Math;
const top=[[-1.899,.475],[-1.589,.852],[.356,.809],[1.578,.661],[1.947,.328],[1.866,-.389],[1.442,-.682],[-1.438,-.71],[-1.793,-.482]];
function edge(x,z){
 return Math.min(...top.map(([a,b],i)=>{
  const [c,d]=top[(i+1)%top.length];
  return ((d-b)*(x-a)-(c-a)*(z-b))/hypot(c-a,d-b);
 }));
}

test('seven original bowls remain physically supported, and the moving bowl never intersects the other six',()=>{
 assert.equal(ordinaryBowls.length,6);
 for(const [x,z] of ordinaryBowls)assert.ok(edge(x,z)>.115);
 for(let t=0;t<4.60;t+=.014){
  const m=bowlMotion(t),[x,h,z]=m.cup;
  assert.equal(h,.709);
  assert.ok(edge(x,z)>.115,'a real plate is under the white foot');
  assert.ok(ordinaryBowls.every(([u,v])=>hypot(x-u,z-v)>.505));
 }
 assert.ok(bowlMotion(1.23).cup[2]<-.37);
 assert.deepEqual(bowlMotion(4.5).cup,[.24,.709,.566]);
});
test('the real brass spoon reaches the rear rim without stretching, then disengages',()=>{
 const {yaw}=seatTable,c=cos(yaw),s=sin(yaw);
 for(let t=.004;t<4.52;t+=.027){
  const f=seatScore(wakeHome,t,false),a=f.root,g=f.root.target,p=f.cup;
  const shoulder=[a.x+potPivot[0]*c+potPivot[2]*s,potFoot+potPivot[1],a.y-potPivot[0]*s+potPivot[2]*c];
  assert.ok(Math.abs(hypot(g.x-shoulder[0],g.h-shoulder[1],g.y-shoulder[2])-hypot(...spoonLip))<.000002);
  if(f.touch){
   assert.ok(hypot(g.x-p.x,g.y-p.y)>.22&&hypot(g.x-p.x,g.y-p.y)<.23);
   assert.ok(Math.abs(g.h-p.h-.114*seatTable.scale)<.000002);
  }
 }
 assert.ok(!seatScore(wakeHome,3.14,true).touch);
 assert.equal(wakeCues.finalSeat.length,3);
 assert.deepEqual(wakeScenes.finalSeat.map(r=>r[1]),[1.773,2.814]);
});
test('real old seventh-bowl scene resumes or skips into the same irreversible story and position',{skip:!process.env.EAVES_FIXTURE},()=>{
 const cp=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/28-home-wakeStart.json','utf8'));
 assert.ok(validCheckpoint(cp));
 function play(skip){
  const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
  const s=j.s;
  assert.equal(wakeMode(s),'home');
  if(skip)j.press('skip');else for(let i=0;i<750&&s.cut;i++)j.step({});
  assert.ok(!s.cut&&validCheckpoint(checkpoint(s)));
  return [s.id,s.p.x,s.p.y,s.p.hp,s.cash,s.stats.coins,s.tide.arc.epilogue,s.heard.finalSeat];
 }
 assert.deepEqual(play(false),play(true));
});

test('only the settled seventh table is solid, including an old save inside it',()=>{
 const room=islands[heart],v=seatPoint(wakeHome,[1.66,0,.16]),enter=seatPoint(wakeHome,[3.2,0,.1]);
 const initial={x:enter.x,y:enter.y,r:.393,bridge:'ew',floor:0,hp:140};
 const s={run:true,id:heart,p:initial,tide:{chronicle:{modern:true},arc:{epilogue:'home'}}};
 const sample=()=>tideLand.support({x:v.x,y:v.y},s.p.r,s.p);
 assert.equal(sample(),true);
 applySeatFoot(s,room,tideLand.support);
 assert.equal(sample(),false);
 move(s.p,v.x-enter.x,v.y-enter.y);
 assert.ok(!seatBlocked(s.p,s.p.r,wakeHome));
 const around=seatPoint(wakeHome,[2.75,0,1.66]);
 assert.ok(tideLand.support({x:around.x,y:around.y},s.p.r,s.p));
 s.p={...initial,x:wakeHome.x,y:wakeHome.y};
 applySeatFoot(s,room,tideLand.support);
 assert.ok(!seatBlocked(s.p,s.p.r,wakeHome));assert.equal(s.p.floor,0);assert.equal(s.p.hp,140);
 s.tide.arc.epilogue='letgo';
 applySeatFoot(s,room,tideLand.support);assert.equal(sample(),true);
});
