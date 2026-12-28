import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial} from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {wickLane} from '../src/game/ebb/spring-wick.js';
import {mountSpringWick} from '../src/game/ebb/spring-wick-view.js';
import {wickHint,wickHUD} from '../src/game/ebb/spring-wick-view-hud.js';
import {wickShot} from '../src/game/ebb/spring-lens.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {mountCompany} from '../src/game/ebb/wick-company.js';
import {islands} from '../src/game/ebb/delta.js';
import {hud} from '../src/game/hud.js';

const {lamp,gate,x,z}=wickLane;
function choose(j,key){
 const i=j.s.panel.items.findIndex(item=>item.key===key&&!item.disabled);
 assert.ok(i>=0,key);j.press('#'+i);
}
function rehearsal(){
 const j=visitGarden(214,{},{spring:true}),home=j.s;
 const group=new Group(),lamps=[],light={material:()=>new ShaderMaterial()};
 group.position.set(x,0,z);
 const draw=mountCompany(islands.Wick,group,deltaBatch,light,lamps,[]);
 const court=mountSpringWick({court:{group,lamps,draw},batch:deltaBatch,light});
 const get=name=>group.getObjectByName(name),f=wickShot(wickLane,16/9,false);
 const paint=(frame={},s=j.s)=>court.draw(s,s.now,{...f,...frame});
 const move=(count,dx=0,dy=0)=>{
  const k=Math.max(1,Math.hypot(dx,dy));
  for(let n=0;n<count;n++)j.step({x:dx/k,y:dy/k});
 };
 paint();
 assert.equal(get('SpringWick'),undefined);
 j.press('pause');choose(j,'wick');paint();
 return {j,home,move,get,paint,court,lamps,act:get('WickPool').material.uniforms.act.value};
}

test('the rehearsal shares the old fan court, allocates once and releases the original lamp list intact',()=>{
 const {j,home,move,get,paint,court,lamps}=rehearsal();
 const fans=get('Wick · 退水看棚'),set=get('SpringWick');
 assert.ok(fans.visible&&set.visible);
 assert.deepEqual(court.lamps.slice(2),lamps);
 assert.equal(set.children.length,6);
 let indices=0;
 for(const {geometry:g} of set.children){
  indices+=g.index?.count??g.attributes.position.count;
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
 }
 assert.ok(indices/3<4000);
 // The original inboard mast covered the recalled shadow's tail at the lamp.
 const rig=get('WickRigging').geometry.attributes.position;
 for(let i=0;i<rig.count;i++){
  if(rig.getZ(i)>wickLane.hz-.1&&rig.getY(i)>.5&&rig.getY(i)<4.75)
   assert.ok(rig.getX(i)<-wickLane.hx+.32||rig.getX(i)>gate.x-x-.32);
 }
 for(const [frame,state] of [[{mode:'title'},{}],[{wardrobe:true},{}],[{atlas:true},{}],
    [{},{fight:{}}],[{},{cut:{}}],[{},{spring:false}],[{},{wick:null}]]){
  paint(frame,{...j.s,...state});
  assert.equal(set.visible,false);
  assert.equal(court.lamps,lamps);
 }
 move(74,1);paint();
 assert.equal(get('SpringWick'),set);
 j.press('pause');assert.equal(wickHint(j.s),null);
 choose(j,'wickRetry');paint();
 assert.equal(get('SpringWick'),set);assert.equal(get('WickLatePrints').visible,false);
 j.press('pause');choose(j,'wickReturn');paint();
 assert.equal(j.s,home);assert.equal(court.lamps,lamps);assert.equal(set.visible,false);
 assert.equal(get('Wick · 退水看棚'),fans);
 assert.equal(wickHUD({},j.s,{}),false);
});

test('a skipped redraw follows the same curved motion and turns as a 120 Hz render; idle shadows leave no new marks',()=>{
 const {j,get,move,paint}=rehearsal();
 const prints=get('WickLatePrints'),shadow=get('WickBorrowedShadow'),u=shadow.material.uniforms;
 const {p,wick:q}=j.s,steps=[[p.x,p.y,p.a]];
 for(let n=1;n<=224;n++){
  if(n<=74||n>122)move(1,1);else move(1,0,-1);
  steps.push([p.x,p.y,p.a]);
  if(![74,122,165,187,219,224].includes(n))continue;
  paint();
  const [a,b,yaw]=steps[Math.max(0,n-144)];
  assert.deepEqual([shadow.position.x,shadow.position.z,shadow.rotation.y],[a-x,b-z,Math.PI/2-yaw]);
  assert.equal(u.inLight.value,+q.echo);
  const g=prints.geometry,r=g.attributes.position;
  assert.ok(g.drawRange.count>0&&g.drawRange.count%12===0);
  for(let k=0;k<g.drawRange.count;k+=12)
   assert.ok(q.trail.some(v=>Math.hypot(v.x-x-r.getX(k),v.z-z-r.getZ(k))<.22));
  const copy=r.array.slice();
  paint({reduced:true});assert.equal(u.stepPhase.value,0);
  assert.deepEqual(copy,r.array);
 }
 assert.notEqual(shadow.rotation.y,Math.PI/2);
 move(149);paint();
 assert.equal(u.stepPhase.value,0);assert.equal(prints.visible,false);
});

test('the full lamp and the jambs stay in frame; cloth opens only on the echo, leaving the actual gap clear',()=>{
 const {j,get,move,paint,act}=rehearsal();
 const pool=get('WickPool').material.uniforms,silk=get('WickSplitSilk');
 assert.deepEqual(pool.wickSite.value,[lamp.x-x,lamp.z-z,lamp.r]);
 assert.deepEqual(pool.doorSite.value,[gate.x-x,gate.z-z,gate.half]);
 assert.equal(pool.runOut.value,wickLane.finish-gate.x);
 assert.equal(silk.material.uniforms.act.value,act);
 const {position,weft,raised}=silk.geometry.attributes;
 for(const ratio of [16/9,21/9]){
  const f=wickShot(wickLane,ratio,false);
  for(const site of [pool.wickSite.value,pool.doorSite.value]){
   const [u,v,r]=site;
   assert.ok(Math.abs(x+u-f.x)+r<f.w/2);
   for(const h of [0,2.5])assert.ok((Math.abs(z+v-f.z)+r)*Math.sin(f.phi)+
    Math.abs(h-f.y)*Math.cos(f.phi)<f.h/2);
  }
 }
 for(let i=0;i<weft.count;i++){
  const a=weft.getW(i)?raised:position;
  assert.ok(Math.abs(a.getZ(i)+z-gate.z)>=gate.half-1e-6);
 }
 move(74,1);paint();assert.ok(act.x>0&&act.w===1&&act.y===0);
 move(48,0,-1);paint();
 assert.ok(get('WickSuspendedLamp').material.uniforms.fade.value<.4);
 move(64,1);paint();assert.ok(act.x>.98&&act.y===0);
 move(1,1);paint();assert.deepEqual(act.toArray(),[1,1,1,0]);
 move(57,1);paint();assert.ok(j.s.wick.done);
 assert.equal(wickHint(j.s,{pad:true}).action,'回到偷春');
 j.press('interact');paint();assert.equal(get('SpringWick').visible,false);
});

test('a stationary echo cannot lift the silk; missed and braced crossings offer the accepted actions in one line',()=>{
 const {j,get,move,paint,act}=rehearsal();
 const read=()=>{
  const lines=[],buttons=[];
  hud({shade(){},text(t){lines.push(t);},region(k){buttons.push(k);}},j.s,{},
      {w:1280,h:720,mx:640,small:true},{});
  assert.equal(lines.length,2);
  assert.match(lines[1],/暂停/);
  assert.equal(buttons.includes('interact'),!!wickHint(j.s).action);
  return lines[0];
 };
 move(74,1);move(480);paint();
 assert.ok(j.s.wick.echo&&!act.y&&act.w===1);
 assert.match(read(),/离开灯圈/);
 move(370,1);paint();assert.equal(act.y,0);assert.match(read(),/幕落了.*唤影/);
 assert.equal(wickHint(j.s,{pad:true}).action,'唤影');
 const s=j.s;
 j.press('interact');paint();assert.equal(j.s,s);assert.ok(s.wick.recall);
 assert.match(read(),/往灯下.*往上/);
 j.press('pause');choose(j,'wickRetry');paint();
 move(58,0,-1);move(370,1);paint();
 assert.equal(act.y,0);assert.equal(j.s.wick.canRecall,false);assert.match(read(),/灯圈.*重试/);
 j.press('interact');paint();assert.match(read(),/穿过灯圈.*右上.*红幕/);
 assert.equal(get('WickPool').material.uniforms.miss.value,0);
 move(74,1);move(52,1,-1);move(60,1);paint();
 assert.ok(j.s.wick.braced&&!act.y);assert.match(read(),/按住向右/);
 const wind=get('WickSplitSilk').material.uniforms.wind.value;
 assert.equal(wind.y,0);
 move(1,1);paint();assert.ok(!j.s.wick.braced&&act.y);assert.match(read(),/往右穿/);
 assert.ok(wind.y>0&&wind.y<1);
 move(6,1);paint();assert.ok(j.s.p.x>=gate.x);assert.equal(wind.y,1);
 move(46,1);assert.match(read(),/回到偷春/);
});

test('the borrowed body separates from the feet, reproduces the recorded dash and rests independently',()=>{
 const {j,get,move,paint}=rehearsal();
 const mesh=get('WickBorrowedShadow'),geo=mesh.geometry,pos=geo.getAttribute('position');
 assert.ok(!mesh.visible&&mesh.material.depthWrite);
 assert.ok(geo.index&&geo.getAttribute('normal').count===pos.count);
 j.press('dash');move(10,1);paint();
 const q=j.s.wick,first=q.trail[10];
 assert.ok(first.dodge&&mesh.visible);
 assert.equal(q.shadow.t,0);
 geo.computeBoundingBox();
 assert.ok(geo.boundingBox.max.y>1.95&&geo.boundingBox.min.y<.1);
 assert.ok(geo.boundingBox.min.x<-.6&&geo.boundingBox.min.z<-.82);
 const rest=pos.array.slice();
 move(144);paint();
 assert.equal(q.shadow,first);assert.ok(!j.s.p.dodge&&q.shadow.dodge);
 assert.equal(mesh.position.x,first.x-x);
 const flash=pos.array.slice();
 assert.notDeepEqual(flash,rest);
 geo.computeBoundingBox();
 assert.ok(geo.boundingBox.min.y>.11&&geo.boundingBox.min.z< -1.8);
 paint({reduced:true});paint();assert.deepEqual(pos.array,flash);
 move(180);paint();assert.equal(mesh.visible,false);
 assert.equal(get('WickLatePrints').visible,false);
});

test('the delayed tail unfurls over the launch instead of snapping a metre on the first step',()=>{
 const {get,move,paint}=rehearsal();
 move(214);move(144,1);paint();
 const mesh=get('WickBorrowedShadow'),pos=mesh.geometry.getAttribute('position');
 assert.ok(mesh.visible);
 const still=pos.array.slice();
 let prior=still;
 for(let i=0;i<13;i++){
  move(1,1);paint();
  const p=pos.array;
  for(let k=0;k<p.length;k+=3){
   const d=Math.hypot(p[k]-prior[k],p[k+1]-prior[k+1],p[k+2]-prior[k+2]);
   assert.ok(d<.18,`vertex ${k/3} moved ${d} on step ${i+1}`);
  }
  prior=p.slice();
 }
 assert.ok(Math.min(...prior.filter((_,i)=>i%3===2))< -1.75);
 assert.ok(Math.min(...still.filter((_,i)=>i%3===2))> -1.35);
});

test('the filmed miss and a recall use the paid print, lift in waves, settle gradually and respect reduced motion',()=>{
 const {j,get,move,paint,act}=rehearsal();
 const {wind,shadowFoot,memory}=get('WickPool').material.uniforms;
 const shade=get('WickBorrowedShadow'),q=j.s.wick;
 move(214);move(199,1);move(191);paint();
 assert.ok(q.canRecall&&!q.open&&q.print);
 const fall=(q.t-q.until)/.305;
 assert.ok(fall>0&&fall<1);
 assert.ok(Math.abs(wind.value.y-.8*(1-fall*fall*(3-2*fall)))<1e-8);
 assert.deepEqual(memory.value.toArray(),[q.print.x-x,q.print.z-z,q.power,1]);
 j.press('interact');
 const start=q.t;
 move(72);paint();
 assert.ok(Math.abs(act.x-.5)<1e-8&&!act.y);
 assert.equal(shadowFoot.value.x,q.shadow.x-x);
 assert.equal(shade.position.z,q.shadow.z-z);
 assert.ok(shade.visible&&q.shadow.speed>0&&!q.echo);
 assert.ok(q.trail.every(o=>o.x===j.s.p.x&&o.z===j.s.p.y));
 move(71);paint();assert.ok(act.x>.99&&!act.y&&!wind.value.z);
 move(1);paint();assert.ok(Math.abs(q.t-start-wickLane.delay)<1e-8);
 assert.ok(act.y&&q.echo&&wind.value.z===1&&shadowFoot.value.w===1);
 const arm=shade.material.uniforms.answer,body=shade.geometry.attributes.position;
 assert.equal(arm.value,0);
 let prior=body.array.slice();
 for(let i=0;i<13;i++){
  move(1);paint();
  const p=body.array;
  for(let k=0;k<p.length;k+=3)
   assert.ok(Math.hypot(p[k]-prior[k],p[k+1]-prior[k+1],p[k+2]-prior[k+2])<.18);
  prior=p.slice();
 }
 const partial=wind.value.y;assert.ok(partial>0&&partial<1&&arm.value>.8);
 paint({reduced:true});assert.deepEqual(wind.value.toArray(),[0,1,.41,0]);
 paint();assert.equal(wind.value.y,partial);
 move(23);paint();assert.equal(wind.value.y,1);
 move(Math.round((q.until-q.t)*120));paint();
 assert.ok(!act.y&&q.canRecall&&wind.value.y>.7&&arm.value===0);
 move(16);paint();assert.ok(wind.value.y>0&&wind.value.y<.6);
 paint({reduced:true});assert.deepEqual(wind.value.toArray(),[0,0,0,0]);
 move(24);paint();assert.equal(wind.value.y,0);
});
