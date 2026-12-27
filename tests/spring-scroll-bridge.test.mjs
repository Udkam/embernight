import test from 'node:test';
import assert from 'node:assert/strict';
import {lighting} from '../src/game/lacquer.js';
import {areas} from '../src/game/land.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {inkMargin} from '../src/game/ebb/spring-ink-bridge.js';
import {dressScrollBridge,scrollWick} from '../src/game/ebb/spring-scroll-bridge.js';
import {scrollBeat} from '../src/game/ebb/spring-scroll-land.js';
import {scrollWash} from '../src/game/ebb/spring-scroll-wash.js';
import {clearanceMesh} from './surface-clearance.mjs';

const way=crossings.RegistryToLandscape;
const inset=(area,x,z)=>Math.min(...area.bounds.map(w=>(x-w.x)*w.nx+(z-w.y)*w.ny));

test('the returning sheet covers the surveyed shoreline and tucks under the page',t=>{
 const skin=clearanceMesh();
 let west=0,east=0;
 dressScrollBridge({facet(points,c,up){
  for(const [x,y,z] of points){
   assert.ok([x,y,z].every(Number.isFinite));
   if(y>=ebbEstuarySurface)continue;
   // The flared underwater foot belongs outside the navigable width.
   assert.ok(gradeProfile(way.ink,x,z).edge<.08);
   if(x<313)west++;else east++;
  }
  skin.facet(points,c,up);
 }},way);
 assert.ok(west&&east);
 let heel=0,faced=0,landing=0,inside=0,lo=Infinity,hi=-Infinity;
 for(const [start,end] of [[-115.83,-114.53],[-124.58,-123.12]]){
  for(let x=308;x<318;x+=.032)for(let z=start;z<end;z+=.032){
   const {floor,edge}=gradeProfile(way.ink,x,z);
   if(edge<.377)continue;
   const y=Math.max(...skin.heights(x,z));
   if(inset(areas.Registry,x,z)>.03&&floor>.012){
    heel++;
    if(y>floor)faced++;
   }
   const d=inset(areas.Landscape,x,z);
   if(Math.abs(d)<.135){
    landing++;
    lo=Math.min(lo,y-floor);hi=Math.max(hi,y-floor);
   }
   if(d>.58){inside++;assert.ok(y<.005,'no stone on the open page');}
  }
 }
 assert.ok(heel>200&&faced>heel*.88,'the bevel follows the rising corner inside the press');
 assert.ok(landing>950&&lo>.005&&hi<.045&&inside>1200,'the folded edge must meet the entire leaf');
 t.diagnostic('press heel '+faced+'/'+heel+', paper lip '+landing+' samples at '+lo.toFixed(4)+' to '+hi.toFixed(4)+' m');
});

test('both halves of the wet fold use one dye, without printing the other roads',()=>{
 const light=lighting({info:{}},true),{paper,stone}=scrollWash(islands.Landscape,light);
 const bridge=inkMargin(light.material(),true),lane=inkMargin(light.material());
 for(const m of [paper,stone,bridge,lane,light.material()]){
  const shader={fragmentShader:m.fragmentShader};
  m.onBeforeCompile(shader);
  assert.equal(shader.fragmentShader.includes(scrollWick),m===paper||m===bridge);
  assert.equal((shader.fragmentShader.match(/SUN_AFTER_VALE/g)||[]).length,1);
  assert.equal(!!m.uniforms.scrollMotion,m===paper);
 }
 assert.equal(paper.uniforms.printGain.value,0);
 assert.equal(stone.uniforms.scrollCast.value,paper.uniforms.scrollCast.value);
});

test('walking only catches damp fibres in exploration, preserving the ink cues after map and reduced motion',()=>{
 const wash=scrollWash(islands.Landscape,lighting({info:{}},true));
 const {scrollMotion:motion,scrollPage:page,scrollTide:tide,scrollCast:cast,scrollFold:fold}=wash.paper.uniforms;
 const s={id:'Landscape',p:{x:315,y:-125,speed:2.1},tide:{arc:{inkFerry:true}},enemies:[]};
 const frame=(t,f={})=>wash.draw(s,t,f,scrollBeat(s,f));
 frame(3);
 assert.ok(motion.value>0&&motion.value<1);
 assert.deepEqual(tide.value.toArray(),[3,0,1,0]);
 s.p.speed=0;frame(4);
 assert.equal(motion.value,0);
 s.p.speed=4.8;
 s.cut={name:'inkPrologue'};
 frame(5,{paperMotion:{boat:.21,pleat:.47,inkGap:.3}});
 assert.deepEqual(fold.value.toArray(),[.47,.3,.21,1]);
 assert.equal(motion.value,0);
 s.cut=null;
 s.enemies.push({model:'Shanshui',hp:12,x:321,y:-138,phase:2});
 s.fight={key:'undertowLandscape',timer:1.625,inkAt:1,inkArt:{crossed:true}};
 frame(6);
 assert.deepEqual(tide.value.toArray(),[0,1,1,1]);
 assert.equal(page.value.w,.5);
 assert.equal(motion.value,0);
 frame(7,{atlas:true});
 assert.equal(motion.value,0);
 assert.equal(fold.value.w,-1);
 assert.deepEqual(cast.value.toArray(),[-900,-900,-900,-900]);
 frame(8,{reduced:true});
 assert.deepEqual(cast.value.toArray(),[315,-125,321,-138]);
 assert.deepEqual(tide.value.toArray(),[0,1,1,1]);
 assert.equal(page.value.w,1);
 assert.equal(motion.value,0);
 s.fight=null;
 frame(9,{reduced:true});
 assert.equal(motion.value,0);
 frame(10);
 assert.equal(motion.value,1);
 assert.deepEqual(tide.value.toArray(),[10,0,1,0]);
});
