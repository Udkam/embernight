import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {lowerMoves} from '../src/game/ebb/cast.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {stringGrip} from '../src/game/ebb/strings-pose.js';
import {mountApronPleats} from '../src/game/ebb/working-curtain.js';
import {areas} from '../src/game/land.js';
import {apronLive,paintStageWire,revealStage} from '../src/game/ebb/duetstage.js';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const source=glb.scene.getObjectByName('Strings'),room=areas.Apron;
const place=(q,x,y,z)=>q.localToWorld(new T.Vector3(x,y,z));
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b);
const curtain={id:78,owner:35,x:room.x-4,y:room.y-4,kind:'curtain',shape:'lane',
 t:.52,wind:1.495,life:1.965,r:2.791,a:.15,reach:17.88,side:-1,beat:1};
function marionette(){
 const root=source.clone(true),parts={};
 root.traverse(v=>parts[v.name]=v);
 const arm=k=>parts['StringsArm'+(k<0?'L':'R')];
 const pose=(id,stage,progress,{flank=1,down=0,reduced=true,age=0,strings=[],heading=0,load={}}={})=>{
  const move=lowerMoves[id];
  const attack=move?{...move,id,stage,live:stage==='live'?move.release*progress:0,locked:true,
   left:stage==='wind'?move.wind*(1-progress):move.recovery*(1-progress),...load}:null;
  const e={id:35,model:'Strings',posture:'marionette',boss:true,phase:2,flank,delta:true,hp:age?0:1822,
   fallen:.632*(1-age),attack,strings,walk:0,speedNow:0};
  root.position.set(room.x,0,room.y);root.scale.setScalar(1.388);
  root.rotation.set(.379*down,heading,heading?.048:0,'YXZ');
  poseLow(e,{root,parts},1.1,gesture(e),0,0,down,reduced);
  root.updateMatrixWorld(true);
  const bar=k=>place(arm(k),k*.739,.488,.662).sub(root.position);
  return {e,lead:bar(flank),other:bar(-flank),head:place(parts.StringsHead,0,.26,.2).sub(root.position)};
 };
 return {pose,root,arm,parts};
}

test('the five physical attacks have different preparations, contact poses and a return to rest in either hand',()=>{
 const {pose,parts,arm}=marionette();
 for(const flank of [-1,1]){
  const wind=id=>pose(id,'wind',.61,{flank}),hit=id=>pose(id,'live',.51,{flank});
  assert.ok(wind('puppetCut').lead.x*flank>1&&hit('puppetCut').lead.x*flank<-.7);
  assert.ok(wind('puppetBow').lead.x*flank<.6&&hit('puppetBow').lead.y<2.65);
  assert.ok(wind('puppetRing').lead.x*flank<.85&&hit('puppetRing').lead.x*flank>1.25);
  assert.ok(wind('silkTwist').lead.y>wind('silkTwist').other.y+.4&&hit('silkTwist').lead.z>1.31);
  assert.ok(wind('silkRain').other.z<0&&hit('silkRain').other.z>1.21);
  const idle=pose(null,'wind',0,{flank});
  for(const id of ['puppetCut','puppetBow','puppetRing','silkTwist','silkRain']){
   const {e}=hit(id),{heel,tip}=lowerSocket(e,parts,place);
   near(heel.distanceTo(place(arm(flank),flank*.343,.514,.663)),0);
   near(tip.distanceTo(place(arm(flank),flank*1.211,.514,.663)),0);
   const settle=pose(id,'recover',.98,{flank});
   assert.ok(settle.lead.distanceTo(idle.lead)<.026&&settle.other.distanceTo(idle.other)<.026,id);
  }
 }
 const first=pose(null,'wind',0,{age:.19}),last=pose(null,'wind',0,{age:.86});
 assert.ok(last.head.y<first.head.y-.24&&last.head.z>first.head.z+.45);
});

test('the lower doll hangs below its crossbar without sinking into the deck or editing the shared model',()=>{
 const {pose,arm}=marionette();
 const geometry=source.getObjectByName('StringsArmL').geometry;
 const original=geometry.attributes.position.array.slice(),p=new T.Vector3();
 const far={...curtain,t:1.55};
 for(const reduced of [true,false])for(const flank of [-1,1])for(const down of [0,.341]){
  for(const id of ['puppetCut','puppetBow','puppetRing','silkTwist','silkRain',null]){
   for(const stage of ['wind','live','recover'])for(const t of [.16,.62,.93]){
    pose(id,stage,t,{heading:1.54,reduced,flank,down,strings:[far]});
    for(const k of [-1,1]){
     const mesh=arm(k),pos=mesh.geometry.attributes.position;
     let lowest=Infinity;
     for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
      lowest=Math.min(lowest,p.y);
     }
     assert.ok(lowest>.003&&place(mesh,k*.739,.488,.662).y-lowest>1.73,
      JSON.stringify({lowest,id,stage,t,flank,down}));
    }
   }
  }
 }
 pose(null,'recover',0,{down:1,heading:1.54});
 assert.notEqual(arm(-1).geometry,geometry);
 assert.deepEqual(geometry.attributes.position.array,original);
 const posed=arm(-1).geometry.attributes.position.array;
 let moved=0;
 for(let i=0;i<original.length;i+=3){
  if(original[i+1]>=-.228)near(original[i+1],posed[i+1]);
  else if(Math.abs(original[i+1]-posed[i+1])>.01)moved++;
 }
 assert.ok(moved>700);
});

test('each curtain is pulled by its own moving crossbar and a spent or transferred panel cannot borrow that hand',()=>{
 const {pose,arm}=marionette(),group=new T.Group(),frame=mountApronPleats(room,group);
 const cord=n=>group.getObjectByName('ApronHandCord'+n);
 for(const reduced of [true,false])for(const side of [-1,1]){
  const beat=side<0?1:2,panel={...curtain,beat,side},strokes=[panel];
  const s={id:'Apron',fight:{id:'Apron',strokes}};
  const before=structuredClone(panel);
  const held=pose(null,'wind',0,{flank:side,reduced,strings:strokes});
  assert.ok(held.lead.y>held.other.y+.25);
  frame(s,{reduced});
  const grip=stringGrip(panel),mesh=cord(beat);
  assert.ok(mesh.visible&&!cord(3-beat).visible);
  near(grip.distanceTo(place(arm(side),side*.966,.514,.663)),0);
  const v=mesh.geometry.attributes.position;
  near((v.getX(0)+v.getX(1))*.5+room.x,grip.x);
  near((v.getY(0)+v.getY(1))*.5,grip.y);
  near((v.getZ(0)+v.getZ(1))*.5+room.y,grip.z);
  assert.deepEqual(panel,before);
  for(const change of [{hit:true},{cut:true},{t:panel.wind},{owner:37}]){
   const z={...panel,...change};
   const state={...s,fight:{...s.fight,strokes:[z]}};
   pose(null,'wind',0,{flank:side,reduced,strings:[z]});frame(state,{reduced});
   assert.ok(!stringGrip(z)&&!mesh.visible);
  }
  frame({...s,death:1},{reduced});assert.ok(!mesh.visible);
 }
});

test('the active edge covers the same body allowance on both ends, and a dash can outlive a hit cue',()=>{
 const shapes=[],lines=[];
 const d={shape:(...args)=>shapes.push(args),segment:(...args)=>lines.push(args),diamond(){}};
 const point=(x,y)=>[x,y],pad=.377*.226;
 for(const kind of ['curtain','shuttle']){
  const z={...curtain,kind,t:curtain.wind};
  assert.ok(apronLive(z));
  assert.ok(revealStage(d,z,point,0,false,1,pad));
  const [vertices,fill]=shapes.at(-1);
  assert.ok(fill);
  assert.deepEqual(vertices,[[-pad,-z.r-pad],[z.reach+pad,-z.r-pad],[z.reach+pad,z.r+pad],[-pad,z.r+pad]]);
  for(const q of [{hit:true},{cut:true},{t:z.life}]){
   shapes.length=lines.length=0;
   assert.ok(!apronLive({...z,...q}));
   revealStage(d,{...z,...q},point,0,false,1,pad);
   assert.ok(!shapes.length&&!lines.length);
  }
 }
 const wire={...curtain,kind:'wire',hit:true,cuttable:true,t:curtain.wind+.15};
 paintStageWire(d,wire,point,pad);
 assert.ok(!shapes.length&&lines.length===2);
 lines.length=0;
 paintStageWire(d,{...wire,t:wire.wind+.16},point,pad);assert.equal(lines.length,0);
 paintStageWire(d,{...wire,hit:false,t:wire.wind+.16},point,pad);
 assert.ok(!lines.length&&shapes.at(-1)[1]);
});
