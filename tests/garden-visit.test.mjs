import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as T from '../src/vendor/three.min.js';
import { fitSeedKeeper } from '../src/game/rig.js';
import { Campaign, gardenFront, visitGarden } from '../src/game/ebb/garden-visit.js';
import { carrierPortrait, eyelidPose } from '../src/game/ebb/carrier-portrait.js';
import { previewCamera } from '../src/game/tide/wardrobe.js';
import { checkpoint, validCheckpoint } from '../src/game/tide/record.js';

test('the optional garden visit never consumes or overwrites a campaign checkpoint',async()=>{
  let enters=0,exits=0;
  const archive=JSON.parse(await readFile(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
  const save=Object.values(archive.old)[0];
  assert.ok(validCheckpoint(save));
  const before=structuredClone(save);
  const game=new Campaign(214,save,{}, {garden:()=>++enters});
  const choices=game.s.panel.items;
  assert.equal(choices[0].key,'load');
  assert.equal(choices.filter(row=>row.key==='garden').length,1);
  game.select(choices.findIndex(row=>row.key==='garden'));
  assert.equal(enters,1);
  const never=()=>assert.fail('trial touched campaign transport');
  const v=visitGarden(214,{}, {save:never,previous:never,export:never,leave:()=>++exits});
  assert.equal(v.s.id,'Mayfly');
  assert.equal(v.s.saved,false);
  assert.equal(v.s.tide.archive,null);
  assert.ok(validCheckpoint(checkpoint(v.s)));
  assert.ok(!v.s.done.Aurora&&!v.s.done.Petals);
  v.press('pause');
  assert.equal(v.s.panel.type,'pause');
  assert.equal(v.s.panel.items.some(row=>row.key==='backup'),false);
  v.select(v.s.panel.items.findIndex(row=>row.key==='title'));
  assert.equal(exits,1);
  assert.deepEqual(save,before);
  game.resume();
  if(game.s.panel?.type==='wake')game.press('accept');
  assert.equal(game.s.id,'Aurora');
  assert.notStrictEqual(gardenFront().p,v.s.p);
});

test('direct and chart inspection zoom to the face and leave the live pose untouched',()=>{
  for(const viaMap of [false,true]) {
    const v=visitGarden(214),s=v.s;
    const before=structuredClone([s.p,s.now,s.fight]);
    if(viaMap){v.press('map');v.press('page/1');}
    else v.press('bag');
    assert.equal(s.panel.type,'folio');
    assert.equal(s.panel.page,1);
    v.press('inspect');
    assert.equal(s.panel.lookAt,true);
    for(let i=0;i<4;i++)v.press('closer');
    v.advance(640);
    for(const ratio of [390/844,16/9,2.15]){
      const q=previewCamera(s,ratio,false);
      assert.ok(q.mid>1.85&&q.w>=.66&&q.w/ratio<1.55);
      assert.ok(q.mid+q.w/ratio*.435>2.16);
    }
    const angle=previewCamera(s,1,false).angle;
    v.press('spin-');
    assert.ok(previewCamera(s,1,false).angle<angle);
    v.press('heavy');
    v.advance(433);
    assert.ok(previewCamera(s,16/9,false).w>6);
    v.press('back');
    assert.equal(s.panel.lookAt,false);
    v.press('bag');
    assert.equal(s.panel,null);
    assert.deepEqual([s.p,s.now,s.fight],before);
  }
});

test('actual compressed courier has distinct lids, eye surfaces, boot and blade pivots',async()=>{
  const binary=await readFile(new URL('../src/game/ebb/seed-keeper.glb',import.meta.url));
  const source=binary.buffer.slice(binary.byteOffset,binary.byteOffset+binary.byteLength);
  const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(source,'');
  const nodes={}, shared=new T.MeshBasicMaterial();
  fitSeedKeeper(nodes,scene,shared);
  const part=name=>nodes.Pilgrim.getObjectByName(name);
  const surfaces=[];
  nodes.Pilgrim.traverse(o=>{if(o.isMesh)surfaces.push(o)});
  assert.equal(surfaces.length,16);
  for(const n of ['PaintedFace','Corneas']) {
    const g=part(n).geometry, a=g.attributes;
    assert.equal(part(n).parent,part('Visor'));
    assert.equal(a.portraitUV,a.uv1);
    assert.equal(a.portraitMix,a.color_1);
    assert.ok(a.uv1.normalized && a.color_1.normalized);
    assert.ok(a.position.count>500);
    let min=1,max=0;
    for(let i=0;i<a.position.count;i++){
      const alpha=a.portraitMix.getW(i);
      min=Math.min(min,alpha); max=Math.max(max,alpha);
    }
    assert.ok(max>.99);
    if(n==='PaintedFace')assert.ok(min<.01);
  }
  assert.equal(part('GinkgoPin').geometry.attributes.combUV,part('GinkgoPin').geometry.attributes.uv1);
  for (const n of ['PaintedFace','LashesAndDrops','Corneas']) {
    const g=part(n).geometry,delta=g.attributes.lidTravel;
    assert.ok(g.morphTargetsRelative);
    assert.equal(delta,g.morphAttributes.position[part(n).morphTargetDictionary.Blink]);
    assert.equal(delta.count,g.attributes.position.count);
    assert.ok(delta.array.every(Number.isFinite));
    assert.ok(delta.array.some(x=>Math.abs(x)>0));
  }
  assert.equal(part('TemperedEdge').parent,part('Moonblade'));
  assert.equal(part('Moonblade').parent,part('ArmR'));
  for(const side of ['L','R']){
    assert.equal(part('BoundBoot'+side).parent,part('Shin'+side));
    assert.equal(part('Shin'+side).parent,part('Thigh'+side));
  }
  const uv=part('Corneas').geometry.attributes.uv1;
  part('Corneas').geometry.deleteAttribute('uv1');
  assert.throws(()=>fitSeedKeeper({},scene,shared),/portrait coordinates/);
  part('Corneas').geometry.setAttribute('uv1',uv);
  for(const o of surfaces)o.geometry.dispose();
  shared.dispose();
});

test('close-up colour sheet loads once on demand, then releases without a stale callback',()=>{
  const srcs=[],images=[];
  const originals=['Image','document','window'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]);
  try {
    globalThis.document={getElementById:()=>null};
    globalThis.window={};
    globalThis.Image=class {set src(url){srcs.push(url);images.push(this)}};
    const kit=carrierPortrait();
    assert.equal(srcs.length,0);
    kit.inspect();kit.inspect();
    const close={lookAt:true,elapsed:2.37,focusDepth:1,loupe:1};
    kit.update(close,false);
    assert.equal(kit.uniforms.eyeClosed.value,1);
    kit.update(close,true);
    assert.equal(kit.uniforms.eyeClosed.value,0);
    assert.equal(kit.uniforms.eyeDrift.value,0);
    kit.update({...close,lookAt:false},false);
    assert.equal(kit.uniforms.eyeClosed.value,0);
    for(const start of [2.28,5.88,8.637]) {
      assert.equal(eyelidPose(start),0);
      assert.equal(eyelidPose(start+.09),1);
      assert.equal(eyelidPose(start+.23),0);
    }
    assert.equal(srcs.length,1);
    assert.ok(srcs[0].endsWith('/ebb/carrier-albedo.png'));
    assert.equal(kit.uniforms.portraitReady.value,0);
    images[0].onload();
    assert.equal(kit.uniforms.portraitSheet.value.flipY,false);
    assert.equal(kit.uniforms.portraitReady.value,1);
    kit.dispose();
    assert.equal(kit.uniforms.portraitSheet.value,null);
    assert.equal(images[0].onload,null);
    globalThis.window.embernightAsset=()=>{};
    globalThis.document.getElementById=id=>id==='carrier-portrait'?{textContent:'aA=='}:null;
    kit.inspect();
    assert.equal(srcs[1],'data:image/png;base64,aA==');
    kit.dispose();
    assert.equal(images[1].onload,null);
  } finally {
    for(const [key,descriptor] of originals)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
  }
});
