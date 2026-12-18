import test from 'node:test';
import assert from 'node:assert/strict';
import {islands} from '../src/game/ebb/delta.js';
import {watchgongKit} from '../src/game/ebb/watchgong-geometry.js';
import {watchGong,gongMotion} from '../src/game/ebb/watchgong-set.js';
import {lionRail} from '../src/game/ebb/lion-rail.js';
test('the custom bell fits inside an existing physical prop footprint and replaces no open walkway',()=>{
 const old=islands.LongWatch.props.find(([x,y])=>x===watchGong.x&&y===watchGong.y);
 assert.ok(old&&old[2]===watchGong.radius);
 assert.equal(watchgongKit.length,12);
 let tris=0;
 for(const b of watchgongKit){
  tris+=b.indices.length/3;
  for(let i=0;i<b.points.length;i+=3){
   const measured=Math.hypot(b.points[i],b.points[i+2])/10000*watchGong.scale;
   assert.ok(measured<watchGong.radius-.18,'geometry reaches beyond previous collision');
  }
 }
 assert.ok(tris>2500&&tris<4000);
});
test('visual resonances follow existing beats but never change the fight or replay in reduced motion',()=>{
 const signal=step=>Object.freeze({kind:lionRail,verbThrown:true,t:1.06,wind:1,verbStep:step});
 const clock=step=>Object.freeze({id:'LongWatch',fight:Object.freeze({strokes:Object.freeze([signal(step)])})});
 assert.equal(gongMotion(clock(1)).beat,1);
 assert.ok(Math.abs(gongMotion(clock(2)).roll)>.007);
 const calm=gongMotion(clock(2),true);
 assert.equal(calm.beat,2);assert.equal(calm.roll,0);assert.equal(calm.grip,0);
 const q=gongMotion({id:'LongWatch',done:{LongWatch:true}});
 assert.equal(q.beat,null);assert.ok(q.settled&&q.grip<-.1);
});
