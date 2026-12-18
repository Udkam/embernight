import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {mountProjectedLamp} from '../src/game/ebb/jury-lamp-set.js';
import {juryFrame} from '../src/game/ebb/backstage.js';
import {juryLights} from '../src/game/ebb/jury-director.js';
import {areas} from '../src/game/land.js';

function batch(){
 const vectors=[];
 const ring=(pts,y)=>pts.forEach(([x,z])=>vectors.push(x,y,z));
 return {side(a,b,l,h){ring([a,b],l);ring([a,b],h);},cap: ring,
  facet(points){vectors.push(...points.flat());},
  bake(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vectors,3));return new T.Mesh(g,new T.MeshBasicMaterial());}};
}
test('a new mechanical hood remains in the old stanchion while pointing its actual aperture along the recorded line',()=>{
 for(const site of juryLights){
  const [x,z]=site,old=areas.Judges.props.find(p=>p[0]===x&&p[1]===z);
  assert.equal(old[2],.97);
  const lamp=mountProjectedLamp(x,z,.61,batch,null);
  for(const [a,q,reduced] of [[null,0,false],[2.43,.4,false],[1.46,1,false],[-2.9,.29,true]]){
   lamp.set(a,q,reduced);lamp.root.updateMatrixWorld(true);
   assert.deepEqual(lamp.root.userData.juryLamp.aperture,[x,1.47,z]);
   if(a!=null)assert.equal(lamp.root.userData.juryLamp.angle,Math.PI*.5-a);
   else assert.equal(lamp.root.userData.juryLamp.lit,false);
   let n=0;
   lamp.root.traverse(m=>{
    const p=m.geometry?.getAttribute('position');if(!p)return;
    for(let i=0;i<p.count;i++){
     const point=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
     assert.ok(Math.hypot(point.x-x,point.z-z)<old[2]-.04);
     assert.ok(point.y>=-.001&&point.y<2.1);
     n++;
    }
   });
   assert.ok(n>120);
  }
 }
});
test('portrait framing keeps the active emitter and both actors on the playable side, without reframing desktop',()=>{
 const room=areas.Judges,p={x:409.72,y:-48.35},boss={x:412.11,y:-51.43};
 const source={x:room.x+juryLights[1][0],y:room.y+juryLights[1][1]};
 const old=juryFrame(room,p,boss,390/844),now=juryFrame(room,p,boss,390/844,source);
 assert.equal(now.w,old.w,'same scale for the real P2 sample');
 assert.ok(Math.abs(source.x-now.x)<now.w*.444);
 assert.ok(Math.abs(p.x-now.x)<now.w*.41);
 assert.deepEqual(juryFrame(room,p,boss,16/9,source),juryFrame(room,p,boss,16/9));
});
