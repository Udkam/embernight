import test from 'node:test';
import assert from 'node:assert/strict';
import {actorStage} from './ebb-actor-stage.mjs';
import {turtleReplay} from './ebb-turtle-burden-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {driftActions,driftHeight,driftOutcome,driftReach} from '../src/game/ebb/drift.js';
import {jawHalf,jawReach,jawWait} from '../src/game/ebb/drift-jaw.js';
import {dist,direction,wrap} from '../src/game/land.js';

const actors=await actorStage();
const name=part=>'BackCityTurtle'+part;
const point=(part,...args)=>actors.point(name(part),...args);
const part=key=>actors.named(name(key));
const houses=()=>['Lantern','Rice','Paper'].map(key=>!!part(key));
const near=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const stand=(j,ticks,input={})=>{for(let i=0;i<ticks;i++)j.step(input);};
const tip=()=>point('Head',0,-.046,1.212);
const stamp=side=>point('Arm'+side,side==='L'?-.528:.528,-.282,.462);
const above=(s,p)=>p.z-driftHeight(s,p);
const show=(s,reduced=false,ratio=16/9)=>actors.show(s,reduced,ratio).windups;
const until=(j,event,max=200)=>{
 for(let i=0;i<max;i++){
  if(event(j.s,j.s.enemies[0]))return;
  j.step({});
 }
 assert.fail('missing motion in '+j.s.id);
};

test('each accepted cable frees its own roof, including a saved pull in progress',()=>{
 let actor,body;
 for(const [mask,key,expected] of [[4,'Paper',[true,true,false]],[5,'Lantern',[false,true,false]],[7,'Rice',[false,false,false]]]){
  const j=turtleReplay('unload'+mask),s=j.s,q=s.fight.drift;
  assert.equal(q.cords,mask);assert.equal(q.axle,false);
  assert.ok(s.enemies[0].stun>.5);
  const snap=checkpoint(s);
  show(s);assert.deepEqual(checkpoint(s).state,snap.state,'posing cannot change the fight or the FX clock');
  actor??=part('');body??=part('Body').geometry;
  assert.equal(part(''),actor);assert.equal(part('Body').geometry,body);
  assert.equal(body.index.count,20370,'all 1648 original building triangles left the shell');
  const height=part(key).position.y;
  assert.ok(height>1&&part(key).visible);
  stand(j,29);show(s);
  assert.ok(part(key).position.y<height-.244);
  const mid=checkpoint(s),copy=replayTheater(mid);
  const before=part(key).position.y;
  show(copy.s,true,390/844);
  assert.ok(part(key).position.y<height-.244&&Math.abs(part(key).position.y-before)<.14);
  stand(copy,34);show(copy.s,true,390/844);
  assert.deepEqual(houses(),expected);
  assert.ok(part('Seats').visible);
  assert.equal(driftOutcome(copy.s),mask===7?'lights':null);
 }
 show(turtleReplay('lift').s);
 assert.deepEqual(houses(),[true,true,true]);
 assert.equal(part(''),actor,'an unloaded actor is reused for a fresh encounter');
 for(const key of ['Lantern','Rice','Paper']){
  near(part(key).position.y,1.043);near(part(key).scale.y,1);
 }
});

test('a taut cable, cooldown, or a ring elsewhere cannot unload or replay a roof',()=>{
 for(const [key,mask,expected]of [['taut2',0,[true,true,true]],['taut0',4,[true,true,false]],['taut1',5,[false,true,false]]]){
  const j=turtleReplay(key),{s}=j,q=s.fight.drift;
  assert.equal(q.cords,mask);assert.equal(driftReach(s)?.on,false);
  j.press('interact');stand(j,1);
  assert.equal(q.cords,mask);show(s);assert.deepEqual(houses(),expected);
  assert.equal(part('Chin').rotation.x,0);
 }
 const {s}=turtleReplay('unload4');
 const fx=s.fx.find(f=>f.kind==='ring'&&f.r===1.273);
 assert.ok(fx);
 fx.x+=.39;show(s);assert.deepEqual(houses(),[true,true,false]);
 fx.x-=.39;fx.tone='mint';show(s);assert.deepEqual(houses(),[true,true,false]);
});

test('a genuine pull then a heavy axle break keeps that berth empty on old and new imports',()=>{
 const j=turtleReplay('axle'),s=j.s,q=s.fight.drift;
 assert.equal(q.cords,4);assert.ok(q.axle&&s.enemies[0].stun>1);
 assert.equal(driftOutcome(s),'fast');assert.deepEqual(driftActions(s),[]);
 for(const old of [false,true]){
  if(old){delete s.fight.jawRules;delete q.keel;}
  const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
  const copy=replayTheater(cp);
  for(const n of [0,74,93]){
   stand(copy,n);show(copy.s,old);
   assert.deepEqual(houses(),[true,true,false]);
   near(part('Chin').rotation.x,0);
  }
 }
});

test('a reversing rail sets world-space pitch and roll, independent of facing and the requested side',()=>{
 const j=turtleReplay('bite'),s=j.s,e=s.enemies[0],q=s.fight.drift;
 // A level stretch with the same mass at the pivot. Exercise each orientation
 // and both signs of the actual hull angle during the lag behind a reversal.
 q.jaw=null;q.side=1;
 Object.assign(e,{x:337,y:188,speedNow:0,stun:0});
 for(const roll of [-.083,.083])for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  e.a=a;q.roll=roll;q.axle=roll<0;
  show(s);
  near(point('').z,driftHeight(s,e)+.023);
  const centre=point('Body');
  const east=point('Body',Math.sin(a),0,Math.cos(a));
  const north=point('Body',Math.cos(a),0,-Math.sin(a));
  assert.ok((east.z-centre.z)*Math.sign(roll)>.124);
  near(north.z,centre.z);
  for(const k of ['L','R'])near(above(s,stamp(k)),.291*e.size,.004);
 }
});

test('the rising cheek clears the hero, then closes on the real unguardable bite and stays with the carry',()=>{
 const j=turtleReplay('bite'),s=j.s,e=s.enemies[0],p=s.p,q=s.fight.drift,g=q.jaw,hp=p.hp;
 assert.ok(g.age<.02&&e.stun>1.5&&!e.attack);
 stand(j,47);
 for(const reduced of [false,true]){
  const heat=show(s,reduced,reduced?390/844:16/9);
  assert.equal(heat.length,0);assert.ok(part('Chin').rotation.x>.93);
  for(const [joint,y] of [['Chin',-.594],['Head',.594]]){
   const fold=point('Throat',.355,y,.594);
   const plate=joint==='Chin'?point(joint,.355,0,.594):point(joint,.355,-.11553,.83502);
   near(dist(fold,plate),0);near(fold.z,plate.z);
  }
  assert.ok(Math.abs(tip().x-p.x)>.91&&above(s,tip())>2.3);
  assert.ok(dist(g,tip())<jawReach&&Math.abs(wrap(direction(g,tip())-g.a))<jawHalf);
 }
 stand(j,35);j.press('guard');
 let old=tip();
 for(let n=0;n<28;n++){
  j.step({});show(s);
  const v=tip();
  if(n)assert.ok(Math.hypot(v.x-old.x,v.y-old.y,v.z-old.z)<.24,'no jump at the catch');
  if(g.age<jawWait)assert.equal(p.hp,hp);
  old=v;
 }
 assert.ok(g.land&&g.from);assert.equal(p.hp,hp-24);
 near(part('Chin').rotation.x,0);assert.ok(!part('Throat'));assert.ok(dist(tip(),p)<.11);
 const saved=checkpoint(s),again=replayTheater(saved);
 stand(again,21);show(again.s);
 assert.ok(dist(tip(),again.s.p)<.11);
 stand(again,51);show(again.s);
 assert.equal(again.s.fight.drift.jaw,null);assert.equal(again.s.p.hp,hp-24);
 assert.ok(dist(g.from,again.s.p)>1.48);
});

test('ordinary sidesteps on either side miss, and a cancelled bite never leaves the chin open',()=>{
 for(const side of [-1,1]){
  const j=turtleReplay('bite'),s=j.s,hp=s.p.hp,g=s.fight.drift.jaw,a=g.a+side*Math.PI*.5;
  stand(j,52,{x:Math.cos(a),y:Math.sin(a)});stand(j,66);
  show(s);
  assert.equal(s.p.hp,hp);assert.ok(!g.land&&g.age>jawWait);
  assert.ok(dist(tip(),s.p)>1.7);assert.ok(part('Chin').rotation.x>.09);
  stand(j,83);show(s);
  assert.equal(s.p.hp,hp);near(part('Chin').rotation.x,0);
 }
 const j=turtleReplay('bite',43),{s}=j;
 show(s);assert.ok(part('Chin').rotation.x>.93);
 s.enemies[0].stagger=.61;j.step({});show(s);
 assert.equal(s.fight.drift.jaw,null);near(part('Chin').rotation.x,0);
 near(part('Head').position.x,0);
});

test('both paws brace for the red stamp, touch down on contact and lose their warning for the rest of the hit',()=>{
 const j=turtleReplay('lift'),{s}=j,e=s.enemies[0],hp=s.p.hp;
 const [flash]=show(s);
 assert.ok(flash.a.red&&flash.a.id==='floatStamp'&&!flash.cue);
 for(const side of ['R','L']){
  const p=stamp(side),mark=side==='R'?flash.tip:flash.accents[0];
  assert.ok(above(s,p)>1.1);near(dist(p,mark),0);near(p.z,mark.z);
 }
 until(j,(_,e)=>e.attack?.contact);
 assert.equal(s.p.hp,hp-22);assert.equal(e.attack.stage,'live');
 assert.equal(show(s).length,0);
 for(const side of ['L','R'])near(above(s,stamp(side)),.291*e.size,.004);
 stand(j,47);assert.equal(s.p.hp,hp-22);
});

test('the rudder swings from the stern through the locked front, or is knocked back by an actual guard',()=>{
 const j=turtleReplay('rudder'),s=j.s,hp=s.p.hp,e=s.enemies[0],a=e.attack;
 const blade=()=>point('TailR',-.063,-.42,-1.386);
 const [flash]=show(s);
 assert.ok(flash.cue&&a.id==='copperTurn');
 near(dist(flash.tip,blade()),0);near(flash.tip.z,blade().z);
 assert.ok(Math.abs(wrap(direction(e,blade())-a.a))>1.24);
 until(j,(_,e)=>e.attack?.contact);
 assert.equal(s.p.hp,hp-23);assert.equal(show(s).length,0);
 assert.ok(Math.abs(wrap(direction(e,blade())-a.a))<.086);
 const ward=turtleReplay('rudder',16),p=ward.s.p;
 ward.press('guard');stand(ward,16);show(ward.s,true);
 assert.ok(!ward.s.enemies[0].attack&&p.parryGlow>0&&p.counter>0);assert.equal(p.hp,hp);
 assert.ok(Math.abs(wrap(direction(ward.s.enemies[0],blade())-a.a))<.123);
 until(ward,s=>!s.p.parryGlow);show(ward.s,true);
 assert.ok(Math.abs(wrap(part('').rotation.y+ward.s.enemies[0].a-Math.PI/2))<.035);
});

test('standing still draws the forward push, its real guard cue and a single 23-point impact',()=>{
 const j=turtleReplay('arrival'),s=j.s,hp=s.p.hp;
 until(j,(_,e)=>e.attack?.id==='bowPush'&&e.attack.locked);
 show(s);const head=part('Head').position.z;
 until(j,(_,e)=>e.attack?.cue);
 const [flash]=show(s);assert.ok(flash.cue&&!flash.a.red);
 assert.ok(part('Head').position.z<head-.28);
 assert.equal(flash.accents.length,2);
 assert.ok(flash.accents[0].x<flash.tip.x&&flash.accents[1].x>flash.tip.x);
 until(j,(_,e)=>e.attack?.contact);
 assert.equal(s.p.hp,hp-23);assert.equal(show(s).length,0);
 until(j,(_,e)=>!e.attack);show(s);
 assert.equal(s.p.hp,hp-23);assert.ok(part('Head').position.z>head+.39);
});

test('high eaves under a sprint or an unloaded stern leave the actual jaw, rudder and feet above the boards',()=>{
 for(const key of ['tuck','unload5','unload7','bite']){
  const j=turtleReplay(key),s=j.s,e=s.enemies[0];
  for(let i=0;i<=135;i+=3){
   show(s,i%2===0,390/844);
   assert.ok(above(s,point('Head',0,-.439,.713))>=.024,key+' chin '+i);
   for(const [x,y,z]of [[-.187,-.562,-1.442],[.089,-.556,-1.391]])
    assert.ok(above(s,point('TailR',x,y,z))>.019,key+' rudder '+i);
   for(const x of [-1,1])for(const z of [-1,1]){
    const foot=point((z>0?'Arm':'Leg')+(x>0?'R':'L'),x*.528,-.282,z*.462);
    assert.ok(above(s,foot)>.291*e.size-.005,key+' foot '+i);
   }
   stand(j,3);
  }
 }
});
