import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {mount as mountActors} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';

// Use the production GLBs, quantized pivots, pooling and frame dispatch.
// Only the WebGL renderer is absent. Positions returned by point() are
// in game coordinates, so an aim can be checked against a real hit.
export async function actorStage(){
 globalThis.self||=globalThis;
 const scene=new T.Scene();
 async function shipped(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
 }
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(shipped));
 const light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(o,k)=>o[k]??={value:['wick','tang'].includes(k)?new T.Vector4():0}});
  return m;
 }};
 const actors=mountActors(scene,base,light,mountDelta(scene,ebb,light,tideStage(scene,tide,light)));
 const visible=o=>!!o&&o.visible!==false&&(!o.parent||visible(o.parent));
 const named=name=>scene.getObjectsByProperty('name',name).find(visible);
 const v=new T.Vector3();
 const point=(name,x=0,y=0,z=0)=>{
  named(name).localToWorld(v.set(x,y,z));
  return {x:v.x,y:v.z,z:v.y};
 };
 const bounds=name=>{
  let bottom=Infinity,top=-Infinity;
  named(name).traverse(m=>{
   if(!visible(m)||!m.geometry)return;
   const p=m.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
    bottom=Math.min(bottom,v.y);top=Math.max(top,v.y);
   }
  });
  return {bottom,top};
 };
 function show(s,reduced=false,ratio=16/9){
  const pose={x:s.p.x,z:s.p.y,w:ratio<1?14:26,phi:.75};
  const env=actors.draw(s,s.now,{...pose,room:s.id,mode:'play',portrait:ratio<1,h:pose.w/ratio,
   center:{...pose,depth:19},theta:0,reduced});
  scene.updateMatrixWorld(true);
  return env;
 }
 return {show,named,point,bounds};
}
