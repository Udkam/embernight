// Submit just the opening view to WebGL. Three compiles hidden descendants
// when given the entire scene. This temporary traversal never reparents a rig,
// allocates a geometry or changes which landmarks the player can see.
import {Group,Matrix4} from '../../vendor/three.min.js';

// The bundled WebGL subset exposes Matrix4 but no Frustum. The six
// homogeneous clip inequalities work for the interpolated projection too.
function openingBounds(camera){
  const e=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
  const planes=[];
  for(const sign of [-1,1])for(let i=0;i<3;i++){
    const x=e[3]+sign*e[i],y=e[7]+sign*e[i+4],z=e[11]+sign*e[i+8];
    planes.push([x,y,z,e[15]+sign*e[i+12],Math.hypot(x,y,z)]);
  }
  return mesh=>{
    if(mesh.isSkinnedMesh||mesh.isInstancedMesh)return true;
    const g=mesh.geometry;
    if(!g.boundingSphere)g.computeBoundingSphere();
    const {center:c,radius:r}=g.boundingSphere.clone().applyMatrix4(mesh.matrixWorld);
    return planes.every(([x,y,z,k,h])=>x*c.x+y*c.y+z*c.z+k>=-r*h);
  };
}

export function springPrograms(scene,camera,layer){
  const batch=new Group();
  const visible=openingBounds(camera);
  scene.updateMatrixWorld(true);
  function sample(mesh,required=false){
    if(!mesh.isMesh||!mesh.material||Array.isArray(mesh.material))return;
    if(!mesh.material.visible)return;
    if(!required){
      if(!mesh.layers.test(camera.layers)&&!mesh.layers.isEnabled(layer))return;
      if(mesh.frustumCulled&&!visible(mesh))return;
    }
    // One material can have both rigid and morphing users. Let Three
    // merge matching programs instead of dropping a variant by material.
    // A leaf proxy retains morph and skin flags but cannot recurse into
    // objects that the opening camera has rejected.
    const leaf=Object.create(mesh);
    leaf.children=[];
    batch.children.push(leaf);
  }
  scene.traverseVisible(mesh=>sample(mesh));
  for(const name of ['SpringVeins','SpringSurge']){
    scene.getObjectByName(name)?.traverse(mesh=>sample(mesh,true));
  }
  return batch;
}

export async function warmSpring(renderer,scene,camera,target,layer){
  if(!renderer.extensions?.has('KHR_parallel_shader_compile')||!renderer.compileAsync)return 0;
  const batch=springPrograms(scene,camera,layer);
  const previous=renderer.getRenderTarget();
  try{
    renderer.setRenderTarget(target);
    await renderer.compileAsync(batch,camera,scene);
    return batch.children.length;
  }finally{
    renderer.setRenderTarget(previous);
  }
}
