import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside} from '../src/game/land.js';
import {lighting} from '../src/game/lacquer.js';
import {crossings,creeks,islands} from '../src/game/ebb/delta.js';
import {gateAt} from '../src/game/ebb/moon-pool.js';
import {quarryBeds} from '../src/game/ebb/river-crag.js';
import {grindstone,riverCourses,tally} from '../src/game/ebb/river-imprint.js';
import {cutOutlet,outletFrame} from '../src/game/ebb/quarry-outlets.js';
import {sightBend} from '../src/game/ebb/sight-inlet.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {inkPass} from './ebb-ink-outlet-replay.mjs';

const o=islands.Arcade;
const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b);
test('all seven channels include their own mouth and first turn, even when cut from the far shore',()=>{
 const engraved=riverCourses(o);
 assert.equal(engraved.length,7);
 assert.deepEqual(engraved.map(q=>q.path),creeks.Arcade.map(q=>q.path));
 assert.deepEqual(engraved.filter(x=>x.channel).map(q=>q.slug).sort(),['ThreadedLanterns','UnlitConstellation']);
 for(const {sample,path} of engraved){
  const center=[o.x,o.y],p=path.points;
  const ordered=dist(p[0],center)<dist(p.at(-1),center)?p:p.toReversed();
  assert.deepEqual(sample[0],tally);
  assert.deepEqual(sample.slice(-2),ordered.slice(0,2).map(([x,y])=>[x-o.x,y-o.y]));
 }
 const {mat}=grindstone(o,lighting({info:{}}),engraved);
 assert.ok(mat.fragmentShader.length>100);
 assert.equal(mat.uniforms.printGain.value,0);
});

test('the weathering shelf never covers a road, the quarry, or the adjacent yards',()=>{
 const near=Object.keys(islands).map(k=>areas[k]).filter(a=>Math.hypot(o.x-a.x,o.y-a.y)<69);
 let samples=0;
 quarryBeds({facet(poly){
  const a=poly[0];
  for(let j=1;j+1<poly.length;j++)for(let i=0;i<=5;i++)for(let k=0;k<=5-i;k++){
   const [x,y,z]=a.map((p,h)=>p+(poly[j][h]-p)*i/5+(poly[j+1][h]-p)*k/5);
   if(y<=.004)continue;
   samples++;
   const here={x:x+o.x,y:z+o.y};
   assert.equal(!!gateAt(o,x,z,.142),false);
   for(const area of near)assert.ok(!inside(area,here),area.id);
  }
 }});
 assert.ok(samples>11000);
});

test('both outlets have continuous beds, full-width mitres and no upright cap at the elbow',()=>{
 for(const link of [crossings.ArcadeToMayfly,crossings.SightToArcade]){
  const {marsh,at,len,w}=outletFrame(link);
  const seam=marsh?{at:(_,s,h)=>at(len,s,h)}:sightBend(link);
  const points=[];
  cutOutlet(link,{facet:r=>points.push(...r)},{facet(){}});
  const meets=(s,h)=>{
   const b=seam.at(0,s,h),a=at(len,s,h);
   const close=q=>Math.hypot(...q.map((v,i)=>v-b[i]))<1e-6;
   assert.ok(close(a));
   assert.ok(points.some(close),link.slug+' misses '+s+' at '+h);
  };
  for(const sign of [-1,1])meets(sign*w,marsh?-.076:.018);
  meets(0,marsh?-.076:-.036);
  assert.ok(points.every(p=>p.every(Number.isFinite)&&p[1]<.22));
 }
});

test('from a real charter win the raised shelves stay to the side and both outgoing roads have continuous meshes',async()=>{
 const stage=await actorStage();
 for(const [id,tag] of [['Mayfly','FerryRill'],['Sight','ChiselCut']]){
  const seen=[];
  inkPass(id,{visit(key,j){
   if(!['table','offer','run','elbow'].includes(key))return;
   stage.show(j.s);
   if(key==='table'){
    const rock=stage.bounds('QuarryStrata');
    assert.ok(rock.bottom<-1&&rock.top>4);
    assert.ok(stage.named('WestBendingPine')&&stage.named('RiverStone'));
   }else assert.ok(stage.named(tag),key+' '+tag);
   seen.push(key);
  }});
  assert.deepEqual(seen,['table','offer','run','elbow']);
 }
});
