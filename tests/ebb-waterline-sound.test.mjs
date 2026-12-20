import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {STEP} from '../src/game/journey.js';
import {driftBeacon} from '../src/game/ebb/drift-guide.js';
import {waterlineBed,waterlineNote,waterlineTread} from '../src/game/ebb/waterline-sound.js';
import {passageAcoustics} from '../src/game/tide/acoustic-space.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {dist,direction,cos,sin} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {airlockInputs} from './airlock-float-replay.mjs';
import {audition,meter} from './ebb-waterline-audition.mjs';

const fixture=name=>JSON.parse(readFileSync(new URL('./'+name+'.json',import.meta.url),'utf8'));
const near=(a,b,epsilon=.0001)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
function start(cp){
 const j=new Crossing(214,cp,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
function play(j,tape,m,opts){
 let frame=0;
 for(const row of tape){
  if(typeof row==='string'){j.press(row);continue;}
  const [n,x,y,k]=row;
  for(let i=0;i<n;i++){
   j.step({x,y,light:!!(k&1),heavy:!!(k&2),guard:!!(k&4)});
   m.sync(j.s,++frame*STEP,opts);
  }
 }
 return frame*STEP;
}
const audible=m=>m.notes.filter(q=>['peg','hearth','ember','grate'].includes(q.clip));

test('a loaded hot grate stays quiet through pause, and breaking the real pin returns heat to the former grate once',()=>{
 const cp=fixture('ebb-ice-clasp75-fixture');
 const j=start(cp.ready),m=meter();
 m.sync(j.s,0);j.press('pause');m.sync(j.s,0);
 assert.equal(j.s.panel?.type,'pause');
 j.press('pause');m.sync(j.s,0);
 assert.deepEqual(audible(m),[]);
 const t=play(j,cp.anchor.tape,m);
 m.sync(j.s,t+.2);m.sync(j.s,t+.8);
 const [pin,wood,steam]=audible(m);
 assert.deepEqual(audible(m).map(q=>q.clip),['peg','hearth','ember']);
 assert.equal(wood.step,2);assert.ok(wood.thawed&&wood.pan>.5);
 near(wood.target,318.2);near(wood.at-pin.at,.077);
 near(steam.pan,wood.pan);near(steam.at-wood.at,.031);
 assert.equal(j.s.p.hp,61);
 const muted=meter(),other=start(cp.ready);
 muted.c.muted=true;muted.sync(other.s,0);
 const end=play(other,cp.anchor.tape,muted);
 muted.c.muted=false;muted.sync(other.s,end+.2);
 assert.deepEqual(audible(muted),[]);
});

test('one real change of grate seats both jaws on the same side without borrowing the pin or muting the score when effects are off',()=>{
 const cp=fixture('ebb-ice-clasp75-fixture');
 for(const sound of [100,0]){
  const j=start(cp.preview),m=meter(),opts={music:86,sound};
  m.sync(j.s,0,opts);
  const t=play(j,cp.relay,m,opts);
  m.sync(j.s,t+.5,{music:86,sound:100});
  const cues=audible(m);
  assert.deepEqual(cues.map(q=>q.clip),sound?['hearth','ember','grate']:[]);
  if(!sound){assert.deepEqual(m.grate,[]);continue;}
  const [knock,,seat]=cues;
  assert.equal(knock.step,2);
  near(seat.pan,knock.pan);near(seat.at-knock.at,.117);
  assert.ok(seat.speed<knock.speed&&seat.gain<knock.gain*.65);
  assert.equal(m.grate.length,2);
  const [low,high]=m.grate;
  assert.ok(low.value>.7&&low.value<.8&&low.at<knock.at);
  assert.ok(high.value===1&&high.at>seat.at&&high.at-low.at<.24);
 }
});

test('sealing the socket actually stops the local hiss at unchanged listener coordinates',()=>{
 const r=airlockInputs([1,0,3,0,1]),before=r.iFrames.move4.state,after=r.rest;
 near(dist(before.p,after.p),0);
 const leak=waterlineBed(before);
 assert.equal(leak.place,'leak');assert.ok(leak.pan<0);
 assert.equal(waterlineBed(after),null);
 assert.ok(leak.water>passageAcoustics(after).water);
 const m=meter();m.sync(before,0);m.sync(after,.78);
 assert.ok(m.beds[0].pan<0);near(m.beds.at(-1).pan,0);
 m.sync(after,.8,{music:86,sound:0});assert.equal(m.beds.at(-1).wet,0);
});

test('one estuary loop survives a crest, using only the ambience bus filter and pan',async()=>{
 const {c,sync}=meter(),j=start(fixture('ebb-drift-crest73'));
 const starts=[],effect=c.ctx.createBufferSource;
 c.bank=async key=>key==='estuary'?{duration:24.037}:null;
 c.ctx.createBufferSource=()=>({
  start(){starts.push(this);},
  connect(node){this.node=node;}
 });
 c.air();
 await Promise.resolve();
 c.ctx.createBufferSource=effect;
 sync(j.s,0);
 for(let i=0;i<148;i++)j.step({});
 sync(j.s,148*STEP);
 assert.equal(starts.length,1);
 const [src]=starts;
 assert.ok(src.loop);near(src.loopEnd,24);
 assert.equal(src.node.frequency,c.wind);
 assert.equal(src.node.next.pan,c.flowPan);
 assert.equal(src.node.next.next,c.atmos);
 near(c.atmos.gain.value,.057);near(c.wind.value,1625);
});

test('the same rolling crest changes footing as the player climbs, without making a late low deck safe',()=>{
 for(const late of [false,true]){
  const j=start(fixture('ebb-drift-crest73')),s=j.s;
  if(late)for(let i=0;i<126;i++)j.step({});
  const q=s.fight.drift,hp=s.p.hp,n=q.steps,goal=driftBeacon(s)?.z;
  assert.equal(!!goal,!late);
  const surfaces=new Set([waterlineTread(s)]);
  for(let i=0;i<198&&q.steps===n;i++){
   const a=goal?direction(s.p,goal):0;
   j.step(goal&&dist(s.p,goal)>.018?{x:cos(a),y:sin(a)}:{});
   surfaces.add(waterlineTread(s));
  }
  assert.equal(q.steps,n+1);
  assert.deepEqual([...surfaces],late?['wet']:['wet','pine','tiles']);
  assert.equal(hp-s.p.hp,late?23:0);
 }
});

test('the timber tow bed yields to icy shoulders and an unopened roof cannot override the public boardwalk',()=>{
 for(const [offset,ground] of [[0,'pine'],[1.72,'ice'],[-1.72,'ice']]){
  const p={x:291.692,y:99.321+offset,floor:.6};
  p.floor=gradeSupport(p,.052,p.floor).floor;
  assert.equal(waterlineTread({run:true,id:'Muzzle',p}),ground);
 }
 const p={x:335.39,y:161.39,floor:0,openRoutes:0};
 const s={run:true,id:'Crystal',p};
 assert.equal(waterlineTread(s),'pine');
 Object.assign(p,{x:331.05,y:151.94});
 assert.equal(waterlineTread(s),null);
 p.openRoutes=crossings.RoofLanding.gate;
 assert.equal(waterlineTread(s),'tiles');
 const ordinary={clip:'foot0',vol:.3,pitch:1,pan:0,delay:0};
 for(const id of ['Haven','Gills','Steps'])assert.equal(waterlineNote({...s,id},ordinary),ordinary);
});

const local={skip:!process.env.EAVES_FIXTURE};
const period=(a,start,end,items=a.notes)=>items.filter(q=>q.at>=a.times[start]&&q.at<=a.times[end]);
const materials=(a,start,end)=>period(a,start,end).map(n=>n.ground).filter(Boolean)
 .filter((g,i,q)=>g!==q[i-1]);
test('normal salt-cut round trip screens wind progressively and follows each actual refuge, never its dashed preview',local,()=>{
 const a=audition('ice');
 for(const [start,end] of [['leave','arrival'],['threshold','head']]){
  const beds=period(a,start,end,a.beds);
  assert.ok(beds.length>=32);
  assert.ok(beds.every(q=>q.track==='ropeWay'&&q.place!=='water'));
  assert.ok(beds.some(q=>q.cutoff<4100&&q.pan>.2));
  for(const k of [0,-1]){
   const b=beds.at(k);
   near(b.wet,.095);near(b.cutoff,6855);near(b.pan,0);
  }
  for(let i=1;i<beds.length;i++){
   near(beds[i].wet,beds[i-1].wet,.0071);
   near(beds[i].cutoff,beds[i-1].cutoff,289);
  }
 }
 const wood=a.notes.filter(n=>n.clip==='hearth'),steam=a.notes.filter(n=>n.clip==='ember');
 const seats=a.notes.filter(n=>n.clip==='grate');
 assert.deepEqual(wood.map(q=>q.step),[0,1,2,1,2]);
 assert.equal(new Set(wood.map(n=>n.id)).size,wood.length);
 assert.equal(steam.length,wood.length);
 assert.equal(seats.length,4);
 assert.equal(a.grate.length,seats.length*2);
 for(const [k,n] of wood.entries()){
  const breath=steam[k];
  assert.ok(!n.thawed&&n.after>=0&&n.after<.025);
  assert.ok((n.target-n.x)*n.pan>0);
  near(breath.pan,n.pan);near(breath.at-n.at,.031);
  assert.ok(breath.rise>.04&&breath.release>.3&&breath.take/breath.speed<.51);
  if(n.step){
   const second=seats[k-1];
   near(second.at-n.at,n.step===2?.117:.082);
   near(second.pan,n.pan);
  }
  if(n.step===2){
   const bell=a.notes.find(b=>b.clip==='bell'&&b.at<n.at&&n.at-b.at<.7);
   assert.ok(bell&&bell.at+bell.take/bell.speed<n.at);
  }
 }
 assert.ok(wood[2].pan<-.5&&wood[4].pan>.45);
});

test('a real shore walk changes six contacts and a still deck calls the safe side, then falls quiet before impact',local,()=>{
 const a=audition('water');
 assert.deepEqual(materials(a,'shore','end'),['pine','snow','pine','wet','pine']);
 assert.deepEqual(materials(a,'trial','sling'),['wet','stone','wet','stone','pine']);
 assert.deepEqual(materials(a,'sling','DriftDeck-arrive'),['pine','tiles','pine']);
 const steps=a.notes.filter(n=>n.ground);
 assert.deepEqual([...new Set(steps.map(n=>n.ground))].sort(),['ice','pine','snow','stone','tiles','wet']);
 assert.ok(steps.every(q=>q.hz>0&&q.release>0&&q.take/q.speed<.32));
 assert.ok(steps.filter(n=>n.ground==='wet').every(n=>n.bank==='ironwork'));
 const calls=period(a,'DriftDeck-start','DriftDeck-won').filter(n=>n.target!=null);
 assert.deepEqual(calls.map(n=>n.clip),['hatch','hatch','keel','keel','keel']);
 assert.deepEqual(calls.map(n=>Math.sign(n.pan)),[-1,1,-1,1,0]);
 for(const n of calls){
  assert.equal(Math.sign(n.target-n.x),Math.sign(n.pan));
  assert.ok(n.release>=.17&&n.take/n.speed<.61);
 }
 const beds=period(a,'DriftDeck-start','DriftDeck-won',a.beds);
 assert.ok(beds.length>1&&beds.every(b=>b.wet>0));
});

test('releasing all ropes cancels flood calls and the returning player crosses the same roof seam in reverse',local,()=>{
 const a=audition('roof');
 assert.equal(a.notes.filter(n=>n.clip==='keel'&&n.target!=null).length,0);
 assert.deepEqual(materials(a,'open0','openInside'),['pine','tiles','pine']);
 assert.deepEqual(materials(a,'return0','returnInside'),['pine','tiles','pine']);
});
