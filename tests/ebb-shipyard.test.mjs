import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {clearanceMesh} from './surface-clearance.mjs';
import {shipyardWalk,shipRoutes,launchWalk} from './ebb-shipyard-walk.mjs';
import {yardBed} from '../src/game/ebb/shipyard-earth.js';
import {shipHouses,nightWindows} from '../src/game/ebb/shipwright-quay.js';
import {bendingMould} from '../src/game/ebb/bending-bed.js';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {inside,areas} from '../src/game/land.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {quayAction,readMooring} from '../src/game/ebb/drift.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {legacyGradeFloor,gradeSupport} from '../src/game/tide/ground.js';

const beds=['AirlockToWharfTrestle','GillsToAirlock','KeelboneToAirlock','CrystalToAirlock'];

function contours(way){
 const top=clearanceMesh(),foot=clearanceMesh();
 yardBed(way,top,foot);
 let seen=0,gaps=0,highest=-1,lowest=1,shoulder;
 const [l,r,n,s]=way.bank.bounds;
 for(let x=l;x<r;x+=.291)for(let y=n;y<s;y+=.271){
  const {edge,floor}=gradeProfile(way.bank,x,y);
  if(edge<.257)continue;
  const p={x,y,floor};
  const a=gradeSupport(p,.256,null);
  if(!a||a.way.slug!==way.slug)continue;
  const frame=top.heights(x,y);
  if(!frame.length){gaps++;continue;}
  const vs=[...frame,...foot.heights(x,y)],high=Math.max(...vs)-floor;
  seen++;lowest=Math.min(lowest,high);highest=Math.max(highest,high);
  if(!shoulder&&floor>.28&&way.points.slice(1).every(([u,v],i)=>{
    const [q,z]=way.points[i],dx=u-q,dy=v-z;
    const t=Math.max(0,Math.min(1,((x-q)*dx+(y-z)*dy)/(dx*dx+dy*dy)));
    return Math.hypot(x-q-t*dx,y-z-t*dy)>way.width*.5+.19;
  }))shoulder=[x,y,floor];
 }
 return {seen,gaps,highest,lowest,shoulder};
}

function flags(view){
 const lane=crossings.AirlockToWharfTrestle;
 const hits=[],stats={facets:0,samples:0};
 function test(x,h,y,j){
  if(h<.08)return;
  stats.samples++;
  const p={x,y};
  const id=['WharfTrestle','Airlock'].find(k=>inside(areas[k],p,.036));
  const q=gradeSupport(p,.036,null);
  const watch=y>166.481&&y<171.619&&x>311&&x<319&&Math.abs(y-(168.481+(x-309.447)*1.319/8.953))<1.99;
  const label=id||q?.way.slug||watch&&'watch';
  if(label&&h>(q?.floor||0)+.079)hits.push({x,h,y,j,label});
 }
 function panel(points){
  stats.facets++;
  const v=points.map(([x,h,y])=>view==='shop'?[x+302,h,y+170]:[x,h,y]);
  for(let i=1;i<v.length-1;i++){
   const a=v[0],b=v[i],c=v[i+1];
   const n=Math.ceil(Math.max(1,Math.hypot(a[0]-b[0],a[2]-b[2]),Math.hypot(a[0]-c[0],a[2]-c[2]))/.37);
   for(let k=0;k<=n;k++)for(let l=0;l<=n-k;l++){
    const P=a.map((u,j)=>u+(b[j]-u)*k/n+(c[j]-u)*l/n);
    test(...P,stats.facets);
   }
  }
 }
 const batch={facet:panel};
 if(view==='shop')shipHouses(batch,panel);
 else bendingMould(lane,batch);
 return {hits,stats};
}

test('all four work surfaces keep the surveyed footsteps, including the old flat progress at both ends',()=>{
 for(const id of shipRoutes){
  const {images,j}=shipyardWalk(id);
  assert.equal(j.s.id,'Airlock');
  assert.equal(j.s.p.floor,0);
  let oldCount=0;
  for(const [,cp] of images){
   assert.ok(validCheckpoint(cp));
   const {p}=cp.state;
   if(p.floor<.197)continue;
   const state=structuredClone(cp.state);
   state.p.floor=0;
   const old=checkpoint(state);
   assert.equal(legacyGradeFloor(state),p.floor);
   const k=replayTheater(old);
   assert.deepEqual([k.s.p.x,k.s.p.y,k.s.p.floor],[p.x,p.y,p.floor]);
   for(const extra of [{death:{}},{fight:{}},{cut:{}},{id:'Posthouse'}]){
    assert.equal(legacyGradeFloor({...state,...extra}),null);
   }
   oldCount++;
  }
  assert.ok(oldCount>=2,id);
 }
});

test('cliffs stay below the deck mesh and the extension cannot accept a forged flat position',()=>{
 for(const slug of beds){
  const path=crossings[slug],{seen,gaps,highest,lowest,shoulder}=contours(path);
  assert.ok(seen>2000&&shoulder,slug);
  assert.equal(gaps,0,slug);
  assert.ok(highest<.042&&lowest>-.069,[slug,highest,lowest].join(' '));
  const [x,y]=shoulder;
  for(const id of [path.street,path.end])assert.equal(legacyGradeFloor({p:{x,y,floor:0},id}),null);
 }
});

test('sample not only the corners but the caulker’s eaves, window reveals and the bending mould across their faces',()=>{
 for(const view of ['shop','mould']){
  const {hits,stats}=flags(view);
  assert.ok(stats.facets>1100&&stats.samples>30000);
  assert.deepEqual(hits.slice(0,3),[],view);
 }
});

test('the winch pays out exactly once and the used handle no longer chases the departing player', {skip:!process.env.EAVES_FIXTURE},()=>{
 const src=JSON.parse(readFileSync(join(process.env.EAVES_FIXTURE,'238-WharfTrestle-before-rig-real.json'),'utf8'));
 const {images}=launchWalk(src);
 const p=Object.fromEntries(images.map(([key,cp])=>[key,cp.state]));
 assert.equal(roadAllowed(p.start,crossings.DriftMooring),false);
 assert.equal(roadAllowed(p.tug,crossings.DriftMooring),true);
 assert.equal(deepSignal(p.outside)?.id,undefined);
 assert.equal(deepSignal(p.outside,true)?.id,'trestleCrank');
 for(const k of ['brass','over','start','again'])assert.equal(deepSignal(p[k]).id,'trestleCrank');
 for(const k of ['knee','mouth']){
  assert.notEqual(deepSignal(p[k],true)?.id,'trestleCrank');
  assert.equal(deepSignal(p[k],true)?.id,deepSignal(p[k])?.id);
 }
 const j=replayTheater(checkpoint(p.start));
 const sample=()=>quayAction(j.s,roadAllowed(j.s,crossings.DriftMooring),false);
 assert.deepEqual([sample().open,sample().pull],[false,0]);
 j.press('interact');
 assert.equal(sample().pull,0);
 assert.equal(quayAction(j.s,true,true).pull,1);
 let prev=0;
 const wakes=[];
 for(let k=0;k<234;k++){
  j.step({});
  const t=sample(),v=nightWindows(t);
  assert.ok(t.pull>=prev&&t.pull<=1);
  assert.ok(v.drop.every(x=>x>=0&&x<=1));
  const count=v.home.reduce((a,b)=>a+b,0);
  if(count!==wakes.at(-1)?.length)wakes.push(v.home.filter(Boolean));
  if(k===32){
    const restored=replayTheater(checkpoint(j.s));
    const ready=quayAction(restored.s,true,false);
    assert.equal(ready.pull,1);
    assert.deepEqual(nightWindows(ready).home,[1,1,1]);
  }
  prev=t.pull;
 }
 assert.deepEqual(wakes.map(a=>a.length),[0,1,2,3]);
 assert.equal(prev,1);
 j.press('interact');
 assert.equal(sample().pull,1);
 assert.equal(j.s.toast.msg,readMooring(j.s));
 assert.equal(p.landing.id,'DriftDeck');
});
test('returning at night does not reuse a greeting or light a false roof route',()=>{
 const key=stage=>quayAction({id:'WharfTrestle',now:91,tide:{arc:{driftResult:stage}}},true,false);
 const bright=nightWindows(key('lights')),fast=nightWindows(key('fast')),still=nightWindows(key('still'));
 assert.ok(bright.glow.every(x=>x>.8)&&bright.drop.every(x=>x===0));
 assert.ok(fast.drop.every(x=>x>.79));
 assert.deepEqual(still.home,[0,1,0]);
 assert.ok(still.glow[1]>still.glow[0]&&still.glow[1]>still.glow[2]);
 const texts=['lights','fast','still'].map(driftResult=>readMooring({tide:{arc:{driftResult}}}));
 assert.ok(texts[0].includes('葬雪礼堂')&&texts[1].includes('百汤井'));
 for(const i of [1,2])assert.ok(!texts[i].includes('葬雪礼堂'));
});
