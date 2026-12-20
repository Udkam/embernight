import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {areas,inside,tideLand,dist} from '../src/game/land.js';
import {lots,within,surveyFoot} from '../src/game/terrain.js';
import {layPlot} from '../src/game/terrain-stage.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {stageCoast,outlines,plotTitle} from '../src/game/ebb/shore-chart.js';
import {deepGuide} from '../src/game/ebb/passage.js';
import {lead} from '../src/game/ebb/skiff.js';
import {rinseWay,rinseFeed,rinseFloor,soakingLoft} from '../src/game/ebb/wick-trough.js';
import {wickKnees,rakingLoft,foldedTreads,downTreads,mountRinse} from '../src/game/ebb/wick-racks.js';
import {rinseReplay} from './ebb-prop-replay.mjs';
import {walkTheater,replayTheater} from './ebb-theater-replay.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

const lane=crossings.WingWashLane,lot=lots.find(q=>q.outline===soakingLoft.outline);
const steps=['down1','down2','down3','down4','down5','from2','feed1','feed2','dye1',
 'empty2','empty3','leave0','leave2','away0'];
let saved;
function walk(){
 if(!saved){
  const snap=[...steps,'hinge0','stow1','dye2','backstage','balcony3'];
  const {images,tape}=rinseReplay({snap});
  assert.ok(!tape.includes('warp'));
  saved=Object.fromEntries(images);
  // Approach the same floor from the third, public entrance.
  const j=replayTheater(saved.backstage);
  walkTheater(j,[[363.26,-19.33],[369.53,-19.265],...rinseWay.slice(0,2)]);
  saved.south=checkpoint(j.s);
  walkTheater(j,[...rinseWay.slice(2,4),...rinseFeed]);
  saved.trough=checkpoint(j.s);
  assert.equal(j.s.id,'Wick');
  walkTheater(j,lane.silk.points.slice(6));
  assert.equal(j.s.id,'Tint');
 }
 return saved;
}

test('a single old curtain unlocks the tilted wash steps and their true coastline, with no early map or floor',()=>{
 const q=walk();
 assert.equal(lot.gate,lane.gate);
 assert.ok(!roadAllowed(q.hinge0.state,lane)&&!roadAllowed(q.stow1.state,lane));
 const open=q.down4.state;
 assert.ok(roadAllowed(open,lane));
 const dark=outlines(stageCoast,q.stow1.state.p),wet=outlines(stageCoast,open.p);
 assert.ok(!dark.courtyards.includes(lot)&&wet.courtyards.includes(lot));
 assert.ok(!dark.shapes.some(k=>within(k,open.p.x,open.p.y)));
 assert.ok(wet.shapes.some(k=>within(k,open.p.x,open.p.y)));
 assert.ok(wet.shore.some(([[x,z]])=>x<369.2&&z< -30.5&&x>367.64&&z> -36.9));
 const probe={...open.p,openRoutes:q.stow1.state.p.openRoutes};
 assert.ok(!surveyFoot(probe)&&!tideLand.support({...probe},probe.r,probe));
 assert.ok(q.balcony3.state.p.floor>.64);
 for(const save of Object.values(q)){
  const j=replayTheater(save);
  assert.ok(validCheckpoint(checkpoint(j.s)));
  assert.ok(Math.abs(j.s.p.floor-save.state.p.floor)<.001);
 }
 for(const key of ['down2','down3','down4','down5','leave0'])assert.equal(plotTitle(q[key].state),'泡纱阶');
 assert.equal(plotTitle(q.dye1.state),'贴水洗布巷');
 assert.equal(plotTitle(q.dye2.state),'染纱池');
 for(const alter of [s=>{s.p.floor=0;},s=>{s.p.openRoutes=0;},
   s=>{s.tide.arc.reelCurtain=false;},s=>{delete s.tide.ledger.undertowApron;}]){
  const s=structuredClone(open);alter(s);
  assert.ok(!validCheckpoint(checkpoint(s)));
 }
});

test('a restored open or closed game flips both leaves on the same group, leaving actual land and old roads clear',()=>{
 const group=new Group(),draw=mountRinse(group,()=>({facet(){},bake(){return new Group();}}),
  {material:()=>({uniforms:{}})});
 for(const tag of ['hinge0','trough','down3','stow1','backstage','hinge0']){
  const s=walk()[tag].state,open=roadAllowed(s,lane);
  draw(s);
  assert.equal(group.getObjectByName('泡纱阶 · 折起').visible,!open);
  assert.equal(group.getObjectByName('泡纱阶 · 落板').visible,open);
  assert.equal(group.getObjectByName('泡纱阶 · 晾架').visible,true);
 }
 const mesh=clearanceMesh();
 layPlot(mesh,lot);
 for(const [x,z] of rinseWay.slice(1,-1)){
  const h=rinseFloor(z,x);
  assert.ok(mesh.heights(x,z).some(a=>Math.abs(a+.033-h)<1e-6));
 }
 const zones=lots.filter(k=>k.zone.id==='wick');
 for(const paint of [wickKnees,rakingLoft,foldedTreads,downTreads]){
  paint({facet(v){
   const centre=v[0].map((_,i)=>v.reduce((a,q)=>a+q[i],0)/v.length);
   for(const [x,h,y] of [...v,centre]){
    assert.ok(Number.isFinite(x+h+y));
    if(h>.091)for(const id of ['Wick','Wings','Tint'])assert.ok(!inside(areas[id],{x,y},.035),id);
    for(const id of ['WingWashLane','WickToWings','AlbumToWings','WingsToJudges']){
     if(paint===foldedTreads&&id==='WingWashLane')continue;
     const q=gradeProfile(crossings[id].silk,x,y);
     if(q.edge>.024)assert.ok(h<=.1+q.floor,id);
    }
    for(const q of zones)if((!q.gate||paint!==foldedTreads)&&within(q,x,y,.049))
     assert.ok(h<=q.slope(y,x)+.105,q.name);
   }
  }});
 }
});

test('the real floating arrow reaches four hand-marked destinations from all three incoming room ids and both dry lips',()=>{
 const q=walk();
 let reached=0;
 for(const key of [...steps,'south','trough'])for(const id of ['Props','Tint','Judges','Wick','Wings']){
  if(q[key].state.id===id)continue;
  const j=replayTheater(q[key]),s=j.s,p=s.p,note=key+' → '+id;
  for(const key of ['map','loc/'+id,'accept','map'])j.press(key);
  assert.equal(s.pin,id,note);
  let prev=null;
  for(let i=0;i<1540&&s.id!==id;i++){
   const g=deepGuide(s);
   assert.equal(g?.goal,id,note);
   const a=lead(p,g.line,4.32+1.13*Math.sin(s.played*1.93)),d=dist(a,p);
   assert.ok(d>.022,note);
   const v={x:(a.x-p.x)/d,y:(a.y-p.y)/d};
   if(prev)assert.ok(v.x*prev.x+v.y*prev.y>-.6,note);
   j.step(v);prev=v;
  }
  assert.equal(s.id,id,note);
  assert.ok(inside(areas[id],p,.117)&&!s.death&&!s.fight,note);
  reached++;
 }
 assert.equal(reached,64);
 const {s}=replayTheater(q.down3),g=deepGuide(s);
 assert.equal(g.to,'Wick');
 assert.equal(g.goal,'Sounding');
 assert.match(g.clue,/经灯芯巷 · 去退潮台/);
 assert.ok(lead(s.p,g.line,4.32).y>s.p.y);
});
