import test from 'node:test';
import assert from 'node:assert/strict';
import {bankWalk} from './ebb-bank-walk.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {outerSkin} from '../src/game/ebb/escarpment.js';
import {shardPhase} from '../src/game/ebb/shale-glaze.js';
import {marks} from '../src/game/ebb/star-exchange.js';
import {starView} from '../src/game/street-frame.js';
import {bankImprint,drawStreets} from '../src/game/ebb/river-map.js';
import {displayedNotice} from '../src/game/hud.js';

for(const name of ['ReedTowpath','CalibrationWalk']){
 const w=crossings[name],b=w.bank;
 test(name+' is a two-way walk; load the middle of its former flat deck without moving a step sideways',()=>{
   const {source,j,images}=bankWalk(name);
   assert.ok(validCheckpoint(source));
   assert.equal(j.s.id,w.end);
   assert.equal(j.s.p.floor,0);
   const crest=images.find(([n])=>n==='crest4')[1];
   const back=images.find(([n])=>n==='return4')[1];
   assert.ok(validCheckpoint(crest)&&validCheckpoint(back));
   assert.equal(back.state.id,w.street);
   const {x,y,floor}=crest.state.p;
   assert.ok(floor>(name==='ReedTowpath'?.61:1.91));
   for(const id of [w.street,w.end]){
     const old=structuredClone(crest.state);old.p.floor=0;old.id=id;
     assert.equal(legacyGradeFloor(old),floor);
     if(id===crest.state.id){
       const copy=checkpoint(old);
       assert.ok(validCheckpoint(copy));
       const step=replayTheater(copy);
       assert.ok(Math.abs(step.s.p.floor-floor)<.002);
       assert.ok(Math.hypot(step.s.p.x-x,step.s.p.y-y)<.002);
       assert.equal(copy.state.p.floor,0);
     }
   }
   const fake=structuredClone(crest.state);fake.p.floor=0;
   const shift=name==='ReedTowpath'?[.935,3.28]:[3.09,-1.84];
   fake.p.x+=shift[0];fake.p.y+=shift[1];
   const shoulder=gradeProfile(b,fake.p.x,fake.p.y);
   assert.ok(shoulder.edge>.43&&shoulder.floor>.32);
   assert.equal(legacyGradeFloor(fake),null);
   assert.ok(!validCheckpoint(checkpoint(fake)));
   const other=structuredClone(crest.state);other.p.floor=0;other.id='Grove';
   assert.equal(legacyGradeFloor(other),null);
 });
 test(name+' exposed shoulder, folded leaves and tread agree with the swept survey',()=>{
   let probes=0,worst=0;
   const bank={facet(face){
     for(const [x,h,y] of face){
       assert.ok([x,h,y].every(Number.isFinite));
       const g=gradeProfile(b,x,y);
       if(g.edge>.09){probes++;worst=Math.max(worst,h-g.floor);}
     }
   }};
   outerSkin(b,bank,bank);
   assert.ok(probes>1200);assert.ok(worst<.135,'a raised shape crosses the walking line by '+worst);
 });
}

test('three cuts, one false slip of paper only in the forecast and one flare at the real landing',()=>{
 for(let i=0;i<marks.length;i++){
   const q={index:i,shade:(i+2)%3,state:'forecast',due:12.88};
   const a=shardPhase(q,12),b=shardPhase(q,12.8);
   assert.equal(a.i,i);assert.equal(a.decoy,q.shade);assert.ok(a.g<b.g);
   const landing={...q,state:'landed',due:13.14};
   assert.equal(shardPhase(landing,12.9).decoy,-1);
   assert.ok(shardPhase(landing,12.9).r<shardPhase(landing,13.08).r);
   assert.equal(shardPhase({...q,state:'recover'},13.6),null);
 }
 assert.equal(islands.StarExchange.props.length,2);
});

test('keep the two bank profiles, both steep thresholds and the true dirt shoulders in the paper window',()=>{
 for(const [id,name] of [['ReedWeir','ReedTowpath'],['StarExchange','CalibrationWalk'],['ReedWeir','ReedHeadgate']]){
  const route=crossings[name],p=islands[id],points=(route.bank||route.reed).points;
  const s={id,p,tide:{arc:{workshops:['Airlock']},ledger:{undertowReedWeir:'won'}}};
  for(const k of [46/32,59/32]){
   const co=q=>[(q.x-p.x)*k,(q.y-p.y)*k];
   const pairs=bankImprint(points,k,co),n=points.length;
   assert.equal(pairs.length,n*2);
   let broadest=0;
   for(let i=0;i<n;i++){
    const [x,y,,r]=points[i],mid=co({x,y}),[a,b]=[pairs[i],pairs[pairs.length-1-i]];
    const w=Math.hypot(a[0]-b[0],a[1]-b[1])*.5/k;
    assert.ok(Math.abs(a[0]+b[0]-mid[0]*2)<.002&&Math.abs(a[1]+b[1]-mid[1]*2)<.002);
    assert.ok(w>=r*.89&&w<=r*1.262);
    broadest=Math.max(broadest,w);
   }
   assert.ok(broadest>=4.68);
   const painted=[],bars=[];
   drawStreets({shape:(ps,fill)=>{if(fill)painted.push(ps)},segment:(...v)=>bars.push(v)},s,k,59,co);
   assert.ok(painted.some(ps=>JSON.stringify(ps)===JSON.stringify(pairs)));
   assert.ok(bars.length>=2);
  }
 }
});
test('the gold pin can clear the health sash, keeps reduced motion still and never overwrites an event',()=>{
 const room=islands.StarExchange,home={x:room.x,z:room.y+2.6,phi:.743,w:24};
 const now=5,q={index:0,shade:2,due:now+.33,state:'forecast'};
 const s={id:room.id,fight:{timer:now,exchange:q},toast:{msg:room.rule}};
 const directed=starView(s,16/9,home,false);
 assert.ok(directed.w>home.w&&directed.w<=home.w*1.1);
 assert.ok(directed.z>=home.z-1.502&&directed.z<home.z);
 assert.deepEqual(starView(s,16/9,home,true),home);
 assert.equal(displayedNotice(s),null);
 const older={msg:'实心星槽才落脚。脚落后才定斩向，见金缺口可弹。'};
 s.toast=older;assert.equal(displayedNotice(s),null);assert.equal(s.toast,older);
 s.toast={msg:'校星人倒下了。'};assert.equal(displayedNotice(s),s.toast);
 q.state='recover';assert.equal(starView(s,16/9,home,false),home);
});
