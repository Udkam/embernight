import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,tideLand} from '../src/game/land.js';
import {walkLine} from '../src/game/street-route.js';
import {crossings,crossWays,gardenRoot,islands} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {rootGate} from '../src/game/ebb/nursery-way.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {copySpringFoot,springPaths} from '../src/game/ebb/spring-paths.js';
import {springPass} from '../src/game/ebb/spring-paths-guide.js';
import {springSites} from '../src/game/ebb/spring-story.js';
import {surveyRoute} from '../src/game/ebb/spring-survey-route.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const visit=()=>visitGarden(214,{}, {spring:true});
const {high,ridge}=springPaths(crossings);
const empty={points:[],stops:[]};
const center=id=>[islands[id].x,islands[id].y];
const point=([x,y,floor])=>({x,y,floor});
const at=(s,id,[x,y],floor=0)=>({...s,id,p:copySpringFoot(s.p,{...s.p,x,y,floor})});
const near=(points,[x,y])=>points.some(([a,b])=>Math.hypot(x-a,y-b)<1e-5);

function trace(s,focus,stops){
  const {points,stops:actual}=surveyRoute(s,focus);
  assert.deepEqual(actual,stops);
  assert.deepEqual(points[0],[s.p.x,s.p.y,s.p.floor]);
  assert.deepEqual(points.at(-1),[...center(stops.at(-1)),0]);
  for(const id of stops.slice(1,-1))assert.ok(near(points,center(id)),id);
  for(const [i,q] of points.entries()){
    assert.equal(q.length,3);
    assert.ok(q.every(Number.isFinite));
    if(!i)continue;
    const [x,y]=points[i-1],step=Math.hypot(q[0]-x,q[1]-y);
    assert.ok(step>0&&step<.62,'gap or duplicate at '+q);
  }
  // Walk the resulting polyline independently, including all reported
  // heights. A line through a wall or above a closed deck must fail.
  assert.ok(walkLine(s.p,points.slice(1).map(point)));
  return points;
}

test('四岛双向全程可走，途经花心，坡顶、浅水和雨沟的高度与地形相同',()=>{
  const {s}=visit();
  for(const id of springSites)for(const goal of springSites){
    const state=at(s,id,center(id));
    if(id===goal){assert.deepEqual(surveyRoute(state,goal),empty);continue;}
    const path=nightPassage(state,goal).path;
    const route=trace(state,goal,[id,...path.map(q=>q.to)]);
    const h=route.map(q=>q[2]);
    if(path.some(q=>q.path.slug==='MayflyToPetals'))assert.equal(Math.max(...h),1.5);
    if(path.some(q=>q.path.slug==='MayflyToDewfall'))assert.equal(Math.min(...h),-.4);
    if(path.some(q=>q.path.slug==='PetalsToAurora'))assert.ok(Math.max(...h)>=1.19);
    if(path.some(q=>q.path.slug==='DewfallToAurora'))assert.ok(Math.min(...h)<-.73);
  }
  const pinned={...s,pin:'Aurora'};
  trace(pinned,'Mayfly',['Mayfly','Petals','Aurora']);
  trace(pinned,'Dewfall',['Mayfly','Dewfall']);
  assert.equal(pinned.pin,'Aurora');
});

test('脚下第一段绕开渡口石柱，战斗可预览步行路线',()=>{
  const {s}=visit(),tree=areas.Mayfly.explore[0];
  const [x,y]=high.points[0],a=Math.atan2(tree.y-y,tree.x-x),d=tree.r+s.p.r+.28;
  const start=at(s,'Mayfly',[tree.x+d*Math.cos(a),tree.y+d*Math.sin(a)]);
  assert.equal(walkLine(start.p,[{x,y}]),null);
  trace(start,'Petals',['Mayfly','Petals']);
  const arena={...at(s,'Aurora',center('Aurora')),fight:{key:'undertowAurora'}};
  trace(arena,'Mayfly',['Aurora','Petals','Mayfly']);
  assert.equal(nightPassage(arena,'Mayfly').boat,false);
});

test('晒色滩两端和风骨坪双出口按真实入口回岛，不把两片场地当成岛',()=>{
  const {s}=visit();
  const dye=springFields.find(q=>q.id==='DyeFlat'),wind=springFields.find(q=>q.id==='WindField');
  const flat=at(s,'Mayfly',dye.center,dye.sample(...dye.center).floor);
  assert.ok(near(trace(flat,'Mayfly',['Mayfly']),dye.points[0]));
  assert.ok(near(trace(flat,'Aurora',['Dewfall','Aurora']),dye.points.at(-1)));
  for(const [pos,mouth] of [[wind.points[4],wind.points[0]],[wind.center,wind.points.at(-1)]]){
    const state=at(s,'Petals',pos,wind.sample(...pos).floor);
    assert.ok(near(trace(state,'Petals',['Petals']),mouth));
    assert.ok(near(trace(state,'Aurora',['Petals','Aurora']),mouth));
  }
});

test('树脊两端接近等长时保留已选方向，预览另一条路不改实机引路',()=>{
  const j=visit(),{s}=j;
  walkTheater(j,[...high.points.slice(0,2),...ridge.points.slice(1,3)]);
  for(const k of ['map','loc/Petals','accept','map'])j.press(k);
  assert.equal(s.pin,'Petals');
  const left=state=>springPass(state).bank[0][0]<state.p.x;
  assert.ok(left(s));
  const [a,b]=ridge.points[3],[c,d]=ridge.points[4],x=243.16;
  walkTheater(j,[[a,b],[x,b+(x-a)*(d-b)/(c-a)]]);
  assert.ok(left(s));
  assert.equal(left(at(s,s.id,[s.p.x,s.p.y],s.p.floor)),false,'重算最短路会选另一口');
  const before=structuredClone(s.p);
  const active=trace(s,'Petals',['Petals']);
  assert.ok(active[1][0]<s.p.x);
  const preview=trace(s,'Dewfall',['Dewfall']);
  assert.ok(preview[1][0]>s.p.x);
  assert.ok(near(preview,crossings.DewfallToPetals.points[1]));
  assert.ok(left(s));
  assert.deepEqual(s.p,before);assert.equal(s.pin,'Petals');
});

test('还花前依原岸转斜径，胜后才沿根桥来回，桥中央能接到两端',()=>{
  const {s}=visit(),seed=crossings.PetalsToAurora,rain=crossings.DewfallToAurora;
  const bank=way=>at(s,way.street,way.points[1],gradeProfile(way.nursery,...way.points[1]).floor);
  const mid=gardenRoot.points[3];
  assert.ok(!near(trace(bank(seed),'Dewfall',['Petals','Dewfall']),mid));
  const root=at(s,'Petals',mid,gradeProfile(gardenRoot.nursery,...mid).floor);
  root.p.openRoutes|=rootGate;
  assert.deepEqual(surveyRoute(root,'Dewfall'),empty,'单独遗留一个过桥位不能放行');
  s.tide.ledger.undertowAurora='won';s.tide.arc.cleared.push('undertowAurora');
  s.p.openRoutes=crossWays(s);
  assert.ok(near(trace(bank(seed),'Dewfall',['Dewfall']),mid));
  assert.ok(near(trace(bank(rain),'Petals',['Petals']),mid));
  for(const goal of ['Petals','Dewfall'])trace(root,goal,[goal]);
});

test('普通访客、存档副本、悬空点和园外标记不生成伪路线',()=>{
  const {s}=visit(),away={...s,pin:'Registry'};
  for(const state of [visitGarden(214).s,{...s,p:structuredClone(s.p)},
    {...s,death:{}},{...s,cut:{}},at(s,'Petals',[200,-132])]){
    assert.deepEqual(surveyRoute(state,'Aurora'),empty);
  }
  for(const id of [undefined,'Registry','Arcade',s.id])assert.deepEqual(surveyRoute(away,id),empty);
  trace(away,'Aurora',['Mayfly','Petals','Aurora']);
  assert.equal(away.pin,'Registry');
  assert.equal(tideLand.site(s.p,.394),'Mayfly');
});
