import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {juryRoom,juryArrival,juryKey,tribunalBeat,juryArrivalFrame,jurySpawnSpot} from '../src/game/ebb/jury-director.js';
import {juryPass} from '../src/game/ebb/backstage.js';
import {jurySwitchoff} from '../src/game/ebb/jury-coda.js';
import {creeks,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {areas,dist,direction,move,clear} from '../src/game/land.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {parts} from '../src/game/tide/music.js';
import {clearanceMesh} from './surface-clearance.mjs';

const options={seed:214,order:[1],finish:false,collect:false};
const sample=()=>passage({...options,snap:['Wings-won','Judges-intro','Judges-start','Judges-won']});
const fork=d=>{assert.ok(validCheckpoint(d));const j=new Crossing(d.state.seed,d,{},{});j.resume();return j;};
const play=j=>{
 for(let i=0;i<530&&!j.s.fight;i++)j.step({});
 const s=j.s;assert.equal(s.fight?.key,juryKey);const e=s.enemies[0];
 return [s.p.x,s.p.y,s.p.hp,s.cash,e.x,e.y,e.hp,e.model,s.tide.arc.attempts[juryKey]];
};
test('one legal theatre cue precedes combat; playing, skipping and restoring arrive at the same boss state',()=>{
 const p=sample(),q=p.images.find(([k])=>k==='Judges-intro')?.[1];
 assert.ok(q&&q.state.cut?.name===juryArrival);
 assert.ok(p.bouts.find(v=>v.id===juryRoom&&v.won),'real ordinary input wins the rebuilt route');
 const normal=fork(q),skip=fork(q),middle=fork(q);
 assert.ok(parts[juryArrival]?.veilBank,'the rendering music clock has a registered film mix');
 const pre=tribunalBeat(normal.s);assert.ok(pre.projection&&pre.light<.2);
 for(let i=0;i<260;i++)middle.step({});
 const mid=tribunalBeat(middle.s);assert.ok(mid.light>.6&&mid.pull>0);
 const saved=checkpoint(middle.s);assert.ok(validCheckpoint(saved));
 const copy=fork(saved);assert.ok(Math.abs(tribunalBeat(copy.s).pull-mid.pull)<.015);
 const frame=(...camera)=>({camera,actors:[]}),actor=(model,x,y)=>({model,x,y});
 const picture=(state,small,calm)=>juryArrivalFrame(state,frame,{},actor,calm,small);
 assert.equal(picture(fork(q).s,false,false).actors.length,0,'projection before the live performer');
 const calm=picture(copy.s,true,true);assert.equal(calm.juryTheatre.light,0);
 const honest=jurySpawnSpot(areas.Judges);
 let previous=null,visible=0,pose=null;
 for(let i=0;i<530&&normal.s.cut;i++){
  const a=picture(normal.s,false,false),p=a.actors[0];
  if(p){
   assert.ok(clear(p,1.05,juryRoom));
   if(previous)assert.ok(dist(previous,p)<.055);
   previous=pose=p;visible++;
  }
  normal.step({});
 }
 const live=normal.s.enemies[0];
 assert.ok(visible>38&&pose&&dist(pose,live)<.015&&dist(calm.actors[0],honest)<.015);
 assert.ok(Math.abs(pose.a-live.a)<.015&&Math.abs(calm.actors[0].a-live.a)<.015);
 skip.press('skip');
 assert.deepEqual(play(normal),play(skip));assert.deepEqual(play(copy),play(skip));
 assert.ok(!roadAllowed(skip.s,crossings.WingWashLane),'contest does not grant optional backstage shortcut');
 const older=fork(p.images.find(([k])=>k==='Judges-start')[1]);assert.equal(older.s.fight?.key,juryKey);assert.equal(older.s.cut,null);
});
test('the proscenium path is a continuous widened original way, uses the rendered tread and reads an old flat checkpoint',()=>{
 const path=crossings[juryPass],deck=path.silk,drawing=clearanceMesh();buildBackstage(drawing,path);
 assert.equal(creeks.Wings.find(q=>q.to===juryRoom).path.slug,juryPass);
 for(const road of [deck.points,deck.points.toReversed()]){
  const [a,...rest]=road,p={x:a[0],y:a[1],floor:0,r:.392,bridge:'ns',openRoutes:0};
  let peak=0;
  for(const [x,y] of rest){
   const n=Math.ceil(Math.hypot(x-p.x,y-p.y)/.105),dx=(x-p.x)/n,dy=(y-p.y)/n;
   for(let i=0;i<n;i++){
    const at={x:p.x+dx,y:p.y+dy},h=p.floor;move(p,dx,dy);
    assert.ok(dist(at,p)<.047&&Math.abs(p.floor-h)<.093,JSON.stringify([p,at]));
    if(p.floor>.42)assert.ok(drawing.heights(p.x,p.y).some(z=>Math.abs(z-p.floor)<.105),JSON.stringify(p));
    peak=Math.max(peak,p.floor);
   }
  }
  assert.ok(peak>.92);assert.equal(p.floor,0);
 }
 const q=sample(),start=q.images.find(([k])=>k==='Wings-won')[1];
 const j=fork(start),mid=deck.points.find(p=>p[2]===.96);
 for(let l=0;l<710&&dist(j.s.p,{x:mid[0],y:mid[1]})>.18;l++){
  const a=direction(j.s.p,{x:mid[0],y:mid[1]});j.step({x:Math.cos(a),y:Math.sin(a)});
 }
 assert.ok(j.s.p.floor>.92,'actual approach height');
 const flat=structuredClone(j.s);flat.p.floor=0;
 assert.ok(legacyGradeFloor(flat)>.92);
 const restore=fork(checkpoint(flat));
 assert.ok(restore.s.p.floor>.92&&dist(restore.s.p,j.s.p)<.001);
});

test('after the real verdict the work lamp points to the original west departure without granting a side gate',()=>{
 const q=sample(),win=q.images.find(([k])=>k==='Judges-won')[1],older=fork(win);
 const s=older.s,to=jurySwitchoff(s),before=checkpoint(s).state;
 assert.ok(to&&to.index===0);
 assert.ok(to.near.x<areas.Judges.x-10);
 assert.ok(clear(to.near,.377,juryRoom));
 assert.ok(!roadAllowed(s,crossings.WingWashLane));
 const active=fork(q.images.find(([k])=>k==='Judges-start')[1]);assert.equal(jurySwitchoff(active.s),null);
 assert.deepEqual(checkpoint(s).state,before);
 const way=creeks[juryRoom].find(q=>q.to==='Wings'),path=way.path.silk.points.slice().reverse();
 const route=[[s.p.x,-52.74],[406.084,-52.962],...path,[372.622,-50.588]];
 assert.equal(way.path.slug,juryPass);
 for(const [x,y] of route){
   const p=s.p;let n=0;
   for(;n<1450&&dist(p,{x,y})>.14;n++){
    const a=direction(p,{x,y});older.step({x:Math.cos(a),y:Math.sin(a)});
   }
   assert.ok(n<1450,JSON.stringify([x,y,p.x,p.y,p.floor,s.id]));
 }
 assert.equal(s.id,'Wings');assert.equal(jurySwitchoff(s),null);
 assert.ok(!roadAllowed(s,crossings.WingWashLane));assert.ok(validCheckpoint(checkpoint(s)));
});
