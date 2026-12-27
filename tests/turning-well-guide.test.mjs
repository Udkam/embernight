import assert from 'node:assert/strict';
import test from 'node:test';
import {Crossing} from '../src/game/ebb/crossing.js';
import {lead,pilotLine} from '../src/game/ebb/skiff.js';
import {dist,tideLand} from '../src/game/land.js';
import {guide,signals,task} from '../src/game/tide/story.js';
import {wellCourse} from '../src/game/tide/first-fork.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {wetThroat} from '../src/game/tide/well-throat.js';
import {voyage} from './tidal-pilot.mjs';
import {turningWellReplay,atWellMark} from './turning-well-replay.mjs';

const recordings=new Map();
function at(route,mark){
 if(!recordings.has(route))recordings.set(route,turningWellReplay(route));
 return atWellMark(recordings.get(route),mark);
}
function held(j,n,x=0,y=0){
 for(let i=0;i<n;i++)j.step({x,y});
}
function go(j,...places){
 const p=j.s.p;
 for(const [x,y] of places){
  for(let n=0;n<420;n++){
   const d=Math.hypot(x-p.x,y-p.y);
   if(d<.1)break;
   j.step({x:(x-p.x)/d,y:(y-p.y)/d});
  }
  assert.ok(Math.hypot(x-p.x,y-p.y)<.103,JSON.stringify({x,y,standing:[p.x,p.y,p.floor]}));
 }
}
function resume(s,settings={}){
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(s.seed,cp,settings,{save:()=>true});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<260&&(j.s.transition||j.s.countdown);n++)j.step({});
 return j;
}
function follow(j,until,signal){
 const {s}=j,p=s.p;
 for(let k=0;k<760&&!until(s);k++){
  const g=guide(s);
  assert.equal(g?.signal,signal,JSON.stringify([p.x,p.y,p.floor,s.id,g?.signal]));
  const m=lead(p,g.line,4.32+1.13*Math.sin(1.93*s.played)),d=dist(p,m);
  assert.ok(d>.001,'pilot stranded at the last target');
  const body={...p};
  for(let i=1,n=Math.ceil(d/.13);i<=n;i++){
   const q={x:p.x+(m.x-p.x)*i/n,y:p.y+(m.y-p.y)*i/n};
   assert.ok(tideLand.support(q,p.r,body),JSON.stringify({signal,at:[p.x,p.y],m,q}));
   body.floor=q.floor;
  }
  assert.ok(Math.abs(body.floor-m.floor)<.034,JSON.stringify({signal,at:[p.x,p.y],floor:body.floor,m}));
  j.step({x:(m.x-p.x)/d,y:(m.y-p.y)/d});
 }
 assert.ok(until(s),JSON.stringify([p.x,p.y,p.floor,s.id]));
}

// Full prologue, signed tag, traced wharf, normal rescue. The first
// deliberate mistake is holding north from the blue stair on the west.
const landing=voyage({journey:Crossing,seed:214,route:'turn',letter:true,
 dockTrace:true,full:true,style:'arc',stop:'bend'});
function descend(captions){
 const j=new Crossing(214,null,{filmCaptions:captions},{save:()=>true});
 // Stop on the original approach, just before the first step. Reaching
 // a rounded coordinate instead can let the hero slide past the tube.
 for(const [i,row] of landing.tape.entries()){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,m]=row;
   for(let k=0;k<n;k++)j.step({x,y,light:!!(m&1),heavy:!!(m&2),guard:!!(m&4)});
  }
  if(i>=landing.marks.ashore&&j.s.p.x< -7.88)break;
 }
 assert.match(task(j.s),/过青灯/);
 held(j,236,0,-1);
 assert.equal(j.s.p.floor,-3.6);
 assert.equal(j.s.tide.route,'turn');
 assert.equal(j.s.p.bridge,'ew');
 return j;
}

test('a late knock keeps the rescue and sends both the requested pilot and the idle marker toward the tube',()=>{
 for(const captions of [true,false]){
  const j=descend(captions),s=j.s;
  assert.equal(guide(s).signal,'answer');
  assert.equal(guide(s).line.at(-1).floor,-3.6);
  assert.match(task(s),/铜管/);
  j.press('interact');held(j,45);
  for(const narrow of [false,true])assert.match(pilotLine(s,null,narrow),/铜管/);
  held(j,102,1,0);assert.equal(signals(s)?.id,'answer');
  j.press('interact');
  assert.equal(s.tide.signal,true);
  assert.equal(s.tide.route,'turn');
  assert.equal(s.p.bridge,'ew');
  assert.equal(s.p.freight,true);
  assert.equal(guide(s).signal,'eastRiser');
  assert.doesNotMatch(pilotLine(s,null,true)||task(s),/桥下铜管/);
  held(j,71);held(j,160,1);
  assert.ok(s.p.x<-.92&&s.p.x> -1.11&&s.p.y<27.76);
  const q=lead(s.p,guide(s).line,4.32);
  assert.ok(q.x> -1.66&&q.y>29.19,'do not point back along the entire gallery');
  assert.match(task(s),/绕到铜管下沿/);
  for(const next of [resume(s),j]){
   follow(next,s=>s.p.floor===0,'eastRiser');
   assert.ok(next.s.p.x>6.65&&next.s.p.x<9.46);
   assert.equal(next.s.tide.route,'turn');
  }
 }
});

test('asking from below without any choice, leaving unanswered, pinning another destination and walking both exits',()=>{
 const j=at('reply','cool'),s=j.s;
 j.press('interact');
 assert.equal(s.tide.route,null);
 assert.match(pilotLine(s,null,true),/铜管/);
 go(j,[-8,33]);
 assert.equal(guide(s).signal,'westRiser');
 follow(j,s=>s.p.floor===0,'westRiser');
 assert.equal(s.tide.signal,false);assert.equal(s.tide.route,null);
 go(j,[-8,29]);
 for(const key of ['map','loc/Docks','accept','map'])j.press(key);
 assert.equal(s.pin,'Docks');assert.equal(guide(s).goal,'Docks');
 const alternate=descend(true);
 go(alternate,[-8,29],[8,29],[8,24.9]);
 assert.equal(guide(alternate.s).signal,'eastRiser');
 follow(alternate,s=>s.p.floor===0,'eastRiser');
 assert.equal(alternate.s.tide.signal,false);
 assert.equal(alternate.s.tide.route,'turn');
 assert.ok(!alternate.s.p.freight);
});

test('reply before turning keeps the original outcome and the saved reverse crossing',()=>{
 const j=at('reply','below'),s=j.s;
 j.press('interact');go(j,[-8,29],[-8,32]);
 assert.equal(s.tide.route,'reply');assert.equal(guide(s).signal,'westRiser');
 go(j,[-8,39.41],[-3.68,39.4]);
 j.press('interact');held(j,446);
 assert.equal(s.p.bridge,'ew');assert.equal(s.tide.route,'reply');
 const back=resume(s);go(back,[-8,39.41],[-8,32]);
 assert.equal(guide(back.s).signal,'eastRiser');
 assert.equal(back.s.tide.signal,true);
 assert.equal(back.s.tide.turns,1);
 assert.equal(back.s.p.freight,true);
});

test('the lower gate stays closed until a knock, then the pilot stays on the freight grade in both directions',()=>{
 const shut=at('freight','gateClosed');
 assert.ok(!shut.s.p.freight);
 const {x}=shut.s.p;held(shut,71,-1);
 assert.ok(shut.s.p.x>=x-.1);
 assert.equal(guide(shut.s).signal,'answer');
 const out=at('freight','knock');
 go(out,[-8.84,29]);
 assert.equal(guide(out.s).signal,'freightOut');
 assert.ok(lead(out.s.p,guide(out.s).line,4.1).x< -11.84);
 follow(out,s=>s.id==='Docks','freightOut');
 const back=at('freight','surfaced');
 go(back,[-10.6,46.99],[-11.98,44.96]);back.press('interact');
 assert.match(pilotLine(back.s,null,false),/井底/);
 follow(back,s=>s.id==='Steps'&&s.p.x>=-9.64,'freightIn');
 assert.equal(guide(back.s).signal,'eastRiser');
 assert.equal(back.s.tide.route,'reply');
});

test('a pre-chronicle rescue and its lower stop keep the original pilot rules on reload',()=>{
 const old=voyage({seed:214,route:'turn',letter:true,stop:'ashore'}).j;
 go(old,[-8,39.41],[-8,29]);
 const original=old.s,again=resume(original).s;
 for(const s of [original,again]){
  assert.equal(wellCourse(s),null);
  assert.equal(s.p.floor,-3.6);
  assert.equal(s.tide.route,'turn');assert.equal(s.tide.signal,false);
  assert.equal(s.p.bridge,'ew');
 }
});

test('roots, rushes and coping at the real north bend do not put a high step on walkable ground',()=>{
 const foot={bridge:'ew',reeved:true,floor:0};let checks=0;
 wetThroat({facet([p,...rim]){
  for(let n=1;n<rim.length;n++){
   const a=rim[n-1],b=rim[n];
   for(let i=0;i<=10;i++)for(let j=0;j<=10-i;j++){
    const [x,h,y]=p.map((v,k)=>v+(a[k]-v)*i/10+(b[k]-v)*j/10);
    checks++;
    if(h>.115)assert.equal(tideLand.support({x,y},.377,foot),false,JSON.stringify([x,h,y]));
   }
  }
 }});
 assert.ok(checks>1000);
});
