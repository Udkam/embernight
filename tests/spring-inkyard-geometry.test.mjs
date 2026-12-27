import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {areas,inside,lineDist} from '../src/game/land.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {docketBench} from '../src/game/ebb/docket.js';

const o=islands.Registry;
const roads=Object.values(crossings).filter(q=>q.street===o.id||q.end===o.id).flatMap(q=>{
 const path=q.points.map(([x,y])=>({x,y}));
 return path.slice(1).map((b,i)=>({name:q.slug,a:path[i],b,r:q.width*.5}));
});
const neighbours=[areas.Registry,areas.NameEaves,areas.Dewfall,areas.Landscape];

async function model(name){
 const bytes=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
}

async function fixture(){
 globalThis.self||=globalThis;
 const {s}=visitGarden(214,{},{spring:true});
 Object.assign(s,{id:o.id,pin:o.id,cut:null,fight:null,now:52});
 Object.assign(s.p,{x:o.x,y:o.y,floor:0});
 const [tide,ebb]=await Promise.all(['tide/tide','ebb/city'].map(model));
 const scene=new T.Scene(),light=lighting({info:{}},true);
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 const draw=(flags={})=>{
  const x=o.x,z=o.y-6;
  stage.draw(s,s.now,{x,y:.675,z,room:o.id,w:37,h:20.8125,theta:0,phi:.584,quality:2,mode:'play',
   center:{x,z,w:37,depth:25},...flags});
  scene.updateMatrixWorld(true);
 };
 return {s,draw,get:name=>scene.getObjectByName(name)};
}

// Sample the interior, not just the corners, of each elevated triangle.
// The test expands each forbidden region by a whole sampling interval.
function clearOfPassage(mesh,weight=0,lift=0){
 const {attributes:{position:p},morphAttributes,index}=mesh.geometry;
 const delta=morphAttributes.position?.[0],step=.09;
 function vertex(i){
  const j=index?index.getX(i):i;
  return [p.getX(j)+o.x+(delta?weight*delta.getX(j):0),p.getZ(j)+o.y+(delta?weight*delta.getZ(j):0),
   p.getY(j)+lift+(delta?weight*delta.getY(j):0)];
 }
 const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(let i=0;i<(index?.count??p.count);i+=3){
  const a=vertex(i),b=vertex(i+1),c=vertex(i+2);
  if(Math.max(a[2],b[2],c[2])<=.023)continue;
  const n=Math.max(1,Math.ceil(Math.max(length(a,b),length(b,c),length(c,a))/step));
  for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){
   const f=j/n,g=k/n,h=1-f-g;
   const p={x:a[0]*h+b[0]*f+c[0]*g,y:a[1]*h+b[1]*f+c[1]*g};
   for(const area of neighbours)if(inside(area,p,-step))assert.fail(mesh.name+' overlaps '+area.id+' '+JSON.stringify(p));
   for(const road of roads)if(lineDist(p,road.a,road.b)<road.r+step)
    assert.fail(mesh.name+' overlaps '+road.name+' '+JSON.stringify(p));
  }
 }
}

test('断印台实景 · 春版只替换地画、岸线和三处旧障碍，保留机关、收据和旧院',async t=>{
 const {s,draw,get}=await fixture();
 s.spring=false;
 draw();
 assert.equal(get('SpringInkyard'),undefined);
 const old=get('DocketPrintingPress').parent;
 const rocks=old.children.filter(q=>q.name==='XuanStone'&&o.props.some(([x,z])=>q.position.x===x&&q.position.z===z));
 const floors=old.children.filter(q=>q.isMesh&&!q.name);
 assert.equal(rocks.length,3);
 assert.ok(rocks.every(q=>q.visible)&&floors.some(q=>q.visible));
 s.spring=true;
 draw();
 const yard=get('SpringInkyard'),paper=get('RegistryPaperGround'),print=get('RegistryTracingLeaves');
 const tools=get('RegistryImplements'),tracks=get('RegistryOldTracks'),boat=get('RegistryPaperBarge');
 const seal=get('DocketMovingSeal'),arm=get('DocketPointer'),receipt=get('DocketReceipt');
 assert.equal(yard.parent,old);
 assert.deepEqual(old.position.toArray(),[o.x,0,o.y]);
 assert.ok(!rocks.some(q=>q.visible)&&!floors.some(q=>q.visible));
 assert.ok(!get('ReedFerry').visible&&get('DocketPrintingPress').visible&&!receipt.visible&&!tracks.visible);
 assert.ok(seal&&arm&&tools&&boat);
 await t.test('三处镇纸全部落在原遮挡圆内，纸面低于脚下，五条出入路及月门畅通',()=>{
  assert.equal(new Set(roads.map(q=>q.name)).size,5);
  const used=o.props.map(()=>({radius:0,low:Infinity,high:-Infinity}));
  const pos=tools.geometry.attributes.position;
  const machine=get('DocketPrintingPress');
  seal.geometry.computeBoundingBox();
  const bottom=.898-.47+seal.geometry.boundingBox.min.y;
  const scale=machine.scale.x,ca=Math.cos(machine.rotation.y),sa=Math.sin(machine.rotation.y);
  const base=machine.getObjectByName('DocketFoot').geometry.attributes.position;
  // The water-polished foot has two different front edges. Read the
  // actual vertices at each ledge so a later model change cannot make
  // the apron disappear into the basal step again.
  let bed=-Infinity,apron=0;
  const noses=[.202,.334].map(y=>{
   const rim=[];
   for(let i=0;i<base.count;i++)if(Math.abs(base.getY(i)-y)<.0001&&base.getZ(i)>.65)
    rim.push([base.getX(i),base.getZ(i)]);
   assert.ok(rim.length>=2);
   rim.sort(([a],[b])=>a-b);
   const [a,b]=rim[0],[c,d]=rim.at(-1);
   return x=>b+(d-b)*(x-a)/(c-a);
  });
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),h=pos.getY(i);
   const j=o.props.findIndex(([u,v,r])=>Math.hypot(x-u,z-v)<=r);
   assert.ok(j>=0,'only the original obstruction circles may carry fixtures');
   const [u,v,r]=o.props[j],q=used[j];
   q.radius=Math.max(q.radius,Math.hypot(x-u,z-v)/r);
   q.low=Math.min(q.low,h);
   q.high=Math.max(q.high,h);
   if(j===0){
    const a=((x-u)*ca-(z-v)*sa)/scale,b=((z-v)*ca+(x-u)*sa)/scale;
    if(Math.abs(a)<.316&&b>=-.209&&b<=.39){
     assert.ok(h/scale<bottom-.01,'the apron must stay below the moving seal');
     bed=Math.max(bed,h/scale);
    }
    if(Math.abs(a)<.5&&b>.64&&h/scale<=.334){
     assert.ok(b>noses[Number(h/scale>.202)](a)+.008,'the hanging sheet enters the basalt foot');
     apron++;
    }
   }
  }
  assert.ok(used[0].high>1.4&&used[0].low>.05&&bed>.35&&apron>0);
  for(const q of used.slice(1))assert.ok(q.radius>.89&&q.low<=.004&&q.high>.34&&q.high<.74);
  for(const g of [paper,tracks]){
   g.geometry.computeBoundingBox();
   const b=g.geometry.boundingBox;
   assert.ok(b.min.y>=.0039&&b.max.y<=.019);
  }
  for(const q of yard.children){
   for(const a of Object.values(q.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
   if(q!==tools)clearOfPassage(q,0,q===boat?.035:0);
  }
  clearOfPassage(print,.5);
  clearOfPassage(print,1);
 });
 await t.test('三档画质共用同一套网格，减弱动效与开图会收住纸页、船和水流',()=>{
  const ids=yard.children.map(q=>q.geometry.uuid);
  const value=print.morphTargetInfluences[0];
  s.now+=.51;
  for(const quality of [0,1,2]){
   draw({quality});
   assert.deepEqual(yard.children.map(q=>q.geometry.uuid),ids);
   assert.notEqual(print.morphTargetInfluences[0],value);
   assert.ok(Math.abs(boat.position.y)<=.035);
  }
  assert.match(print.material.vertexShader,/inkProof=proofCorner/);
  assert.match(print.material.fragmentShader,/vec2 im=inkProof.xy/);
  assert.equal(paper.material.uniforms.inkFeet.value.length,o.props.length*3);
  for(const flags of [{reduced:true},{atlas:true}]){
   draw(flags);
   assert.equal(print.morphTargetInfluences[0],0);
   assert.equal(boat.position.y,0);
   assert.equal(get('RegistryInkRun').material.uniforms.inkTable.value.w,0);
  }
 });
 await t.test('抬印、回执与返程沿用原动画和剧情，战斗中撤去朱印和指路爪痕',()=>{
  s.fight={strokes:[{docketGap:.728,wind:1.287,t:.6435}]};
  draw();
  assert.ok(Math.abs(seal.position.y-.663)<1e-6&&Math.abs(arm.rotation.z-.174)<1e-6);
  assert.equal(paper.material.uniforms.inkTable.value.z,1);
  assert.ok(!floors.some(q=>q.visible)&&!tracks.visible&&!receipt.visible);
  assert.equal(print.morphTargetInfluences[0],0);
  s.fight=null;
  s.tide.ledger[o.key]=true;
  s.tide.chronicle.modern=true;
  draw();
  assert.ok(receipt.visible&&tracks.visible&&get('DocketProofPaper').visible);
  assert.equal(paper.material.uniforms.inkTable.value.z,0);
  assert.equal(arm.rotation.z,0);
  assert.equal(seal.position.y,.898);
  assert.ok(Math.abs(o.x+receipt.position.x-docketBench.x)<1e-6);
  assert.ok(Math.abs(o.y+receipt.position.z-docketBench.y)<1e-6);
  s.tide.chronicle.docket='return';
  draw();
  assert.equal(get('DocketProofPaper').visible,false);
  assert.ok(old.children.some(q=>q.name==='XuanStone'&&!rocks.includes(q)&&q.visible));
 });
 await t.test('沿用同一个舞台进入标题、旧版战斗再回来，不重复挂载或污染旧院',()=>{
  draw({frontGarden:true});
  assert.ok(!yard.visible&&rocks.every(q=>q.visible)&&get('ReedFerry').visible);
  s.spring=false;
  s.fight={strokes:[]};
  draw();
  assert.ok(!yard.visible&&floors.every(q=>q.visible)&&rocks.every(q=>q.visible));
  s.spring=true;
  draw();
  assert.ok(yard.visible&&!receipt.visible&&!tracks.visible&&!floors.some(q=>q.visible));
  assert.equal(old.children.filter(q=>q.name==='SpringInkyard').length,1);
  assert.equal(get('RegistryPaperGround'),paper);
 });
});
