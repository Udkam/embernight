import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {bankLine,sightOfBank} from '../src/game/ebb/bank-cues.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {glowStep,skyOpen} from '../src/game/ebb/sky-survey.js';
import {sightOpticalTarget} from '../src/game/ebb/sky-sight-set.js';
import {touched} from '../src/game/ebb/paint.js';
import {sightOptic,paintSightOptic} from '../src/game/ebb/sight-optics.js';
import {inkRun} from '../src/game/ebb/ink-run.js';
import {mountSightMill} from '../src/game/ebb/sight-mill.js';
import {lensBed,mountGlassTow} from '../src/game/ebb/sight-mill-floor.js';
import {mountSightInlet,sightBend} from '../src/game/ebb/sight-inlet.js';
import {sightEntry,sightWalk} from './ebb-sight-walk.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const file=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const gl=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
const parts=Object.fromEntries(gl.scene.children.map(q=>[q.name,q]));
const room=islands.Sight,light=lighting({info:{}});
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,[a,b].join('/'));
const fixture=(...keys)=>({skip:keys.some(key=>!existsSync(process.env.EAVES_FIXTURE+'/'+key+'.json'))});
function batch(){
 const p=[];
 return {facet(v){for(let i=2;i<v.length;i++)p.push(...v[0],...v[i-1],...v[i]);},
  bake(m){const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
   return new T.Mesh(g,m);
  }};
}
function mill(){
 const q=mountSightMill(room,batch,light,parts,letter(room.id));
 const get=n=>q.group.getObjectByName(n);
 const draw=(s,reduced=false)=>{q.draw(s,s.now,{reduced});q.group.updateMatrixWorld(true);};
 return {draw,get};
}
function walk(which,visit){
 const q=sightWalk(which,visit);
 const cp=sightEntry(which);
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});
 j.resume();
 for(const op of q.tape){
  if(typeof op==='string')continue;
  const [n,x,y,bits]=op;
  assert.ok(op.length===4&&Number.isInteger(n)&&n>0&&n<=3600&&Math.hypot(x,y)<=1.0001);
  assert.ok(Number.isInteger(bits)&&bits>=0&&bits<=7);
 }
 playArcade(j,q.tape);
 assert.deepEqual(checkpoint(j.s).state,checkpoint(q.j.s).state);
 assert.ok(validCheckpoint(checkpoint(j.s)));
 return j;
}

test('the transport grooves turn with the cart, the inlet matches the mitre and its tail cannot paint over the shallow cut',()=>{
 const tow=mountGlassTow(crossings.DustToSight,batch,light);
 const p=tow.geometry.attributes.position,[x,y]=crossings.DustToSight.points[1];
 const grooves=new Set();
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)-x,v=p.getZ(i)-y,h=p.getY(i);
  if(Math.abs(u)<.232&&Math.abs(v)<1.12&&h<-.011&&h>-.05)grooves.add(Math.sign(v));
 }
 assert.deepEqual([...grooves].sort(),[-1,1]);
 const route=crossings.SightToArcade,bed=lensBed(room);
 const {at,w}=sightBend(route),mesh=mountSightInlet(route,batch,light);
 near(w,2.34);near(at(0,w,.018)[0],242.45393,.0001);
 near(at(0,-w,.018)[2],-35.93849,.0001);
 const [,[a,b],[c,d]]=room.edge,q=mesh.geometry.attributes.position;
 let overlap=0;
 for(let i=0;i<q.count;i++){
  const u=q.getX(i)-room.x,v=q.getZ(i)-room.y;
  if(v<=b+(u-a)*(d-b)/(c-a))continue;
  assert.ok(q.getY(i)<bed(u,v).h-.01);
  overlap++;
 }
 assert.ok(overlap>0);
});

test('the east approach shows one incident ray, then the surviving second ray, right up to the measured shoe boundary',()=>{
 const events=[];
 const j=walk('east',(s,k)=>{
  if(!['first','second','hit'].includes(k))return;
  const list=s.fight.strokes,owners=new Map(s.enemies.map(e=>[e.id,e.model]));
  const orders=list.map(z=>sightOptic(s,z,list,owners).order);
  const ray=list.find(z=>z.bankCast&&owners.get(z.owner)==='Prism');
  const q=sightOptic(s,ray,list,owners),shapes=[];
  const ctx={shape:p=>shapes.push(p),segment(){}};
  paintSightOptic(ctx,q,ray,(u,v)=>[u,v],0,ray.t>=ray.wind);
  events.push([k,bankLine(s),orders,s.p.hp]);
  if(k==='hit'){assert.equal(ray.hit,true);assert.equal(shapes.length,0);return;}
  const at=(u,v)=>({x:ray.x+u*Math.cos(ray.a)-v*Math.sin(ray.a),y:ray.y+u*Math.sin(ray.a)+v*Math.cos(ray.a)});
  const r=s.p.r*.226;
  const [[left,lo],[right],[,hi]]=shapes[0];
  near(left,-r);near(right,ray.reach+r);near(lo,-ray.r-r);near(hi,ray.r+r);
  for(const direction of [-1,1]){
   assert.equal(touched(ray,at(left+.001*direction,0),r),direction>0);
   assert.equal(touched(ray,at(right+.001*direction,0),r),direction<0);
   assert.equal(touched(ray,at(2,hi+.001*direction),r),direction<0);
  }
 });
 assert.deepEqual(events,[
  ['first','先避直光，再避双刻线',[1,2,1,2],110],
  ['second','离开剩下的光带',[2,1,2],110],
  ['hit',null,[2,1,2],87]
 ]);
 for(let i=0;i<3400&&!j.s.panel;i++)j.step({});
 assert.equal(j.s.panel.type,'retry');
 playArcade(j,[[39,0,0,0],'accept',[18,0,0,0]]);
 assert.equal(j.s.fight.id,'Sight');assert.equal(bankLine(j.s),null);
 playArcade(j,[[136,0,0,0]]);
 assert.match(bankLine(j.s),/可斩光丝/);
});

test('the shortcut cue expires when the current no longer accelerates a cut, even if the cast is still in progress',()=>{
 const paths=[];
 for(const key of ['run','slow']){
  const people=[];
  const j=walk(key,(s,k)=>{
   if(!['cue','stride','across'].includes(k))return;
   const caught=inkRun(s)?.key==='intercept';
   assert.equal(bankLine(s)?.includes('顺墨抢步'),caught);
   people.push(caught);
  });
  const q=sightOfBank(j.s);
  paths.push([people,q.broken,q.finished]);
 }
 assert.deepEqual(paths,[[[true,true,false],1,0],[[false,false,false],0,1]]);
});

function position(obj){
 obj.geometry.computeBoundingBox();
 return obj.localToWorld(obj.geometry.boundingBox.getCenter(new T.Vector3()));
}
function inspect(mesh,check){
 const p=mesh.geometry.attributes.position,v=new T.Vector3();
 for(let i=0;i<p.count;i++)check(v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld));
}
function clearOfBoots(q){
 const test=({x,y,z})=>{
  if(y<.077||y>2.07)return;
  const p={x,y:z,floor:null,openRoutes:0x7fffffff};
  if(tideLand.support(p,.218,p))assert.ok(y<p.floor+.077||y>p.floor+2.05,JSON.stringify([q.name,x,y,z]));
 };
 inspect(q,test);
}
test('the wet lap follows its rails, returns to rest under reduced motion and leaves the entire floor to the player',()=>{
 const {get,draw}=mill(),{s}=walk('east');
 const shoe=get('LapCarriage'),stock=get('MirrorBlank').material.uniforms.washLight.value;
 const initial=checkpoint(s);
 for(const time of [Math.PI/.818*.5,Math.PI/.818*1.5]){
  const scene={...s,now:time};
  draw(scene);
  near(stock.w,Math.sin(time*.818)*.638);
  near(shoe.position.length(),.638);
  assert.equal(get('SpyglassLamp').visible,false);
  assert.equal(get('CopperMemo').visible,false);
  for(const name of ['LapCarriage','MirrorBlank','LapRace','LapVapour','CopperBedding','CrankedYoke','ThirtySevenCuts','CopperMemo'])
   clearOfBoots(get(name));
  draw(scene,true);
  near(stock.w,0);near(stock.x,0);near(shoe.position.length(),0);
 }
 inspect(get('InkSieve'),p=>assert.ok(p.y<.049));
 const splash=[];
 inspect(get('LapRace'),p=>{
  if(Math.abs(p.y-ebbEstuarySurface-.029)<.001)splash.push(Math.hypot(p.x-261.228,p.z+28.82));
 });
 assert.ok(Math.min(...splash)<.16&&Math.max(...splash)>1.3);
 assert.deepEqual(checkpoint(s).state,initial.state);
});

test('a dry visit still gives the note, hides the card, keeps the upper route closed and permits a southern return',
 fixture('220-pilot-Sight-won'),()=>{
 const {get,draw}=mill();
 const visited=[];
 const {s}=walk('dry',(s,k)=>{
  if(!['paper','rolled','slope','wall','back'].includes(k))return;
  draw(s);visited.push(k);
  assert.equal(glowStep(s),0);
  assert.equal(get('SightSillEmber').visible,false);
  assert.equal(get('CopperMemo').visible,k==='paper');
  if(k==='paper'){
   assert.equal(deepSignal(s)?.name,'水下寄笺');
   const [x,y,r]=room.props.find(([x])=>x<0);
   inspect(get('CopperMemo'),p=>{
    assert.ok(p.x<s.p.x-1.3&&Math.hypot(p.x-room.x-x,p.z-room.y-y)<r);
   });
  }
  if(k==='slope')assert.ok(s.p.floor<-.4);
  if(k==='wall'){
   assert.equal(skyOpen(s),false);near(s.p.floor,0);
   assert.ok(s.p.x>241&&s.p.y>-26);
  }
 });
 assert.deepEqual(visited,['paper','rolled','slope','wall','back']);
 assert.equal(s.id,'Sight');
 assert.ok(s.tide.arc.readings.includes('Sight'));
});

test('the pivot points to the old inlay or the high mark after restores; claiming the cache never raises a solid lid through a boot',
 fixture('283-sight-earned-naturally','283-sight-receiver-natural','283-sight-open-natural'),()=>{
 const {draw,get}=mill(),observed=new Set();
 let before;
 for(const key of ['win','high','wet']){
  const {s}=walk(key,(s,k)=>{
   draw(s);
   const n=glowStep(s);
   const lit=!!n&&!s.fight;
   assert.equal(get('SpyglassLamp').visible,lit);
   assert.equal(get('SightSillEmber').visible,lit);
   for(const name of ['SightMirrorInlay','SightSillCover'])inspect(get(name),p=>assert.ok(p.y<.077));
   if(k==='coin'){before=s.cash;assert.equal(deepSignal(s)?.name,'镜背检修匣');}
   if(k==='claim')assert.equal(s.cash,before+13);
   if(k==='joint')near(s.p.y,-35.069,.29);
   if(k==='rise')assert.ok(s.p.floor>1.1);
   if(k==='tally'){assert.equal(deepSignal(s)?.name,'折镜刻度');near(s.p.floor,1.56);}
   if(!lit)return;
   observed.add(n);
   const p=get('SpyglassPivot').getWorldPosition(new T.Vector3()),t=sightOpticalTarget(n);
   const line=position(get('SpyglassLamp')).sub(p).normalize(),off=new T.Vector3(t.x,t.y,t.z).sub(p);
   assert.ok(line.dot(off)>10&&off.cross(line).length()<.05);
   if(n===1)near(position(get('SightSillEmber')).y,t.y,.0001);
  });
  assert.deepEqual(s.tide.arc.bankFinds.filter(q=>q==='Sight'),['Sight']);
  assert.equal(s.id,'Sight');
 }
 assert.deepEqual([...observed],[1,2]);
});
