import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,direction,dist,lerp,PI} from '../src/game/land.js';
import {patterns} from '../src/game/catalog.js';
import {inArc,onScreenLine} from '../src/game/contact.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {task} from '../src/game/tide/story.js';
import {tipLine,touches} from '../src/game/tide/traces.js';
import {cordAtSluice,fishAtSluice,palmAtSluice} from '../src/game/tide/sluice-cues.js';
import {weaveSluice,recoilSluice,sentryStrike,palmImpact} from '../src/game/tide/sluice-threads.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {sluiceTrip} from './ebb-sluice-replay.mjs';

const wait=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const dash=(j,n)=>{j.press('dash');wait(j,n,{x:1,y:0});};
const mark=(s,id)=>s.enemies.find(e=>e.model===id)?.attack;
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b);

test('the first bell, cord and needle have different clocks and the cut leaves the other two live',()=>{
 const j=sluiceTrip(),s=j.s;
 assert.equal(s.p.hp,102);assert.match(task(s),/碎钟/);
 wait(j,98);assert.match(task(s),/冲断伞索/);
 wait(j,76);
 const a=mark(s,'Brolly'),k=mark(s,'Koi');
 const cord=cordAtSluice(s,a),needle=fishAtSluice(s,k);
 assert.ok(cord.clear&&cord.inside&&needle.inside);
 const mid=lerp(cord.l.start,cord.l.end,.5),side=direction(cord.l.start,cord.l.end)+PI/2;
 for(const [r,span]of [[cord.cut,.162],[cord.radius,.534]]){
  const body=d=>({...ahead(mid,side,d),r:s.p.r});
  assert.ok(touches(body(r-.001),cord.l,span));
  assert.ok(!touches(body(r+.001),cord.l,span));
 }
 wait(j,45);assert.match(task(s),/绷死/);
 wait(j,17);assert.equal(s.p.hp,83);assert.equal(cordAtSluice(s,a),null);
 assert.match(task(s),/鱼刺/);
 assert.ok(s.fields.some(z=>z.kind==='pulse'&&z.t<z.delay));
 wait(j,306);assert.equal(s.p.hp,83);
 wait(j,1);assert.equal(s.p.hp,72);
 const snip=sluiceTrip(170),b=snip.s,en=b.enemies[0];
 dash(snip,1);assert.equal(en.attack,null);assert.ok(en.stagger);
 assert.equal(en.hp,259);assert.equal(b.fight.snipped,1);
 assert.ok(fishAtSluice(b,b.enemies[1].attack));assert.equal(b.fight.bells[0].hp,82);
 wait(snip,119);assert.equal(b.p.hp,91);
 const cp=checkpoint(b);
 assert.ok(validCheckpoint(cp));assert.ok(!cp.state.fx.some(q=>q.sluiceCord));
 const fresh=replayTheater(cp);
 assert.equal(fresh.s.fight.snipped,1);assert.equal(fresh.s.enemies[0].hp,259);
});

test('the very last actionable frame is shown before input, including two slow clocks and an empty dash reserve',()=>{
 for(const speed of ['normal','slow','chill'])for(const n of [210,211,212]){
  const j=sluiceTrip(n),s=j.s;
  if(speed!=='normal')s[speed]=1;
  const cue=cordAtSluice(s,mark(s,'Brolly')),clear=n<(speed==='normal'?211:212);
  assert.equal(cue.clear,clear);assert.equal(cue.cut>0,clear);
  dash(j,1);
  assert.equal(!!s.fight.snipped,clear);
  assert.equal(s.enemies[0].hp,clear?259:288);
  assert.equal(s.fx.some(f=>!!f.sluiceCord),clear);
 }
 const empty=sluiceTrip();dash(empty,39);
 empty.press('dash');wait(empty,34,{x:-1,y:0});
 assert.equal(empty.s.p.steps,0);
 assert.match(task(empty.s),/横走/);
 wait(empty,159,{x:-1,y:0});assert.equal(empty.s.p.hp,102);
});

function recorder(reduced=false){
 const record=()=>({pieces:[],ribbon(...points){
  for(const [x,y,h,c,a]of points)assert.ok(Number.isFinite(x+y+h+c[0]+c[1]+c[2]+a));
  // Discard hue and use only surviving centre lines and lightness.
  const centre=([x,y,z],[v,w,h])=>({x:(x+v)/2,y:(y+w)/2,z:(z+h)/2});
  const [p,q,r,s]=points,c=p[3];
  this.pieces.push({p:centre(p,q),q:centre(r,s),Y:(.2126*c[0]+.7152*c[1]+.0722*c[2])*p[4]});
 }});
 return {trace:record(),dye:record(),reduced,glow(){}};
}
function grey(s,e,reduced){
 const d=recorder(reduced);
 assert.ok(weaveSluice(s,{e,a:e.attack,tip:{...e,z:1.43}},d));
 return d.trace.pieces.filter(r=>r.Y>.197);
}
test('in monochrome an overlapping flexible loop and barbed straight shaft stay distinct, the loop closes on discharge',()=>{
 for(const reduced of [true,false]){
  const s=sluiceTrip(174).s,[u,k]=s.enemies;
  const winding=rows=>rows.filter(({p,q})=>Math.abs(p.z-q.z)>.0001&&dist(p,q)<.4);
  const barbs=rows=>rows.filter(({p,q})=>dist(p,q)>.48&&dist(p,q)<.83&&p.z>.25&&Math.abs(p.z-q.z)<.0001);
  const braid=grey(s,u,reduced),spine=grey(s,k,reduced);
  assert.ok(winding(braid).length>=24);assert.equal(winding(spine).length,0);
  assert.equal(barbs(braid).length,0);assert.ok(barbs(spine).length>=4);
  const locked=sluiceTrip(219).s;
  assert.equal(winding(grey(locked,locked.enemies[0],reduced)).length,0);
  assert.ok(barbs(grey(locked,locked.enemies[1],reduced)).length>=4);
  const j=sluiceTrip(110);dash(j,22);
  const d=recorder(reduced);recoilSluice(j.s,d);
  assert.equal(d.trace.pieces.length>0,!reduced);
  const done=recorder(reduced);wait(j,58);
  recoilSluice(j.s,done);assert.equal(done.trace.pieces.length,0);
  assert.ok(!weaveSluice({...s,id:'Loom'},{e:u,a:u.attack},recorder()));
 }
});

test('fish and hand stop on the near side of the real burner, shoulder and round tip are included',()=>{
 const s=sluiceTrip(201).s,k=mark(s,'Koi'),p=s.p;
 const needle=fishAtSluice(s,k);
 near(needle.r,p.r+.407);
 for(const q of needle.outline){
  assert.ok(onScreenLine(s,k.origin,q));assert.ok(tipLine(k,{...q,r:p.r+.0001}));
 }
 const o={x:-38.32,y:-10.02},site={...k,origin:o,a:0};
 const post=fishAtSluice(s,site);
 assert.ok(dist(post.tip,o)<4);assert.ok(!onScreenLine(s,o,ahead(post.tip,0,.036)));
 for(const q of post.outline)assert.ok(onScreenLine(s,o,q));
 const before=sluiceTrip(0,'red-before-lock').s;
 assert.equal(palmAtSluice(before,mark(before,'Twins')),null);
 for(const [n,tag]of [[0,'first-click'],[12,'second-click'],[0,'red-commit']]){
  const f=sluiceTrip(n,tag).s,a=mark(f,'Twins'),g=patterns[a.id],q=palmAtSluice(f,a);
  assert.ok(q&&q.inside);
  near(q.back,p.r*.891+.44);
  for(const pt of q.outline){
   assert.ok(onScreenLine(f,q.o,pt));
   assert.ok(inArc(q.o,a.a,g.reach,g.spread,lerp(q.o,pt,.99999),p.r*.891));
  }
  assert.ok(inArc(q.o,a.a,g.reach,g.spread,ahead(q.o,a.a+PI,q.back-.001),p.r*.891));
  assert.ok(!inArc(q.o,a.a,g.reach,g.spread,ahead(q.o,a.a+PI,q.back+.001),p.r*.891));
  const bent=palmAtSluice(f,{...a,origin:o,a:0});
  for(const pt of bent.outline)assert.ok(onScreenLine(f,o,pt));
  assert.ok(bent.outline.some(pt=>dist(o,pt)>4));
  for(const change of [{contact:true},{locked:false},{stage:'recover'}])
   assert.equal(palmAtSluice(f,{...a,...change}),null);
 }
});

test('only the three solo sentry cuts lose the blade, and only the double palm throws clay low over the floor',()=>{
 for(const [n,tag,key]of [[37,'first-click','twinLeft'],[32,'second-click','twinRight'],[56,'red-commit','floodgate']]){
  const s=sluiceTrip(n,tag).s,f=s.fx.find(v=>v.enemy&&v.kind==='cut');
  assert.equal(sentryStrike(s,f),key);
  assert.deepEqual(Object.keys(patterns).filter(id=>patterns[id].reach===f.r&&patterns[id].spread===f.spread),[key]);
  for(const change of [{enemy:false},{kind:'wave'},{r:f.r+.01},{spread:f.spread+.01}])
   assert.equal(sentryStrike(s,{...f,...change}),null);
  assert.equal(sentryStrike({...s,id:'Grove'},f),null);
  assert.equal(sentryStrike({...s,fight:{...s.fight,key:'hunt'}},f),null);
  assert.equal(sentryStrike({...s,fight:{...s.fight,index:0}},f),null);
  const ink=recorder();
  palmImpact(s,f,key,ink);
  const strokes=ink.trace.pieces;
  assert.ok(strokes.length);
  assert.ok(strokes.every(({p,q})=>onScreenLine(s,f,p)&&onScreenLine(s,f,q)));
  if(key==='floodgate'){
   assert.ok(strokes.every(({p,q})=>Math.max(p.z,q.z)<.512));
   assert.ok(ink.dye.pieces.length);
   assert.equal(s.p.hp,50);
  }else{
   assert.ok(strokes.every(({p,q})=>Math.min(p.z,q.z)>.8&&dist(p,f)<2.89));
  }
 }
});
