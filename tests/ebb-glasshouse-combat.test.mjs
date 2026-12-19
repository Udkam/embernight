import test from 'node:test';
import assert from 'node:assert/strict';
import {direction,dist,local} from '../src/game/land.js';
import {displayedNotice} from '../src/game/hud.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {lane,penAngle} from '../src/game/ebb/strokes.js';
import {touched} from '../src/game/ebb/paint.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {glassCue,beadPair,troughs,quenchLink} from '../src/game/ebb/glass-runnel.js';
import {glassMark,paintGlass} from '../src/game/ebb/glass-sight.js';
import {glassTrip,glassQuench} from './ebb-glasshouse-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

// Reconstruct the pre-trough three strokes in memory, keeping the original
// serial and impact times, then go through the ordinary save validator.
function oldLink(cp){
 const s=replayTheater(cp).s,[q,v]=s.fight.strokes;
 const owner=s.enemies.find(e=>e.id===q.owner);
 const line=lane({...s,serial:v.id},owner,'refraction',q,direction(q,v),dist(q,v),.37,1.749,.253,12);
 line.t=q.t;
 return checkpoint(s);
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
test('both real first drops reach the trough by walking, overstepping the far rim keeps the crossbeam',()=>{
 for(const side of ['west','east','miss']){
  const s=glassQuench(side).s,marks=s.fight.strokes;
  const [a,b]=marks.filter(z=>z.kind==='bead');
  assert.equal(b.id,a.id+1);assert.equal(a.owner,b.owner);
  for(const z of [a,b]){
   assert.equal(z.r,1.313);assert.equal(z.power,12);
   near(z.life-z.wind,.259);
  }
  near(a.wind,1.218);near(b.wind,1.982);
  const pair=beadPair(s,a);
  assert.equal(pair.next,b);assert.equal(beadPair(s,b),null);
  assert.equal(deepTask(s),glassCue(s));
  if(side==='miss'){
   assert.equal(pair.link.kind,'refraction');assert.ok(!pair.quenched);
   assert.match(deepTask(s),/两珠间/);
  }else{
   assert.equal(pair.quenched.east,side==='east');assert.equal(pair.link,undefined);
   assert.match(deepTask(s),/已断.*两颗/);
  }
  assert.equal(marks.some(z=>z.kind==='tailglint'),side!=='west');
 }
});

test('a bevel, the second pearl, the player or a stale line cannot put the first drop in the water',()=>{
 const s=glassTrip(91).s,[first,second,beam]=s.fight.strokes;
 for(const q of troughs()){
  const at=(a,b)=>local(s.id,q.at(a,b)),mid=(q.start+q.end)/2;
  for(const sign of [-1,1]){
   assert.ok(q.catches(at(mid,sign*(q.half-.0001))));
   assert.ok(!q.catches(at(mid,sign*(q.half+.0001))));
   assert.ok(!q.catches(at(q.start+.01,sign*(q.half-.01))));
   assert.ok(!q.catches(at(q.end-.01,sign*(q.half-.01))));
   assert.ok(q.catches(at(q.end-.13,sign*(q.half-.13))));
  }
  const firstWet={...first,...at(mid,0),t:0},line={...beam,...at(mid,0),t:0};
  assert.ok(!quenchLink({...s,id:'Judges'},firstWet,line));
  assert.ok(!quenchLink({...s,tide:{chronicle:{modern:false}}},firstWet,line));
  assert.ok(!quenchLink(s,{...second,...at(mid,0),t:0},line));
  assert.ok(!quenchLink({...s,p:at(mid,0)},{...first,t:0},{...beam,t:0}));
  for(const change of [{t:.01},{id:line.id+1},{owner:line.owner+1},{x:line.x+.1},{hit:true}])
   assert.ok(!quenchLink(s,firstWet,{...line,...change}));
  assert.equal(line.cut,false);assert.ok(quenchLink(s,firstWet,line));
  assert.equal(line.cut,true);assert.ok(!quenchLink(s,firstWet,line));
 }
});

test('the same west approach retains the old signed line and projectile, a fresh quench removes only the line',()=>{
 const cp=checkpoint(glassQuench('west',81).s),old=oldLink(cp);
 assert.ok(validCheckpoint(cp)&&validCheckpoint(old));
 assert.equal(old.state.serial,cp.state.serial);
 assert.deepEqual(old.state.fight.strokes.slice(0,2),cp.state.fight.strokes);
 for(const sample of [cp,old]){
  const j=replayTheater(sample),s=j.s,hits=[];
  const [q,,line]=s.fight.strokes;
  assert.equal(!!beadPair(s,q).quenched,sample===cp);
  assert.equal(s.p.hp,89);
  for(let i=0;i<290;i++){
   const hp=s.p.hp;j.step({});
   if(hp!==s.p.hp)hits.push([i+81,s.p.hp]);
  }
  assert.deepEqual(hits,sample===cp?[[211,78]]:[[211,78],[302,66]]);
  if(line)assert.equal(line.hit,true);
 }
 for(const [x,y,hitA,hitB]of [[-1,0,true,false],[1,0,false,true],[1,1,false,false]]){
  const j=replayTheater(cp),[a,b]=j.s.fight.strokes;
  for(let i=0;i<256;i++)j.step(i<42?{x,y}:{});
  assert.equal(a.hit,hitA);assert.equal(b.hit,hitB);
 }
});

function draw(s,z,reduced=false){
 const a=penAngle(z),c=Math.cos(a),k=Math.sin(a),shapes=[],lines=[];
 const path=(u,v)=>[u*c-v*k,u*k+v*c];
 const arc=(r,b=0,angle=Math.PI*2,n=44)=>Array.from({length:n+1},(_,i)=>
  [r*Math.cos(b+angle*i/n),r*Math.sin(b+angle*i/n)]);
 const project=(p,h)=>[p.x-z.x,p.y-z.y-h*.72];
 const d={shape:pts=>shapes.push(pts),segment:(...v)=>lines.push(v.slice(0,4))};
 paintGlass(d,s,z,path,arc,reduced,project);
 assert.ok([...shapes.flat(2),...lines.flat()].every(Number.isFinite));
 return {shapes,lines,path};
}
test('the molten centre changes hands before the second impact, and only a real wet landing splashes',()=>{
 const s=glassTrip(91).s,[a,b]=s.fight.strokes;
 assert.equal(draw(s,a).lines.length,1);assert.equal(draw(s,b).lines.length,0);
 assert.equal(draw(s,a,true).lines.length,1);
 const next=glassTrip(217).s,[land,wait]=next.fight.strokes;
 assert.ok(land.t>=land.wind&&wait.t<wait.wind);
 assert.equal(draw(next,land).lines.length,0);assert.equal(draw(next,wait).lines.length,1);
 const wet=glassQuench('west',224).s,z=wet.fight.strokes[0];
 assert.equal(draw(wet,z).lines.length,6);assert.equal(draw(wet,z,true).lines.length,0);
 assert.ok(s.toast?.msg);assert.equal(displayedNotice(s),null);
 const other={msg:'判影关'};
 assert.equal(displayedNotice({...s,toast:other}),other);
 assert.equal(displayedNotice({...s,fight:null}),s.toast);
 assert.match(deepTask(glassTrip().s),/入槽/);
 assert.match(deepTask(glassTrip(311).s),/光带/);
 assert.match(deepTask(glassTrip(513).s),/横扫/);
});

test('the fan, droplets and rotating strip trace the real padded strike, including the last live frame',()=>{
 for(const s of [glassTrip(91).s,glassTrip(41,'fan').s,glassTrip(513).s,glassTrip(579).s]){
  const pad=s.p.r*.226;
  for(const z of s.fight.strokes){
   assert.ok(glassMark(s,z));assert.ok(!glassMark({...s,id:'Judges'},z));
   const {shapes,lines,path}=draw(s,z);
   const outline=shapes[z.kind==='tailglint'?1:0];
   const hit=([x,y])=>touched(z,{x:z.x+x,y:z.y+y},pad);
   if(z.shape==='lane'){
    for(const [i,[x,y]]of outline.entries()){
     const along=i===0||i===3?-pad:z.reach+pad;
     const [u,v]=path(along,(i<2?-1:1)*(z.r+pad));
     near(x,u);near(y,v);
    }
    assert.ok(hit(path(z.reach/2,z.r+pad-.001)));
    assert.ok(!hit(path(z.reach/2,z.r+pad+.001)));
    if(z.kind==='tailglint'){
     const end=draw(s,{...z,t:z.life-.0001});
     const travel=q=>Math.hypot(q[0][0]-q.at(-1)[2],q[0][1]-q.at(-1)[3]);
     assert.ok(travel(lines)>1&&travel(end.lines)<.01);
     assert.ok(end.shapes.length>0);
    }
   }else{
    for(const p of outline.slice(z.kind==='shadow'?1:0))near(Math.hypot(...p),z.r+pad);
    assert.ok(hit(path(z.r+pad-.001,0)));assert.ok(!hit(path(z.r+pad+.001,0)));
    if(z.kind==='shadow')assert.ok(!hit(path(-z.r*.55,0)));
   }
   for(const changed of [{hit:true},{cut:true},{t:z.life}]){
    const inactive=draw(s,{...z,...changed});
    assert.equal(inactive.shapes.length+inactive.lines.length,0);
   }
  }
 }
});
