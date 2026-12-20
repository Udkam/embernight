import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,dist,wrap} from '../src/game/land.js';
import {inArc} from '../src/game/contact.js';
import {objective} from '../src/game/libretto.js';
import {displayedNotice} from '../src/game/hud.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {lowerMoves} from '../src/game/ebb/cast.js';
import {penAngle} from '../src/game/ebb/strokes.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {touched} from '../src/game/ebb/paint.js';
import {escapementMark,catchContact,contactContour} from '../src/game/ebb/catch-print.js';
import {catchCue,escapementFight,obsoleteLockNotice} from '../src/game/ebb/catch-cue.js';
import {releasePhase} from '../src/game/ebb/catch-motion.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {catchReplay,catchTape} from './ebb-catch-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const {show,named,bounds,point}=await actorStage();
const near=(a,b,d=1e-5)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b);
const tick=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
const restore=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return replayTheater(cp);};
const mark=(s,k)=>s.fight.strokes.find(z=>escapementMark(s,z)===k);
const cast=(s,m)=>s.enemies.find(e=>e.model===m);

// Capture the real brush. A compact orthographic view checks exactly
// which parts of the room are drawn at each width without a browser.
function read(s,portrait=false,quiet=false){
 const w=portrait?390:1280,h=portrait?844:720,scale=w/(portrait?14:26);
 const pos=(x,y,z)=>({x:w*.5+(x-s.p.x)*scale,y:h*.54+(.71*(y-s.p.y)-.704*z)*scale});
 const noop=()=>{},stack=[],paths=[],cuts=[],tips=[];
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},
  ellipse(x,y,a,b){cuts.push({x,y,a,b});}},{get:(o,k)=>o[k]??noop});
 const d=new Proxy({c,group:f=>f(),shape:(pts,fill,stroke,width)=>paths.push({pts,fill,stroke,width}),
  segment:(x,y,u,v,stroke,width)=>tips.push({x,y,u,v,stroke,width})},{get:(o,k)=>o[k]??noop});
 strokeLayer(d,s,{viewport:{scaleX:scale},project:pos},{u:1,w,h,portrait},{reduced:quiet});
 assert.equal(stack.length,0);
 return {paths,cuts,tips,pos,scale,w,h};
}

test('the first rider starts with moving shoulders, then commits only the unswept part of a real charge',()=>{
 const j=catchReplay('start',89),s=j.s,e=cast(s,'Cog'),z=mark(s,'cog');
 assert.ok(catchContact(s,e).tracking);
 assert.equal(objective(s),catchCue(s));assert.match(catchCue(s),/滑齿/);
 assert.ok(!displayedNotice(s));
 const old={...s,toast:{...s.toast,msg:'磁力收紧时横走，别贴墙'}};
 assert.ok(obsoleteLockNotice(old)&&!displayedNotice(old));
 assert.ok(!obsoleteLockNotice({...old,id:'Counter'}));
 assert.ok(!obsoleteLockNotice({...s,toast:{...s.toast,msg:'折渡已通'}}));
 tick(j,20);
 const c=catchContact(s,e),a=e.attack;
 assert.ok(a.locked&&!c.tracking);
 near(dist(c.start,c.end),a.reach);
 near(c.r,lowerMoves.sawRide.width+s.p.r*.891);
 const end=c.end;
 tick(j,40);show(s);
 const live=catchContact(s,e);
 near(bounds('CogWheel').bottom,.013);
 assert.ok(dist(live.start,live.end)<a.reach-2);
 assert.deepEqual(live.end,end);
 tick(j,17);
 assert.equal(s.p.hp,110);assert.ok(dist(e,s.p)>live.r);
 j.step({});
 assert.equal(s.p.hp,97);assert.ok(dist(e,s.p)<=live.r&&a.contact);
 assert.ok(!catchContact(s,e)&&!z.hit&&z.t<z.wind);
 assert.match(catchCue(s),/齿轨/);
 assert.equal(escapementMark(s,z),'cog');
 const parry=catchReplay('start',155),prior=parry.s.stats.perfect;
 parry.press('guard');tick(parry,28);
 assert.equal(parry.s.p.hp,110);assert.equal(parry.s.stats.perfect,prior+1);
 const roller=cast(parry.s,'Cog');
 assert.ok(!catchContact(parry.s,roller)&&!releasePhase(roller));
 assert.ok(mark(parry.s,'cog'));
});

test('a sidestep can clear the wheel but still be caught by the return rail, including at the padded corners',()=>{
 const j=catchReplay('start',103),s=j.s,z=mark(s,'cog'),pad=s.p.r*.226;
 tick(j,87,{x:-1,y:0});tick(j,44);
 assert.equal(s.p.hp,110);assert.ok(!touched(z,s.p,pad));
 const a=penAngle(z);
 assert.ok(Math.abs(a-z.a)>.3);
 const spot=(u,v)=>ahead(ahead(z,a,u),a+Math.PI*.5,v);
 for(const side of [-1,1]){
  assert.ok(touched(z,spot(z.reach+pad-.001,side*(z.r+pad-.001)),pad));
  assert.ok(!touched(z,spot(z.reach+pad+.001,side*z.r),pad));
  assert.ok(!touched(z,spot(-pad+.002,side*(z.r+pad+.002)),pad));
 }
 for(const phone of [true,false]){
  const {paths,pos}=read(s,phone);
  const band=paths.find(({fill})=>fill==='#ed4e3245');
  assert.equal(band.pts.length,4);
  const p=spot(z.reach+pad,z.r+pad),q=pos(p.x,p.y,.064);
  near(band.pts[2][0],q.x);near(band.pts[2][1],q.y);
 }
 j.step({});
 assert.equal(s.p.hp,93);assert.ok(z.hit&&touched(z,s.p,pad));
 assert.equal(escapementMark(s,z),'spent');
 assert.ok(!read(s).paths.some(({fill})=>fill==='#ed4e3245'));
 const clear=catchReplay('start',103);
 tick(clear,87,{x:0,y:-1});tick(clear,96);assert.equal(clear.s.p.hp,110);
});

test('the launch plate stays behind and the other way round the bird aims anew, without a third hit',()=>{
 const j=catchReplay('wstart',138),s=j.s,e=s.enemies[0];
 const first=catchContact(s,e),z=mark(s,'coil'),angle=e.attack.a;
 assert.ok(first.start&&e.attack.locked&&!e.attack.red);
 const x=z.x,y=z.y;
 tick(j,42,{x:1,y:0});
 near(z.x,x);near(z.y,y);
 assert.ok(dist(e,z)>1.73&&catchContact(s,e).start===e);
 tick(j,60,{x:1,y:0});tick(j,75);
 assert.equal(e.attack.id,'springBack');
 assert.ok(e.attack.red&&e.attack.locked&&Math.abs(wrap(e.attack.a-angle))>1);
 const c=catchContact(s,e);
 assert.ok(c.start&&!mark(s,'coil'));
 near(c.r,lowerMoves.springBack.width+.891*s.p.r);
 tick(j,133,{x:0,y:-1});assert.equal(s.p.hp,110);
 const wait=catchReplay('wstart',199);
 assert.equal(wait.s.p.hp,110);wait.step({});assert.equal(wait.s.p.hp,97);
 tick(wait,127);assert.equal(wait.s.p.hp,97);
 const before=restore(wait.s);
 before.step({});assert.equal(before.s.p.hp,83);
 assert.ok(!catchContact(before.s,before.s.enemies[0]));
 const leave=catchReplay('wstart',290);
 tick(leave,49,{x:1,y:0});tick(leave,73);assert.equal(leave.s.p.hp,97);
});

test('flux changes position without dealing damage, the much smaller close strike can be resisted into or escaped',()=>{
 const far=catchReplay('second',175).s;
 const pull=mark(far,'flux');
 assert.equal(pull.pull,-1);assert.equal(pull.power,0);
 assert.ok(!catchContact(far,cast(far,'Magnet')));
 const j=catchReplay('second');
 const actions=catchTape('second','won');
 // Play the original approach and stop on the first close wind-up. No
 // teleport and no prebuilt attack record for the opposite magnetic pole.
 for(const a of actions){
  playArcade(j,[a]);
  if(cast(j.s,'Magnet')?.attack?.id==='coilPull')break;
 }
 const s=j.s,e=cast(s,'Magnet'),push=mark(s,'flux'),c=catchContact(s,e);
 assert.equal(push.pull,1);assert.equal(push.power,0);
 near(c.r,lowerMoves.coilPull.reach+.891*s.p.r*.67);
 assert.ok(push.r>c.r+2&&c.a.red);
 assert.match(catchCue(s),/向外推/);
 const start=dist(e,s.p);
 tick(j,50);
 const back=restore(s);
 tick(j,84);tick(back,84,{x:0,y:1});
 assert.ok(dist(s.p,e)>start+1.5&&dist(s.p,e)>c.r);
 assert.ok(dist(back.s.p,e)<c.r);
 assert.equal(s.p.hp,110);assert.equal(back.s.p.hp,110);
 j.step({});back.step({x:0,y:1});
 assert.equal(s.p.hp,110);assert.equal(back.s.p.hp,94);
 assert.ok(!catchContact(back.s,cast(back.s,'Magnet')));
 assert.ok(mark(back.s,'flux')&&!push.hit);
 const q=read(far,false,true);
 assert.ok(q.tips.some(t=>t.stroke==='#9bd9c4'));
 const fixed=q.tips.filter(t=>t.stroke==='#9bd9c4');
 const next=catchReplay('second',182).s;
 assert.deepEqual(read(next,false,true).tips.filter(t=>t.stroke==='#9bd9c4'),fixed);
 assert.notDeepEqual(read(next).tips.filter(t=>t.stroke==='#9bd9c4'),fixed);
});

test('the two pendulum hands use the real inner no-escape reach, and keep their separate red return',()=>{
 for(const [t,id,red] of [[289,'pendLeft',false],[433,'pendRight',true]]){
  const s=catchReplay('wstart',t).s,e=cast(s,'Pendulum');
  const c=catchContact(s,e),a=e.attack,spec=lowerMoves[id];
  assert.equal(a.id,id);assert.equal(!!a.red,red);assert.ok(c.arc&&a.locked);
  const outline=contactContour(c);
  near(dist(c.center,outline[0]),spec.reach+.891*s.p.r);
  near(dist(c.center,outline.at(-1)),.44+.891*s.p.r);
  const hit=(angle,r)=>inArc(c.center,a.a,spec.reach,spec.spread,ahead(c.center,a.a+angle,r),c.pad);
  const rim=spec.spread+Math.asin(c.pad/(c.r-.001));
  assert.ok(hit(rim-.002,c.r-.001)&&!hit(rim+.002,c.r-.001));
  assert.ok(hit(Math.PI,c.pad+.439)&&!hit(Math.PI,c.pad+.441));
  assert.ok(!hit(0,c.r+.001));
  if(red)assert.match(objective(s),/回摆/);
 }
});

test('compressed feet, paired vanes, reverse swing and idle axes are independent of skipped draws and pooled actors',()=>{
 const s=catchReplay('wstart',150).s;
 show(s);near(bounds('SpringWeight').bottom,.018);
 assert.ok(named('SpringWeight').scale.y<.44);
 const pressed=named('SpringWingL').rotation.x;
 show(restore(s).s,true);
 assert.ok(named('SpringWeight').scale.y>.49);
 near(bounds('SpringWeight').bottom,.018);
 const jump=catchReplay('wstart',180).s;
 show(jump);assert.ok(bounds('SpringWeight').bottom>.44);
 show(jump,true);assert.ok(bounds('SpringWeight').bottom>.29&&bounds('SpringWeight').bottom<.44);
 for(const [n,side] of [[289,-1],[320,1],[433,1]]){
  const r=catchReplay('wstart',n).s;
  show(r);
  assert.ok(side*named('PendulumPendulum').rotation.z>1);
  if(n<400)assert.ok(named('SpringWingL').rotation.x>pressed+.84);
  const held=point('SpringHead');show(r);assert.deepEqual(point('SpringHead'),held);
  show(restore(r).s);assert.deepEqual(point('SpringHead'),held);
 }
 show(catchReplay('wstart').s);near(named('SpringWeight').scale.y,1);
 show(catchReplay('second',175).s);assert.ok(named('MagnetOrbit').rotation.x>.37);
 show(catchReplay('second').s);near(named('MagnetOrbit').rotation.x,0);
});

test('the return and the swing are both visible next to an uncovered head on small screens',()=>{
 for(const n of [289,320]){
  const s=catchReplay('wstart',n).s;
  show(s);
  assert.match(objective(s),/二弹/);assert.ok(!displayedNotice(s));
  const head=point('SpringHead');
  for(const phone of [false,true]){
   const {paths,cuts,pos,w,h}=read(s,phone,phone);
   const {x,y}=pos(head.x,head.y,head.z);
   const headCut=cuts.find(c=>((x-c.x)/c.a)**2+((y-c.y)/c.b)**2<1&&c.a<24);
   assert.ok(headCut);
   const toe=pos(s.p.x,s.p.y,.06);
   assert.ok(Math.hypot(toe.x-headCut.x,toe.y-headCut.y)>=headCut.a+.28*w/(phone?14:26));
   const capsule=paths.find(q=>q.stroke==='#ff624a'&&q.pts.length===28);
   const arc=paths.find(q=>q.pts.length===48&&q.stroke!=='#1b161bd9');
   for(const edge of [capsule,arc]){
    assert.ok(edge&&edge.pts.filter(([u,v])=>u>=0&&u<=w&&v>=0&&v<=h).length>9);
   }
  }
 }
});

test('the same moves survive reversed encore order but never take over unrelated rooms or owners',()=>{
 for(const [at,room] of [['center','Catch'],['well','Winder']]){
  const j=catchReplay(at,850);
  j.press('interact');j.press('#1');tick(j,145);
  const s=restore(j.s).s;
  assert.equal(s.fight.key,'encore'+room);assert.ok(escapementFight(s));
  assert.ok(s.enemies.some(e=>catchContact(s,e)));
  assert.ok(s.fight.strokes.some(z=>escapementMark(s,z)));
  const z=s.fight.strokes[0];
  assert.equal(escapementMark(s,{...z,owner:0}),undefined);
  assert.equal(escapementMark({...s,id:'Counter'},z),undefined);
  assert.equal(catchCue({...s,id:'Counter'}),undefined);
 }
});
