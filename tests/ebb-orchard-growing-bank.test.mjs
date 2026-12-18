import test from 'node:test';
import assert from 'node:assert/strict';
import {mountOrchardBeds,orchardBed,orchardSeedState} from '../src/game/ebb/orchard-growing-bank.js';
import {shoreProps} from '../src/game/ebb/banks.js';
import {creeks,islands} from '../src/game/ebb/delta.js';
import {areas,inside,lineDist} from '../src/game/land.js';

test('the visible north-bank trays neither enter the arena nor imply a new exit',()=>{
  const o=islands.Aurora,found=shoreProps(o).filter(orchardBed);
  assert.equal(found.length,2);
  const state={id:o.id,tide:{ledger:{},arc:{}}},all=[];
  const batch=()=>({facet(points){all.push(...points);},bake(){return {visible:true};}});
  for(const q of found){
    const draw=mountOrchardBeds(o,q,batch,null,{add(){}});
    assert.equal(typeof draw,'function');draw(state);
  }
  assert.ok(all.length>120,'working trays have model surfaces');
  assert.equal(inside(areas.Aurora,{x:o.x,y:o.y}),true);
  for(const [x,,y] of all){
    assert.equal(inside(areas.Aurora,{x:x+o.x,y:y+o.y}),false,'no north bank visual surface crosses into the convex combat ground');
    for(const {path} of creeks.Aurora){
      assert.ok(path.points.slice(1).every((b,i)=>{
        const a=path.points[i];return lineDist({x:x+o.x,y:y+o.y},{x:a[0],y:a[1]},{x:b[0],y:b[1]})>path.width*.5+.51;
      }),path.slug);
    }
  }
  assert.equal(orchardSeedState(state),'folded');
  state.tide.ledger.undertowAurora='won';
  assert.equal(orchardSeedState(state),'opened');
});

