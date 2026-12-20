import assert from 'node:assert/strict';
import test from 'node:test';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {tideLand,dist} from '../src/game/land.js';
import {task,signals} from '../src/game/tide/story.js';
import {guidance} from '../src/game/libretto.js';
import {lead,pilotLine,askedPilot} from '../src/game/ebb/skiff.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const run=(route='rush',stop='steps')=>voyage({seed:214,journey:Crossing,route,
 full:true,letter:false,loft:true,style:'arc',stop}).j;
function resume(save){
 assert.ok(validCheckpoint(save));
 const j=new Crossing(save.state.seed,save,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<290&&(j.s.countdown||j.s.transition);i++)j.step({});
 return j;
}
function go(j,x,y){
 const p=j.s.p;
 for(let i=0;i<670;i++){
  const d=Math.hypot(p.x-x,p.y-y);
  if(d<.133)return;
  j.step({x:(x-p.x)/d,y:(y-p.y)/d});
 }
 assert.fail(JSON.stringify([p.x,p.y,p.floor,x,y]));
}

test('holding north gives both displays time to warn, leaving the actual decision at the old market line',()=>{
 const j=run(),{s}=j;
 assert.equal(s.p.bridge,'ns');
 assert.match(task(s),/直行过桥.*西轮放船.*青灯下桥/);
 assert.match(pilotLine(s,null,true),/直行赶市.*西轮放船.*青灯下桥/);
 const lines=[];
 for(let n=1;n<=391;n++){
  j.step({y:-1});
  assert.equal(s.tide.route,null);
  assert.ok(!s.pin&&!s.panel&&!guidance(s));
  const label=task(s);
  if(label.includes('错过救船')){
   lines.push(n);
   assert.equal(pilotLine(s,null,true),label);
   assert.match(label,/南岸/);
  }
 }
 assert.equal(lines[0],103);assert.equal(lines.at(-1),391);assert.equal(lines.length,289);
 assert.equal(s.id,'Steps');
 const threshold=checkpoint(s);
 j.step({y:-1});
 assert.equal(s.id,'Haven');
 assert.equal(s.tide.route,'rush');
 assert.doesNotMatch(task(s),/错过救船/);
 assert.equal(resume(checkpoint(s)).s.tide.route,'rush');
 const back=resume(threshold);
 assert.match(task(back.s),/错过救船/);
 go(back,0,38.8);go(back,-3.68,39.4);
 assert.equal(signals(back.s).id,'turn');
 back.press('interact');
 const i=back.s.panel.items.findIndex(q=>q.key==='crank');assert.ok(i>=0);
 back.press('#'+i);
 assert.equal(back.s.tide.route,'turn');
});

test('a paper pilot request and a chosen destination retain priority over the passive warning',()=>{
 const j=run(),s=j.s;
 go(j,0,26.36);
 assert.match(task(s),/错过救船/);
 assert.equal(guidance(s),null);
 j.press('interact');
 assert.ok(askedPilot(s));
 assert.equal(guidance(s).signal,'answer');
 assert.doesNotMatch(pilotLine(s,null,true),/错过救船/);
 for(const k of ['map','loc/Docks','accept','map'])j.press(k);
 assert.equal(s.pin,'Docks');
 assert.equal(guidance(s).goal,'Docks');
 assert.doesNotMatch(task(s),/错过救船/);
 assert.equal(pilotLine(s,null,true),null);
 assert.equal(s.tide.route,null);
});

test('both directions at the stair lip and the raised east shoulder distinguish the actual upper storey',()=>{
 const j=run('reply','reply'),s=j.s;
 assert.equal(guidance(s).signal,'eastRiser');
 go(j,8,29);go(j,8,21.64);
 assert.ok(s.p.floor>-.48&&s.p.floor<0);
 assert.equal(guidance(s).signal,'eastRiser');
 go(j,8,18.51);
 const first=checkpoint(s);
 for(const [x,y] of [[11.52,19],[11.52,24.7],[11.52,28.98],[18.7,29]]){
  go(j,x,y);
  assert.equal(s.p.floor,0);
  assert.doesNotMatch(task(s),/东侧楼梯/);
  assert.notEqual(guidance(s).signal,'eastRiser');
 }
 const back=resume(first);
 go(back,8,21.64);
 assert.equal(guidance(back.s).signal,'eastRiser');
 go(back,8,29);go(back,0,29);
 assert.equal(back.s.p.floor,-3.6);assert.equal(back.s.tide.route,'reply');
 assert.equal(back.s.tide.signal,true);
});

test('steering by the visible paper boat rounds the market jamb, rides the ridge and returns to street level',()=>{
 const save=checkpoint(run('reply','reply').s);
 for(const delay of [0,112,263,371]){
  const j=resume(save),{s}=j,p=s.p;
  for(let n=0;n<delay;n++)j.step({});
  let high=0,flats=0;
  for(let n=0;n<510&&s.id!=='Haven';n++){
   const g=guidance(s);
   assert.ok(g?.line?.length);
   if(p.floor<0)assert.equal(g.signal,'eastRiser');
   else{assert.notEqual(g.signal,'eastRiser');flats++;}
   const aim=lead(p,g.line,4.32+1.13*Math.sin(1.93*s.played)),d=dist(p,aim);
   assert.ok(d>.001);
   const foot={...p};
   for(let k=1,steps=Math.ceil(d/.088);k<=steps;k++){
    const q={x:p.x+(aim.x-p.x)*k/steps,y:p.y+(aim.y-p.y)*k/steps};
    assert.ok(tideLand.support(q,p.r,foot),[delay,n,p.x,p.y,q.x,q.y]);
    foot.floor=q.floor;
   }
   assert.ok(Math.abs(foot.floor-aim.floor)<.032,[delay,n,p.x,p.y,foot.floor,aim.floor]);
   high=Math.max(high,p.floor);
   j.step({x:(aim.x-p.x)/d,y:(aim.y-p.y)/d});
  }
  assert.ok(high>.91&&flats>150);
  assert.equal(s.id,'Haven');assert.equal(p.floor,0);
  assert.equal(s.tide.route,'reply');
 }
});
