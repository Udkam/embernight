import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {chargeReady} from '../src/game/catalog.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {vapor} from '../src/game/vapor.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';

async function load(name){
 const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(load));
const scene=new T.Scene(),light=lighting({info:{}},true);
const cast=mount(scene,base,light,mountDelta(scene,city,light,tideStage(scene,tide,light)),kit,true);
const effects=new T.Scene(),fx=vapor(effects),batches=effects.children.map(m=>m.geometry);
const camera=new T.OrthographicCamera(-13,13,7.5,-7.5,.1,72);
after(()=>{fx.dispose();light.dispose();});

// Verify the socket on the decoded hook before comparing it to vapor's XYZ.
function bladeTip(){
 const hero=scene.children.find(o=>o.visible&&o.name==='Pilgrim');
 hero.updateMatrixWorld(true);
 const hook=hero.getObjectByName('PruningHook'),blade=hero.getObjectByName('Moonblade');
 const tip=new T.Vector3(0,.498,1.801).applyMatrix4(blade.matrixWorld),v=new T.Vector3();
 let gap=Infinity;
 for(let i=0;i<hook.geometry.attributes.position.count;i++){
  hook.getVertexPosition(i,v).applyMatrix4(hook.matrixWorld);
  gap=Math.min(gap,v.distanceTo(tip));
 }
 assert.ok(gap<.002,'刀尖采样点脱离实钩');
 return tip;
}

function render(s,reduced=false){
 const {p}=s,t=reduced?0:s.now,center={x:p.x,z:p.y,w:26,depth:19};
 const frame={...center,center,room:s.id,mode:'play',h:15,theta:0,phi:.75,quality:2,reduced};
 camera.position.set(p.x,20,p.y+20);
 camera.lookAt(p.x,p.floor,p.y);camera.updateMatrixWorld();
 const env=cast.draw(s,t,frame),tip=bladeTip();
 let ribbons=0,alpha=0;
 const batch={base:h=>assert.equal(h,0),ribbon(){ribbons++;}};
 const skip=env.martenFx(s,t,frame,env,batch,batch,false);
 const cut=s.fx.findLast(f=>f.kind==='cut'&&f.key===p.swing?.key);
 if(p.swing?.beat)assert.ok(cut&&skip(cut),'原刀弧仍会重复绘制');
 fx.draw(s,t,frame,env,camera);
 assert.ok(batches.length<=6&&effects.children.length===batches.length,'新增了独立特效批次');
 const upload=effects.children.map((m,j)=>{
  const g=m.geometry,{start,count}=g.drawRange,{position,pigment}=g.attributes;
  assert.ok(g===batches[j]&&start===0&&count%3===0&&count<=position.count);
  assert.equal(m.visible,count>0);
  if(m.material.blending===T.AdditiveBlending)for(let i=0;i<count;i++){
   const d=Math.hypot(position.getX(i)-tip.x,position.getY(i)-tip.y,position.getZ(i)-tip.z);
   if(d<.0001)alpha=Math.max(alpha,pigment.getW(i));
  }
  return Object.values(g.attributes).map(a=>{
   const data=a.array.slice(0,count*a.itemSize);
   assert.ok(data.every(Number.isFinite),'特效批次有非有限数值');
   return data;
  });
 });
 return {ribbons,alpha,upload};
}

function advance(game,n,input={}){
 for(let i=0;i<n;i++)game.step(input);
}
function verify(s,label){
 const normal=render(s),quiet=render(s,true);
 assert.ok(normal.alpha>.1&&quiet.alpha>.05,label+' 刀尖无光');
 assert.ok(quiet.ribbons>0&&quiet.ribbons<normal.ribbons,label+' 减动未收束');
 assert.ok(isDeepStrictEqual(render(s),normal),label+' 同帧重绘发生漂移');
}

test('轻击和挑月首拍的实传刀光贴合钩尖，减动与重绘复用原批次',()=>{
 const game=visitGarden(214,{},{spring:true}),{s}=game;
 game.press('light');advance(game,11);
 assert.equal(s.p.swing.key,'cut');assert.equal(s.p.swing.beat,1);
 verify(s,'轻击');
 advance(game,16);game.press('heavy');advance(game,20);
 assert.equal(s.p.swing.key,'lift');assert.equal(s.p.swing.beat,1);
 verify(s,'挑月');
});

test('金光蓄满才到钩尖，释放后崩山刀光仍在实际刃面',()=>{
 const game=visitGarden(214,{},{spring:true}),{s}=game;
 game.press('heavy');advance(game,20,{heavy:true});
 assert.ok(s.p.charge>0&&s.p.charge<chargeReady);
 const early=render(s);
 assert.ok(early.ribbons>0&&early.alpha===0);
 advance(game,42,{heavy:true});
 assert.ok(s.p.charge>=chargeReady);
 verify(s,'满蓄');
 advance(game,27);
 assert.equal(s.p.swing.key,'quake');assert.equal(s.p.swing.beat,1);
 verify(s,'崩山');
});
