import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {retreatDykeGrove} from '../src/game/tide/dyke-grove-stand.js';
import {beastCrossing,beastCrownObstructs} from '../src/game/tide/beast-apron.js';
import {section} from '../src/game/tide/town-layout.js';
const view=[0,Math.sin(.766),Math.cos(.766)],shelfY=3.18;
const profile=(x,y)=>section(beastCrossing,x,y);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((q,x,i)=>q+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function hits(node){
 const g=node.geometry,p=g.attributes.position,r=g.index,v=new T.Vector3();
 const points=Array.from({length:p.count},(_,i)=>v.fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld).toArray());
 const triangles=[];
 for(let i=0;i<r.count;i+=3){
  const [a,b,c]=[i,i+1,i+2].map(k=>points[r.getX(k)]);
  if([a,b,c].every(q=>q[0]>-34)||[a,b,c].every(q=>q[0]<-36)||[a,b,c].every(q=>q[2]<2.8))continue;
  const e=sub(b,a),d=sub(c,a),h=cross(view,d),det=dot(e,h);
  if(Math.abs(det)>.00001)triangles.push({a,e,d,h,det});
 }
 return [-35.37,-35.12,-34.88,-34.63].flatMap(x=>[.13,.73,1.41].map(height=>{
  const p=[x,profile(x,shelfY).floor+height,shelfY];
  const obstructed=triangles.some(({a,e,d,h,det})=>{
   const z=sub(p,a),u=dot(z,h)/det;if(u<0||u>1)return false;
   const c=cross(z,e),v=dot(view,c)/det,t=dot(d,c)/det;
   return v>=0&&u+v<=1&&t>.23&&t<12;
  });
  return {x,height,obstructed};
 }));
}
test('authored Grove triangles no longer occlude the playable raised shoulder at the desktop orbit',async()=>{
 globalThis.self ||= globalThis;
 const b=readFileSync(new URL('../src/game/embernight.glb',import.meta.url));
 const scene=(await new Promise((ok,no)=>new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',ok,no))).scene;
 scene.updateMatrixWorld(true);
 const grove=scene.getObjectByName('GroveFresco'),near=scene.getObjectByName('HuntFresco');
 retreatDykeGrove(grove);
 const original=grove.geometry,before=hits(grove);
 const removed=retreatDykeGrove(grove,n=>beastCrownObstructs(n,profile));
 const after=hits(grove);
 assert.ok(before.filter(q=>q.obstructed).length>=9);
 assert.ok(after.every(q=>!q.obstructed));
 assert.ok(removed>0&&removed / (original.index.count/3)<.12);
 assert.equal(retreatDykeGrove(near,n=>beastCrownObstructs(n,profile)),0);
 // Decodes the real retained asset and tests the same stage tilt, not a
 // WebGL/device screenshot or an assessment of every possible camera view.
 if(process.env.BEAST_RAYS)writeFileSync(process.env.BEAST_RAYS,JSON.stringify({scene:'original Sculta GroveFresco',phi:.766,shelfY,before,after,removed,kept:grove.geometry.index.count/3},null,2));
});
