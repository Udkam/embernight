import test from 'node:test';
import assert from 'node:assert/strict';
import {inside,areas,tideLand} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {exposedFlight,hingedSill} from '../src/game/ebb/folding-sill.js';
import {galleryCut} from '../src/game/ebb/waiting-hall.js';
import {lanternArcadeMesh} from '../src/game/ebb/lantern-arcade-set.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {passage} from './ebb-pilot.mjs';
import {skyCheckpoint} from './ebb-sky-replay.mjs';
import {paintOnlyLayer} from '../src/game/lacquer.js';

const roads=Object.values(crossings);
test('two ordinary crossings keep both feet on the turn, including the rounded outside of the key joint',()=>{
 const doors=roads.filter(hingedSill);
 assert.deepEqual(doors.map(r=>r.slug).sort(),['ArcadeToEpicycle','ClappersToUmbra']);
 for(const r of doors){
  const {at,bend,width,lo,hi}=exposedFlight(r);
  assert.ok(lo>0&&lo<bend&&bend<hi&&hi-lo>=5.4);
  for(const side of [-1,-.5,0,.5,1]){
   const offset=side*(width-.386);
   const before=at(bend-.0001,offset),after=at(bend+.0001,offset);
   assert.ok(Math.hypot(before[0]-after[0],before[1]-after[1])<.00032);
   for(let i=0;i<=192;i++){
    const [x,y]=at(lo+(hi-lo)*i/192,offset);
    assert.ok(tideLand.support({x,y},.377,{floor:0}),r.slug+' '+[x,y]);
   }
  }
  for(const [u,room] of [[lo,r.street],[hi,r.end]]){
   const [x,y]=at(u,0);
   assert.ok(inside(areas[room],{x,y}),room);
  }
 }
});

test('the gong cut starts submerged and its flanks have thickness down to the water',()=>{
 const road=roads.find(d=>d.lantern?.kind==='gong wagon');
 const skin={facet(){}},deep=[];
 const {rows}=lanternArcadeMesh(skin,{facet(q){if(q.some(p=>p[1]<=-1.48))deep.push(q);}},skin,road);
 assert.ok(rows[0].leftRim[1]<-.8&&rows.at(-1).rim[1]<-.64);
 assert.ok(rows[0].leftCut[0]-rows[0].leftRim[0]<.06);
 assert.ok(deep.length>=(rows.length-1)*2);
});

test('walking both ways shears the watch gallery down to its real footing, including on a mid-turn load',async()=>{
 const stage=await actorStage();
 const cuts=[];
 const fromCheckpoint=skyCheckpoint('Epicycle-knock');
 passage({fromCheckpoint,collect:false,finish:false,sideTrip({walk,wait,s}){
  const inspect=(x,y)=>{
   walk({x,y},.14);wait(12);
   const cp=checkpoint(s);
   assert.ok(validCheckpoint(cp));
   const cut=galleryCut(cp.state);
   assert.equal(cut,galleryCut(s));
   cuts.push(cut);
   for(const [reduced,aspect] of [[false,16/9],[true,390/844]]){
    stage.show(cp.state,reduced,aspect);
    const front=stage.named('里弄·望更楼'),back=stage.named('望更楼·台底');
    assert.equal(!!front,cut<1);
    assert.equal(!!back,cut>.057);
    if(front){
     assert.equal(front.material.uniforms.galleryCut.value,cut);
     assert.equal(front.layers.mask,1<<paintOnlyLayer);
    }
    if(cut===1){
     assert.ok(!stage.named('等明天的人'));
     assert.ok(!stage.named('换更引子·0'));
     assert.ok(stage.bounds('望更楼·台底').top<.466);
    }
   }
  };
  inspect(200.9,-41.44);inspect(202.18,-39.21);inspect(203.17,-37.16);
  inspect(204.376,-35.78);inspect(205.82,-34.157);inspect(207.67,-31.94);
  inspect(203.71,-36.73);inspect(200.14,-41.573);inspect(196.108,-39.785);
 }});
 assert.deepEqual([cuts[0],cuts[5],cuts[8]],[1,0,1]);
 assert.ok(cuts[2]>cuts[3]&&cuts[3]>cuts[4]&&cuts[4]>0&&cuts[6]<1);
 assert.equal(galleryCut({id:'LongWatch',p:{y:-37}}),0);
});
