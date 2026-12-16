import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {squadWitness} from '../src/game/ebb/squad.js';
import {fanCue,formationOK} from '../src/game/ebb/ink-formation.js';
import {inkResidue,inkLanding} from '../src/game/ebb/ink-borrow.js';
import {lane} from '../src/game/ebb/strokes.js';
import {touched} from '../src/game/ebb/paint.js';
import {profile} from '../src/game/ebb/quill.js';
import {ahead,local,PI,clear,dist,direction} from '../src/game/land.js';
import {movement,parts} from '../src/game/tide/music.js';

const capture=(s,name)=>{
  if(!process.env.INK_PROOF)return;
  const sample=checkpoint(s);
  assert.ok(validCheckpoint(sample),name);
  writeFileSync(resolve(process.env.INK_PROOF,'18-'+name+'.json'),JSON.stringify(sample));
};
const route=(room,extra={})=>passage({seed:214,order:[0],slots:[0,1,2,3,4,5],finish:false,collect:false,...extra,stop:room});
const run=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
const until=(j,condition,input={},limit=380)=>{
  for(let i=0;i<limit;i++){if(condition())return; j.step(input);}
  assert.fail('No condition before '+limit+' frames: '+JSON.stringify({id:j.s.id,b:j.s.fight?.inkSet,ink:j.s.fight?.inkArt,move:j.s.p.swing?.key,t:j.s.fight?.timer}));
};
const spot=(s,who,x,y,add={})=>Object.assign(who,local(s.id,[x,y]),add);
const steady=(s,out=[0,0])=>{
  s.toast=null;s.countdown=0;s.transition=0;s.aimHelp=0;s.p.blink=5;s.p.kx=s.p.ky=0;
  spot(s,s.p,...out,{a:0,speed:0,charge:0});
  for(const e of s.enemies)Object.assign(e,{gather:0,windCD:50,stun:0,kx:0,ky:0,attack:null});
};
const aim=(j,key,a,n)=>{
  j.press(key,a,'look');
  run(j,n,{aim:a,intent:'look',[key]:true});
  run(j,66,{aim:a,intent:'look'});
};

test('modern route compares authored roles and capacity: real inputs visit, clear and safely return',()=>{
  const stats=new Map(),r=route('returnedBench',{prepareReturn:true,inspect(s){
    const b=s.fight;
    if(!b?.inkSet)return;
    const q=stats.get(s.id)||{models:new Set(),peak:0,pending:0,live:false};
    q.peak=Math.max(q.peak,s.enemies.filter(e=>e.hp>0).length);
    if(!q.pending)q.pending=b.inkSet.next;
    for(const e of s.enemies)q.models.add(e.paperRole+':'+e.model);
    assert.ok(formationOK(s));
    stats.set(s.id,q);
  }});
  assert.equal(r.j.s.id,'Sounding');
  assert.deepEqual([...stats.get('Washbank').models],['0:Tadpole','1:Tadpole','2:Kite','3:Tadpole']);
  assert.deepEqual([...stats.get('Album').models],['0:Stamp','1:Kite','2:Kite','3:Inkstone']);
  assert.deepEqual([...stats].map(([,q])=>[q.pending,q.peak]),[[2,3],[3,3]]);
  assert.ok(r.bouts.some(q=>q.id==='Landscape'&&q.won));
});

test('Washbank: actual light cuts the offered line, a short heavy saves it, and the charged blade grounds a live kite',()=>{
  const {j}=route('Washbank-start'),s=j.s,b=s.fight;
  steady(s,[0,4]);
  const [guard,caller]=s.enemies;
  spot(s,guard,-1.15,2.48);spot(s,caller,1.15,2.48);
  until(j,()=>squadWitness(s)?.done>.1);
  capture(s,'Washbank-thread');
  const thread=squadWitness(s),middle={x:(thread.source.x+thread.target.x)/2,y:(thread.source.y+thread.target.y)/2};
  aim(j,'light',direction(s.p,middle),1);
  const ink=inkResidue(s);
  assert.equal(ink?.kind,'wet',JSON.stringify({p:[s.p.x,s.p.y],timer:b.timer,ink:b.inkArt,squad:b.squad,fx:s.fx.filter(q=>q.kind==='cut').map(q=>[q.a,q.r,q.hit])}));
  assert.equal(b.inkCounts.cut,1);
  // The intervening reserve is produced by the real director, never pushed
  // directly into enemies. A controlled hit removes one of the original pair.
  guard.hp=1;aim(j,'light',direction(s.p,guard),1);
  until(j,()=>s.enemies.some(e=>e.model==='Kite'),{},150);
  const e=s.enemies.find(e=>e.model==='Kite');
  assert.ok(e.gather>.18&&b.inkSet.arrivals>=1);
  // Isolate the new stock under a raised wing. This is an arranged checkpoint,
  // not a claim about a flawless natural route or a physical controller.
  const north=PI/2;
  Object.assign(e,ahead(ink,north,2.68),{gather:0,paperGrounded:0,windCD:20,stun:3.3,z:1.21});
  Object.assign(s.p,ahead(ink,-north,1.62),{a:north});
  const stable=inkResidue(s);
  assert.ok(stable);
  j.press('heavy',north,'look');run(j,3,{heavy:true,aim:north,intent:'look'});run(j,77,{aim:north,intent:'look'});
  assert.ok(inkResidue(s));
  Object.assign(s.p,ahead(ink,-north,1.45),{a:north});
  Object.assign(e,ahead(ink,north,2.72),{hp:e.maxHp,poise:e.maxPoise,gather:0,windCD:9,kx:0,ky:0,stun:2.1,stagger:0});
  capture(s,'Washbank-ready-to-borrow');
  aim(j,'heavy',north,83);
  assert.equal(b.inkArt.used,1,JSON.stringify({b:b.inkArt,p:s.p,e,where:s.id,t:b.timer}));assert.equal(b.inkArt.grounded,1);
  assert.equal(inkResidue(s),null);
  assert.ok(e.paperGrounded>b.timer&&e.z<.3&&e.hp>0);
  capture(s,'Washbank-borrow');
});

test('Album: the print locks to the old footprint, leaves a stamp on a genuine miss and falls quiet behind the cue',()=>{
  const {j}=route('Album-start'),s=j.s,b=s.fight;
  steady(s,[0,4.7]);
  const [stamp,left,right]=s.enemies;
  spot(s,stamp,0,-3.48);spot(s,left,-4.5,-.41);spot(s,right,4.5,-.41);
  until(j,()=>fanCue(s)?.locked);
  const before=fanCue(s),print={x:before.point.x,y:before.point.y};
  assert.equal(movement(s),'washPaperCue');
  assert.ok(parts.washPaperCue.paperQuill<.08);
  assert.equal(before.wings.length,2);capture(s,'Album-print');
  run(j,55,{x:1});assert.ok(dist(s.p,print)>2.3);
  until(j,()=>b.strokes?.some(z=>z.fanPrint));
  const mark=b.strokes.find(z=>z.fanPrint);
  assert.deepEqual([mark.x,mark.y],[print.x,print.y]);
  assert.ok(!touched(mark,s.p));
  until(j,()=>inkResidue(s)?.kind==='stamp');
  assert.equal(b.inkSet.flaps,1);
  assert.equal(b.inkSet.arrivals,0,'at capacity, no fourth actor clips into the fight');
  assert.ok(validCheckpoint(checkpoint(s)));
  const fault=structuredClone(s);fault.enemies[0].paperRole=2;
  assert.equal(validCheckpoint(checkpoint(fault)),false);
});

test('the first ink defeat keeps a usable checkpoint and the original skippable scene only plays once',()=>{
  const v=route('returnedBench',{prepareReturn:true,retries:1,lose:'Landscape',
    snap:['Landscape-intro','Landscape-retry','returnedBench']});
  const attempts=v.bouts.filter(q=>q.id==='Landscape');
  assert.equal(attempts.length,2);
  assert.equal(attempts[0].won,false);assert.equal(attempts[1].won,true);
  assert.equal(v.images.filter(q=>q[0]==='Landscape-intro').length,1);
  assert.ok(v.images.every(([,q])=>validCheckpoint(q)));
  assert.equal(v.j.s.tide.arc.inkFerry,undefined,'unearned boat is never granted for simply winning');
});
test('Landscape: the film lines and skip both run; charged ink creates a physical safe strip and a real return trip',()=>{
  const normal=route('Landscape-intro'),j=normal.j;
  assert.equal(j.s.cut?.name,'inkPrologue');
  const s=j.s;capture(s,'Landscape-intro');
  j.press('skip');
  assert.equal(s.fight?.key,'undertowLandscape');
  assert.ok(s.fight.brushFerry);
  steady(s,[0,0]);
  s.fight.special=99;
  const e=s.enemies[0];spot(s,e,4.8,-4.2,{stun:14});
  const b=s.fight,z=lane(s,e,'ink',local(s.id,[2.09,-6]),PI/2,13,1.19,2.46,4.34,20,{margin:1.38,aperture:.81,brush:0});
  run(j,106);
  aim(j,'light',0,1);
  assert.equal(inkResidue(s)?.kind,'bridge');capture(s,'Landscape-wet');
  aim(j,'heavy',0,66);
  assert.equal(b.inkArt.used,1);assert.ok(z.bridgeAt!=null);
  const x=z.bridgeAt,m=ahead(ahead(z,z.a,x),z.a+PI/2,profile(z,x).c);
  assert.ok(!touched(z,m));assert.ok(touched(z,ahead(m,z.a,2.25)));
  const west=ahead(m,z.a+PI/2,1.378);assert.ok(clear(west,.55,s.id));
  Object.assign(s.p,west,{blink:0});capture(s,'Landscape-crossing');
  until(j,()=>b.inkArt.crossed,{x:1},190);
  assert.ok(validCheckpoint(checkpoint(s)));capture(s,'Landscape-bridge');
  // Body damage/win settlement are the full game. Only shorten the remaining
  // boss life here so this isolated geometry trial doesn't replay all phases.
  e.hp=1;spot(s,e,4.65,profile(z,x).c,{stun:2,phase:2,phaseTime:0,transform:false});
  aim(j,'light',direction(s.p,e),1);
  if(s.fight){
    Object.assign(e,ahead(s.p,0,1.85),{stun:4,hp:1});
    aim(j,'light',0,1);
  }
  until(j,()=>!s.fight,{},180);
  assert.equal(s.tide.arc.inkFerry,true);
  const boat=inkLanding(s);assert.ok(boat&&clear(boat,.6,s.id));
  if(s.panel)j.press('accept');
  Object.assign(s.p,boat);
  assert.equal(deepSignal(s)?.id,'inkboat');capture(s,'Landscape-boat');
  j.press('interact');assert.equal(s.id,'Sounding');
  assert.ok(validCheckpoint(checkpoint(s)));
});
