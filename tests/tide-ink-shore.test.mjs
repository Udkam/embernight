import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {mount as mountActors} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {dist,tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {section} from '../src/game/tide/town-layout.js';
import {groveBank} from '../src/game/tide/grove-bank.js';
import {inkShores,margin,buildLanding,buildLandingBank} from '../src/game/tide/ink-shore.js';
import {raceHead,raceCurrent,runnel} from '../src/game/tide/ink-runoff.js';
import {buildWashRim} from '../src/game/tide/ink-wash-land.js';
import {wheelPin} from '../src/game/tide/press-house.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {groveReplay} from './tide-grove-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {inkShoreReplay} from './tide-ink-shore-replay.mjs';

const turns=['stone','reed','cargo'];
const stops={};
for(const path of turns)inkShoreReplay(path,(k,s)=>{
 if(new RegExp('^'+path+'[4-7]$').test(k)||k==='back0')stops[path+'/'+k]=checkpoint(s);
});

test('all three real exits and the return landings work after a save on either side of a turn',()=>{
 for(const [i,{way}]of inkShores.entries()){
  const path=turns[i],out=way.street==='Ink'?way.points:way.points.toReversed();
  const end=way.street==='Ink'?way.end:way.street;
  const check=(s,h)=>{
   assert.ok(!s.fight&&!s.panel&&!s.cut&&!s.death&&s.p.groveRoot);
   assert.equal(s.p.floor,0);assert.equal(h,0);
   assert.equal(s.tide.ledger.hart,'won');
   assert.ok(tideLand.support({x:s.p.x,y:s.p.y},s.p.r,s.p));
  };
  for(const k of [path+4,path+5,path+(3+out.length),'back0']){
   const cp=stops[path+'/'+k];assert.ok(validCheckpoint(cp),k);
   const j=replayTheater(cp);
   assert.ok(dist(j.s.p,cp.state.p)<.01);
   const next=k==='back0'?out.length:1+Number(k.at(-1))-4;
   if(k!=='back0'){
    walkTheater(j,out.slice(next),check);
    assert.equal(j.s.id,end);
   }
   walkTheater(j,out.toReversed().slice(k==='back0'?2:1),check);
   assert.equal(j.s.id,'Ink');
   assert.ok(validCheckpoint(checkpoint(j.s)));
  }
 }
});

test('the entire swept width bears a foot, the mud shelf sinks into the river and no solid stem crosses a mouth',()=>{
 const lip=clearanceMesh();buildWashRim(lip);
 for(const route of inkShores){
  const mesh=clearanceMesh(),bank=clearanceMesh(),{points}=route.way;
  buildLanding(mesh,route);buildLandingBank(bank,route);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  let body=0,sunk=0,detail=0;
  for(let x=Math.min(...xs)-7;x<Math.max(...xs)+7;x+=.126)
   for(let y=Math.min(...ys)-6;y<Math.max(...ys)+6;y+=.131){
    const d=margin(route.way,x,y),h=Math.max(-10,...mesh.heights(x,y));
    const deco=Math.max(-10,...bank.heights(x,y));
    if(d<-.393){
     assert.ok(Math.abs(h)<.045,[route.name,'missing floor',x,y,h].join(' '));
     body++;
    }else if(d>.22){
     assert.ok(h<-.085,[route.name,'false ledge',x,y,h].join(' '));
     if(h< -4.246&&h> -10)sunk++;
    }
    if(deco>.12)detail++;
    if(d>=0&&deco<.087)continue;
    const p={x,y,groveRoot:true,floor:0};
    if(!tideLand.support({x,y},.022,p))continue;
    const highest=Math.max(deco,...lip.heights(x,y));
    assert.ok(highest<.118||highest>2.427,[route.name,'caught',x,y,highest].join(' '));
   }
  assert.ok(body>1000&&sunk>65&&detail>12,[route.name,body,sunk,detail].join(' '));
 }
});

test('water travels downhill from the turning wheel and touches the basin without invading the upper saddle',()=>{
 const frame=clearanceMesh(),water=clearanceMesh();
 raceHead(frame);raceCurrent(water);
 const [x,h,z]=wheelPin;
 assert.ok(runnel[0][2]-z>.757);
 assert.ok(Math.hypot(runnel[0][0]-x,runnel[0][1]-h)<3.451);
 for(let i=1;i<runnel.length;i++){
  const a=runnel[i-1],b=runnel[i];
  assert.ok(a[1]>b[1]&&a[2]<b[2]);
  const u=(a[0]+b[0])/2,v=(a[2]+b[2])/2;
  assert.ok(water.heights(u,v).some(q=>Math.abs(q-(a[1]+b[1])/2)<.027));
 }
 const [u,level,v]=runnel.at(-1);
 assert.ok(level<=-.018&&level>-.084);
 assert.ok(tideLand.support({x:u,y:v},.012,{groveRoot:true,floor:0}));
 let tested=0;
 for(let x=-64;x< -57;x+=.076)for(let y=4;y<17.821;y+=.078){
  const top=Math.max(-5,...frame.heights(x,y),...water.heights(x,y));
  if(top<-.06)continue;
  const q=section(groveBank,x,y),floor=y>=8.96&&q.edge>=.02?q.floor:0;
  const p={x,y};
  if(!tideLand.support(p,.02,{...p,groveRoot:true,floor}))continue;
  assert.ok(top<=p.floor+.119,[x,y,top,p.floor].join(' '));tested++;
 }
 assert.ok(tested>1);
});

async function load(path){
 globalThis.self ||= globalThis;
 const b=readFileSync(new URL('../src/game/'+path+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const active=o=>!o||o.visible&&active(o.parent);
test('changing voyage on one loaded model restores old streets and thresholds, and reduced motion stops the real flume',async()=>{
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(load));
 const scene=new T.Scene(),light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(table,k)=>table[k]??={value:['wick','tang'].includes(k)?new T.Vector4():0}});
  return m;
 }};
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 const actors=mountActors(scene,base,light,stage);
 const byName=k=>scene.getObjectByName(k);
 const show=(s,x=s.p.x,y=s.p.y,reduced=false,room=s.id)=>{
  const f={room,mode:'play',w:26,h:14.52,phi:.75,center:{x,z:y,w:26,depth:18},theta:0,actors:[],reduced};
  const view=actors.draw(s,s.played,f);
  scene.updateMatrixWorld(true);
  return view;
 };

 const square=inkShores.map(r=>byName(r.way.street+'Square_skin'));
 const oldMaterials=square.map(o=>o?.material);
 for(const [i,{old,name}]of inkShores.entries()){
  const path=turns[i],s=replayTheater(stops[path+'/'+path+5]).s;
  const original=byName(old+'_skin');
  const oldRun={...s,tide:{...s.tide,chronicle:{...s.tide.chronicle,modern:false}}};
  const check=(present,reduced=false)=>{
   const state=present?s:oldRun;
   show(state,s.p.x,s.p.y,reduced);
   assert.equal(active(original),!present,old);
   for(const title of [name,name+'Bank','InkMillRunoff','InkMillIntake']){
    const mesh=byName(title);
    assert.ok(mesh,title);assert.equal(active(mesh),present,title);
   }
   if(square[i])assert.equal(square[i].material===oldMaterials[i],!present);
   if(present){
    const u=byName('InkMillRunoff').material.uniforms;
    assert.equal(u.flumeClock.value,reduced?0:s.played);
    assert.equal(byName('WashPool').material.uniforms.inkSpring.value,1);
   }
  };
  check(true);check(true,true);check(false);check(true);check(false);
 }
 let before=0;
 groveReplay('well',(k,s)=>{
  if(k!=='lead')return;
  show(s,-61,20);before++;
  assert.equal(active(byName('InkMillIntake')),false);
  assert.equal(active(byName('InkMillRunoff')),false);
  assert.equal(byName('WashPool').material.uniforms.inkSpring.value,0);
 });
 assert.equal(before,1);
});
