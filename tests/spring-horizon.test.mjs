import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Scene,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {springHorizon} from '../src/game/ebb/spring-horizon.js';
import {watchSeason,callSpring,springFrame} from '../src/game/ebb/spring-season.js';
import {islands} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

function stage(t){
  const scene=new Scene(),draw=springHorizon(scene);
  const root=scene.getObjectByName('SpringHorizon');
  const ranges=root.children.filter(o=>o.material.depthWrite);
  const sky=root.getObjectByName('ClearingSky');
  scene.updateMatrixWorld();
  t.after(()=>{draw.dispose();root.children.forEach(o=>o.geometry.dispose());});
  return {draw,root,ranges,sky};
}

test('the valley border has three separate depths and no shadow, mirror, texture or extra pass',t=>{
  const {root,ranges}=stage(t);
  assert.deepEqual(root.position.toArray(),[245,0,-119]);
  assert.equal(ranges.length,3);
  assert.equal(root.children.length,5);
  let bytes=0,triangles=0;
  for(const o of root.children){
    assert.equal(o.layers.mask,1<<paintOnlyLayer);
    const g=o.geometry;
    assert.equal(g.getAttribute('color'),undefined);
    assert.ok(Object.values(o.material.uniforms).every(u=>!u.value?.isTexture));
    for(const a of [...Object.values(g.attributes),g.index]){
      assert.ok(a.array.every(Number.isFinite));
      bytes+=a.array.byteLength;
    }
    triangles+=g.index.count/3;
  }
  assert.ok(bytes<2*1024*1024&&triangles<55000);
  const a=new Vector3(),b=a.clone(),c=a.clone();
  let furthest=55;
  for(const ridge of ranges){
    const g=ridge.geometry,p=g.attributes.position;
    let near=Infinity,far=0;
    for(let i=0;i<p.count;i++){
      const r=Math.hypot(p.getX(i),p.getZ(i));
      near=Math.min(near,r);far=Math.max(far,r);
    }
    assert.ok(near>furthest&&far<160);
    furthest=far;
    for(let i=0;i<g.index.count;i+=3){
      a.fromBufferAttribute(p,g.index.getX(i));
      b.fromBufferAttribute(p,g.index.getX(i+1));
      c.fromBufferAttribute(p,g.index.getX(i+2));
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14,'collapsed face on '+ridge.name);
    }
  }
});

// Use the same projection as the theatre. At the full reveal the upper
// quarter of the frame has to contain both the ridges and open sky.
function view(x,z,theta=0,aspect=16/9){
  const h=aspect<1?30:16,w=h*aspect,y=.675,phi=.19;
  const eye=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  eye.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  eye.lookAt(x,y,z);
  springLens(eye,{x,y,z,h,w,vista:1});
  return eye;
}
function skyline(ridge,eye){
  const line=new Float32Array(48).fill(-1);
  const {position,strata}=ridge.geometry.attributes,v=new Vector3();
  for(let i=0;i<position.count;i++){
    if(strata.getY(i)<.99)continue;
    v.fromBufferAttribute(position,i).applyMatrix4(ridge.matrixWorld).project(eye);
    const col=Math.floor((v.x+1)*.5*line.length);
    if(col>=0&&col<line.length&&v.z>=0&&v.z<1)line[col]=Math.max(v.y,line[col]);
  }
  return line;
}
test('the pass frames the sun with separate silhouettes at the ferry, terrace, lower bank and pool',t=>{
  const {ranges,sky}=stage(t);
  for(const at of [[227,-91,-.126],[223,-127,.137],[271,-98,.092],[265,-139,-.065]]){
    const camera=view(...at);
    const disc=sky.material.uniforms.sun.value.clone().multiplyScalar(204).add(camera.position).project(camera);
    assert.ok(disc.y>.62&&disc.y<.97&&Math.abs(disc.x)<.8);
    const [a,b,c]=ranges.map(r=>skyline(r,camera));
    assert.ok(b.filter((v,i)=>v>a[i]+.012).length>13);
    assert.ok(c.filter((v,i)=>v>Math.max(a[i],b[i])+.012).length>13);
    const col=Math.floor((disc.x+1)*.5*a.length);
    assert.ok(disc.y>Math.max(a[col],b[col],c[col]),'sun behind a ridge at '+at);
    for(const r of ranges){
      const portrait=skyline(r,view(...at,390/844));
      assert.ok(portrait.some(y=>y>.16&&y<1));
    }
  }
});

test('a lateral step moves the closer rocks farther across the screen, leaving the sun at infinity',t=>{
  const {ranges,sky}=stage(t);
  const a=view(240,-110),b=view(249,-110);
  const shifts=ranges.map(r=>{
    const {position,strata}=r.geometry.attributes;
    let i=0;
    while(i<position.count&&(strata.getX(i)<0||strata.getY(i)<.99))i++;
    const tip=new Vector3().fromBufferAttribute(position,i).applyMatrix4(r.matrixWorld);
    return tip.clone().project(a).x-tip.clone().project(b).x;
  });
  assert.ok(shifts[0]>shifts[1]&&shifts[1]>shifts[2]&&shifts[2]>.04);
  const offset=sky.material.uniforms.sun.value.clone().multiplyScalar(204);
  const screen=camera=>offset.clone().add(camera.position).project(camera);
  assert.ok(screen(a).distanceTo(screen(b))<1e-10);
});

test('the tactical frustum rejects unseen summits and the next opening restores the same meshes',t=>{
  const {draw,root}=stage(t),s={spring:true};
  const f={x:241,y:.675,z:-108,phi:.54,theta:0,h:14,w:24,vista:.31};
  draw(s,0,f);
  assert.ok(root.children.every(o=>!o.visible));
  draw(s,0,{...f,phi:.16,vista:1});
  assert.ok(root.children.every(o=>o.visible));
  draw(s,0,{...f,x:271,z:-98});
  assert.ok(root.children.every(o=>!o.visible||['PineBluffs','CloudBanks'].includes(o.name)));
});

test('the eastern bluffs and mist leave the full playing surface clear, including the paper shore',t=>{
  const {root}=stage(t);
  for(const id of ['Aurora','NameEaves','Registry','Landscape']){
    const {x,y,edge}=islands[id];
    const planes=edge.map(([a,b],i)=>{
      const [c,d]=edge[(i+1)%edge.length],len=Math.hypot(c-a,d-b);
      return [(d-b)/len,(a-c)/len,x+a,y+b];
    });
    for(const name of ['PineBluffs','CloudBanks']){
      const mesh=root.getObjectByName(name),g=mesh.geometry,p=g.attributes.position,idx=g.index.array;
      const m=mesh.matrixWorld.elements;
      // All three corners must clear the same shore plane. Include the
      // submerged edge of every triangle that reaches above the water.
      const outside=(i,u,v,a,b)=>u*(p.getX(i)+m[12]-a)+v*(p.getZ(i)+m[14]-b);
      const margin=name==='CloudBanks'?5:1;
      for(let i=0;i<idx.length;i+=3){
        const a=idx[i],b=idx[i+1],c=idx[i+2];
        if(Math.max(p.getY(a),p.getY(b),p.getY(c))<ebbEstuarySurface)continue;
        if(!planes.some(([u,v,x,z])=>outside(a,u,v,x,z)>margin&&
          outside(b,u,v,x,z)>margin&&outside(c,u,v,x,z)>margin))
          assert.fail(name+' triangle '+i/3+' enters '+id);
      }
    }
  }
});

test('the north channel stays visible as the spring lens closes at x=328',t=>{
  const {draw,root}=stage(t);
  const s={spring:true,run:true,id:'Landscape',p:{x:328,y:-149},tide:{arc:{cleared:[]},ledger:{}}};
  const f={mode:'play',x:327.4885,z:-152.844,y:.675,w:31.048,h:31.048*9/16,phi:.63427,theta:0};
  const mist=root.getObjectByName('CloudBanks'),p=mist.geometry.attributes.position;
  const tip=new Vector3(),eye=new OrthographicCamera(-f.w/2,f.w/2,f.h/2,-f.h/2,.1,72);
  let prior;
  for(const x of [327.999,328,328.001]){
    s.p.x=x;
    const frame={...f,x:f.x+x-328};
    springFrame(s,frame,16/9);
    assert.equal(!!frame.vista,x<328);
    draw(s,4,frame);
    assert.ok(root.visible&&mist.visible);
    const layers=root.children.filter(q=>q.visible).map(q=>q.name);
    if(prior)assert.deepEqual(layers,prior);
    prior=layers;
    eye.position.set(frame.x,frame.y+32*Math.sin(frame.phi),frame.z+32*Math.cos(frame.phi));
    eye.lookAt(frame.x,frame.y,frame.z);
    eye.updateMatrixWorld();
    springLens(eye,frame);
    let visible=0;
    for(let i=0;i<p.count;i++){
      tip.fromBufferAttribute(p,i).applyMatrix4(mist.matrixWorld);
      if(tip.y<ebbEstuarySurface)continue;
      tip.project(eye);
      if(Math.max(Math.abs(tip.x),Math.abs(tip.y),Math.abs(tip.z))>1)continue;
      assert.ok(tip.y>.6,'mist crossed the paper court');
      visible++;
    }
    assert.ok(visible>5);
  }
  draw(s,8,{...f,reduced:true});
  assert.equal(mist.material.uniforms.moment.value,0);
  for(const state of [{...s,spring:false},{...s,fight:{}},{...s,cut:{}},{...s,id:'Registry'}]){
    draw(state,8,f);
    assert.equal(root.visible,false);
  }
  draw(s,8,{...f,atlas:true});
  assert.equal(root.visible,false);
});

test('closing a temporary preview lifts its light while the earned dawn survives the return',t=>{
  const {draw,sky}=stage(t),u=sky.material.uniforms;
  const s={spring:true,run:true,now:0,p:{x:227,y:-91},tide:{ledger:{},arc:{cleared:[]}}};
  function step(now){
    s.now=now;watchSeason(s);
    const f={mode:'play',x:227,z:-96,y:1,w:26,h:14,theta:-.11,phi:.51};
    springFrame(s,f,16/9);
    draw(s,now,f);
    return f;
  }
  const entry=step(0);
  const camera=new OrthographicCamera(-1,1,1,-1,.1,72);
  const {x,y,z,theta,phi}=entry;
  camera.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  camera.lookAt(x,y,z);
  springLens(camera,entry);
  const light=u.sun.value.clone().multiplyScalar(204).add(camera.position).project(camera);
  // Leave the portrait, resource bars and central title clear.
  assert.ok(light.x>-.45&&light.x<-.19);
  assert.equal(u.bloom.value,0);
  assert.ok(callSpring(s));
  step(5.8);
  assert.ok(u.bloom.value>.95&&u.sweep.value.z>160);
  step(7.79);
  assert.ok(u.reveal.value<.01&&u.bloom.value<.01);
  step(9);
  assert.equal(u.sweep.value.z,0);
  s.tide.ledger.undertowAurora='won';s.tide.arc.cleared.push('undertowAurora');
  step(10);step(20);
  assert.equal(u.reveal.value,1);
  assert.equal(u.bloom.value,1);
  assert.equal(u.sweep.value.z,186);
});

test('the return wave uses valley coordinates and repeated, reduced and wardrobe draws never leak state',t=>{
  const {draw,root,sky}=stage(t),s=Object.freeze({spring:true});
  const f=Object.freeze({vista:1,bloom:.64,sunrise:Object.freeze({x:264,z:-140,radius:113}),quality:2});
  const u=sky.material.uniforms,geometry=root.children.map(q=>q.geometry);
  assert.equal(root.visible,false);
  draw(s,8,f);
  assert.ok(root.visible&&u.moment.value===8&&u.bloom.value===f.bloom);
  assert.deepEqual(u.sweep.value.toArray(),[19,-21,113]);
  for(const q of [{...f,vista:0},{...f,wardrobe:true},{...f,home:true}]){
    draw(s,8,q);
    assert.equal(root.visible,false);
  }
  draw({},9,f);
  assert.equal(root.visible,false);
  draw(s,38,{vista:.53,bloom:1,reduced:true,quality:0});
  assert.ok(root.visible&&u.moment.value===0&&u.detail.value===0&&u.bloom.value===1);
  assert.equal(u.sweep.value.z,-1);
  draw(s,8,f);
  assert.deepEqual(u.sweep.value.toArray(),[19,-21,113]);
  root.children.forEach((q,i)=>assert.equal(q.geometry,geometry[i]));
});

test('horizon releases shared ink once and leaves mesh disposal to the theatre',()=>{
  const scene=new Scene(),draw=springHorizon(scene),materials=new Set(),geometry=new Set();
  scene.traverse(o=>{if(o.isMesh){materials.add(o.material);geometry.add(o.geometry);}});
  let inks=0,meshes=0;
  for(const m of materials)m.addEventListener('dispose',()=>inks++);
  for(const g of geometry)g.addEventListener('dispose',()=>meshes++);
  draw.dispose();
  assert.equal(inks,materials.size);
  assert.equal(meshes,0);
  scene.traverse(o=>o.geometry?.dispose());
  assert.equal(meshes,geometry.size);
});
