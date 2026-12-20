import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {tideLand} from '../src/game/land.js';
import {crossings,islands,keyhole,roadAllowed} from '../src/game/ebb/delta.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {teaFrame} from '../src/game/ebb/tea-frame.js';
import {wellApron,shopFrame,springVault,springEave} from '../src/game/ebb/tea-court.js';
import {wellStation} from '../src/game/ebb/tea-well.js';
import {teaBasket} from '../src/game/ebb/tea-service.js';
import {refill,releasePhase} from '../src/game/ebb/simmer-service.js';
import {runnel,shopCentre} from '../src/game/ebb/simmer-course.js';
import {gutterCenter,gutterEnds,gutterTouch,gutterWidth} from '../src/game/ebb/boss-verb-stages.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {simmerStart,simmerReplay} from './ebb-simmer-replay.mjs';

const recorded={skip:!process.env.EAVES_FIXTURE};
const {show,named,point}=await actorStage();
const run=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
const ratios=[16/9,390/844];
const account=s=>[s.p.hp,s.cash,s.p.flasks,s.p.openRoutes,keyhole(s,'Simmer'),s.pin,
 s.stats.coins,s.tide.arc.driftResult,s.tide.arc.workshops,s.tide.arc.posts,s.tide.ledger];
function play(mode,visit,draw=true){
 const {marks,tape}=simmerReplay(mode),j=replayTheater(simmerStart());
 for(const [i,row] of tape.entries()){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,bits]=row;
   run(j,n,{x,y,light:!!(bits&1),heavy:!!(bits&2),guard:!!(bits&4)});
  }
  for(const [key,at] of Object.entries(marks))if(at===i+1){
   if(draw)show(j.s);
   visit(j,key);
  }
 }
 return j;
}

test('the copper throat, ash rails and open shelf still occupy exactly the three old cores',()=>{
 const q=clearanceMesh(),o=islands.Simmer;
 assert.equal(o.props.length,3);
 wellApron(q);
 for(const p of o.props)wellStation(q,...p);
 for(const [x,z,r] of o.props){
  const centre={x:o.x+x,y:o.y+z,floor:0,openRoutes:2**24-1};
  assert.ok(!tideLand.support(centre,.377,centre));
  assert.ok(q.heights(x,z).some(h=>h>.071));
  for(let a=0;a<6.28;a+=.106)for(let d=r+.381;d<4;d+=.154){
   const u=x+d*Math.cos(a),v=z+d*Math.sin(a);
   const p={x:u+o.x,y:v+o.y,floor:0,openRoutes:2**24-1};
   if(tideLand.support(p,.377,p))assert.ok(q.heights(u,v).every(h=>h<=p.floor+.032),[u,v]);
  }
 }
 // Sample the whole lesson, both shoulders and the cut-back path.
 for(let u=0;u<=runnel.reach;u+=.137){
  for(const side of [-1.371,-1,0,1,1.371]){
   const p={x:runnel.x-u,y:runnel.y-gutterCenter(runnel,u)+side*gutterWidth(runnel,u),floor:0};
   assert.ok(tideLand.support(p,.377,p));
   assert.equal(p.floor,0);
  }
 }
});

test('the wet abutment clears the lower ice channel as well as the dry route above it',()=>{
 const below=(x,y)=>{const p={x,y,floor:-1.398,openRoutes:2**24-1};
  return tideLand.support(p,.377,p)?p.floor:null;};
 // A survey from h=0 would miss this old shoulder entirely.
 assert.ok(below(399.74,132.37)<-1.36);
 let checked=0,submerged=false;
 springVault({facet(poly){
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.134));
   for(let j=0;j<n;j++){
    const [x,h,y]=a.map((v,k)=>v+(b[k]-v)*j/n);
    if((x-383.1)*.747+(y-113.92)*.665<20.44)continue;
    if(h< -1.23)submerged=true;
    for(const d of [0,.40]){
     const floor=below(x+.665*d,y-.747*d);
     assert.ok(floor==null||h<floor+.041,JSON.stringify({x,h,y,floor}));
    }
    checked++;
   }
  }
 }});
 assert.ok(checked>0&&submerged);
 let overhang=0;
 springEave({facet(poly){
  for(const [x,h,y] of poly){
   const floor=below(x,y);
   if(floor==null)continue;
   assert.ok(h-floor>2.44,'hanging fascia above the ice channel');
   overhang++;
  }
 }});
 assert.ok(overhang>0);
});

test('a dry crossing fills the bowl while the far end still steams, with the same ledger and return shore',recorded,()=>{
 let before,early;
 play('serve',(j,key)=>{
  const s=j.s,q=refill(s);
  assert.ok(validCheckpoint(checkpoint(s)),key);
  if(key==='empty'){
   before=structuredClone(account(s));
   assert.ok(!q&&!named('SecondServing')&&!named('LadleSteam'));
  }
  assert.deepEqual(account(s),before);
  assert.equal(teaBasket(s),undefined);
  if(key==='plume'||key==='back'){
   const v=named('LadleSteam').material.uniforms;
   assert.deepEqual([v.fromLip.value,v.toBowl.value],gutterEnds(q));
   if(key==='plume')assert.ok(q.aside&&!q.poured&&v.fromLip.value===0);
   else{
    assert.ok(q.poured&&!q.spilt);
    const u=q.x-s.p.x;
    assert.ok(v.fromLip.value>u&&v.toBowl.value===q.reach);
    assert.ok(!gutterTouch(q,u,q.y-s.p.y,s.p.r*.226));
    assert.ok(gutterTouch(q,4.4,gutterCenter(q,4.4),s.p.r*.226));
   }
  }
  if(key==='ladle'){
   assert.ok(named('LadleThread').scale.y>0);
   early=point('SecondServing').z;
   assert.ok(Math.abs(point('LadleThread',0,-1,0).z-early)<.001);
   assert.ok(!refill(replayTheater(checkpoint(s)).s));
   show(s,true,ratios[1]);
   assert.ok(!named('LadleThread')&&named('SecondServing'));
  }
  if(key==='bowl')assert.ok(point('SecondServing').z>early&&!named('LadleThread'));
  if(key==='shore'){
   assert.ok(roadAllowed(s,crossings.AxleLanding)&&s.p.floor>.5);
   assert.ok(!q&&!named('LadleSteam')&&!named('SecondServing'));
   const p=replayTheater(checkpoint(s)).s.p;
   assert.deepEqual([p.x,p.y,p.floor],[s.p.x,s.p.y,s.p.floor]);
  }
 });
});

test('early returns spill, waiting through the plume does not refill, stepping out allows a clean retry',recorded,()=>{
 const j=play('early',(j,key)=>{
  if(key==='bowl')assert.ok(refill(j.s).spilt&&!named('SecondServing'));
 });
 run(j,544);
 assert.ok(refill(j.s).spilt&&!refill(j.s).poured);
 walkTheater(j,[[377.78,149.29]]);
 assert.ok(!refill(j.s));
 walkTheater(j,[[376.06,147.26],[377.78,149.29]]);
 run(j,145);
 const steam=refill(j.s),t=steam.t;
 j.press('pause');run(j,294);
 assert.equal(t,steam.t);
 j.press('pause');
 assert.equal(steam,refill(j.s));
 // Watch for the first bare stone. Walking the same route on a full
 // plume was the failed attempt above.
 for(let n=0;n<166&&gutterEnds(steam)[0]<.73;n++)run(j,1);
 assert.ok(gutterEnds(steam)[0]>.72&&gutterEnds(steam)[0]<1);
 walkTheater(j,[[377.78,146.64]]);
 assert.ok(refill(j.s).poured&&!refill(j.s).spilt);
 assert.deepEqual([j.s.p.hp,j.s.cash],[100,502]);
});

test('neither loading a foot on the trough nor walking away causes an encounter, a hint or a kettle task',recorded,()=>{
 const j=replayTheater(simmerStart()),s=j.s;
 run(j,504);
 assert.ok(!refill(s)&&!teaBasket(s)&&!s.fight);
 const prompt=deepSignal(s)?.id,toast=s.toast?.msg;
 run(j,1,{y:-1});
 assert.ok(refill(s));
 assert.equal(s.toast?.msg,toast);
 assert.equal(deepSignal(s)?.id,prompt);
 const copy=replayTheater(checkpoint(s));
 assert.ok(!refill(copy.s)&&!copy.s.fight&&!teaBasket(copy.s));
 run(j,342);
 assert.ok(refill(s).spilt&&!refill(s).poured);
 walkTheater(j,[[377.92,139.93]]);
 assert.ok(!refill(s)&&!s.fight);
});

// Project the real roof and abutments into the camera plane. A positive
// depth difference means the eave hides the sampled head or gripping hand.
function sightline(phi){
 const c=Math.cos(phi),s=Math.sin(phi),view=clearanceMesh();
 const project=(x,y,h)=>[x,y*c+h*s,y*s-h*c];
 for(const name of ['TeaWellEave','AshVault']){
  const m=named(name),a=m.geometry.attributes.position,idx=m.geometry.index;
  for(let i=0;i<(idx?.count||a.count);i+=3)view.add([0,1,2].map(k=>{
   const v=new Vector3().fromBufferAttribute(a,idx?idx.getX(i+k):i+k).applyMatrix4(m.matrixWorld);
   return project(v.x,v.z,v.y);
  }));
 }
 return p=>{
  const [x,z,y]=project(p.x,p.y,p.z);
  return view.heights(x,y).every(h=>h<z);
 };
}
test('a first clear can skip every combat draw and still show the two children sharing, releasing and holding the pot',recorded,()=>{
 assert.ok(Math.hypot(shopCentre.x-shopFrame.x,shopCentre.z-shopFrame.z)<.001);
 const start={x:380,z:143,w:32,phi:.716};
 let before,between,receipt;
 play('window',(j,key)=>{
  const s=j.s;
  if(s.fight){
   assert.equal(teaFrame(s,ratios[1],start),start);
   assert.ok(!refill(s));
  }
  if(key==='letter'){
   assert.equal(deepSignal(s)?.id,'letter');
   assert.equal(releasePhase(s),0);
   receipt=checkpoint(s);
   return;
  }
  if(!['glass','window','lowered'].includes(key))return;
  const beforeFrame=structuredClone(account(s));
  for(const ratio of ratios){
   show(s,false,ratio);
   const f=teaFrame(s,ratio,start),sight=sightline(f.phi);
   assert.ok(Math.abs(s.p.x-f.x)<.46*f.w);
   assert.ok(Math.abs(s.p.y-f.z)*Math.sin(f.phi)<.46*f.w/ratio);
   for(const name of ['SixJinShoulders','FineSnowShoulders']){
    for(const h of [.54,1.08,1.38,1.51])assert.ok(sight(point(name,0,h,.064)),name+' / '+h);
   }
   for(const name of ['SixJinGrip','FineSnowGrip','SharedWarmKettle'])assert.ok(sight(point(name)),name);
  }
  const hand=point('SixJinGrip'),kettle=named('SharedWarmKettle').rotation.z;
  if(key==='glass'){
   assert.equal(releasePhase(s),0);
   before=hand;
  }
  if(key==='window'){
   assert.ok(releasePhase(s)>0&&releasePhase(s)<1);
   assert.ok(hand.z<before.z&&hand.x<before.x);
   assert.ok(kettle<0);
   between=kettle;
  }
  if(key==='lowered'){
   assert.equal(releasePhase(s),1);
   assert.ok(kettle<between&&hand.z<before.z-.26);
  }
  assert.deepEqual(account(s),beforeFrame);
 },false);
 assert.ok(validCheckpoint(receipt));
 const loaded=replayTheater(receipt);
 assert.equal(releasePhase(loaded.s),1);
 show(loaded.s);
 assert.ok(named('SharedWarmKettle').rotation.z<between);
 walkTheater(loaded,[[391.32,137.83],[395.76,136.69]]);
 const p=loaded.s;
 show(p,true,ratios[1]);
 assert.equal(releasePhase(p),1);
 assert.ok(named('SimmerWarmBlind')&&!named('SimmerUnlitBlind'));
 assert.ok(teaFrame(p,ratios[1],start,true).w>teaFrame(p,ratios[1],start,false).w);
 const other=replayTheater(simmerStart());
 show(other.s);
 assert.ok(named('SimmerUnlitBlind')&&!named('SimmerWarmBlind'));
 assert.ok(!named('SharedWarmKettle')&&!named('SixJinGrip')&&!named('FineSnowShoulders'));
});
