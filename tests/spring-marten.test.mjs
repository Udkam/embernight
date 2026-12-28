import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {fitMarten,expression} from '../src/game/ebb/spring-marten.js';
import {fitMartenRig,cloneMarten,applyMartenRig} from '../src/game/ebb/spring-rig.js';
import {gardenFront,visitGarden} from '../src/game/ebb/garden-visit.js';
import {fitSeedKeeper,mount} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {lighting} from '../src/game/lacquer.js';
import {canalMirror} from '../src/game/canal-mirror.js';
import {portraitHUD} from '../src/game/tide/ribbon.js';
import {previewCamera,rehearsal} from '../src/game/tide/wardrobe.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const trial=()=>visitGarden(214,{}, {spring:true});
const fixture=name=>JSON.parse(readFileSync(new URL('./ebb-'+name+'-fixture.json',import.meta.url),'utf8'));
async function shipped(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}
const kit=await shipped('ebb/spring-marten');
function parts(root){
  const out={};
  root.traverse(o=>{if(o.name)out[o.name]=o;});
  return out;
}
// Read the decoded, morphed surface in metres. Mesh transforms include
// quantization and the actor's pivots, neither of which is in the raw buffer.
function vertices(mesh){
  return Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>
    mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld));
}
const position=o=>o.getWorldPosition(new T.Vector3());
const distance=(mesh,p)=>Math.min(...vertices(mesh).map(v=>v.distanceTo(p)));
const ys=mesh=>vertices(mesh).map(v=>v.y);
const height=mesh=>{const h=ys(mesh);return Math.max(...h)-Math.min(...h);};

test('the standalone GLB opens with both eyes and the tail at rest before the first game frame',()=>{
  kit.scene.updateMatrixWorld(true);
  const m=parts(kit.scene);
  for(const mesh of [m.HoneyL,m.HoneyR,m.WhiteTip]){
    assert.ok(mesh.morphTargetInfluences.length>0);
    assert.ok(mesh.morphTargetInfluences.every(w=>w===0),mesh.name+' starts with a blended expression');
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const actual=mesh.getVertexPosition(i,new T.Vector3());
      const neutral=new T.Vector3().fromBufferAttribute(p,i);
      if(mesh.isSkinnedMesh)mesh.applyBoneTransform(i,neutral);
      assert.deepEqual(actual,neutral);
    }
  }
});

test('the shipped compressed marten mounts as one actor and rejects incomplete kits atomically',async t=>{
  assert.ok(kit.parser.json.extensionsRequired.includes('EXT_meshopt_compression'));
  const material=new T.MeshBasicMaterial(),nodes={};
  t.after(()=>material.dispose());
  fitMarten(nodes,cloneMarten(kit.scene),material);
  const m=parts(nodes.Pilgrim);
  for(const mesh of Object.values(m).filter(o=>o.isMesh))assert.equal(mesh.material,material);
  assert.equal(m.PruningHook.parent,m.Moonblade);
  assert.equal(m.Moonblade.parent,m.WristR);
  assert.equal(m.WristR.parent,m.ForearmR);
  assert.equal(m.StolenSpring.parent,m.Blossom);
  assert.equal(m.Blossom.parent,m.Tail04);
  const keeper=(await shipped('ebb/seed-keeper')).scene;
  assert.throws(()=>fitMarten({},keeper,material),/marten/);
  assert.throws(()=>fitSeedKeeper({},kit.scene,material),/seed carrier/);
  fitSeedKeeper(nodes,keeper,material);
  const courier=nodes.Pilgrim;
  for(const key of ['HeelL','Moonblade','Blossom','StolenSpring','HoneyR','PruningHook','Blink','Flare']){
    const bad=cloneMarten(kit.scene),p=parts(bad);
    if(key==='Blink')delete p.HoneyL.morphTargetDictionary.Blink;
    else if(key==='Flare')delete p.WhiteTip.morphTargetDictionary.Flare;
    else p[key].removeFromParent();
    const old=p.InkCoat.material;
    assert.throws(()=>fitMarten(nodes,bad,material),/marten|Blink|Flare/,key);
    assert.equal(nodes.Pilgrim,courier);
    assert.equal(p.InkCoat.material,old);
  }
});

test('expressions change both eye surfaces independently and the flower rides the moving tail',()=>{
  const m=parts(cloneMarten(kit.scene));
  fitMartenRig(m.Pilgrim);
  const other=parts(cloneMarten(m.Pilgrim));
  expression(other,0,{joy:.4,run:.3});
  applyMartenRig(other);
  const otherPose=()=>[other.HoneyL,other.HoneyR,other.WhiteTip].map(o=>[...o.morphTargetInfluences]);
  const saved=otherPose();
  function pose(cues){
    expression(m,0,cues);
    applyMartenRig(m);
    m.Pilgrim.updateMatrixWorld(true);
    for(const mesh of [m.HoneyL,m.HoneyR,m.WhiteTip]){
      const weights=mesh.morphTargetInfluences;
      assert.ok(weights.every(w=>w>=0)&&weights.reduce((a,b)=>a+b,0)<=1.00001);
    }
    const flower=position(m.Blossom);
    assert.ok(distance(m.WhiteTip,flower)<.13,'flower detached from the tail');
    return {eyes:[height(m.HoneyL),height(m.HoneyR)],flower};
  }
  const rest=pose({}),joy=pose({joy:1}),hide=pose({suspicion:1}),alert=pose({alert:1});
  const shut=pose({shut:1,joy:1,alert:1,suspicion:1});
  for(const i of [0,1]){
    const open=rest.eyes[i];
    assert.ok(shut.eyes[i]<.25*open && joy.eyes[i]>.25*open && joy.eyes[i]<open);
    assert.ok(hide.eyes[i]<open && alert.eyes[i]>open);
  }
  assert.ok(hide.eyes[1]<hide.eyes[0],'side glance should be asymmetric');
  assert.ok(pose({run:1}).flower.z<rest.flower.z-.5);
  assert.ok(pose({panic:1}).flower.y>rest.flower.y+.1);
  assert.ok(pose({run:.65,panic:.6,wind:.9,turn:-1}).flower.distanceTo(rest.flower)>.3);
  assert.deepEqual(otherPose(),saved);
  assert.deepEqual(pose({}),rest);
});

// Real actor pool, lights and all three scenery kits. Only rasterization
// is omitted. Replay fixtures provide live combat and post-win states.
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(shipped));
const stage=mountDelta(scene,ebb.scene,light,tideStage(scene,tide.scene,light));
const cast=mount(scene,base.scene,light,stage,cloneMarten(kit.scene),true);
const actors=()=>scene.children.filter(o=>o.name==='Pilgrim'&&o.visible);
function show(s,extra={}){
  const center={x:s.p.x,z:s.p.y,w:26,depth:19};
  const env=cast.draw(s,s.now,{...center,room:s.id,mode:'play',h:15,center,phi:.75,theta:0,...extra});
  scene.updateMatrixWorld(true);
  return env;
}

test('steel glints travel along both blade faces without moving onto the grip, hand or collar',()=>{
  const {s}=trial();
  show(s);
  const m=parts(actors()[0]),hook=m.PruningHook;
  const {position,steelPath}=hook.geometry.attributes;
  assert.deepEqual(hook.material.defaultAttributeValues.steelPath,[0,0]);
  for(const part of [m.ClawR,m.SleeveR,m.RiceGlaze])assert.ok(!part.geometry.hasAttribute('steelPath'));
  assert.equal(position.count,steelPath.count);
  const ends=[0,0],sides=[0,0],local=new T.Vector3();
  let collar=0;
  for(let i=0;i<position.count;i++){
    local.fromBufferAttribute(position,i).applyMatrix4(hook.matrix);
    const along=steelPath.getX(i),across=steelPath.getY(i);
    if(!along){
      assert.equal(across,0);
      assert.ok(local.z<.42,'blade surface left unmarked');
      if(local.z>.30)collar++;
      continue;
    }
    assert.ok(local.z>.403&&Math.abs(along-1-(local.z-.404)/1.397)<.0001);
    assert.ok(Math.abs(across*.069-local.x)<.0001);
    if(along<1.001)ends[0]++;
    if(along>1.999)ends[1]++;
    if(across<-.5)sides[0]++;
    if(across>.5)sides[1]++;
  }
  assert.ok(collar>0&&ends.every(n=>n>1)&&sides.every(n=>n>1));
  const other={};
  fitMarten(other,cloneMarten(kit.scene),hook.material);
  assert.equal(parts(other.Pilgrim).PruningHook.geometry.attributes.steelPath,steelPath);
});

test('the gripping paw stays on the hook and the supporting paw follows the floor through a stride',()=>{
  const visit=trial(),{s}=visit;
  const support=new Set();
  for(let i=0;i<=52;i++){
    if(i%4===0){
      const p={...s.p,floor:i?.73:0,z:i?.18:0};
      show({...s,p});
      const m=parts(actors()[0]);
      assert.ok(distance(m.ClawR,position(m.Moonblade))<.025);
      const [left,right]=[m.PawL,m.PawR].map(paw=>Math.min(...ys(paw))-p.floor-p.z);
      const lowest=Math.min(left,right);
      assert.ok(lowest>=-.005&&lowest<(i?.09:.03),'paw clearance '+lowest);
      if(Math.abs(left-right)>.04)support.add(left<right?'left':'right');
    }
    visit.step({x:1,y:0});
  }
  assert.equal(support.size,2);
});

test('the live and historical light arcs touch the decoded blade throughout the three-hit combo',()=>{
  const j=replayTheater(fixture('aurora87').old['1-plant']),s=j.s;
  const pending=new Set(['cut','draw','finish']);
  s.spring=true;
  function check(edge){
    const m=parts(actors()[0]);
    assert.equal(actors().filter(a=>a.getObjectByName('PruningHook')?.visible).length,1);
    assert.ok(distance(m.ClawR,position(m.Moonblade))<.025);
    for(const point of [edge.heel,edge.belly,edge.tip]){
      const v=new T.Vector3(point.x,point.z,point.y);
      assert.ok(distance(m.PruningHook,v)<.002,'trail left the physical cutting edge');
    }
  }
  for(let i=0;i<220&&pending.size;i++){
    if(i%12===0)j.press('light');
    j.step({});
    const g=s.p.swing;
    if(!g?.beat||!pending.has(g.key)||g.t-g.beats[0]<.012)continue;
    // Mark a recent facing change so the first historical point has a
    // known action time, independent of the sampler's subdivision count.
    const dt=.008,at=g.t-dt,before=structuredClone(s);
    const frame={...s,p:{...s.p,swing:{...g,faceAt:at}}};
    const {blade}=show(frame);
    assert.ok(blade?.path?.length>=3);
    check(blade.path.at(-1));
    show({...s,now:s.now-dt/(g.scale||1),p:{...s.p,swing:{...g,t:at}}});
    check(blade.path[0]);
    assert.deepEqual(s,before);
    pending.delete(g.key);
  }
  assert.deepEqual([...pending],[]);
});

test('returned flower survives only in the water, even during a dash with doubles',t=>{
  const fresh=trial(),won=replayTheater(fixture('dew89').return);
  won.s.spring=true;
  for(const visit of [fresh,won]){
    visit.press('dash');
    for(let i=0;i<8;i++)visit.step({x:1,y:0});
    assert.ok(visit.s.fx.some(f=>f.kind==='ghost'));
  }
  const camera=new T.OrthographicCamera();
  const flowers=()=>{
    const result=[];
    scene.traverseVisible(o=>{if(o.name==='StolenSpring'&&o.layers.test(camera.layers))result.push(o);});
    return result;
  };
  let reflection;
  const mirror=canalMirror({
    getRenderTarget(){},getClearColor(c){return c;},getClearAlpha(){return 1;},
    setRenderTarget(){},setClearColor(){},clear(){},render(){reflection=flowers();},
  },true);
  t.after(()=>mirror.dispose());
  for(const visit of [fresh,won,fresh]){
    const {s}=visit;
    show({...s,p:{...s.p,clone:1,twin:1}});
    assert.ok(actors().length>3);
    const count=visit===won?0:actors().length;
    assert.equal(flowers().length,count);
    reflection=null;
    mirror.render(scene,camera,new T.Group(),true,s.now,false,[]);
    assert.equal(reflection.length,1);
    assert.equal(flowers().length,count,'mirror changed the next main pass');
  }
});

test('an inspection uses a disposable pose and leaves the ordinary tour and its camera intact',()=>{
  const ordinary=visitGarden(214),snapshot=structuredClone(ordinary.s);
  const never=()=>assert.fail('temporary actor touched persistent transport');
  const visit=visitGarden(214,{}, {spring:true,save:never,export:never,previous:never});
  const s=visit.s,before=structuredClone([s.p,s.fight,s.now]);
  assert.ok(s.spring&&visit.temporary&&!s.saved);
  assert.ok(!gardenFront().spring&&!ordinary.s.spring);
  visit.press('bag');visit.press('inspect');
  for(let i=0;i<4;i++)visit.press('closer');
  visit.advance(640);
  for(const ratio of [390/844,16/9]){
    const a=previewCamera(s,ratio,false),b=previewCamera({...ordinary.s,panel:s.panel},ratio,false);
    assert.ok(a.mid<b.mid&&a.w>b.w,'the wider, lower head needs its own framing');
  }
  visit.press('light');
  const subject={...s.p};
  rehearsal(s,subject,true);
  assert.ok(subject.swing);
  const preview={...s,p:subject,id:'Docks',fight:null};
  assert.equal(show(preview,{subject,wardrobe:true,mode:'film'}).blade,null);
  visit.press('back');visit.press('bag');
  assert.deepEqual([s.p,s.fight,s.now],before);
  assert.deepEqual(ordinary.s,snapshot);
});

test('the portrait changes with the costume without replacing the courier or changing the gauges',t=>{
  // Record the drawing operations, including the cached woodcuts, without
  // pinning specific paths, paint colours or the number of brush strokes.
  const noop=()=>{},context=methods=>new Proxy(methods,{get:(o,k)=>o[k]??noop});
  for(const key of ['document','Path2D']){
    const previous=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key];});
  }
  globalThis.Path2D=class {constructor(path){this.path=path;}};
  globalThis.document={createElement(){
    const ink=[],c=context({fill:p=>ink.push(p?.path),getImageData:()=>({data:new Uint8ClampedArray(384*384*4)})});
    return {ink,getContext:()=>c};
  }};
  function paint(s){
    const shapes=[],numbers=[],before=structuredClone(s);
    const c=context({fill:p=>shapes.push(p?.path),drawImage:image=>shapes.push(image.ink)});
    portraitHUD({c,group:fn=>fn(),glow:noop,shape:noop,segment:noop,text:n=>numbers.push(n)},s,{});
    assert.deepEqual(s,before);
    return {shapes,numbers};
  }
  const courier=visitGarden(214).s,first=paint(courier),marten=paint(trial().s);
  assert.notDeepEqual(first.shapes,marten.shapes);
  assert.deepEqual(first.numbers,marten.numbers);
  assert.deepEqual(paint(courier),first);
});
