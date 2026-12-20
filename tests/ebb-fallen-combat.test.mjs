import assert from 'node:assert/strict';
import test from 'node:test';
import {ahead,dist,direction,wrap,clamp} from '../src/game/land.js';
import {objective} from '../src/game/libretto.js';
import {displayedNotice} from '../src/game/hud.js';
import {beachFrame} from '../src/game/ebb/fallen-frame.js';
import {dustCue} from '../src/game/ebb/fallen-cue.js';
import {arcadePrint,nextArcadePrint} from '../src/game/ebb/arcade-print.js';
import {basinMark,basinGap,silverTurn} from '../src/game/ebb/silver-basin-sight.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {finished} from '../src/game/ebb/delta.js';
import {touched} from '../src/game/ebb/paint.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {dustReplay} from './ebb-fallen-beach-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {playArcade,arcadeReplay} from './ebb-arcade-replay.mjs';

const {show,named,point,bounds}=await actorStage();
const near=(a,b,d=1e-6)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b);
const tick=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
const cast=(s,key)=>s.enemies.find(e=>e.model===key);
const trace=(s,key)=>s.fight.strokes.find(q=>arcadePrint(s,q)===key);
const again=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return replayTheater(cp);};
const line=s=>displayedNotice(s)?.msg||objective(s);

test('the charge turns after the impression is made, then dives from the locked head exactly once',()=>{
 const j=dustReplay('start',86),s=j.s,z=trace(s,'tail'),e=cast(s,'Comet');
 const before=[z.x,z.y,z.a];
 tick(j,54,{x:0,y:-1});assert.ok(e.attack.locked);
 const bearing=e.attack.a;
 assert.ok(Math.abs(wrap(bearing-z.a))>.28);
 for(const reduced of [true,false]){
  show(again(s).s,reduced);
  const nose=point('CometHead',0,0,.241);
  near(wrap(direction(point('CometHead'),nose)-bearing),0,.001);
  assert.ok(nose.z>1.88);
 }
 // Stopping immediately after lock looks clear of the stationary print
 // but is still inside the new moving path. Finish the same sidestep.
 const halt=again(s);
 tick(halt,78);assert.equal(halt.s.p.hp,97);
 assert.ok(cast(halt.s,'Comet').attack.contact&&!trace(halt.s,'tail').hit);
 tick(j,15,{x:0,y:-1});tick(j,25);show(s);
 near(e.attack.a,bearing);assert.equal(e.attack.stage,'live');
 const beak=point('CometHead',0,0,.241);
 assert.ok(beak.z>.86&&beak.z<1.33);
 assert.deepEqual([z.x,z.y,z.a],before);assert.ok(z.t<z.wind);
 tick(j,38);show(s);assert.equal(e.attack.stage,'recover');
 assert.ok(!e.attack.contact&&z.t>=z.wind&&!z.hit);assert.equal(s.p.hp,110);
 const direct=dustReplay('start',186);
 assert.equal(direct.s.p.hp,110);direct.step({});assert.equal(direct.s.p.hp,97);
 assert.ok(trace(direct.s,'tail').t<trace(direct.s,'tail').wind);
 tick(direct,12);assert.equal(direct.s.p.hp,97);
});

test('the close burst has no line duration; its lifted and grounded poses still solve after restore',()=>{
 const j=dustReplay('start',390),s=j.s,e=cast(s,'Comet');
 assert.equal(e.attack.id,'flareFall');assert.ok(!e.attack.duration);
 const old=s.p.hp;
 for(const [n,phase] of [[0,'wind'],[55,'live'],[35,'recover']]){
  tick(j,n);assert.equal(e.attack.stage,phase);
  for(const reduced of [true,false]){
   show(again(s).s,reduced);
   const h=point('CometHead').z;
   assert.ok(bounds('CometBody').bottom>0&&Number.isFinite(bounds('CometTail').top));
   if(phase==='wind')assert.ok(h>2);else if(phase==='live')assert.ok(h<1);
  }
 }
 assert.equal(s.p.hp,old-15);
});

test('the actual moon comes out of the hand, turns on open ground and never promises a turn through a blocker',()=>{
 const j=dustReplay('start',165),s=j.s;
 show(s);const arm=named('LuneArmL'),full=arm.geometry;
 tick(j,66,{x:0,y:-1});show(s);
 const empty=arm.geometry;
 assert.notEqual(empty,full);assert.ok(empty.index.count<full.index.count);
 tick(j,78);
 const q=s.shots.find(q=>q.back),mark=silverTurn(s,q);
 assert.ok(mark&&mark.remaining>0&&!q.turned);
 assert.ok(silverTurn(again(s).s,q));
 tick(j,18);assert.ok(q.turned&&dist(q,mark.point)<.15);
 assert.equal(silverTurn(s,q),undefined);assert.equal(s.p.hp,110);
 const blocked=dustReplay('start',151);
 tick(blocked,66,{x:0,y:1});
 let castSeen=0;
 for(let i=0;i<122;i++){
  const other=blocked.s.shots.find(v=>v.back);
  if(other){assert.ok(!other.turned&&!silverTurn(blocked.s,other));castSeen++;}
  blocked.step({});
 }
 assert.ok(castSeen>13&&blocked.s.p.hp===110);
 show(arcadeReplay('Arcade-wave1',145).s);assert.equal(arm.geometry,full);
});

test('the thrown crescent and the late open sector are not the same move',()=>{
 const j=dustReplay('start',99,{x:-1,y:0});tick(j,287);
 const s=j.s,z=s.fight.strokes.find(q=>basinMark(s,q)==='edge');
 assert.ok(z&&cast(s,'Lune').attack.id==='silverSlice');
 const gap=basinGap(z,s.p),pad=s.p.r*.226;
 near(gap.start,z.a+z.gap);
 assert.ok(!touched(z,ahead(z,gap.start-.002,z.r),pad));
 assert.ok(touched(z,ahead(z,gap.start+.002,z.r),pad));
 assert.match(line(s),/缺口/);
});

// Exercise the real brush at identity scale. Record actual filled footprints
// and the player's clip, not a reconstruction of the shape in the test.
function readMarks(s,portrait){
 const fills=[],stack=[],noop=()=>{};let clips=0;
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},
  clip(){clips++;}},{get:(o,k)=>o[k]??noop});
 const d=new Proxy({c,group:f=>f(),shape:(pts,fill)=>{
  if(fill&&pts.length===4)fills.push({pts,alpha:c.globalAlpha});
 }},{get:(o,k)=>o[k]??noop});
 strokeLayer(d,s,{viewport:{scaleX:1},project:(x,y)=>({x,y})},
  {u:1,w:portrait?390:1280,h:portrait?844:720,portrait},{reduced:portrait});
 assert.equal(stack.length,0);return {fills,clips};
}
test('both dangerous strokes survive the face mask and the countdown changes sides in travel order',()=>{
 const j=dustReplay('second',187),s=j.s,ray=trace(s,'glass'),trail=trace(s,'tail');
 const next=()=>nextArcadePrint(s,s.fight.strokes);
 assert.equal(next(),trail);
 for(const portrait of [true,false]){
  const {fills,clips}=readMarks(s,portrait);
  assert.equal(fills.length,2);assert.ok(clips>=2);
  for(const q of [ray,trail]){
   const stamp=fills.find(p=>Math.hypot(p.pts[0][0]-q.x,p.pts[0][1]-q.y)<.65),pad=s.p.r*.226;
   assert.ok(stamp);
   for(const [x,y] of stamp.pts){
    const u=x-q.x,v=y-q.y;
    const along=u*Math.cos(q.a)+v*Math.sin(q.a),across=v*Math.cos(q.a)-u*Math.sin(q.a);
    near(Math.abs(across),q.r+pad);near(along,along<0?-pad:q.reach+pad);
   }
  }
 }
 tick(j,59);assert.equal(next(),ray);
 tick(j,19);assert.equal(next(),undefined);
 assert.equal(s.p.hp,97);assert.ok(readMarks(s,true).fills.every(q=>q.alpha>=.72));
 tick(j,56);assert.equal(s.p.hp,86);assert.ok(trail.hit);
 assert.equal(arcadePrint(s,trail),'spent');assert.equal(readMarks(s,true).fills.length,0);
});

test('a perfect catch stops the body, not the second attacker; a buffered dodge or regular sidestep really works',()=>{
 for(const dodge of [false,true]){
  const j=dustReplay('second',219),s=j.s,prior=s.stats.perfect;
  j.press('guard');tick(j,53,{x:1,y:0});
  assert.equal(s.stats.perfect,prior+1);assert.equal(s.p.hp,110);
  assert.match(line(s),/横闪/);
  const ray=trace(s,'glass');
  if(dodge)j.press('dash');
  tick(j,62,{x:1,y:0});
  assert.equal(s.p.hp,dodge?110:98);
  if(!dodge)assert.ok(ray.hit);
 }
 const early=dustReplay('second',199);
 early.press('guard');tick(early,39);assert.equal(early.s.p.hp,97);
 const side=dustReplay('second',201);
 playArcade(side,[[66,1,0,0],[96,0,0,0]]);assert.equal(side.s.p.hp,110);
});

test('old moon text cannot teach the wrong wave; a rematch reads live enemies and a real retry starts clean',()=>{
 const start=dustReplay('start',136).s;
 assert.match(objective(start),/重击/);assert.match(displayedNotice(start).msg,/赤尾/);
 const j=dustReplay('second',187),s=j.s;
 assert.match(s.toast.msg,/月刃/);assert.equal(displayedNotice(s),null);
 assert.equal(objective(s),dustCue(s));assert.match(objective(s),/两道/);
 const restored=again(s).s;
 assert.equal(restored.toast.msg,s.toast.msg);assert.doesNotMatch(line(restored),/月刃/);
 const event={msg:'灯油用尽',left:1,total:3};
 assert.equal(displayedNotice({...s,toast:event}),event);
 const encore=dustReplay('after');encore.press('interact');
 encore.press('#'+encore.s.panel.items.findIndex(q=>q.key==='encore'));
 assert.equal(encore.s.fight.index,0);assert.ok(cast(encore.s,'Lens')&&!cast(encore.s,'Lune'));
 assert.match(line(encore.s),/镜针/);
 for(let i=0;i<3400&&!s.panel;i++)j.step({});
 assert.equal(s.panel.type,'retry');assert.ok(!finished(s,'Dust'));
 j.press('#'+s.panel.items.findIndex(q=>q.key==='again'));
 assert.ok(!s.shots.length&&!s.fight.strokes?.length);assert.equal(s.fight.index,0);
 assert.equal(s.p.hp,110);assert.ok(cast(s,'Lune'));
 show(s,true);assert.ok(!named('StarSlitNote'));
 assert.equal(named('StarSand').material.uniforms.starShore.value.w,0);
});

// Apply the production pursuit lead first, then project the GLB's high
// point and the landed part of each trace into the corrected view.
function pursuit(s,ratio){
 const {p}=s,live=s.enemies.filter(e=>e.hp),portrait=ratio<.928;
 const target=live.find(e=>e.id===p.who)||live.sort((a,b)=>dist(a,p)-dist(b,p))[0];
 const phi=portrait?.941:.766;
 const span=Math.max(...live.map(e=>Math.max(Math.abs(e.x-p.x),Math.abs(e.y-p.y)*Math.sin(phi)*ratio)));
 const w=(portrait?Math.max(14.942,ratio*19.177):Math.max(22.77,ratio*12.837))+clamp((span-6.453)*.482,0,3.317);
 return {x:p.x+clamp((target.x-p.x)*.206,-2.63,2.63),z:p.y+clamp((target.y-p.y)*.151,-1.943,1.943),w,phi};
}
test('the far mirror, the moving charge and both old prints remain visible on the south beach',()=>{
 for(const [tag,n] of [['start',136],['start',180],['second',187],['second',231],['second',265]]){
  const j=dustReplay(tag,n),s=j.s;
  for(const ratio of [390/844,16/9,21/9])for(const reduced of [true,false]){
   const touch=ratio<1,home=pursuit(s,ratio);
   const {x,z,w,phi}=beachFrame(s,ratio,home,touch,reduced);
   assert.equal(phi,home.phi);
   show(s,reduced,ratio);
   const inside=(q,h,initial=false)=>{
    const view=initial?home:{x,z,w};
    const x0=(q.x-view.x)/view.w,z0=((q.y-view.z-(touch?1.853:-.381))*Math.sin(phi)-(h-.675)*Math.cos(phi))*ratio/view.w;
    return Math.abs(x0)<.468&&z0>-.407&&z0<.383;
   };
   assert.ok(inside(s.p,0));
   for(const e of s.enemies){
    const high=bounds(e.model+'Body').top;
    assert.ok(inside(e,high),tag+n+' clips '+e.model+' at '+ratio);
    if(e.model==='Lens'&&n===187&&ratio===16/9)assert.ok(!inside(e,high,true));
   }
   for(const q of s.fight.strokes){
    const a=(s.p.x-q.x)*Math.cos(q.a)+(s.p.y-q.y)*Math.sin(q.a);
    assert.ok(inside(ahead(q,q.a,clamp(a,0,q.reach)),.067));
   }
  }
 }
 const home={x:0,z:0,phi:.74,w:28};
 assert.equal(beachFrame(dustReplay('center').s,16/9,home),home);
 assert.equal(beachFrame(arcadeReplay('Arcade-start').s,16/9,home),home);
});
