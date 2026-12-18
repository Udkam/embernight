import test from 'node:test';
import assert from 'node:assert/strict';
import {paintSightOptic,sightOptic} from '../src/game/ebb/sight-optics.js';
const ray=(id,owner,wind)=>({id,owner,wind,t:.44,kind:'ray',shape:'lane',reach:11.677,r:.462});
test('paired crystal source keeps its cadence if the first active ray expires and never changes other areas',()=>{
 const owners=new Map([[1,'Prism'],[2,'Lens']]);
 for(const assist of [false,true]){
  const season=assist?1.17:1,space={id:'Sight',assist};
  const a=ray(1,1,1.062*season),b=ray(2,1,1.29*season);
  assert.equal(sightOptic(space,a,[a,b],owners).order,1);
  assert.equal(sightOptic(space,b,[a,b],owners).order,2);
  assert.equal(sightOptic(space,b,[b],owners).order,2);
  assert.equal(sightOptic(space,a,[a],owners).order,1);
 }
 const a=ray(1,2,1.617);
 assert.equal(sightOptic({id:'Sight'},a,[a],owners).lens,true);
 assert.equal(sightOptic({id:'Arcade'},a,[a],owners),null);
});
test('the light rails close exactly on the original threat boundaries and never leave a visual center fill during early preview',()=>{
 const a=ray(1,1,1.062),key={lens:false,order:2},geoms=[],d={shape(q,f){geoms.push([q,f]);},segment(){}};
 paintSightOptic(d,key,a,(x,y)=>[x,y],.27,false);
 assert.equal(geoms.length,0);
 paintSightOptic(d,key,{...a,t:.979},(x,y)=>[x,y],.92,false);
 assert.deepEqual(geoms[0][0],[[0,-a.r],[a.reach,-a.r],[a.reach,a.r],[0,a.r]]);
});