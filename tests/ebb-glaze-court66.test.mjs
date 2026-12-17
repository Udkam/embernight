import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ahead,clear,dist,direction} from '../src/game/land.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {glazeTracks,onGlaze,glazeTemperature,validGlaze} from '../src/game/ebb/glaze-court.js';
import {touched} from '../src/game/ebb/paint.js';
import {passage} from './ebb-pilot.mjs';

const prior=JSON.parse(readFileSync(new URL('./ebb-glaze-before66.json',import.meta.url)));
function fresh(){
 const j=new Crossing(214,prior,{},{});j.resume();
 return j;
}
function preserved(data){
 const j=new Crossing(214,data,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 return j;
}

test('the three authored copper channels stay on surveyed floor, including each true dry break',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const parts=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const name of ['KilnGlazeTrack66','KilnColdStone66','KilnAmberStage66','KilnGlazingHeat66'])
  assert.equal(parts.filter(q=>q.name===name).length,1,name);
 for(const track of glazeTracks){
   assert.ok(clear(track.gap,.69,'Vitrify'));
   assert.ok(track.seg.every(seg=>seg.reach>2&&seg.r<.75));
   for(const seg of track.seg){
     for(let i=0;i<=10;i++){
       const p=ahead(seg.point,seg.a,seg.reach*i/10);
       for(const side of [-1,1])assert.ok(clear(ahead(p,seg.a+side*Math.PI/2,seg.r),.129,'Vitrify'),track.name);
     }
     for(const sign of [-1,1]){
       const p=ahead(track.gap,track.turn+sign*Math.PI/2,.493);
       assert.equal(touched({...seg.point,...seg,t:1,wind:0,spin:0,shape:'lane'},p,.085),false);
     }
   }
 }
 assert.ok(validCheckpoint(prior));assert.equal(onGlaze(fresh().s),false);
});

test('a genuine phase-two warning offers two distinct real withdrawals and punishes standing along hot copper',()=>{
 let phase2,legacyStart;
 const q=passage({fromCheckpoint:prior,collect:false,finish:false,retries:0,sideTrip({battle}){battle('Vitrify');},
  inspect(s){
   if(s.id!=='Vitrify'||!onGlaze(s))return;
   if(!legacyStart&&s.fight.timer>.282){legacyStart=checkpoint(s);return;}
   if(!phase2&&s.enemies[0].phase===2&&s.fight.strokes?.filter(z=>z.glazeTrack!=null).length===4)
     phase2=checkpoint(s);
  }});
 assert.ok(q.bouts[0]?.won);
 assert.deepEqual([q.bouts[0].hurt,q.bouts[0].domain],[26,3]);
 assert.ok(validCheckpoint(phase2));
 const impossible=structuredClone(phase2.state);
 impossible.fight.strokes.find(x=>x.glazeTrack!=null).reach+=.013;
 assert.equal(validCheckpoint(checkpoint(impossible)),false,'collision and cues cannot get different saved extents');
 const partial=structuredClone(legacyStart.state);delete partial.fight.glazeCourt;
 const historic=checkpoint(partial);
 assert.ok(validCheckpoint(historic));
 const older=preserved(historic);assert.equal(onGlaze(older.s),false,'do not rewrite an active legacy fight');
 for(let i=0;i<422;i++)older.step({x:.04,y:.07});
 assert.equal(onGlaze(older.s),false);
 assert.equal(older.s.fight?.strokes?.some(z=>z.glazeTrack!=null)??false,false);

 for(const kind of ['break','early','along']){
   const j=preserved(phase2),s=j.s,begin=s.fight.timer,slip=glazeTracks[2].gap,hit=new Set();
   assert.equal(validGlaze(s),true);
   const h=s.p.hp;
   const nstep=(n,x=0,y=0)=>{for(let i=0;i<n;i++){j.step({x,y});s.notes.length=0;for(const z of s.fight?.strokes||[])
    if(z.glazeTrack!=null&&z.hit)hit.add(z.glazeTrack+':'+z.glazeHalf);}};
   const clock=()=>s.fight.timer-begin;
   const wait=t=>nstep(Math.max(1,Math.round((t-clock())*120)));
   function walk(to,mustReach=true){
    for(let i=0;i<52;i++){
      const d=dist(s.p,to);if(d<.208)return;
      const a=direction(s.p,to);
      nstep(Math.min(10,Math.max(1,Math.floor(d*13.653))),Math.cos(a),Math.sin(a));
    }
    if(mustReach)assert.fail('physical direction could not reach the dry point');
   }
   assert.equal(glazeTemperature(s,2,1),1);
   if(kind==='break'){
     walk({x:slip.x,y:s.p.y});wait(1.475);
     assert.equal(glazeTemperature(s,2,1),2);
     walk({x:slip.x,y:slip.y+1.92});assert.ok(s.p.y>slip.y+1.7&&clock()>1.72);
   }else if(kind==='early'){
     walk({x:s.p.x,y:slip.y+1.92});assert.ok(clock()<.4);
     wait(1.617);assert.equal(glazeTemperature(s,2,1),2);
   }else{
     walk({x:s.p.x+.495,y:s.p.y},false);wait(1.558);
   }
   assert.deepEqual([...hit],kind==='along'?['2:1']:[],kind);
   assert.equal(s.p.hp,kind==='along'?h-17:h,kind);
 }
});
