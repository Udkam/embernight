import test from 'node:test';
import assert from 'node:assert/strict';
import {islands} from '../src/game/ebb/delta.js';
import {ritePosts,puzzle} from '../src/game/ebb/lantern-rite.js';
import {saltRiteRoom,saltRiteMesh,mountSaltRite} from '../src/game/ebb/salt-rite-set.js';

function batch(){
 return {marks:[],cap(points,y){this.marks.push({points,y});},line(a,b,w,y){this.marks.push({points:[a,b],y});},bake(){return this;}};
}
test('Snowdrift has exact one/two/three inlays taken from the real dots; no raised puzzle collision',()=>{
 const o=islands[saltRiteRoom],world=ritePosts(o.id),lit=[batch(),batch(),batch()],etched=batch();
 const posts=saltRiteMesh(etched,lit,o);
 assert.deepEqual(posts,world);
 assert.deepEqual(lit.map(p=>p.marks.length),[1,2,3]);
 for(let i=0;i<3;i++)for(const m of lit[i].marks)for(const [u,v] of m.points){
  assert(Math.hypot(o.x+u-world[i].x,o.y+v-world[i].y)<.45);
  assert(m.y<.082);
 }
 assert(etched.marks.every(x=>x.y<.082));
});
test('salt cuts show only committed presses in original order; wrong, fight and finished clear the presentation',()=>{
 const o=islands[saltRiteRoom],group={add(...a){this.list=a;}};
 const draw=mountSaltRite(o,group,batch,null);
 const s={id:o.id,done:{[o.id]:true},tide:{ledger:{undertowSnowdrift:"won"},arc:{pledges:{3:0},secrets:[]}}};
 assert.deepEqual(puzzle(s).order,[2,0,1]);
 const visible=()=>group.list.slice(1).map(p=>p.visible);
 draw(s);assert.deepEqual(visible(),[false,false,false]);
 s.tide.arc.pledges[3]=1;draw(s);assert.deepEqual(visible(),[false,false,true]);
 s.tide.arc.pledges[3]=2;draw(s);assert.deepEqual(visible(),[true,false,true]);
 s.fight={};draw(s);assert.deepEqual(visible(),[false,false,false]);
 delete s.fight;s.tide.arc.secrets.push('ice');draw(s);assert.deepEqual(visible(),[false,false,false]);
});
