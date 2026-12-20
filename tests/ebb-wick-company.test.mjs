import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {areas,inside,tideLand} from '../src/game/land.js';
import {crossings,islands,roadAllowed} from '../src/game/ebb/delta.js';
import {lots,surveyFoot} from '../src/game/terrain.js';
import {layPlot} from '../src/game/terrain-stage.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {layDyeRun} from '../src/game/ebb/wick-freight.js';
import {mountCompany} from '../src/game/ebb/wick-company.js';
import {mountWashCord} from '../src/game/ebb/canvas-yard.js';
import {mountShadeLamps} from '../src/game/ebb/shade-lamp-set.js';
import {shadeBeams} from '../src/game/ebb/shade-lamp.js';
import {flyCheek} from '../src/game/ebb/wick-rise.js';
import {washReturn} from '../src/game/ebb/wick-yard.js';
import {wickReplay,washReplay} from './ebb-wick-replay.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

function batch(){
 const pts=[];
 return {
  facet(v,c){assert.ok(Number.isInteger(c));for(const p of v)pts.push(p);},
  cap(v,h){for(const [x,z] of v)pts.push([x,h,z]);},
  bake(mat){const mesh=new Group();mesh.pts=pts;mesh.material=mat;return mesh;}
 };
}
function company(id){
 const group=new Group(),light={material:()=>({uniforms:{}})},keepers=[],lamps=[];
 const o=islands[id],draw=mountCompany(o,group,batch,light,lamps,keepers);
 const get=name=>group.getObjectByName(id+' · '+name);
 return {group,o,draw,get,keepers,lamps};
}
const lane=crossings.WingWashLane;
const old={reduced:true},animated={reduced:false};

test('the flooded seat cuts every sloping facet at actual grade changes, including the sharp western lip',()=>{
 const lot=lots.find(q=>q.zone.id==='wick'),mesh=clearanceMesh();
 let measured=0;
 layPlot({facet(v,c,up){
  mesh.facet(v,c,up);
  if(!up)return;
  for(let i=2;i<v.length;i++){
   const a=v[0],b=v[i-1],d=v[i];
   const [x,h,z]=a.map((p,k)=>(p+b[k]+d[k])/3);
   assert.ok(Math.abs(h+.009-lot.slope(z,x))<1e-7);
   measured++;
  }
 }},lot);
 assert.ok(measured>20);
 for(const [x,y] of [...washReturn,[365.934,-6.42],[368.03,-6.23]]){
  const h=lot.slope(y,x);
  assert.ok(surveyFoot({x,y,floor:h},.01));
  assert.ok(mesh.heights(x,y).some(k=>Math.abs(h-k-.009)<1e-6));
 }
 assert.deepEqual(mesh.heights(368.42,-9.61),[]);
});

test('both public dye routes support the whole old elbow while the genuine annexe keeps the raised and submerged seams',()=>{
 for(const id of ['TintToJudges','TintToProps','WingWashLane','WickToWings','WingsToJudges','AlbumToWings','TintToSpin']){
  const w=crossings[id],mesh=clearanceMesh();
  if(w.silk)buildBackstage(mesh,w);
  else layDyeRun(mesh,clearanceMesh(),w);
  const bed=w.silk?.points||w.points;
  for(const [x,y,h=0] of bed){
   assert.ok(mesh.heights(x,y).some(z=>Math.abs(z-h)<.093),id+' at '+x+','+y);
  }
  if(!w.silk)for(const [a,b] of [[bed[0],bed[1]],[bed[1],bed[2]]]){
   const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);
   for(let i=0;i<=34;i++)for(const side of [-1,0,1]){
    const width=(w.width*.5-.452)*side/n;
    const x=a[0]+dx*i/34-width*dy,y=a[1]+dy*i/34+width*dx;
    assert.ok(mesh.heights(x,y).some(h=>Math.abs(h+.023)<1e-5));
    // The old tint clamp overlaps the far-right shoulder of the *first*
    // section inside Tint. It is still a real stop, even with boards below.
    const stop=areas.Tint.explore.some(q=>Math.hypot(x-q.x,y-q.y)<.393+q.r-.00005);
    assert.equal(tideLand.support({x,y},.393,{floor:0,bridge:'ns',openRoutes:0}),!stop);
   }
  }
 }
 for(const sign of [-1,1])for(let i=0;i<=38;i++){
  const bed=crossings.WickToWings.silk;
  const [x,h,z]=flyCheek(bed,-28.88-9.71*i/38,sign);
  const q=gradeProfile(bed,x,z);
  assert.ok(Math.abs(q.edge)<.0004&&Math.abs(q.floor-h)<1e-6);
 }
});

test('the real shadow lamps replace only the two cradles, and loading a quiet room puts them back',()=>{
 const {group,keepers,o}=company('Wings');
 const real=[];
 function put(name){
  const mesh=new Group(),part=new Group();
  part.name=name==='WingsRayLantern'?'WingsRayLanternHinge':'WingsRayLeverArm';
  mesh.add(part);group.add(mesh);real.push(mesh);return mesh;
 }
 const show=mountShadeLamps(o,put,keepers);
 const combat=wickReplay({snap:['Wings-hazard']}).images[0][1].state;
 assert.equal(shadeBeams(combat).length,2);
 assert.equal(keepers.length,2);
 show(combat,animated);
 assert.ok(real.every(q=>q.visible)&&keepers.every(q=>!q.visible));
 for(const s of [{id:o.id,run:true},{...combat,death:{}},{...combat,id:'Tint'}]){
  show(s,old);assert.ok(real.every(q=>!q.visible)&&keepers.every(q=>q.visible));
 }
});

test('the rear cloth, screen and actual props leave the fight, the paper bend and open wash elbows clear',()=>{
 const paper=crossings.PaperBackWalk;
 const bed={points:paper.points.map(([x,z])=>[x,z,0,paper.width*.5])};
 for(const id of ['Wick','Wings','Tint']){
  const {o,group,draw}=company(id);
  draw({id},0,animated);
  for(const mesh of group.children){
   for(const [u,h,v] of mesh.pts||[]){
    const x=o.x+u,y=o.y+v;
    assert.ok(Number.isFinite(x+h+y));
    if(h>.11&&h<2.58&&inside(areas[id],{x,y},.021)){
     assert.ok(o.props.some(([x,z,r])=>Math.hypot(u-x,v-z)<r+.1));
    }
    if(id==='Wings'&&v< -14){
     // Project the far edge of the roof at the lowest travel camera.
     const back=y-Math.max(0,h)/Math.tan(.51);
     assert.ok(gradeProfile(bed,x,back).edge<-.45);
    }
    if(id==='Tint'&&y< -27.26&&!mesh.name.endsWith('封巷洗幕')){
     assert.ok(gradeProfile(lane.silk,x,y).edge<-.188);
    }
   }
  }
 }
 assert.equal(company('Sounding').draw,null);
});

test('the ink bird holds on its punched eye and does not drift between performance, reduced motion and reload',()=>{
 const {get,draw}=company('Wick');
 const wing=get('纸翅'),wire=get('翅线'),cord=get('班牌背绳'),s={id:'Wick',tide:{arc:{}}};
 const check=()=>{
  const a=wing.rotation.z;
  const x=-1.03*Math.cos(a)-.852*Math.sin(a),y=.852*Math.cos(a)-1.03*Math.sin(a);
  assert.ok(Math.hypot(wire.position.x-x,wire.position.y-y)<1e-7);
  assert.ok(Math.abs(x-Math.sin(wire.rotation.z)*wire.scale.y+1.217)<1e-7);
  assert.ok(Math.abs(y+Math.cos(wire.rotation.z)*wire.scale.y-2.264)<1e-7);
  return a;
 };
 draw(s,0,old);const resting=check();
 assert.ok(!cord.visible);
 draw(s,1,animated);assert.notEqual(check(),resting);
 draw({...s,fight:{}},1,animated);assert.equal(check(),resting);
 draw({...s,tide:{arc:{wickRoster:true}}},17,old);
 assert.ok(check()<resting&&cord.visible);
 draw(s,9,old);assert.equal(check(),resting);assert.ok(!cord.visible);
});

test('same-instance reel changes wind up the dyers’ shutter and release the original coil without stale motion',()=>{
 const {draw,get}=company('Tint'),wings=company('Wings');
 const line=mountWashCord(wings.o,batch,wings.group,{},s=>roadAllowed(s,lane));
 const frames=Object.fromEntries(washReplay({snap:['shut','backhand']}).images);
 for(const [state,open] of [[frames.shut.state,false],[frames.backhand.state,true],[frames.shut.state,false]]){
  draw(state,1,animated);line(state);
  assert.equal(get('封巷洗幕').visible,!open);assert.equal(get('提起的卷布').visible,open);
  assert.equal(wings.get('盘绳').visible,!open);assert.equal(wings.get('出绳').visible,open);
  draw(state,101,old);
  assert.deepEqual(get('褪色桃花纸').position.toArray(),[0,0,0]);
 }
});
