// Bake a neutral Orchardist pose from the same rig used for play.
// Only the intermediate mesh is written. The original GLB stays read-only.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import * as T from '../../src/vendor/three.min.js';
import {poseLow} from '../../src/game/ebb/kinetics.js';
import {gesture} from '../../src/game/anticipation.js';

const out=process.argv[2];
if(!out||!isAbsolute(out))throw new Error('Give an absolute work directory');
mkdirSync(out,{recursive:true});
const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
async function read(path,name){
  const b=readFileSync(new URL('../../src/game/'+path,import.meta.url));
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  const root=scene.getObjectByName(name);
  if(!root)throw Error(name);
  return root;
}
function emit(root,label){
  root.updateMatrixWorld(true);
  const meshes=[];
  root.traverseVisible(m=>{
    if(!m.isMesh)return;
    const {attributes:{position:p,color:c},index}=m.geometry,v=[],rgb=[],tri=[];
    const xyz=new T.Vector3();
    for(let i=0;i<p.count;i++){
      xyz.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
      v.push([xyz.x,-xyz.z,xyz.y].map(x=>+x.toFixed(6)));
      rgb.push([c.getX(i),c.getY(i),c.getZ(i)].map(x=>+x.toFixed(5)));
    }
    for(let i=0;i<(index?.count??p.count);i+=3)
      tri.push([i,i+1,i+2].map(j=>index?index.getX(j):j));
    meshes.push({name:m.name,v,rgb,tri});
  });
  if(!meshes.length)throw Error('No posed reference geometry');
  writeFileSync(join(out,label+'.json'),JSON.stringify(meshes),'utf8');
  const heights=meshes.flatMap(m=>m.v.map(p=>p[2]));
  console.log(label,meshes.length,meshes.reduce((s,m)=>s+m.tri.length,0),Math.min(...heights),Math.max(...heights));
}

const root=await read('ebb/city.glb','Orchardist'),parts={};
root.visible=true;
root.traverse(o=>{parts[o.name]=o;});
const fixture=JSON.parse(readFileSync(new URL('../../tests/ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const fighter=fixture.old['2-plant'].state.enemies.find(e=>e.model==='Orchardist');
const enemy={...fighter,attack:null,pivot:null,recoil:0};
root.position.set(0,.023,0);
root.scale.setScalar(enemy.size);
root.rotation.set(0,0,0);
poseLow(enemy,{root,parts},0,gesture(enemy),0,0,0,true);
emit(root,'pruner');
