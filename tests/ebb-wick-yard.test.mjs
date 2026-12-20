import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {wickReplay,washReplay} from './ebb-wick-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {lowerGuide} from '../src/game/ebb/lower-passage.js';
import {lead} from '../src/game/ebb/skiff.js';
import {deepGuide,deepSignal} from '../src/game/ebb/passage.js';
import {plotTitle} from '../src/game/ebb/shore-chart.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {dist,tideLand} from '../src/game/land.js';
import {surveyFoot} from '../src/game/terrain.js';
import {washReturn} from '../src/game/ebb/wick-yard.js';

const lane=crossings.WingWashLane;
const stops=['send','corner','incline','well','spout','bend','back','ledge','seat'];
let excursion;
function seats(){
 if(!excursion){
  const snap=[...stops,...stops.map(x=>'return-'+x),'seat-after','home'];
  excursion=Object.fromEntries(wickReplay({lower:true,snap}).images);
 }
 return excursion;
}

function steer(j,until,goal,road){
 let prev=null;
 for(let i=0;i<900;i++){
  const s=j.s,p=s.p;
  if(until(s))return;
  const g=deepGuide(s);
  assert.equal(g?.goal,goal);
  if(road)assert.equal(g.road,road);
  const q=lead(p,g.line,4.32),d=dist(p,q);
  assert.ok(d>.039,'the next step must remain in front');
  const step={x:(q.x-p.x)/d,y:(q.y-p.y)/d};
  if(prev)assert.ok(step.x*prev.x+step.y*prev.y>-.6,'no alternating directions at a bend');
  prev=step;
  j.step(step);
 }
 assert.fail('the arrow did not lead off the ramp toward '+goal);
}
function pin(j,id){
 for(const key of ['map','loc/'+id,'accept','map'])j.press(key);
 assert.equal(j.s.pin,id);
}

test('the first lost fight retries through the same three rooms and both paper clues leave the reel latch shut',()=>{
 const snap=['Wick-lost','Wick-won','seat','seat-after','ridge','bench','bench-after','blush','home'];
 const {images,tape,marks}=wickReplay({lose:'Wick',snap}),q=Object.fromEntries(images);
 assert.ok(marks['Wick-lost']<marks['Wick-retry']&&marks['Wick-retry']<marks['Wick-won']);
 assert.ok(!tape.includes('warp'));
 assert.ok(q.ridge.state.p.floor>1.1);
 for(const [tag,key] of [['seat','wickRoster'],['bench','canvasMemo']]){
  const from=q[tag].state,through=q[tag+'-after'].state;
  assert.ok(!from.tide.arc[key]&&through.tide.arc[key]);
  assert.equal(through.cash,from.cash);
  assert.equal(through.stats.kills,from.stats.kills);
 }
 for(const [,cp] of images)assert.ok(!roadAllowed(cp.state,lane));
 assert.equal(q.blush.state.id,'Tint');
 assert.equal(q.home.state.id,'Sounding');
});

test('ordinary movement down either shore reaches the old ticket, saves each turn and leaves the open well empty',()=>{
 const q=seats();
 for(const [i,name] of stops.entries()){
  const [x,y]=washReturn[i];
  for(const at of [name,'return-'+name]){
   const s=replayTheater(q[at]).s;
   assert.ok(dist(s.p,{x,y})<.18);
   assert.equal(s.id,'Wick');
   assert.equal(plotTitle(s),i<2?'送幕廊':i<6?'沉席':'看棚末排');
   assert.ok(!roadAllowed(s,lane));
   assert.ok(Math.abs(s.p.floor-q[at].state.p.floor)<.003);
  }
 }
 assert.equal(deepSignal(replayTheater(q.seat).s)?.id,'wickRoster');
 assert.equal(q['seat-after'].state.tide.arc.wickRoster,true);
 assert.equal(q.home.state.id,'Sounding');
 const state=q.well.state;
 assert.ok(state.p.floor<-.809);
 for(const [x,y,floor] of [[368.35,-9.24,-.817],[373.39,-11.45,-.817],[372.1,-9.45,0],[370,2.8,0]]){
  const bad=structuredClone(state);
  Object.assign(bad.p,{x,y,floor});
  assert.equal(surveyFoot(bad.p),null);
  assert.equal(validCheckpoint(checkpoint(bad)),false);
 }
});

test('six shelf positions turn for the selected shore without crossing the hole or cutting the high door',()=>{
 const q=seats();
 for(const name of stops.slice(1,7))for(const id of ['Tint','Wings','Sounding']){
  const j=replayTheater(q[name]);
  pin(j,id);
  steer(j,s=>s.id===id,id);
  assert.ok(!j.s.death);
  assert.equal(j.s.p.floor,0);
 }
});

test('a real opened wash lane leads out either way, keeps distant pins, and rejects a closed or wrong-height approach',()=>{
 const snap=['shut','middle','back-middle','ink','back-heel','home'];
 const {images,tape}=washReplay({snap}),q=Object.fromEntries(images);
 assert.ok(!tape.includes('warp'));
 assert.equal(q.home.state.id,'Sounding');
 assert.ok(roadAllowed(q.home.state,lane));
 assert.ok(!roadAllowed(q.shut.state,lane));
 for(const [key,target,to] of [['middle',null,'Tint'],['back-middle',null,'Wings'],
    ['ink','Props','Tint'],['middle','Judges','Wings'],['back-heel','Wings','Wings']]){
  const j=replayTheater(q[key]);
  if(target)pin(j,target);
  const g=lowerGuide(j.s);
  assert.equal(g?.to,to);
  assert.equal(g.road,lane.slug);
  assert.ok(g.line.some(p=>p.floor<-.4));
  if(target&&target!==to)assert.match(g.clue,/经.+ · 去/);
  steer(j,s=>!lowerGuide(s),target||to,lane.slug);
  assert.equal(j.s.id,to);assert.equal(tideLand.site(j.s.p,.394),to);
  assert.equal(j.s.p.floor,0);
  if(target&&target!==to)assert.equal(j.s.pin,target);
 }
 const state=replayTheater(q.middle).s;
 assert.ok(state.p.floor<-.7);
 const bad=structuredClone(state);
 bad.p.floor=0;
 assert.equal(lowerGuide(bad),null);
 const closed=structuredClone(state);
 delete closed.tide.arc.reelCurtain;
 assert.equal(lowerGuide(closed),null);
 assert.equal(validCheckpoint(checkpoint(closed)),false);
});

const dir=process.env.EAVES_FIXTURE;
const old=['223-judge-wick','223-judge-wings','224-tint-mouth'];
test('pre-yard saves walk off the same landing and retain their original closed or released wash route',
 {skip:!dir||!old.every(k=>existsSync(resolve(dir,k+'.json')))},()=>{
 const walks=[[[362.1,-18.3],...washReturn],[[377,-51],[372,-51]],[[387,-15],[385,-17]]];
 for(const [i,name] of old.entries()){
  const cp=JSON.parse(readFileSync(resolve(dir,name+'.json'),'utf8').replace(/^\uFEFF/,''));
  const j=replayTheater(cp),p=cp.state.p;
  const released=name==='224-tint-mouth';
  assert.ok(dist(j.s.p,p)<.005);
  assert.equal(j.s.p.floor,0);
  assert.equal(roadAllowed(j.s,lane),released);
  walkTheater(j,walks[i]);
  assert.equal(j.s.id,cp.state.id);
  assert.equal(roadAllowed(j.s,lane),released);
  if(released){
   walkTheater(j,lane.silk.points.toReversed());assert.equal(j.s.id,'Wings');
   walkTheater(j,lane.silk.points);assert.equal(j.s.id,'Tint');
  }
  assert.ok(validCheckpoint(checkpoint(j.s)));
 }
});
