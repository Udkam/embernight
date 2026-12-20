import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,dist,wrap,lineFree} from '../src/game/land.js';
import {islands} from '../src/game/ebb/delta.js';
import {wolfCairnReplay as play,wolfTicks} from './ebb-wolf-cairn-replay.mjs';
import {wolfRush,wolfSnag,oldWolfRule} from '../src/game/ebb/wolf-cairn-read.js';
import {wolfSwing} from '../src/game/ebb/wolf-cairn-reach.js';
import {wolfRanks} from '../src/game/ebb/wolf-sight.js';
import {lowerMoves} from '../src/game/ebb/cast.js';
import {inArc} from '../src/game/contact.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {touched,penAngle} from '../src/game/ebb/paint.js';
import {bossNote} from '../src/game/ebb/signs.js';
import {displayedNotice} from '../src/game/hud.js';

const old={skip:!process.env.EAVES_FIXTURE},o=islands.Muzzle;
const close=(x,y,eps=1e-6)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y);
const playAt=n=>wolfTicks(play('cast'),n);
const wolf=s=>s.enemies.find(e=>e.model==='WhiteWolf');
const cue=s=>bossNote(s,wolf(s));
function layer(s,portrait=false){
 const marks=[],stack=[],noop=()=>{};
 let faces=0;
 const c=new Proxy({globalAlpha:1,save(){stack.push([faces,this.globalAlpha]);},
  restore(){[faces,this.globalAlpha]=stack.pop();},clip(){faces++;}},{get:(o,k)=>o[k]??noop});
 const d=new Proxy({c,group:f=>f(),shape(points,fill,stroke,width){
  if(stack.length)marks.push({points:points.map(([x,y])=>({x,y})),fill,stroke,width,alpha:c.globalAlpha,faces});
 }},{get:(o,k)=>o[k]??noop});
 const view={viewport:{scaleX:1},project:(x,y)=>({x,y})};
 strokeLayer(d,s,view,{u:1,w:portrait?390:1280,h:portrait?844:720,portrait},{reduced:portrait});
 assert.equal(stack.length,0);
 assert.ok(marks.every(row=>row.points.every(p=>Number.isFinite(p.x+p.y))));
 return marks;
}
const rows=(s,wide)=>layer(s,wide).filter(q=>q.width===4.4&&q.points.length===4);

test('old wolf rules give way to the immediate action without deleting the saved toast',old,()=>{
 const s=playAt(250).s;
 for(const msg of [oldWolfRule,o.rule]){
  const toast={...s.toast,msg},live={...s,toast};
  assert.equal(displayedNotice(live),null);assert.equal(toast.msg,msg);
  assert.equal(displayedNotice({...live,fight:null}),toast);
  assert.equal(displayedNotice({...live,id:'Float'}),toast);
 }
 const toast={msg:'靠近敌人再锁定'};
 assert.equal(displayedNotice({...s,toast,locked:null}),toast);
 assert.match(cue(s),/红扑/);assert.doesNotMatch(cue(s),/净地/);
});
test('the standing first mark lands before the wolf and leaves only the later print on the ice',old,()=>{
 const j=playAt(99),s=j.s,e=wolf(s);
 assert.equal(wolfRush(e,s.p),null);
 wolfTicks(j,1);const a=e.attack,rush=wolfRush(e,s.p);
 assert.equal(a.id,'wolfOne');assert.ok(!rush.red&&a.locked);
 close(rush.reach,5.84);close(rush.radius,lowerMoves.wolfOne.width+s.p.r*.891);
 const [z,next]=s.fight.strokes,pad=s.p.r*.226;
 const read=layer(s).filter(row=>row.width===4.6);
 assert.equal(read.length,2);
 for(const row of read){
  assert.equal(row.faces,2);
  for(const p of row.points)close(dist(row.points===read[0].points?next:z,p),z.r+pad);
 }
 wolfTicks(j,21);assert.equal(s.p.hp,92);
 wolfTicks(j,1);assert.equal(s.p.hp,77);assert.ok(z.hit&&!next.hit);
 assert.equal(layer(s,true).filter(row=>row.width===4.6).length,1);
 wolfTicks(j,48);
 assert.equal(s.p.hp,77);
 assert.equal(wolfSnag(o,e),null,'the bare north bank must not pull a drum');
});
test('the gold nose can be met but a successful guard cannot erase the older ice',old,()=>{
 for(const guard of [false,true]){
  const j=playAt(25),s=j.s,e=wolf(s),n=s.stats.guards;
  wolfTicks(j,57,0,-1);wolfTicks(j,56);
  assert.ok(e.attack.cue&&e.attack.locked&&!e.attack.red);assert.match(cue(s),/金牙/);
  if(guard)j.press('guard');
  wolfTicks(j,12);assert.equal(s.p.hp,92);
  wolfTicks(j,1);
  assert.equal(s.p.hp,guard?92:74);assert.equal(s.stats.guards,n+Number(guard));
  assert.equal(wolfRush(e,s.p),null);
  if(guard){
   assert.ok(e.stun>0&&!e.attack&&!e.next);
   assert.match(cue(s),/失衡.*爪印/);assert.ok(layer(s).some(row=>row.width===4.6));
  }
 }
});
test('red pounce exhausts actual body contact on tick 313, then a separate line still opens',old,()=>{
 const j=playAt(301),s=j.s,e=wolf(s),n=s.stats.guards;
 assert.ok(wolfRush(e,s.p).red);j.press('guard');wolfTicks(j,11);
 const before=wolfRush(e,s.p);
 assert.equal(before.start,e);assert.ok(before.reach<e.attack.reach);
 assert.ok(dist(e,s.p)>before.radius);assert.equal(s.p.hp,77);
 wolfTicks(j,1);assert.ok(e.attack.contact&&dist(e,s.p)<=before.radius);
 assert.equal(s.p.hp,56);assert.equal(s.stats.guards,n);
 assert.equal(wolfRush(e,s.p),null);assert.equal(rows(s).length,1);
 wolfTicks(j,40);
 assert.equal(e.attack.stage,'recover');assert.match(cue(s),/爪线未退/);
 assert.ok(rows(s,true)[0].alpha>=.72);
 wolfTicks(j,29);assert.equal(rows(s).length,0);
});
test('a real clipped bite lands on the east collar but an early return is punished by the old path',old,()=>{
 const start=play('lure').s,e=wolf(start),rush=wolfRush(e,start.p);
 close(rush.reach,2.8);assert.ok(rush.red&&lowerMoves.wolfTwo.reach>7.72);
 const [x,y,r]=o.props[1],steel={x:o.x+x,y:o.y+y};
 assert.ok(dist(rush.end,steel)>=e.r+r-.00005);
 assert.ok(dist(ahead(rush.end,rush.heading,.08),steel)<e.r+r-.00005);
 assert.equal(wolfSnag(o,e),null);
 const land=play('land'),q=land.s,en=wolf(q),z=q.fight.strokes[0];
 assert.equal(wolfSnag(o,en).index,1);
 assert.ok(!en.attack.contact&&en.attack.stage==='recover');
 assert.equal(q.p.hp,92);assert.equal(z.kind,'pawline');
 assert.equal(wolfSnag(o,{...en,x:en.x+.25}),null);
 assert.equal(wolfSnag(o,{...en,attack:null}),null);
 const stay=play('wait').s,back=play('back').s;
 assert.equal(stay.p.hp,92);assert.equal(back.p.hp,74);
 assert.ok(!wolf(back).attack.contact&&back.fight.strokes[0].hit);
 assert.equal(rows(back,true).length,0);assert.doesNotMatch(cue(back),/近身/);
 assert.equal(rows(stay,true).length,1);
 assert.equal(wolfSnag(o,wolf(stay)),null);assert.match(cue(stay),/爪线/);
 assert.equal(rows(play('clear').s).length,0);
});
test('late-phase prints and intersecting lines retain their independent edges, order and consumption',old,()=>{
 const many=play('four').s,cross=play('cross').s,first=play('front').s,last=play('last').s;
 assert.equal(wolf(many).phase,2);assert.match(cue(many),/连落/);
 assert.equal(many.fight.strokes.filter(z=>z.kind==='paw').length,4);
 const prints=many.fight.strokes.map(z=>({...z,x:1.2,y:3.1}));
 const ranks=wolfRanks(prints);
 assert.equal(ranks.get(prints[0]).more,3);
 assert.ok(prints.slice(1).every(z=>ranks.get(z).hidden));
 prints[0].hit=true;assert.equal(wolfRanks(prints).get(prints[1]).more,2);
 assert.match(cue(cross),/两线/);
 for(const s of [cross,first,last]){
  const lines=s.fight.strokes.filter(z=>z.kind==='pawline'&&!z.cut&&!z.hit);
  assert.equal(lines.length,s===last?1:2);
  if(lines.length===2)close(Math.abs(wrap(lines[0].a-lines[1].a)),Math.PI/2);
  const pad=s.p.r*.226;
  for(const narrow of [false,true]){
   const ink=rows(s,narrow);
   assert.equal(ink.length,lines.length);
   for(const [i,z] of lines.entries()){
    const row=ink[ink.length-i-1];assert.equal(row.faces,2);
    const a=penAngle(z),angle=a+Math.PI*.5;
    const from=ahead(z,a,-pad),end=ahead(z,a,z.reach+pad);
    for(const [j,p] of row.points.entries()){
     close(dist(p,j===0||j===3?from:end),z.r+pad);
     close(dist(p,ahead(j===0||j===3?from:end,angle,(j<2?-1:1)*(z.r+pad))),0);
    }
    const mid=ahead(z,a,z.reach*.5);
    assert.ok(touched(z,ahead(mid,angle,z.r+pad-.0001),pad));
    assert.ok(!touched(z,ahead(mid,angle,z.r+pad+.0001),pad));
    if(z.t>=z.wind)assert.ok(row.alpha>=.72&&row.fill);
   }
  }
 }
 assert.equal(play('home').s.tide.ledger.undertowMuzzle,'won');
});
test('the claw keeps its planted shoulder through the slide, while the howl passes through iron',old,()=>{
 const j=playAt(551),s=j.s,e=wolf(s),q=wolfSwing(e,s.p),a=e.attack;
 const pad=s.p.r*.891,spec=lowerMoves.wolfClaws;
 assert.ok(!q.howl);close(q.r,spec.reach+pad);
 for(const p of q.edge){
  const inside=ahead(p,Math.atan2(q.origin.y-p.y,q.origin.x-p.x),.005);
  assert.ok(inArc(q.origin,a.a,spec.reach,spec.spread,inside,pad));
  assert.ok(lineFree('Muzzle',q.origin,inside,.08));
 }
 wolfTicks(j,24);assert.equal(s.p.hp,56);assert.match(cue(s),/弹反/);
 wolfTicks(j,1);assert.equal(s.p.hp,39);assert.match(cue(s),/扫爪已过/);
 wolfTicks(j,13);assert.ok(dist(e,a.origin)>.24&&a.contact);
 assert.equal(wolfSwing(e,s.p),null);
 const held=wolfSwing({...e,attack:{...a,contact:false}},s.p);
 assert.deepEqual(held.edge,q.edge);
 wolfTicks(j,201);const howl=wolfSwing(e,s.p);
 assert.ok(howl.howl&&e.attack.red);
 close(howl.r,lowerMoves.wolfHowl.reach+pad*.67);
 assert.ok(howl.edge.some(p=>!lineFree('Muzzle',howl.origin,p,.08)));
 wolfTicks(j,39);assert.equal(s.p.hp,39);wolfTicks(j,1);
 assert.equal(s.p.hp,17);assert.equal(wolfSwing(e,s.p),null);
 assert.match(cue(s),/长嗥已过/);
});
