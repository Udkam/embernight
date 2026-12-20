import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,dist,inside,tideLand} from '../src/game/land.js';
import {lots,within,surveyFoot} from '../src/game/terrain.js';
import {layPlot} from '../src/game/terrain-stage.js';
import {deepGuide} from '../src/game/ebb/passage.js';
import {lead} from '../src/game/ebb/skiff.js';
import {stageCoast,outlines} from '../src/game/ebb/shore-chart.js';
import {pressGrade,steamingCourt} from '../src/game/ebb/prop-room-terrace.js';
import {dryRibs} from '../src/game/ebb/prop-room-rinse.js';
import {bundleShed} from '../src/game/ebb/prop-room-shed.js';
import {frame,stain} from '../src/game/ebb/festival-joinery.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {propReplay} from './ebb-prop-replay.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

const lot=lots.find(k=>k.outline===steamingCourt.outline);
const stops=['stoop1','pit1','pit6','rake2','rake4','cut3','turn1','cut1','pit3','fold1','back-cut2'];
let saved;
function visit(){
 if(!saved){
  const snap=[...stops,'pit0','pit5','cut5','house'];
  const {tape,images}=propReplay({terrace:true,snap});
  assert.ok(!tape.includes('warp'));saved=Object.fromEntries(images);
 }
 return saved;
}

test('through the steaming court: preserved ridge, low sill, two working slopes, original lock and map hole',()=>{
 const survey=outlines(stageCoast,{openRoutes:0});
 assert.ok(survey.courtyards.includes(lot));
 const q=visit();
 for(const [key,save] of Object.entries(q)){
  const {s}=replayTheater(save);
  assert.ok(validCheckpoint(checkpoint(s)),key);
  assert.ok(Math.abs(save.state.p.floor-s.p.floor)<1e-5);
  assert.equal(s.p.openRoutes&4,0,'the washing alley stays closed');
 }
 assert.ok(q.rake2.state.p.floor<-.76);
 assert.ok(q.cut3.state.p.floor<-.68);
 assert.equal(q.stoop1.state.p.floor,0);
 assert.equal(q.house.state.id,'Props');
 const hole={x:401.35,y:-23.117,floor:0};
 assert.ok(!surveyFoot(hole)&&!tideLand.support({...hole},.17,hole));
 assert.ok(!survey.shapes.some(piece=>within(piece,hole.x,hole.y)));
 assert.ok(survey.shore.some(([[x,z]])=>x>399.69&&x<402.89&&z< -20&&z> -26.6));
});

test('both creases support every cut triangle and the softened splints stay out of the way',()=>{
 const mesh=clearanceMesh();
 let samples=0;
 layPlot({facet(v,c,up){
  mesh.facet(v,c,up);if(!up)return;
  for(let i=2;i<v.length;i++){
   const [x,h,z]=v[0].map((u,k)=>(u+v[i-1][k]+v[i][k])/3);
   assert.ok(Math.abs(h+.019-pressGrade(z,x))<1e-7);samples++;
  }
 }},lot);
 assert.ok(samples>80);
 assert.equal(mesh.heights(401.3,-22.6).length,0);
 for(const p of ['stoop1','cut3','pit6','rake2'].map(k=>visit()[k].state.p))
  assert.ok(mesh.heights(p.x,p.y).some(h=>Math.abs(h+.019-p.floor)<1e-6));
 dryRibs({facet(v){for(const [x,h,z] of v){
  if(h<=.142+pressGrade(z,x))continue;
  assert.ok(!within(lot,x,z,.26),[x,h,z].join('/'));
 }}});
});

test('the straight lintel and the bent eave do not break the tiled surface',()=>{
 const lintel=clearanceMesh(),roof=clearanceMesh();
 const colours=['3a3e3a','434542','302d31'].map(stain);
 bundleShed({facet(v,c,up){
  if(c===stain('382623'))lintel.facet(v,c,up);
  if(colours.includes(c))roof.facet(v,c,up);
 }});
 const frameAt=frame(-9.695,0,-10.974,-.248);
 for(const z of [.057,.216,.383])for(let u=-3.2;u<=3.2;u+=.17){
  const [x,,y]=frameAt(u,0,z);
  const a=lintel.heights(x,y),b=roof.heights(x,y);
  assert.ok(a.length&&b.length&&Math.max(...a)+.036<Math.min(...b));
 }
});

test('from eleven genuine standing saves each of the four other visited places can be followed entirely by the arrow',()=>{
 const q=visit();
 let walked=0;
 for(const name of stops)for(const id of ['Props','Tint','Judges','Wick','Wings']){
  if(q[name].state.id===id)continue;
  const j=replayTheater(q[name]),{s}=j,p=s.p;
  j.press('map');j.press('loc/'+id);j.press('accept');j.press('map');
  assert.equal(s.pin,id);
  let last=null;
  for(let n=0;n<1450&&s.id!==id;n++){
   const g=deepGuide(s);assert.equal(g?.goal,id,name+' to '+id);
   const a=lead(p,g.line,4.32),d=dist(a,p);
   assert.ok(d>.022);
   const v={x:(a.x-p.x)/d,y:(a.y-p.y)/d};
   if(last)assert.ok(v.x*last.x+v.y*last.y>-.6,name+' turn to '+id);
   last=v;j.step(v);
  }
  assert.equal(s.id,id,name+' to '+id);assert.ok(inside(areas[id],p,.117));
  assert.ok(!s.death&&!s.fight);
  walked++;
 }
 assert.equal(walked,44);
});
