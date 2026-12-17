import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {bellCue} from '../src/game/ebb/seventh-score.js';
import {reversedTrace} from '../src/game/ebb/reversed-rails.js';
import {direction,dist,ahead,clear,combatClear,lineFree} from '../src/game/land.js';

const load=f=>JSON.parse(readFileSync(new URL(f,import.meta.url)));
const ready=f=>{
 const source=load(f);assert.ok(validCheckpoint(source));
 const j=new Crossing(214,source,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;j.s.countdown&&n<262;n++)j.step({});
 assert.ok(!j.s.countdown);
 return j;
};
const mark=s=>s.fight.strokes?.find(z=>s.fight.bellScore?.live?.mark===z.id);
const trace=(s)=>({p:[s.p.x,s.p.y,s.p.hp],ring:s.tide.arc.ring,boss:s.enemies[0].hp,peals:s.tide.arc.peals,
 rails:!!mark(s),note:s.fight.bellScore?.live?.name,answers:[...s.fight.bellScore.answers],cue:bellCue(s)});

test('the literal charged hit on the paired actual four-seal archives gives a true and otherwise unchanged reverse receipt',()=>{
 for(const proof of ['free','earned']){
  const j=ready('./ebb-reverse-'+proof+'72.json'),s=j.s;
  const pre=trace(s),z=mark(s);assert.equal(pre.ring,2);assert.equal(z.kind,'rail');assert.equal(z.cut,false);
  assert.equal(pre.p[2],68);assert.equal(z.hit,false);assert.ok(z.t<z.wind);
  const letgo=proof==='earned';
  assert.equal(pre.cue.includes('重击命中可用逆轮收轨'),letgo);
  j.press('heavy');
  for(let n=0;n<39;n++)j.step({heavy:true});
  for(let n=0;n<33;n++)j.step({});
  const post=trace(s);
  assert.equal(post.ring,0);assert.equal(post.peals,pre.peals+1);
  assert.equal(post.boss,pre.boss-83,'feedback neither increases attack damage nor buffs the reward');
  assert.equal(post.p[2],pre.p[2]);assert.equal(post.rails,!letgo);
  assert.equal(post.note,'back');assert.deepEqual(post.answers,pre.answers);
  const f=reversedTrace(s);
  if(letgo){
   assert.match(post.cue,/铜轨已收/);assert.equal(f.rails.length,1);
   assert.ok(s.fx.some(q=>q.msg==='第三声 · 逆轮收轨'));
   for(const r of f.rails[0].pieces){
    assert.ok(r.length>1);
    for(let i=0;i<r.length;i++){
     assert.ok(combatClear('DryHeart',s.p,r[i],.177));
     if(i)assert.ok(lineFree('DryHeart',r[i-1],r[i],.202));
    }
   }
   const mid=checkpoint(s);
   assert.ok(validCheckpoint(mid));
   const revived=new Crossing(214,mid,{},{});revived.resume();
   assert.equal(reversedTrace(revived.s),null,'cosmetic afterimage must not become a saved hazard');
   assert.equal(mark(revived.s),undefined,'do not resurrect the erased hazard');
  }else assert.equal(f,null);
  for(let n=0;n<79;n++) j.step({});
  assert.equal(reversedTrace(s),null);
 }
});

test('projection chamfer and the second fast exposure: actual inputs need both floor and timing',()=>{
 const j=ready('./ebb-darkroom-edge67.json'),s=j.s,room='DryHeart';
 const q={x:559.68,y:10.28};
 assert.ok(clear(q,.377,room));
 assert.equal(combatClear(room,s.p,q,.377),false,'the apparent empty deck is outside this fight');
 let best=Infinity;
 for(let i=0;i<117;i++){
  const to=i<34?{x:558.4,y:8.231}:q;
  const a=direction(s.p,to);
  for(let n=0;n<3;n++)j.step({x:Math.cos(a),y:Math.sin(a)});
  if(i>34)best=Math.min(best,dist(s.p,q));
 }
 assert.ok(best>1.4);
 for(const [delay,hp,earned] of [[18,60,true],[54,60,true],[74,36,false]]){
  const a=ready('./ebb-darkroom-signed67.json'),p=a.s;
  const z=p.fight.strokes.find(q=>q.shape==='shade'&&q.take===2);
  const dest=ahead(z,z.a,2.64),n=p.fight.prints;
  assert.ok(combatClear(room,p.p,dest,.377)&&lineFree(room,p.p,dest,.377));
  for(let k=0;k<96;k++){
   const az=direction(p.p,dest);
   a.step(k>=delay&&dist(p.p,dest)>.261?{x:Math.cos(az),y:Math.sin(az)}:{});
  }
  assert.equal(p.p.hp,hp);assert.equal(!!z.rested,earned);
  assert.equal(p.fight.prints,n+(earned?1:0));
 }
});


test('an honest side light answers the same copper print without the wheel or spending two sounds',()=>{
 const j=ready('./ebb-reverse-free72.json'),s=j.s,u=s.fight.bellScore.live,z=mark(s);
 const peals=s.tide.arc.peals;
 assert.ok(u.side&&lineFree('DryHeart',s.p,u.side,.377));
 for(let i=0;i<108&&dist(s.p,u.side)>.43;i+=3){
  const a=direction(s.p,u.side);for(let k=0;k<3;k++)j.step({x:Math.cos(a),y:Math.sin(a)});
 }
 assert.ok(dist(s.p,u.side)<.45);
 const a=direction(s.p,u.p);
 j.press('light');j.step({x:Math.cos(a),y:Math.sin(a)});
 for(let n=0;n<19;n++)j.step({});
 assert.equal(u.reply,true);assert.equal(z.cut,true);assert.equal(s.p.hp,68);
 assert.equal(s.tide.arc.ring,2);assert.equal(s.tide.arc.peals,peals);
 assert.equal(reversedTrace(s),null);
 assert.match(bellCue(s),/已在缺齿侧答响/);
});
