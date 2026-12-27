import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,areas,direction,dist,local} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {strikePlayer} from '../src/game/contact.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {pressGrip,stepPressGrip} from '../src/game/ebb/spring-press-trial.js';
import {drawPressGrip} from '../src/game/ebb/spring-press-sight.js';
import {brushRipple,faintBrush} from '../src/game/ebb/spring-ink-step.js';
import {strokeLayer} from '../src/game/ebb/brush.js';

const {PI,abs,hypot,atan2,sin,cos}=Math;
const near=(x,y)=>assert.ok(abs(x-y)<1e-6,x+' vs '+y);
const folds=paths=>paths.filter(z=>z.fill==='#ceffeb');
const project=q=>[q.x,q.y];

function paint(s,reduced=false,view=null){
 const paths=[],stack=[],noop=()=>{},cuts=[];
 const c={globalAlpha:.85,beginPath:noop,moveTo:noop,rect:noop,clip:noop,
  ellipse(x,y,w,h){cuts.push({x,y,w,h});},
  save(){stack.push([this.globalAlpha,cuts.length]);},
  restore(){[this.globalAlpha,cuts.length]=stack.pop();}};
 const d={c,segment:noop,diamond:noop,glow:noop,circle:noop,arc:noop,text:noop,group:f=>f(),
  shape(pts,fill,line,width,close=true){
   assert.ok(pts.every(p=>p.every(Number.isFinite)));
   paths.push({pts,fill,line,close,cuts:cuts.slice(),alpha:c.globalAlpha});
  }};
 if(view)strokeLayer(d,s,view,{u:1,w:1432,h:805},{reduced});
 else if(s.id==='Registry')drawPressGrip(d,s,project,reduced);
 else brushRipple(d,s,s.enemies[0],project,reduced);
 assert.deepEqual([stack.length,cuts.length,c.globalAlpha],[0,0,.85]);
 return paths;
}

function fight(press,assist=false){
 const j=visitGarden(214,{},{spring:true}),{s}=j;
 s.id=s.tide.arc.chapter=press?'Registry':'Landscape';s.assist=assist;
 Object.assign(s.p,local(s.id));
 if(press){
  s.tide.ledger.undertowRegistry='won';
  Object.assign(s.tide.chronicle,{modern:true,docket:'return',paperInvite:'return',paperHome:'return',paperHanded:'return'});
 }
 engage(s,s.id,press?{key:'encoreRegistry',waves:[['NailSeal']]}:
  {key:'undertowLandscape',waves:[['Shanshui']]});
 j.stageWave();
 const e=s.enemies[0];
 s.fight.timer=4;
 Object.assign(e,local(s.id,[press?-2:-4,0]),{gather:0,windCD:0});
 Object.assign(s.p,local(s.id,[press?0:4,0]),{blink:0,shield:0});
 e.a=direction(e,s.p);
 const step=()=>press?stepPressGrip(s,e,STEP,strikePlayer):warningStep(s,e,STEP);
 if(press)step();else telegraph(s,e,'brushDive');
 const until=predicate=>{
  for(let i=0;i<320&&!predicate();i++)step();
  assert.ok(predicate());
 };
 return {s,e,g:pressGrip(s),a:e.attack,step,until};
}

test('the planted press keeps both radii, side exits and the last readable wind frame',()=>{
 for(const assist of [false,true])for(const reduced of [false,true]){
  const {s,g,until}=fight(true,assist),first=paint(s,reduced),edge=first[0].pts;
  assert.equal(g.wind,assist?.936:.8);
  assert.equal(folds(first).length,2);
  for(const [x,y] of edge){
   const angle=abs(atan2(y-g.y,x-g.x)),r=hypot(x-g.x,y-g.y);
   assert.ok(angle<=g.half+1e-6);
   near(r,r>2?g.reach:g.near);
  }
  for(const r of [g.near,g.reach])for(const side of [-1,1]){
   const p=ahead(g,g.a+side*g.half,r);
   assert.ok(edge.some(([x,y])=>hypot(p.x-x,p.y-y)<1e-6));
  }
  for(const z of folds(first))for(const [x,y] of z.pts)assert.ok(abs(atan2(y-g.y,x-g.x))>g.half);
  until(()=>g.wind-g.age<=STEP+1e-7);
  const last=paint(s,reduced);
  assert.deepEqual(last[0].pts,edge);
  assert.deepEqual(folds(first),folds(last));
  assert.notEqual(first[0].fill,last[0].fill);
  assert.equal(JSON.stringify(first.map(z=>z.pts))===JSON.stringify(last.map(z=>z.pts)),reduced);
 }
});

test('the thrown impression tracks the actual drop until touchdown, then sheds only short-lived pigment',()=>{
 for(const reduced of [false,true]){
  const {s,g,until}=fight(true);
  s.p.y+=.53;
  until(()=>g.stage==='clasp');
  const first=paint(s,reduced);
  near(g.land.y,s.p.y);
  assert.ok(first.length&&!folds(first).length);
  until(()=>g.stage==='throw'&&g.throwTime-g.stageTime<=STEP);
  const last=paint(s,reduced);
  for(const frame of [first,last]){
   const lips=frame.filter(z=>z.pts.length>=12);
   assert.equal(lips.length,2);
   for(const [x,y] of lips.flatMap(z=>z.pts)){
    const r=dist({x,y},g.land);
    assert.ok(r>.5&&r<1);
   }
  }
  until(()=>g.stage==='recover');
  near(dist(s.p,g.land),0);
  const wet=paint(s,reduced);
  assert.equal(wet.length>last.length,!reduced);
  until(()=>g.stageTime>=.2);
  assert.deepEqual(paint(s,reduced),[]);
 }
});

test('a sidestep opens the counter only during missed recovery and a break clears it',()=>{
 for(const reduced of [false,true]){
  const {s,g,e,until}=fight(true),hp=s.p.hp;
  s.p.y+=1.58;
  until(()=>g.stage==='recover');
  assert.ok(!g.land&&s.p.hp===hp);
  const start=paint(s,reduced);
  assert.equal(start.filter(z=>z.fill==='#94ecd5').length,2);
  until(()=>g.stageTime>.48);
  assert.ok(paint(s,reduced).length>0);
  e.stagger=.1;assert.deepEqual(paint(s,reduced),[]);e.stagger=0;
  until(()=>!pressGrip(s));
  assert.deepEqual(paint(s,reduced),[]);
 }
});

test('ink tracks only facing until lock, and the committed warning survives the reveal and hit stop',()=>{
 for(const assist of [false,true])for(const reduced of [false,true]){
  const {s,e,a,until,step}=fight(false,assist);
  until(()=>faintBrush(s,e)===1);
  const blind=paint(s,reduced);
  assert.ok(blind.length>0&&!folds(blind).length);
  assert.ok(blind.flatMap(z=>z.pts).every(([x,y])=>hypot(x-e.x,y-e.y)<2.4));
  s.p.y+=2;assert.deepEqual(paint(s,reduced).map(z=>z.pts),blind.map(z=>z.pts));s.p.y-=2;
  e.flash=.1;assert.deepEqual(paint(s,reduced),[]);e.flash=0;
  until(()=>a.left<a.lock+.081);
  assert.equal(JSON.stringify(blind)===JSON.stringify(paint(s,reduced)),reduced);
  until(()=>a.locked);
  const fixed=paint(s,reduced),rim=fixed[0].pts;
  assert.equal(folds(fixed).length,2);
  assert.ok(faintBrush(s,e)>.9);
  until(()=>faintBrush(s,e)===0);
  const revealed=paint(s,reduced),saved=structuredClone(a);
  assert.deepEqual(revealed[0].pts,rim);
  s.now+=3;
  assert.deepEqual(paint(s,reduced),revealed);
  assert.deepEqual(a,saved);
  until(()=>a.stage==='live');
  while(!a.contact&&a.stage==='live'){
   const lane=paint(s,reduced);
   assert.equal(folds(lane).length,0);
   for(const [x,y] of lane[0].pts){
    const dx=Math.max(0,e.x-x,x-a.origin.x-a.reach);
    near(hypot(dx,y-e.y),a.width+s.p.r*.891);
   }
   step();
  }
  assert.ok(a.contact);
  assert.deepEqual(paint(s,reduced),[]);
 }
});

test('a blocked stroke gets no invented reach, and existing paint suppresses an occupied exit',()=>{
 const blocked=fight(false),w=areas.Landscape.walls[0];
 Object.assign(blocked.e,ahead(w,PI,blocked.e.r+w.r+.01));
 Object.assign(blocked.s.p,ahead(w,0,blocked.s.p.r+w.r+.01));
 blocked.e.a=direction(blocked.e,blocked.s.p);
 blocked.until(()=>blocked.a.locked);
 assert.ok(blocked.a.reach<=.08&&!folds(paint(blocked.s)).length);
 blocked.until(()=>!faintBrush(blocked.s,blocked.e));
 assert.deepEqual(paint(blocked.s),[]);
 const {s,a,until}=fight(false);
 until(()=>a.locked);
 const [x,y]=folds(paint(s))[0].pts[1];
 s.fight.strokes=[{x,y,r:.69,a:0,spin:0,kind:'seal',shape:'box',t:.5,wind:.9,life:1.2}];
 assert.equal(folds(paint(s)).length,1);
 s.fight.strokes[0].cut=true;
 assert.equal(folds(paint(s)).length,2);
});

test('the PC ground layer protects feet and faces in both rooms and leaves old runs alone',()=>{
 for(const press of [false,true])for(const reduced of [false,true]){
  const {s,e,a,until}=fight(press);
  if(!press)until(()=>a.locked&&!faintBrush(s,e));
  const theta=.54,phi=.72,scale=45;
  const view={viewport:{scaleX:scale,scaleY:scale*sin(phi),yaw:theta,tilt:phi},
   project(x,y,z){const u=x-e.x,v=y-e.y;
    return {x:710+scale*(u*cos(theta)-v*sin(theta)),y:412+scale*((v*cos(theta)+u*sin(theta))*sin(phi)-z*cos(phi))};}};
  const all=paint(s,reduced,view),direct=paint(s,reduced);
  assert.ok(direct.length>0&&direct.length<=28);
  const p=view.project(s.p.x,s.p.y,0);
  for(const z of all.slice(-direct.length)){
   assert.ok(z.cuts.length>=3);
   assert.ok(z.cuts.some(m=>hypot((p.x-m.x)/m.w,(p.y-m.y)/m.h)<1));
  }
  for(const state of [{spring:false},{death:true},{cut:{}},{fight:null}])
   assert.deepEqual(paint({...s,...state},reduced),[]);
 }
});
