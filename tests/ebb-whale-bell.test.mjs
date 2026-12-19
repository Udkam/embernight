import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,dist,direction,wrap,PI} from '../src/game/land.js';
import {patterns} from '../src/game/catalog.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {ramWake,paintRamWake,whaleSplash} from '../src/game/ebb/whale-wake.js';
import {reedVibration,paintReedVibration} from '../src/game/ebb/carillon-echo.js';
import {reedHands} from '../src/game/ebb/carillon-motion.js';
import {reedFront} from '../src/game/ebb/carillon-reeds.js';
import {paintBossVerb} from '../src/game/ebb/boss-verb-set.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {whaleBellReplay} from './ebb-whale-bell-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

let show,named,point,bounds;
test.before(async()=>{({show,named,point,bounds}=await actorStage());});
const step=(j,n,input={})=>{for(let k=0;k<n;k++)j.step(input);};
function untilMark(j,z,t){
 for(let n=0;n<240&&z.t<t;n++)j.step({});
 assert.ok(z.t>=t&&z.t<z.life,z.kind+' must reach its own beat');
}
const boss=s=>s.enemies.find(e=>e.boss);
const enter={x:-.5,y:-Math.sqrt(.75)};
const toward=(p,q)=>{
 const d=dist(p,q);
 return d>.19?{x:(q.x-p.x)/d,y:(q.y-p.y)/d}:{};
};
const span=(p,q)=>Math.hypot(dist(p,q),p.z-q.z);
const angle=(e,tip)=>Math.abs(wrap(direction(e,tip)-e.attack.a));
const wake=(s,reduced=false,lamps=[],windups=[])=>{
 const lines=[],spray=[];
 paintRamWake(s,{base(){},ribbon(...r){spray.push(r);}},(...args)=>lines.push(args),reduced,lamps,windups);
 return {lines,spray};
};
const mallet=i=>point('CarillonArm'+(i>0?'R':'L'),i*.928,.761,.686);
const fin=i=>point('BrassWhaleArm'+(i>0?'R':'L'),i*1.336,-.237,-.612);
const lit=s=>named(boss(s).model+'Body').material.uniforms;

test('the pressure-80 bank can lock a zero-length ram: a real last-step graze still hurts once and consumes the nose tell',()=>{
 for(const mode of ['hold','walk','late guard']){
  const j=whaleBellReplay('oldStop'),s=j.s,e=boss(s),a=e.attack,health=s.p.hp,guards=s.stats.guards;
  assert.equal(a.reach,0);
  const r=patterns.baleen.width+s.p.r*.891;
  assert.ok(dist(e,s.p)>r);
  for(const reduced of [false,true]){
   const {lines}=wake(s,reduced);
   assert.ok(lines.length>20);
   for(const [p,q] of lines)for(const v of [p,q])assert.ok(Math.abs(dist(v,e)-r)<1e-6);
  }
  const input=mode==='hold'?{}:enter;
  step(j,81,input);
  assert.equal(a.stage,'live');
  assert.ok(ramWake(s)&&dist(e,s.p)>r);
  const {tip}=show(s).windups.find(v=>v.e===e);
  assert.ok(span(tip,point('BrassWhaleBody',0,0,1.511))<.001&&angle(e,tip)<.01);
  if(mode==='late guard')j.press('guard');
  step(j,2,input);
  if(mode==='hold'){
   assert.ok(!a.contact&&ramWake(s));assert.equal(s.p.hp,health);
  }else{
   assert.ok(a.contact&&dist(e,s.p)<=r);assert.equal(s.p.hp,health-26);
   assert.equal(s.stats.guards,guards);assert.equal(wake(s).lines.length,0);
   assert.ok(!show(s).windups.some(v=>v.e===e));assert.equal(lit(s).wick.value.w,0);
  }
  step(j,17,input);
  assert.equal(a.stage,'recover');assert.equal(ramWake(s),undefined);
  assert.equal(s.p.hp,health-(mode==='hold'?0:26));
 }
});

test('a full ram leaves the spent wake behind and the wall-truncated hull stops at its own locked end',()=>{
 for(const tag of ['oldFull','oldClipped']){
  const j=whaleBellReplay(tag),s=j.s,e=boss(s),a=e.attack,base=ramWake(s),hp=s.p.hp;
  assert.equal(a.reach===patterns.baleen.reach,tag==='oldFull');
  assert.ok(base.reach>6);
  const angle=tag==='oldFull'?PI*26/36:PI*33/36;
  const input={x:Math.cos(angle),y:Math.sin(angle)};
  step(j,97,input);
  const next=ramWake(s);
  assert.ok(next&&next.reach<base.reach-1.2&&dist(base.end,next.end)<.001);
  assert.ok(dist(next.start,e)<.001);
  for(let n=0;n<112&&a.stage!=='recover';n++)j.step(input);
  assert.equal(a.stage,'recover');assert.ok(dist(e,base.end)<.001);
  assert.equal(s.p.hp,hp);
  const marks=s.fight.strokes.filter(z=>z.kind==='foam');
  assert.equal(marks.length,2);
  for(const z of marks)assert.ok(dist(z,base.end)<.001&&Math.abs(Math.cos(z.a-a.a))<.001);
 }
});

test('the two working gills belong to their respective foam lanes and either side really costs 14',()=>{
 for(const sign of [-1,0,1]){
  const j=whaleBellReplay('oldStop',85),s=j.s,e=boss(s),a=e.attack,hp=s.p.hp;
  const lanes=s.fight.strokes.filter(z=>z.kind==='foam');
  const target=lanes.find(z=>sign*wrap(z.a-a.a)>0);
  const goal=target&&ahead(target,target.a,3.7);
  for(let n=0;n<138;n++){
   j.step(goal?toward(s.p,goal):{});
   if(n===85){
    const {lamps}=show(s),ports=lamps.filter(p=>p.whaleOutlet);
    assert.equal(ports.length,2);
    for(const z of lanes){
     const q=ports.find(p=>p.whaleOutlet===z.id);
     assert.ok(q&&Math.cos(direction(e,q)-z.a)>.91);
    }
    assert.equal(lit(s).wick.value.w,0);
    assert.equal(wake(s,false,lamps).lines.length,0);
    assert.ok(wake(s,true,lamps).spray.length>0);
   }
  }
  assert.equal(s.p.hp,hp-(sign?14:0));
  assert.deepEqual(lanes.filter(z=>z.hit),sign?[target]:[]);
 }
});

test('the raised nine-shot fan and low locked crosswash have different silhouettes before either can fire',()=>{
 const fan=whaleBellReplay('fan'),wash=whaleBellReplay('wash');
 const width=()=>dist(fin(-1),fin(1));
 const nose=()=>point('BrassWhaleBody',0,0,1.511);
 const shapes=(s,reduced)=>{
  show(s,reduced,reduced?390/844:16/9);
  assert.ok(bounds('BrassWhaleBody').bottom>0);
  assert.ok(angle(boss(s),nose())<.01);
  return {width:width(),height:nose().z,red:lit(s).tang.value.w<0};
 };
 assert.equal(boss(fan.s).hp,boss(wash.s).hp);
 assert.equal(fan.s.fight.timer,wash.s.fight.timer);
 for(const count of [54,39,30]){
  step(fan,count);step(wash,count);
  for(const reduced of [false,true]){
   const high=shapes(fan.s,reduced),low=shapes(wash.s,reduced);
   assert.ok(low.red&&!high.red);
   assert.ok(high.width>low.width+2&&high.height>low.height+.51);
  }
 }
 for(const [j,wall] of [[fan,false],[wash,true]]){
  const s=j.s,e=boss(s),a=e.attack;
  assert.equal(a.id,'bubbles');assert.equal(a.stage,'wind');
  step(j,23);assert.equal(a.stage,'live');
  const shots=s.shots.filter(q=>q.owner===e.id);
  const waves=s.fight.strokes.filter(z=>z.owner===e.id&&z.kind==='whaleCrosswash'&&z.verbThrown);
  assert.equal(waves.length,wall?1:0);
  assert.equal(shots.length,wall?0:9);
  if(wall)assert.equal(waves[0].verbBeat,a.verbBeat);
  else shots.forEach((q,k)=>assert.ok(Math.abs(wrap(q.a-a.a)-(k-4)*patterns.bubbles.angle)<.001));
  step(j,32);assert.equal(a.stage,'recover');
  show(s,true);assert.equal(width()>6,wall);
 }
});

test('sidesteps clear the wall on both sides, but the same inputs cross pellets when the current pulls across the fan',()=>{
 for(const tag of ['fan','wash'])for(const side of [-1,0,1]){
  const j=whaleBellReplay(tag),s=j.s,e=boss(s),hp=s.p.hp;
  const a=e.attack.a+PI*side*.5,start={x:s.p.x,y:s.p.y};
  step(j,44,side?{x:Math.cos(a),y:Math.sin(a)}:{});
  step(j,226);
  if(tag==='wash')assert.equal(s.p.hp,hp-(side?0:15));
  else{
   assert.equal(s.p.hp,hp-(side?13:0));
   // Releasing the stick is not a safe centre line. The flux moves
   // this particular player into a gap, even with no movement input.
   if(!side)assert.ok(dist(start,s.p)>2);
  }
 }
});

test('shelter can break the wind through poise, leaving only the later salt ring and no fabricated gill jets',()=>{
 const j=whaleBellReplay('clipped'),s=j.s,e=boss(s),hp=s.p.hp;
 const jet=s.fight.strokes.find(q=>q.shape==='lee');
 assert.ok(ramWake(s)&&!jet.rested);
 untilMark(j,jet,jet.wind);
 assert.ok(jet.rested&&s.fight.verse.lift&&e.stagger&&!e.attack);
 assert.ok(!ramWake(s)&&!show(s).lamps.some(p=>p.whaleOutlet));
 step(j,31);
 assert.equal(s.p.hp,hp);
 assert.ok(s.fight.strokes.some(z=>z.kind==='brine'&&z.t<z.wind));
 assert.ok(!s.fight.strokes.some(z=>z.kind==='foam'));
});

test('a gold fin and a gold mallet lead the actual sweeps, lose heat on contact and recoil after a real guard',()=>{
 for(const [tag,tip,cost] of [['oldRudder',fin,21],['tuneHarp',mallet,18]]){
  for(const guard of [false,true]){
   const j=whaleBellReplay(tag),s=j.s,e=boss(s),hp=s.p.hp,guards=s.stats.guards;
   const w=show(s,true).windups.find(q=>q.e===e);
   assert.ok(w.cue&&span(w.tip,tip(e.flank))<.001);
   step(j,14);if(guard)j.press('guard');
   step(j,26);show(s);
   assert.equal(s.stats.guards,guards+Number(guard));assert.equal(s.p.hp,hp-(guard?0:cost));
   assert.ok(guard?!e.attack&&e.stun:e.attack?.contact);
   assert.equal(lit(s).wick.value.w,0);
  }
 }
});

test('the actual paired reeds turn the instrument toward the seat, then exchange hands during recovery',()=>{
 // Which approach puts the seat behind the musician varies with the first
 // act. Exercise both real approaches and the original archived turn.
 let largestTurn=0;
 for(const tag of ['ensemble','reed',...(process.env.EAVES_FIXTURE?['oldReed']:[])]){
  const j=whaleBellReplay(tag),s=j.s,e=boss(s),a=e.attack;
  const turn=Math.abs(wrap(a.a-e.a));
  if(tag==='oldReed')assert.ok(turn>1.72);
  else largestTurn=Math.max(largestTurn,turn);
  const first=reedHands(s,e).first,answer=reedHands(s,e).answer;
  assert.ok(first&&answer&&!reedVibration(s,answer));
  assert.ok(angle(e,first)<.001,'the locked target must be the actual sounding seat');
  const clock=checkpoint(s);
  step(j,68);
  const before=checkpoint(s);show(s);
  const after=checkpoint(s);
  assert.ok(validCheckpoint(before)&&validCheckpoint(after));
  assert.deepEqual(after.state,before.state,'acting must not rotate simulation data');
  assert.ok(angle(e,point('CarillonBody',0,0,.581))<.01);
  assert.ok(dist(reedVibration(s,first).base,first)<.001);
  const raised=mallet(e.flank);
  untilMark(j,first,first.wind+.014);
  show(s);assert.ok(raised.z>mallet(e.flank).z+1.33&&angle(e,mallet(e.flank))<.035);
  untilMark(j,answer,answer.wind-.155);
  assert.equal(a.stage,'recover');assert.ok(!reedHands(s,e).first);
  const pulse=reedVibration(s,answer);
  assert.ok(pulse.back&&dist(pulse.base,ahead(answer,answer.a,answer.reach))<.001);
  assert.ok(Math.cos(pulse.a-answer.a)<-.99);
  const now=checkpoint(s);assert.ok(validCheckpoint(now)&&validCheckpoint(clock));
  for(const state of [s,replayTheater(now).s]){
   const env=show(state,true,390/844);
   assert.ok(!env.windups.some(v=>v.e.id===e.id));
   const second=mallet(-e.flank);
   assert.ok(env.lamps.some(p=>p.wick&&span(p,second)<.001));
   assert.ok(lit(state).wick.value.w>.5&&angle(e,second)<.034);
   const sparks=[];
   paintReedVibration(state,{base(){}},(...r)=>sparks.push(r),true);
   assert.ok(sparks.length>=2&&sparks.every(([v])=>dist(v,pulse.base)<answer.r));
  }
  const low=mallet(-e.flank).z;
  untilMark(j,answer,answer.wind+.172);
  show(s);assert.ok(mallet(-e.flank).z>low+1.24);
  assert.ok(!reedVibration(s,answer));
 }
 assert.ok(largestTurn>1.72,'a fresh run must exercise a turn beyond a quarter circle');
});

test('returning early after a clean sidestep takes the second beat alone, waiting outside saves both',{skip:!process.env.EAVES_FIXTURE},()=>{
 for(const turn of [173,228]){
  const j=whaleBellReplay('oldReed'),s=j.s,e=boss(s),hp=s.p.hp;
  const {first,answer}=reedHands(s,e),start={x:s.p.x,y:s.p.y},stepOut=ahead(start,first.a+PI*.5,3.83);
  for(let n=0;n<311;n++)j.step(toward(s.p,n<turn?stepOut:start));
  assert.equal(first.hit,false);assert.equal(answer.hit,turn===173);
  assert.equal(s.p.hp,hp-(turn===173?13:0));
  show(s);assert.equal(lit(s).wick.value.w,0);
 }
});

test('locked launch, loss of poise and parry recover without a flipper or mallet jumping through the floor',()=>{
 for(const [tag,before,count,tip,guard] of [
  ['oldStop',65,39,fin],['clipped',36,51,fin],['oldRudder',14,80,fin,true],
  ['tuneHarp',14,204,mallet,true],['tuneStrike',20,68,mallet],['ensemble',98,69,mallet]
 ]){
  const j=whaleBellReplay(tag,before),s=j.s,e=boss(s);
  if(guard)j.press('guard');
  let previous;
  for(let n=0;n<count;n++){
   show(s);
   const h=bounds(e.model+'Body'),points=[tip(-1),tip(1)];
   assert.ok(h.bottom>-.035&&h.top<5,tag+' '+n+' '+h.bottom);
   if(previous)for(let i=0;i<2;i++)assert.ok(span(previous[i],points[i])<.9,tag+' '+n);
   previous=points;
   j.step({});
  }
 }
});

test('the intake ends at the hot grill, the blocked nose dips on impact and its two low splashes outlive that single tick',()=>{
 for(const reduced of [false,true]){
  const j=whaleBellReplay('oldStop',68),s=j.s,e=boss(s);
  const nose=()=>point('BrassWhaleBody',0,0,1.511);
  const env=show(s,reduced),high=nose();
  const intake=wake(s,reduced,env.lamps,env.windups).spray;
  assert.ok(intake.some(strip=>strip.some(([x,y,z])=>span({x,y,z},high)<.25)));
  for(const tick of [13,5,10]){
   step(j,tick);show(s,reduced);
   if(tick===13)assert.ok(high.z-nose().z>(reduced?.185:.345));
   const spray=wake(s,reduced).spray.flat();
   assert.ok(spray.length&&spray.every(([x,y,z])=>z>=0&&z<1.04));
   for(const i of [-1,1])assert.ok(spray.some(([x,y])=>i*Math.sin(direction(e,{x,y})-e.attack.a)>.27));
  }
 }
});

test('only an enemy fin cut in the shipyard makes the low divided wake, and a parry leaves the player arc untouched',()=>{
 const j=whaleBellReplay('oldRudder',30),s=j.s,f=s.fx.find(q=>q.enemy&&q.kind==='cut');
 const strips=[],trace={base(){},ribbon(...args){strips.push(args);}};
 assert.ok(f&&whaleSplash(s,f,trace,trace,false));
 const all=strips.flat();
 assert.ok(all.length>20&&all.every(([x,y,z])=>z<.62&&dist(f,{x,y})<=f.r));
 for(const i of [-1,1])assert.ok(all.some(([x,y])=>i*wrap(direction(f,{x,y})-f.a)>1));
 assert.equal(whaleSplash(s,{...f,enemy:false},trace,trace,true),false);
 assert.equal(whaleSplash({...s,id:'Bells'},f,trace,trace,true),false);
 assert.equal(whaleSplash(s,{...f,r:patterns.tuneHarp.reach},trace,trace,true),false);
 const parry=whaleBellReplay('oldRudder',14);parry.press('guard');step(parry,16);
 strips.length=0;
 assert.equal(whaleSplash(parry.s,f,trace,trace,true),true);
 assert.equal(strips.length,0);
});

test('the cold cut follows only the thrown returning front, even when the player steps back into its path',{skip:!process.env.EAVES_FIXTURE},()=>{
 const j=whaleBellReplay('oldReed'),s=j.s,e=boss(s);
 const {first,answer}=reedHands(s,e),origin={x:s.p.x,y:s.p.y},dest=ahead(origin,first.a+PI*.5,3.83);
 const draw=()=>{
  const strips=[],env=show(s,true);
  paintReedVibration(s,{base(){},ribbon(...r){strips.push(r);}},()=>{},true,env.lamps);
  return strips;
 };
 for(let n=0;n<254;n++){
  j.step(toward(s.p,n<173?dest:origin));
  if(n===123)assert.equal(draw().length,0);
  if(n===221||n===228){
   const edge=draw()[0],lo=reedFront(answer)[0];
   assert.ok(edge&&!first.hit&&!answer.hit&&answer.verbThrown);
   for(const [x,y,,c] of [edge[0],edge[2]]){
    const u=(x-answer.x)*Math.cos(answer.a)+(y-answer.y)*Math.sin(answer.a);
    assert.ok(Math.abs(u-lo)<.001&&c[2]>c[0]);
   }
  }
 }
 assert.ok(answer.hit&&!first.hit);
 assert.equal(draw().length,0);
});

test('the enamel and instrument pipework remain darker than the working grille and mallets on the shipped meshes',()=>{
 const lightBand=(name,region)=>{
  const {color,position,uv}=named(name).geometry.attributes;
  const samples=[];
  for(let i=0;i<color.count;i++){
   if(region&&!region(position.getX(i),position.getY(i),position.getZ(i)))continue;
   samples.push([color.getX(i),color.getY(i),color.getZ(i),1-uv.getY(i)]);
  }
  assert.ok(samples.length>20,name);
  return samples;
 };
 show(whaleBellReplay('oldStop',64).s);
 const mouth=lightBand('BrassWhaleBody',(x,y,z)=>z>1.48&&Math.abs(y)<.215),
  hull=lightBand('BrassWhaleBody',(x,y,z)=>z<1.1);
 assert.ok(mouth.some(([r,g,b,glow])=>r>.89&&g>.43&&g>b&&glow>.24));
 assert.ok(hull.every(([r,g,b,glow])=>r<.4&&g<.36&&b<.32&&glow<.16));
 show(whaleBellReplay('ensemble',62).s);
 for(const arm of ['L','R']){
  const mallet=lightBand('CarillonArm'+arm,(x,y,z)=>Math.abs(x)>.85&&y>.7&&z>.57);
  const pipes=lightBand('CarillonWing'+arm);
  assert.ok(mallet.some(([r,g,b,glow])=>r>.62&&r>g&&g>b&&glow>.04));
  assert.ok(pipes.every(([r,g,b,glow])=>r<.39&&g<.29&&b<.23&&glow<.08));
 }
});

test('the floor prints a translucent single leading edge out, a double edge back, and no active edge after the actual hit',{skip:!process.env.EAVES_FIXTURE},()=>{
 const j=whaleBellReplay('oldReed'),s=j.s,e=boss(s);
 const {first,answer}=reedHands(s,e);
 function print(z,reduced){
  // The seat's little beat marks use screen pixels. Only a full-width
  // stroke projected across the reed is a moving front.
  const edges=[],fills=[],scale=32;
  const d={circle(){},shape(poly,fill){if(fill)fills.push({poly:poly.map(([x,y])=>[x/scale,y/scale]),fill});},
   segment(x,y,u,v){if(Math.abs(v-y)>=z.r*1.99*scale)edges.push([x/scale,y/scale,u/scale,v/scale]);}};
  assert.ok(paintBossVerb(d,z,(u,v)=>[u*scale,v*scale],null,1,true,reduced));
  return {edges,fills};
 }
 untilMark(j,first,first.wind+.124);
 for(const reduced of [false,true]){
  const {edges,fills}=print(first,reduced);
  assert.equal(edges.length,1);assert.equal(fills.length,1);
  assert.equal(edges[0][0],reedFront(first)[1]);
  assert.ok(Number.parseInt(fills[0].fill.slice(-2),16)<=0x46);
 }
 untilMark(j,first,first.wind+.481);
 assert.equal(first.hit,true);
 assert.deepEqual(print(first,false),{edges:[],fills:[]});
 untilMark(j,answer,answer.wind+.097);
 for(const reduced of [false,true]){
  const {edges,fills}=print(answer,reduced),[a,b]=reedFront(answer);
  assert.equal(edges.length,2);assert.equal(fills.length,1);
  assert.equal(edges[0][0],a);assert.ok(edges[1][0]>a&&edges[1][0]<b);
  assert.ok(Number.parseInt(fills[0].fill.slice(-2),16)<=0x46);
  assert.deepEqual(fills[0].poly,[[a,-answer.r],[b,-answer.r],[b,answer.r],[a,answer.r]]);
 }
});
