import test from 'node:test';
import assert from 'node:assert/strict';
import {graftCenter,graftKind,graftTip} from '../src/game/ebb/grafted-bud.js';
import {paintBossVerb} from '../src/game/ebb/boss-verb-set.js';

test('the dawn root paint, raised grain and seed mask stay within the authoritative footprint in either motion mode',()=>{
 for(const reduced of [false,true]){
  for(const t of [.56,1.2,1.5,1.72]){
   const z={kind:graftKind,graftSide:-1,x:0,y:0,a:0,r:.67,reach:4.91,t,wind:1.2};
   const ready=t>=z.wind,last=ready?graftTip(z):z.reach,points=[];
   const d={shape(){},segment(){}};
   const project=(q,h)=>{points.push([q.x,q.y,h]);return [q.x,q.y];};
   assert.equal(paintBossVerb(d,z,()=>{throw Error('unexpected geometry source');},project,.4,ready,reduced),true);
   assert.ok(points.length>=6);
   for(const [x,y,h] of points){
    assert.ok(x>=0&&x<=last+1e-8);
    assert.ok(Math.abs(y-graftCenter(z,x))<=z.r+1e-8);
    assert.ok(h>=.06&&h<=.83);
   }
  }
 }
});
