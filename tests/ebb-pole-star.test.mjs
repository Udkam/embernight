import assert from 'node:assert/strict';
import test from 'node:test';
import {areas,direction,dist,wrap} from '../src/game/land.js';
import {patterns} from '../src/game/catalog.js';
import {onScreenLine} from '../src/game/contact.js';
import {checkpoint} from '../src/game/tide/record.js';
import {markAt} from '../src/game/ebb/star-exchange.js';
import {exchangeSight} from '../src/game/ebb/star-set.js';
import {poleStarEcho} from '../src/game/ebb/pole-star-echo.js';
import {starBraceReady} from '../src/game/ebb/pole-star-motion.js';
import {poleStarReplay} from './ebb-pole-star-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';

let show,named,point,bounds;
test.before(async()=>{({show,named,point,bounds}=await actorStage());});
const step=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const span=(p,q)=>Math.hypot(dist(p,q),p.z-q.z);
const tip=pole=>pole?point('ReedPole',0,.092,-2.15):point('SurveyFork',0,.061,-1.88);
const stain=e=>named(e.model+'Body').material.uniforms;
const error=(p,e,a)=>Math.abs(wrap(direction(e,p)-a));

test('first gold lights the working tip, the real low strike reaches the locked axis and a guard knocks it aside',()=>{
 for(const [tag,beat,hp]of [['poleGold',14,91],['hookGold',14,90],['poleGold2',14,91],['hookGold2',18,90]]){
  const pole=tag.startsWith('pole'),j=poleStarReplay(tag),s=j.s,e=s.enemies[0],a=e.attack;
  const original=checkpoint(s).state;
  for(const reduced of [true,false]){
   const heat=show(s,reduced,reduced?390/844:16/9).windups.find(q=>q.e===e);
   assert.ok(heat.cue&&heat.tip.z>1.72);
   assert.ok(span(heat.tip,tip(pole))<.00001);
   assert.ok(heat.heel.z>.6&&dist(heat.heel,heat.tip)>.52);
  }
  assert.deepEqual(checkpoint(s).state,original);
  step(j,beat-1);assert.equal(s.p.hp,110);j.step({});
  assert.ok(a.contact);assert.equal(s.p.hp,hp);
  const draw=show(s),edge=tip(pole);
  assert.ok(edge.z>.6&&edge.z<1.52&&error(edge,e,a.a)<.019);
  assert.ok(!draw.windups.some(q=>q.e===e));
  const counter=poleStarReplay(tag);
  counter.press('guard');step(counter,65);
  const guarded=counter.s,target=guarded.enemies[0];
  show(guarded);
  assert.equal(guarded.p.hp,110);assert.ok(guarded.p.parryGlow);
  assert.equal(target.attack,null);assert.equal(stain(target).wick.value.w,0);
  assert.ok(error(tip(pole),target,target.a)>.54);
 }
});

test('on a real pursuit the hidden ferryman vanishes, a track drops the pole and a paid lure leaves its point high',()=>{
 show(poleStarReplay('hidden').s);
 assert.ok(!named('SiltWarden')&&!named('ReedPole'));
 for(const tag of ['track','lure']){
  const j=poleStarReplay(tag,24),s=j.s,e=s.enemies[0];
  assert.equal(s.fight.reedHunt.open,tag);assert.ok(e.stun&&e.targetable);
  show(s);
  assert.equal(stain(e).wick.value.w,0);
  assert.ok(tag==='track'?tip(true).z<.48:tip(true).z>2.6);
  assert.ok(tag==='track'?named('ReedCoat').rotation.x<-.3:named('ReedCoat').rotation.x>.2);
 }
 const j=poleStarReplay('slide',70),s=j.s,e=s.enemies[0];
 show(s);assert.equal(stain(e).tang.value.w,-1);
 assert.ok(error(tip(true),e,e.attack.a)<.015);
 j.press('guard');step(j,7);
 show(s);assert.equal(stain(e).wick.value.w,0);assert.equal(s.p.hp,86);
});

function surface(tag){
 for(const how of ['idle','lateGuard','leave']){
  const j=poleStarReplay(tag),s=j.s,e=s.enemies[0],z=s.fight.strokes.find(o=>o.kind==='reedLunge');
  assert.ok(e.stun&&!e.attack&&e.targetable);
  const facing=z.a,input=how==='leave'?{x:-1,y:0}:{};
  step(j,88,input);if(how==='lateGuard')j.press('guard');step(j,6,input);
  show(s);
  const lamp=stain(e);
  assert.ok(lamp.wick.value.w>1&&lamp.tang.value.w===-1);
  assert.ok(error(tip(true),e,facing)<.012);
  assert.equal(s.p.hp,110);
  step(j,5,input);show(s);
  assert.equal(s.p.hp,how==='leave'?110:87);
  assert.equal(z.hit,how!=='leave');assert.equal(z.a,facing);
  assert.equal(!!lamp.wick.value.w,how==='leave');
  step(j,39,input);show(s);assert.equal(lamp.wick.value.w,0);
 }
}
test('an exposed bank takes the thrust even on K, while real cover shortens it and the open lane can be left',()=>{
 surface('openBank');
 const j=poleStarReplay('covered',94),s=j.s,e=s.enemies[0],z=s.fight.strokes.find(o=>o.kind==='reedLunge');
 assert.ok(z.reach>4&&z.reach<4.6);
 show(s);assert.ok(error(tip(true),e,z.a)<.012);
 step(j,40);assert.ok(!z.hit);assert.equal(s.p.hp,110);
});
test('the old, already armed bank keeps its original reach and timing',{skip:!process.env.EAVES_FIXTURE},()=>{
 surface('emerge');
});

test('the false stone never receives the sight or its offscreen pointer, even under the health sash',()=>{
 const s=poleStarReplay('falseStar',52).s,e=s.enemies[0],q=s.fight.exchange;
 const real=markAt(q.index,areas[s.id]),ghost=markAt(q.shade,areas[s.id]);
 assert.ok(q.shade>=0);show(s);
 assert.ok(error(tip(false),e,direction(e,real))<.02);
 const separation=Math.abs(wrap(direction(e,ghost)-direction(e,real)));
 assert.ok(separation>.78&&error(tip(false),e,direction(e,ghost))>=separation-.02);
 for(const L of [{w:1431,h:805},{w:482,h:1043,portrait:true,cozy:true}]){
  const arrows=[],d={circle(){},segment(){},shape(p,c){if(c==='#423046')arrows.push(p);}};
  const near=L.w*.185,far=L.w*.782;
  const project=(q,h)=>dist(q,real)<2?[near,94-h*25]:[far,L.h*.48-h*25];
  exchangeSight(d,s,project,L);
  assert.equal(arrows.length,1);
  assert.ok(arrows[0].every(([x,y])=>Math.abs(x-near)<12&&y>151&&y<L.h/2));
  exchangeSight(d,s,(q,h)=>dist(q,ghost)<2?[near,94-h*25]:[far,L.h*.48-h*25],L);
  assert.equal(arrows.length,1);
 }
});

test('a gold hook and an upright rail have distinct guard outcomes, including the already staggered caster',()=>{
 for(const how of ['idle','guard','sidestep']){
  const j=poleStarReplay('arc'),s=j.s,e=s.enemies[0],z=s.fight.strokes.find(v=>v.kind==='starCut');
  const input=how==='sidestep'?{x:1,y:0}:{},count=s.stats.guards;
  step(j,58,input);assert.ok(!starBraceReady(s,z));
  step(j,21,input);
  assert.equal(starBraceReady(s,z),how!=='sidestep');
  if(how==='guard')j.press('guard');
  step(j,5,input);show(s);
  assert.equal(stain(e).tang.value.w,how==='sidestep'?0:1);
  assert.ok(Math.abs(named('SurveyFork').rotation.z)<.15);
  step(j,4,input);show(s);
  assert.equal(s.p.hp,how==='idle'?89:110);
  assert.equal(s.stats.guards-count,how==='guard'?1:0);
  assert.ok(!starBraceReady(s,z));
 }
 const j=poleStarReplay('landed',122),s=j.s,e=s.enemies[0],z=s.fight.strokes.find(v=>v.kind==='starCut');
 assert.ok(e.stagger&&!e.attack&&!starBraceReady(s,z));
 j.press('guard');step(j,10);show(s);
 assert.ok(stain(e).wick.value.w>1&&stain(e).tang.value.w===-1);
 assert.ok(named('SurveyFork').rotation.z>1.19&&error(tip(false),e,z.a)<.04);
 assert.equal(s.p.hp,110);j.step({});show(s);assert.equal(s.p.hp,87);
 assert.equal(stain(e).wick.value.w,0);
});

test('the loose hand can neither teleport across the grip nor kick the edge underground during a cast or recovery',()=>{
 for(const [tag,n]of [['poleLift',143],['slide',197],['openBank',166],['landed',191],['arc',148]]){
  const j=poleStarReplay(tag),s=j.s,pole=s.enemies[0].model==='SiltWarden';
  const name=pole?'Reed':'Survey';
  let prior;
  for(let k=0;k<n;k++){
   show(s,k%2===0);
   const now=[tip(pole),point(name+'HandL',0,-1),point(name+'HandR',0,-1)];
   if(prior)now.forEach((p,i)=>assert.ok(span(p,prior[i])<(i?.52:.91),tag+' '+k+' '+i));
   assert.ok(bounds(pole?'ReedPole':'SurveyFork').bottom>0);
   const h=Math.min(...[0,1].map(i=>bounds((pole?'ReedFoot':'SurveyBoot')+i).bottom));
   assert.ok(h>=0&&h<.09);
   prior=now;j.step({});
  }
 }
});

test('the two enemy strikes leave wet scoops or separate brass teeth while heroic and unrelated cuts retain their own effects',()=>{
 for(const [tag,id]of [['poleGold','poleCut'],['hookGold','compassHook']]){
  const s=poleStarReplay(tag,14).s,f=s.fx.find(q=>q.kind==='cut'&&q.enemy);
  assert.deepEqual(Object.keys(patterns).filter(k=>patterns[k].reach===f.r&&patterns[k].spread===f.spread),[id]);
  for(const reduced of [false,true]){
   const lines=[],line=(a,b,w,z)=>lines.push({a,b,w,z});
   assert.ok(poleStarEcho(s,f,line,reduced));
   assert.ok(lines.length>0&&lines.every(({a,b,w,z})=>w>0&&onScreenLine(s,f,a)&&onScreenLine(s,f,b)&&(id==='poleCut'?z<.78:z>.61)));
   for(const change of [{kind:'wave'},{enemy:false},{r:f.r+.001},{spread:f.spread-.001}])
    assert.ok(!poleStarEcho(s,{...f,...change},line,reduced));
   assert.ok(!poleStarEcho({...s,id:'Hunt'},f,line,reduced));
   assert.ok(!poleStarEcho({...s,enemies:[]},f,line,reduced));
  }
 }
});
