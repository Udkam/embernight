import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {anchoriteMarks,anchoriteReplay,anchoriteSounds,listeningMark} from './ebb-anchorite-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {ahead,dist,direction,wrap} from '../src/game/land.js';
import {bellCue,bellVerdict} from '../src/game/ebb/seventh-score.js';
import {thresholdLine,sixChimes} from '../src/game/ebb/bell-threshold.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {touched} from '../src/game/ebb/paint.js';

const {show,point,bounds,named}=await actorStage();
const boss=s=>s.enemies.find(e=>e.model==='Anchorite');
const mark=s=>s.fight.strokes.find(z=>z.id===s.fight.bellScore.live.mark);
const bell=()=>point('AnchoriteArmR',1.159,.423,.767);
const bowl=()=>point('AnchoriteArmL',-.788,.151,.722);
const delta=(a,b)=>Math.hypot(dist(a,b),a.z-b.z);
function until(j,condition){
 for(let i=0;i<520&&!condition();i++)j.step({});
 assert.ok(condition());
}

test('each welcome, cast order and parting voice agree for four, five and six real arrivals',()=>{
 for(const n of [4,5,6]){
  const v=anchoriteMarks(n),gate=v.chamber.state,words=thresholdLine(gate);
  const order=sixChimes(gate).filter(q=>q.order).sort((a,b)=>a.order-b.order);
  const chain=v.coda.state.fight;
  assert.equal(words.count,n);
  assert.equal(words.miss.length,6-n);
  assert.deepEqual(chain.recalled,order.map(q=>q.k));
  assert.equal(chain.coda.notes,n);
  assert.equal(!!chain.bellScore.chain,n===4);
  assert.equal(!!chain.bellScore.ear,n===4);
  const last=v.answer.state.tide.arc.bellClose,parting=bellVerdict(v.answer.state);
  assert.deepEqual(last.order,chain.recalled);
  assert.ok(parting.includes(order.at(-1).child));
  assert.match(parting,[/四道回声/,/第五声/,/六个孩子/][n-4]);
  if(n===5){
   assert.match(words.forward,/最后一岸/);
   assert.doesNotMatch(words.forward+parting,/另外两岸|六个孩子/);
  }
 }
});

test('the two melee hands carry their own heated metal in the shipped model, in either motion mode',()=>{
 for(const [n,stage,t] of [[4,'finalCall',72],[6,'finalReply',20],[4,'finalBell',96]]){
  const {s}=anchoriteReplay(n,stage,t),e=boss(s);
  assert.equal(e.attack.id,stage);
  for(const quiet of [false,true]){
   const track=show(s,quiet,quiet?390/844:16/9).windups.find(w=>w.e===e);
   const left=stage==='finalReply';
   const handle=left?point('AnchoriteArmL',-.744,-.158,.722):point('AnchoriteArmR',.728,-.24,.767);
   assert.ok(delta(track.heel,handle)<1e-6);
   assert.ok(delta(track.tip,left?bowl():bell())<1e-6);
   assert.ok(delta(track.tip,left?bell():bowl())>1);
  }
 }
});

test('the third fall plants over the earlier footprint, then the fourth lifts both hands for a fresh target',()=>{
 const {s}=anchoriteReplay(4,'beat3High'),e=boss(s),z=mark(s),old=s.fight.bellScore.chain.anchor;
 assert.ok(dist(z,old)<1e-8&&dist(z,s.p)>4&&Math.abs(wrap(e.a-direction(e,z)))>2.6);
 for(const quiet of [false,true]){
  show(s,quiet,quiet?390/844:16/9);
  assert.ok(Math.abs(wrap(direction(e,point('Anchorite',0,0,1))-direction(e,z)))<1e-6);
  assert.ok(bell().z>4&&bowl().z<2.65);
 }
 const stamp=anchoriteReplay(4,'beat4High').s;
 assert.ok(dist(mark(stamp),stamp.fight.bellScore.chain.anchor)>3);
 show(stamp);
 assert.ok(bell().z>4&&bowl().z>4);
 show(anchoriteReplay(4,'beat4Hit').s);
 assert.ok(bell().z<1.4&&bowl().z<1.9);
 const rest=anchoriteReplay(4,'rest',43).s;
 show(rest);
 assert.ok(bell().z<2&&bowl().z>2.5);
 assert.match(bellCue(rest),/现在反击/);
});

test('an on-beat guard breaks the chain at the right wrist and never offers the old footprint',()=>{
 const j=anchoriteReplay(4,'beat1'),s=j.s,b=s.fight,u=b.bellScore,e=boss(s),hp=s.p.hp;
 until(j,()=>!u.live);
 assert.equal(hp-s.p.hp,19);
 assert.match(bellCue(s),/可弹开/);
 until(j,()=>b.strokes.find(z=>z.clockBeat===2)?.t>=.5);
 show(s);
 const raised=bell().z;
 assert.ok(raised-bowl().z>2);
 until(j,()=>b.strokes.find(z=>z.clockBeat===2)?.t>=.657);
 show(s);
 assert.ok(bell().z>bowl().z&&bell().z<raised-1.3);
 j.press('guard');
 until(j,()=>u.chain.ended==='parry');
 assert.ok(e.stun>.8);
 assert.match(bellCue(s),/钟腕已松/);
 let open=false;
 for(let i=0;i<210;i++){
  j.step({});
  assert.ok(!b.strokes.some(z=>z.clockBeat));
  if(!open&&e.stun<.58){
   show(s);assert.ok(e.stun>.55&&bell().z>bowl().z+1);open=true;
  }
 }
 assert.ok(open);
 assert.doesNotMatch(bellCue(s),/钟腕已松/);
});

test('each seal loads a different implement and sounds once from the physical answer point',()=>{
 const notes=anchoriteSounds(6),casts=[
  ['cut','hatch',.78,138],['slip','glide',1.16],['vent','crock',.94],
  ['shove','keel',.76,162],['back','stave',.87],['bend','plate',1.34]
 ];
 for(const [key,clip,pitch,wind] of casts){
  const start=anchoriteReplay(6,key).s,q=start.fight.bellScore.live;
  const pan=Math.min(.75,Math.max(-.75,((q.side||q.p).x-start.p.x)/10));
  assert.deepEqual(notes[key].filter(a=>a.clip===clip&&a.pitch===pitch),
   [{clip,pitch,vol:.295,delay:0,pan}]);
  const {s}=anchoriteReplay(6,wind?key:key+'High',wind),z=mark(s);
  assert.ok(!z.fired);
  show(s);
  const r=bell(),l=bowl(),body=named('AnchoriteBody').rotation;
  if(key==='cut')assert.ok(r.z>3.6&&l.z>3.1&&body.y>0);
  if(key==='slip')assert.ok(dist(l,r)>4);
  if(key==='vent')assert.ok(l.z<2.2&&r.z<3);
  if(key==='shove')assert.ok(l.z>3.8&&r.z<3);
  if(key==='back')assert.ok(r.z>4&&l.z<2.45&&body.y>.37);
  if(key==='bend'){
   const handle=point('AnchoriteArmL',-.744,-.158,.722);
   const face=(l.y-handle.y)*Math.cos(.75)+(l.z-handle.z)*Math.sin(.75);
   assert.ok(l.z>3.4&&face/delta(l,handle)>.46);
  }
 }
 const caught=anchoriteReplay(6,'slipAnswered').s;
 assert.equal(notes.slipAnswered.filter(v=>v.clip==='pipe').length,1);
 assert.ok(caught.tide.arc.ring>0);
 assert.match(bellCue(caught),/青丝已断/);
 assert.match(bellCue(anchoriteReplay(6,'cutAnswered').s),/湿印已断/);
 assert.match(bellCue(anchoriteReplay(6,'shoveAnswered').s),/冰灯已推开/);
});

test('a counter on the first of two falls preserves the second across a real mid-attack save',()=>{
 const cp=listeningMark('dodge'),idle=replayTheater(cp),from=idle.s.p.hp;
 const q=idle.s.fight.bellScore.live;
 const untilDone=j=>until(j,()=>j.s.fight.bellScore.live?.name!=='listen');
 untilDone(idle);
 assert.equal(from-idle.s.p.hp,43);
 assert.deepEqual(anchoriteSounds(4).dodge.filter(n=>n.clip==='peg').map(n=>[n.pitch,n.delay]),[[.86,0],[1.19,.149]]);
 const j=replayTheater(cp),s=j.s,u=s.fight.bellScore,next=u.next;
 const late=s.fight.strokes.find(z=>z.second);
 assert.equal(late.wind,1.35);
 for(let i=0;i<36;i++)j.step({x:0,y:1});
 j.press('light');
 for(let i=0;i<15;i++)j.step({});
 assert.equal(u.live.reply,true);
 assert.equal(u.live.expires,q.expires);
 assert.equal(u.next,next);
 assert.equal(late.power,22);
 assert.equal(late.cut,false);
 assert.match(bellCue(s),/第二响还在/);
 const mid=checkpoint(s);
 assert.ok(validCheckpoint(mid));
 for(const leave of [false,true]){
  const k=replayTheater(mid),b=k.s.fight,score=b.bellScore,hp=k.s.p.hp;
  assert.equal(score.live.expires,q.expires);
  for(let i=16;i<=180;i++){
   k.step(leave&&i>29&&i<=138?{x:0,y:1}:{});
   assert.ok(!b.strokes.some(z=>z.clockBeat));
   assert.equal(score.chain.step,0);
   if(i===130)assert.equal(k.s.p.hp,hp);
   if(i===138&&!leave){
    assert.equal(k.s.p.hp,hp-22);
    assert.doesNotMatch(bellCue(k.s),/反击|出刀/);
   }
  }
  assert.equal(k.s.p.hp,hp-(leave?0:22));
  assert.equal(boss(k.s).stun>0,leave);
  if(leave)assert.match(bellCue(k.s),/空响/);
 }
});

test('close and cross answers can be returned by an ordinary light input and punish an idle player',()=>{
 for(const [style,wait,x,y,power] of [['approach',42,-1,0,21],['parry',81,0,-1,22]]){
  const cp=listeningMark(style),j=replayTheater(cp),idle=replayTheater(cp);
  const {s}=j,q=s.fight.bellScore.live,hp=s.p.hp;
  until(idle,()=>!idle.s.fight.bellScore.live);
  assert.equal(hp-idle.s.p.hp,power);
  for(let i=0;i<wait;i++)j.step({x,y});
  j.press('light');
  until(j,()=>q.reply);
  assert.match(bellCue(s),/钟腕已松/);
  until(j,()=>!s.fight.bellScore.live);
  assert.equal(hp,s.p.hp);
  assert.ok(boss(s).stun>.71);
 }
});

test('the brass rim and boots stay above the court without moving the old four-heir save',()=>{
 const cp=JSON.parse(readFileSync(new URL('./fixtures/bell21-coda.json',import.meta.url),'utf8'));
 const old=replayTheater(cp).s;
 assert.ok(!old.fight.bellScore);
 show(old);
 const reference=bell(),left=named('AnchoriteLegL').position.y;
 for(const label of ['beat2High','beat3High','beat3Hit','beat4Hit','rest','codaHigh']){
  const {s}=anchoriteReplay(4,label,label==='rest'?43:0),e=boss(s);
  const combat=[e.x,e.y,e.floor,e.a,s.fight.timer,e.hp,s.p.hp];
  for(const quiet of [false,true]){
   show(s,quiet);
   const bottom=bounds('Anchorite').bottom;
   assert.ok(bottom>=0&&bottom<.026,label);
   const first=bell();
   show(s,quiet);
   assert.ok(delta(first,bell())<1e-8);
  }
  assert.deepEqual([e.x,e.y,e.floor,e.a,s.fight.timer,e.hp,s.p.hp],combat);
  assert.ok(validCheckpoint(checkpoint(s)));
 }
 show(old);
 assert.equal(named('AnchoriteLegL').position.y,left);
 assert.ok(delta(bell(),reference)<1e-7);
 assert.ok(validCheckpoint(checkpoint(old)));
});

function floor(s,reduced=false){
 const rows=[],stack=[],noop=()=>{},cuts=[];
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},clip(){cuts.push(1)},
  restore(){this.globalAlpha=stack.pop();}},{get:(o,k)=>o[k]??noop});
 const d=new Proxy({c,group:f=>f(),shape:(pts,fill,stroke,width)=>{
  if(stack.length)rows.push({pts:pts.map(([x,y])=>({x,y})),fill,stroke,width,alpha:c.globalAlpha});
 }},{get:(o,k)=>o[k]??noop});
 const view={viewport:{scaleX:1},project:(x,y)=>({x,y})};
 strokeLayer(d,s,view,{u:1,w:reduced?390:1280,h:reduced?844:720,portrait:reduced},{reduced});
 assert.equal(stack.length,0);
 return {cuts:cuts.length,rows};
}

test('a boot on each drawn rail end, seal, footprint and refuge matches contact in either view',()=>{
 for(const [n,label] of [[4,'beat1High'],[4,'beat2High'],[4,'beat3High'],[4,'beat4High'],[4,'codaHigh'],
   [6,'cut'],[6,'slipHigh'],[6,'backHigh'],[6,'bendHigh'],[6,'ventHigh']]){
  const {s}=anchoriteReplay(n,label),z=mark(s),pad=s.p.r*.226;
  const centre=z.shape==='lane'?ahead(z,z.a,z.reach*.5):z,safe=z.shape==='refuge';
  for(const quiet of [false,true]){
   const {cuts,rows}=floor(s,quiet),edge=rows.find(x=>x.fill);
   assert.equal(cuts,2,label);
   assert.ok(edge.pts.length>3);
   for(const p of edge.pts){
    const outward=direction(centre,p);
    assert.equal(touched(z,ahead(p,outward,-.004),pad),!safe,label);
    assert.equal(touched(z,ahead(p,outward,.004),pad),safe,label);
   }
  }
 }
 const {s}=anchoriteReplay(6,'shoveAnswered');
 assert.ok(mark(s).paperSafe);
 assert.equal(floor(s).rows.length,0);
});
