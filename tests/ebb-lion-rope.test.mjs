import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {moves} from '../src/game/catalog.js';
import {ahead,direction,dist,local,clear,PI} from '../src/game/land.js';
import {inSwing} from '../src/game/contact.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {creeks,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {ropeCut,paintRopeKnot,paintRopeEnds} from '../src/game/ebb/rope-cut.js';
import {lionKnot,lionRail,lionRailReply} from '../src/game/ebb/lion-rail.js';
import {cutLionRope} from '../src/game/ebb/lion-rope.js';
import {passage} from './ebb-pilot.mjs';

const folder=process.env.EAVES_FIXTURE;
const skip=!folder;
function restore(cp){
 cp??=JSON.parse(readFileSync(resolve(folder,'182d-native-natural-pair.json'),'utf8'));
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,structuredClone(cp));
 j.resume();
 const s=j.s;
 if(s.panel?.type==='wake')j.press('accept');
 while(s.countdown)j.step({});
 const e=s.enemies.find(e=>e.model==='YearLion');
 const [first,next]=[1,2].map(step=>s.fight.strokes.find(z=>z.kind===lionRail&&z.verbStep===step));
 return {j,s,e,p:s.p,first,next};
}
function play(tick=154,{offset=1.54,turn=0,lock=false,held=false,until=232}={}){
 const result=restore(),{j,s,p,first,next}=result;
 const goal=ahead(p,direction(first,next),offset),closed=lionKnot(s,next);
 assert.ok(closed&&!closed.open);
 let broken=null,peg=0,slack=null;
 if(lock)j.press('lock');
 const ends=new Set();
 for(let n=0;n<until;n++){
  const dir=direction(p,goal),a=direction(p,closed.at)+turn;
  if(n===tick)j.press('light',a,'look');
  j.step(n<tick&&dist(p,goal)>.085?{x:Math.cos(dir),y:Math.sin(dir)}:
    n>=tick&&held?{aim:a,intent:'look',light:true}:{});
  while(s.notes.length){
   const note=s.notes.pop();
   if(note.clip==='peg'&&note.pitch===1.18)peg++;
  }
  for(const x of s.fx)if(x.ropeEnd){
   ends.add(x.serial);
   if(!broken){broken=checkpoint(s);slack=lionRailReply(s,result.e,true);}
  }
 }
 return {...result,broken,peg,slack,ends};
}

test('the unloading knot and lifted cloth both require a real forward light-chain contact',()=>{
 const s=new Crossing(214).s;
 s.id='LongWatch';
 const hand=key=>({key,beat:0,a:0});
 Object.assign(s.p,local(s.id,[0,0]));
 const at=ahead(s.p,0,1.63);
 for(const key of ['cut','draw','finish']){
  const g=hand(key);
  assert.ok(ropeCut(s,g,moves[key],at));
  assert.ok(!ropeCut(s,{...g,beat:1},moves[key],at));
  assert.ok(!ropeCut(s,{...g,a:PI},moves[key],at));
  assert.ok(!ropeCut(s,g,moves[key],ahead(s.p,0,moves[key].reach+.27)));
 }
 for(const key of ['dive','chase','cleave','flurry','wheel','return','execute'])
  assert.equal(ropeCut(s,hand(key),moves[key],at),false);
 assert.equal(ropeCut(s,hand('cut'),moves.cut,{...at,floor:(s.p.floor||0)+1.1}),false);
 s.fight={id:'LongWatch'};
 const drum=local(s.id,[-3.12,-7.71]);
 Object.assign(s.p,ahead(drum,PI,1.31));
 const blocked=ahead(drum,0,1.31);
 assert.ok(clear(s.p,s.p.r,s.id)&&clear(blocked,.26,s.id)&&inSwing(s.p,0,moves.cut.reach,moves.cut.spread,blocked,.26));
 assert.ok(!ropeCut(s,hand('cut'),moves.cut,blocked),'the cut cannot pass through the drum');
});

test('the released second seam alone can be severed; its rising answer gives way to real slack',{skip},()=>{
 const early=play(87),late=play(187),ok=play(),near=play(130,{until:139});
 for(const miss of [early,late]){
  assert.ok(!miss.next.cut&&miss.next.hit&&!miss.first.hit);
  assert.equal(miss.p.hp,62);
  assert.equal(miss.peg,0);
 }
 assert.ok(near.next.cut&&near.first.verbThrown&&near.s.fight.strokes.includes(near.first));
 assert.equal(lionKnot(near.s,near.first),null);
 assert.ok(!near.first.cut&&!near.first.hit&&near.e.attack.stage==='live');
 assert.ok(ok.next.cut&&!ok.next.hit&&!ok.first.hit&&ok.slack.slack>0);
 assert.equal(ok.peg,1);
 assert.deepEqual([ok.p.hp,ok.e.hp,ok.e.stun,ok.p.focus,ok.s.cash],[82,973,0,100,359]);
 assert.equal(ok.e.attack.stage,'recover');
 assert.equal(lionRailReply(ok.s,ok.e),null);
 assert.equal(cutLionRope(ok.s,{key:'cut',a:0,beat:0},moves.cut),false);
});

test('a lock, the far escape side, an early blow and a held chain cannot suppress the pair',{skip},()=>{
 const away=play(148,{turn:PI}),locked=play(148,{lock:true}),far=play(150,{offset:-1.54});
 for(const miss of [away,locked,far])assert.ok(!miss.next.cut&&!miss.peg&&!miss.ends.size);
 assert.equal(locked.e.hp,960);
 const chain=play(127,{held:true});
 assert.equal(chain.ends.size,1);assert.equal(chain.peg,1);
 assert.equal(chain.e.stun,0);
 assert.ok(chain.next.cut&&chain.e.attack.stage==='recover');
 const still=play(158,{offset:0});
 assert.ok(still.first.hit&&!still.first.cut&&still.p.hp<=62);
});

test('an uncut knot on a resumed warning and a spent knot on a resumed counter stay distinct',{skip},()=>{
 const before=play(160,{until:154}),open=lionKnot(before.s,before.next);
 assert.ok(open.open);
 const continued=restore(checkpoint(before.s));
 assert.deepEqual(lionKnot(continued.s,continued.next),open);
 continued.j.press('light',direction(continued.p,open.at),'look');
 for(let n=0;n<9;n++)continued.j.step({});
 assert.ok(continued.next.cut&&!continued.s.fight.strokes.some(z=>z.kind===lionRail));
 const after=checkpoint(continued.s),again=restore(after);
 assert.equal(again.next,undefined);
 const calls=[],d={shape:points=>calls.push(points)},project=(p,h)=>[p.x*24,p.y*19-h*14];
 paintRopeEnds(d,again.s,project,true);
 assert.ok(calls.length>0);
 const calm=structuredClone(calls);calls.length=0;
 for(let n=0;n<12;n++)again.j.step({});
 paintRopeEnds(d,again.s,project,true);
 assert.deepEqual(calls,calm);
 for(let n=0;n<80;n++)again.j.step({});
 assert.ok(!again.s.fx.some(q=>q.ropeEnd)&&!again.s.notes.some(q=>q.clip==='peg'&&q.pitch===1.18));
 assert.equal(again.p.hp,82);
 const v=passage({fromCheckpoint:after,collect:false,sideTrip({s,battle,roam}){
  battle('LongWatch');
  assert.equal(s.tide.ledger.undertowLongWatch,'won');
  assert.equal(roadAllowed(s,crossings.PaidLanternRoad),false);
  const cash=s.cash;
  roam('HourDrum',[creeks.LongWatch.find(q=>q.to==='HourDrum')]);
  const end=checkpoint(s);
  assert.ok(validCheckpoint(end));
  const j=new Crossing(s.seed,end);j.resume();
  assert.ok(!j.s.fight&&!j.s.fx.some(q=>q.ropeEnd));
  assert.equal(j.s.cash,cash);
 }});
 assert.equal(v.j.s.id,'HourDrum');
});

test('the closed binding and separate cutting marks differ without colour and use actual floor elevation',()=>{
 const shapes=[],project=(q,h)=>[q.x*28,q.y*24-h*16],d={shape:pts=>shapes.push(pts)};
 const at={x:3,y:2,floor:-1.63};
 paintRopeKnot(d,project,at,0,false);
 const closed=shapes.splice(0);
 paintRopeKnot(d,project,at,0,true);
 assert.ok(shapes.length>closed.length&&shapes.flat().every(([x,y])=>Number.isFinite(x+y)));
 assert.deepEqual(shapes[0][4],project(at,at.floor+.144));
});
