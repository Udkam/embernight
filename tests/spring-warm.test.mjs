import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,MeshBasicMaterial,OrthographicCamera} from '../src/vendor/three.min.js';
import {springPrograms,warmSpring} from '../src/game/ebb/spring-warm.js';

function stage(){
  const scene=new Group(),camera=new OrthographicCamera(-10,10,5,-5,.1,200);
  camera.position.set(0,0,30);
  camera.updateMatrixWorld();
  const base=new BoxGeometry(1,1,1),material=new MeshBasicMaterial();
  const add=(name,x=0,z=0,parent=scene,geo=base,mat=material)=>{
    const item=new Mesh(geo,mat);
    item.name=name;
    item.position.set(x,0,z);
    parent.add(item);
    return item;
  };
  const rig=add('coat');
  const morph=base.clone();
  morph.morphAttributes.position=[base.attributes.position.clone()];
  const scarf=add('scarf',1,0,rig,morph);
  add('skyline',-74);
  add('behind',0,60);
  add('mist',0,-191);
  add('ink').layers.set(4);
  add('debug').layers.set(6);
  add('hidden',0,0,scene,base,new MeshBasicMaterial({visible:false}));
  const wait=new Group();scene.add(wait);wait.visible=false;
  add('reserve',0,0,wait);
  for(const name of ['SpringSurge','SpringVeins']){
    const fx=new Group();fx.name=name;fx.visible=false;scene.add(fx);
    add('prewarm-'+name,140,100,fx);
  }
  return {scene,camera,rig,scarf};
}

test('preparation matches the opening frustum, paint layers and the two effects without moving the rig',()=>{
  const {scene,camera,rig,scarf}=stage(),order=scene.children.slice();
  const batch=springPrograms(scene,camera,4);
  const objects=[];
  batch.traverse(q=>{if(q.isMesh)objects.push(q);});
  assert.deepEqual(objects.map(q=>q.name),['coat','scarf','ink','prewarm-SpringVeins','prewarm-SpringSurge']);
  assert.equal(objects[0].material,objects[1].material);
  assert.equal(objects[1].morphTargetInfluences.length,1);
  assert.equal(objects[1].geometry,scarf.geometry);
  assert.equal(scarf.parent,rig);
  assert.equal(rig.children.length,1);
  assert.equal(rig.parent,scene);
  assert.equal(scene.children.length,order.length);
  assert.ok(order.every((obj,i)=>obj===scene.children[i]));
  assert.equal(camera.layers.isEnabled(4),false);
});

test('opening program compilation restores the actual render target on both success and rejection',async()=>{
  const {scene,camera}=stage();
  const original={},art={};
  let current=original,failed=false;
  const renderer={
    extensions:{has:k=>k==='KHR_parallel_shader_compile'},
    getRenderTarget:()=>current,setRenderTarget:t=>{current=t;},
    async compileAsync(batch,eye,lightScene){
      assert.equal(current,art);
      assert.equal(eye,camera);
      assert.equal(lightScene,scene);
      assert.equal(batch.children.length,5);
      if(failed)throw new Error('shader failed');
    }
  };
  assert.equal(await warmSpring({},scene,camera,art,4),0);
  assert.equal(await warmSpring(renderer,scene,camera,art,4),5);
  assert.equal(current,original);
  failed=true;
  await assert.rejects(warmSpring(renderer,scene,camera,art,4),/shader failed/);
  assert.equal(current,original);
});
