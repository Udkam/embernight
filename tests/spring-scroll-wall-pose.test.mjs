import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {scrollAt,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';
import {doorway,inWindow,scrollState,scrollFrame} from '../src/game/ebb/spring-scroll-space.js';
import {clearanceMesh} from './surface-clearance.mjs';

const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
async function decode(name){
 const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(decode));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light)),tiles=stage.scrollTiles;
const cast=mount(scene,base,light,stage,kit,true);
const {min,max}=Math;
const point=new T.Vector3();

// Seed the first bank only. Walk the second feather and return to its
// opening step with real input. No local recording or player save.
function doorwayEntry(side=1){
 const data=JSON.parse(readFileSync(new URL('./fixtures/landscape-61-entry.json',import.meta.url),'utf8')).state;
 const start=visitGarden(data.seed,{},{spring:true});
 start.data=checkpoint({...data,spring:true,cut:null,p:{...data.p,...doorway}});
 start.resume();start.step({});start.press('interact');
 const a=scrollState(start.s),i=-2,j=-8,p=scrollRidge(a.seed,i,j);
 const d=side*(p.r+1.65);
 const spot={x:p.x-3.26*p.ux+d*p.nx,z:p.z-3.26*p.uz+d*p.nz};
 Object.assign(a,{i,j,pass:{i,j,sides:side===1?2:1,crossed:false}});
 Object.assign(start.s.p,inWindow(a,spot),{a:Math.atan2(p.uz,p.ux),floor:scrollAt(a,spot.x,spot.z).floor});
 const cp=checkpoint(start.s);
 assert.ok(validCheckpoint(cp));
 return cp;
}
function resume(cp){
 const v=visitGarden(cp.state.seed,{},{spring:true});
 v.data=cp;v.resume();return v;
}
function launch(cp){
 const j=resume(cp),p=scrollFrame(j.s).pass;
 const stride=(steps,distance)=>{
  for(let k=0;k<steps;k++){
   const speed=distance*120/steps/(j.s.p.pace>.69?9.06:6.614);
   j.step({x:speed*p.ux,y:speed*p.uz});
  }
 };
 stride(24,0);stride(98,5.25);
 assert.ok(scrollFrame(j.s).pass.armed);
 stride(68,0);stride(44,-2.37);
 const q=scrollFrame(j.s);
 assert.equal(q.pass.sides,3);
 assert.equal(q.pass.openAt,j.s.now);
 assert.ok(Math.abs((q.x-p.x)*p.ux+(q.z-p.z)*p.uz+.38)<1e-5);
 return j;
}

const half=doorwayEntry(),opposite=doorwayEntry(-1);
// Keep the original empty side and both right pushes. The shallower one
// can clear the rock unaided in reduced motion. The steeper one still
// puts the actual edge into the bank in both modes.
const routes=[
 {cp:half,side:1,lean:-.16},
 {cp:half,side:1,lean:.29},
 {cp:half,side:1,lean:.48},
 {cp:opposite,side:-1,lean:-.16},
];
function draw(j,quiet,correct=true){
 const {s}=j,p=s.p,q=scrollFrame(s,quiet),center={x:p.x,z:p.y,w:26,depth:19};
 if(!correct)stage.scrollTiles=undefined;
 try{
  cast.draw(s,quiet?0:s.now,{...center,room:s.id,mode:'play',h:15,center,phi:.75,theta:0,reduced:quiet,scroll:q});
 }finally{stage.scrollTiles=tiles;}
 const root=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
 root.updateMatrixWorld(true);
 const m={};root.traverse(o=>m[o.name]=o);
 const joints=['ArmR','ForearmR','WristR','Brush','Tail01','Tail02','Tail03'];
 const pose=joints.map(name=>m[name].quaternion.clone());
 const fixed=[root,m.PawL,m.PawR,m.RiceGlaze,m.WristL].map(o=>o.matrixWorld.toArray());
 const tip=new T.Vector3(0,.498,1.801).applyMatrix4(m.Moonblade.matrixWorld);
 return {q,m,pose,fixed,tip};
}

// A vertical ray into the indexed rock is independent of the game's
// diagonal pressure probes. Check every posed vertex, including morphs.
const cache=new WeakMap();
function profile(g,density=1){
 const p=g.attributes.position,ids=g.index.array,v=cache.get(g);
 if(v&&v.pos===p.version&&v.idx===g.index.version&&v.end===g.drawRange.count&&v.density===density)return v.mesh;
 const mesh=clearanceMesh();
 // The shell spans just two one-metre cells. Subdivide those cells
 // without changing ray height or removing any triangles.
 const xyz=i=>[p.getX(i)*density,p.getY(i),p.getZ(i)*density];
 for(let n=0;n<min(g.drawRange.count,ids.length);n+=3){
  const a=ids[n],b=ids[n+1],c=ids[n+2];
  if(a!==b&&a!==c&&b!==c)mesh.add([xyz(a),xyz(b),xyz(c)]);
 }
 const surface={heights:(x,z)=>mesh.heights(x*density,z*density)};
 cache.set(g,{pos:p.version,idx:g.index.version,end:g.drawRange.count,mesh:surface,density});
 return surface;
}
function nearRock({q,m},which){
 const tile=tiles(q).find(t=>t.i===q.pass.i&&t.j===q.pass.j);
 const f=profile(tile.rock.mesh.geometry),o=m[which];
 const x=q.ox+tile.root.position.x,z=q.oz+tile.root.position.z;
 let low=Infinity;
 for(let i=0;i<o.geometry.attributes.position.count;i++){
  o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld);
  for(const y of f.heights(point.x-x,point.z-z))low=min(low,point.y-y);
 }
 return low;
}
function shell({m},which){
 const o=m[which],mask=m.RiceGlaze,f=profile(mask.geometry,16);
 const pose=mask.matrixWorld.clone().invert().multiply(o.matrixWorld);
 for(let i=0;i<o.geometry.attributes.position.count;i++){
  o.getVertexPosition(i,point).applyMatrix4(pose);
  const h=f.heights(point.x,point.z);
  if(h.length===2&&min(...h)+1e-5<point.y&&point.y<max(...h)-1e-5)return i;
 }
 return -1;
}
function socket({m}){
 const hook=m.Moonblade.getWorldPosition(new T.Vector3());
 let gap=Infinity;
 for(let k=0;k<m.ClawR.geometry.attributes.position.count;k++){
  m.ClawR.getVertexPosition(k,point).applyMatrix4(m.ClawR.matrixWorld);
  gap=min(gap,point.distanceTo(hook));
 }
 assert.ok(gap<.025,'右爪离柄 '+gap);
}
function press(j,{lean,side},dash=true){
 const p=scrollFrame(j.s).pass,f=side*Math.sqrt(1-lean*lean);
 if(dash)j.press('dash');
 return {x:lean*p.ux-f*p.nx,y:lean*p.uz-f*p.nz};
}

for(const quiet of [false,true]){
 const mode=quiet?'减动':'普通';
 test('实心山口 '+mode+'，正推、斜闪、松手、退墙和重入共用真实脚步',t=>{
  let probes=0,hook=Infinity,tail=Infinity,oldHook=Infinity,oldTail=Infinity;
  for(const route of routes)for(const stop of [false,true]){
   const {cp,lean,side}=route;
   const visit=launch(cp),j=stop?resume(checkpoint(visit.s)):visit;
   const p=scrollFrame(j.s).pass,dir=press(j,route);
   const retreat=lean<0?1:-1;
   let lastTip;
   for(let k=1;k<=146;k++){
    const input=stop&&k>1?{}:k<=60?dir:k<=75?{}:k<=97?
     {x:retreat*p.ux,y:retreat*p.uz}:{x:-side*p.nx,y:-side*p.nz};
    j.step(input);
    const plain=draw(j,quiet,false),before=JSON.stringify(j.s.p);
    if(k===21||k===32||k===75){
     const h=nearRock(plain,'PruningHook'),b=nearRock(plain,'WhiteTip');
     oldHook=min(oldHook,h);oldTail=min(oldTail,b);
     if(!stop&&k===75){
      assert.ok(plain.m.Pilgrim.scale.x<0);
      if(lean===.48)assert.ok(h<0,'同岸右推，原钩腹应触岩 '+h);
      else if(side<0)assert.ok(h<0&&b<0,'对岸原钩尾应同时触岩 '+[h,b]);
      else if(lean<0)assert.ok(h>=0&&b>=0,'原侧已随右手刀让开');
     }
    }
    const live=draw(j,quiet);
    assert.deepEqual(live.fixed,plain.fixed);
    assert.equal(before,JSON.stringify(j.s.p));
    if(k<=4||!stop&&k>=97)assert.deepEqual(live.pose,plain.pose,'非贴壁姿势不应改动 '+k);
    if(k>=8&&k<=84||stop&&k%6===0){
     const h=nearRock(live,'PruningHook'),b=nearRock(live,'WhiteTip');
     hook=min(hook,h);tail=min(tail,b);probes++;
     assert.ok(h>=0&&b>=0,'擦岩 '+[side,lean,stop,k,h,b]);
     // The turned grip sweeps the rock twice before the player stops.
     // Check every intervening frame for a jump or a cut into the mask.
     const returning=side<0&&!stop&&k>=26&&k<=61;
     if(returning&&lastTip)assert.ok(live.tip.distanceTo(lastTip)<.5,'回刀跳刃 '+k);
     if(returning)lastTip=live.tip;
     if(k%4===0||k===21||k===75||returning){
      socket(live);
      for(const name of ['WhiteTip','PruningHook'])
       assert.equal(shell(live,name),-1,'入壳 '+[stop,k,name]);
     }
    }
    if(k===21||k===75)assert.deepEqual(draw(j,quiet).pose,live.pose,'停帧不能积累');
   }
   assert.equal(scrollState(j.s).pass.crossed,!stop);
  }
  assert.ok(oldHook<0&&oldTail<0,'对照姿势确实碰过岩壁 '+[oldHook,oldTail]);
  t.diagnostic(probes+' poses. Hook '+oldHook.toFixed(3)+' → '+hook.toFixed(3)+' m, tail '+oldTail.toFixed(3)+' → '+tail.toFixed(3)+' m');
 });

 test('山口 '+mode+'，贴墙格挡、松开与起刀衔接，出手时交还原握点',()=>{
  // A shallower lean brings the point off the wall just as the wrist
  // rises. Check that transition in addition to both hard contacts.
  for(const route of [...routes,{cp:half,side:1,lean:.22}])for(const action of ['guard','light','heavy']){
   const j=launch(route.cp),dir=press(j,route);
   for(let k=1;k<=75;k++)j.step(k<=60?dir:{});
   const before=draw(j,quiet);
   const plain=draw(j,quiet,false);
   if(route.side===1&&route.lean<0)assert.deepEqual(before.pose,plain.pose,'空侧不收腕');
   else assert.notDeepEqual(before.pose,plain.pose);
   j.press(action);
   let live=before,ready=false;
   for(let k=1;k<=106;k++){
    j.step({guard:action==='guard'&&k<=36,heavy:action==='heavy'&&k<=24});
    const p=j.s.p,prev=live;
    const raw=draw(j,quiet,false);
    live=draw(j,quiet);
    if(k===1)assert.ok(live.tip.distanceTo(prev.tip)<.5,'初动跳刃 '+[action,route.side,route.lean,live.tip.distanceTo(prev.tip)]);
    const hit=p.swing&&p.swing.t>=p.swing.beats[0]&&p.swing.t<p.swing.beats[0]+.012;
    if(hit||action==='guard'&&k===10){
     ready=true;
     assert.deepEqual(live.tip,raw.tip);
    }
    if(k===36||k===37||k===106)socket(live);
   }
   assert.ok(ready);
  }
 });

 test('山口 '+mode+'，擦边慢跑与斜闪后站定一秒，钩腹和白尾仍在岸外',()=>{
  for(const approach of routes)for(const route of ['walk','brake','resume']){
   let j=launch(approach.cp);
   if(route==='resume')j=resume(checkpoint(j.s));
   const walking=route==='walk';
   const dir=press(j,approach,!walking);
   const settle=route==='resume'&&approach.side<0;
   for(let k=1;k<=(walking?53:settle?252:196);k++){
    j.step(walking||k<=60?dir:{});
    // Check both steps of the earliest glancing hit. A second contact
    // used to occur only after the last running swing had settled.
    // Check the whole sweep past the ear, including steps 91–96.
    // The resumed hip can still be carrying the white tip towards the
    // bank at tick 196. Follow the entire swing out and back.
    if(walking?k<44:k<74||k>96&&k%7!==0&&!(settle&&k>=182))continue;
    const live=draw(j,quiet);
    for(const name of ['WhiteTip','PruningHook']){
     assert.ok(nearRock(live,name)>=0,[route,approach.side,approach.lean,k,name].join(' '));
     assert.equal(shell(live,name),-1,'碰到瓷壳 '+[route,k,name]);
    }
   }
  }
 });
}
