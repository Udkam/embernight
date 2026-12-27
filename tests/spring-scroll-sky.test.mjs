import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {springSurveyBanks} from '../src/game/ebb/spring-survey-banks.js';
import {springHorizon} from '../src/game/ebb/spring-horizon.js';
import {useScrollFoot} from '../src/game/ebb/spring-scroll-foot.js';
import {scrollFrame,walkScroll,sealTime} from '../src/game/ebb/spring-scroll-space.js';
import {mountScrollSky,scrollRidge,scrollSkyPhases} from '../src/game/ebb/spring-scroll-sky.js';

const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
const wide={mode:'play',phi:.285,theta:0,vista:1,w:30,h:16.875,y:1.43,quality:2};
function setup(t){
  const group=new Group(),draw=mountScrollSky({group});
  const root=group.getObjectByName('ScrollDistance');
  const state={inside:true,i:0,j:0,entry:0,seed:214,home:'return',marks:0,signed:false};
  const s={p:{x:319,y:-129},id:'Landscape',spring:true,now:0,seed:214,
    shots:[],fx:[],fields:[],done:{},tide:{arc:{scroll:state},trail:[]}};
  useScrollFoot(s.p,state);
  function step(dx=0,dz=0,settings=wide){
    s.now+=1/60;
    s.p.x+=dx;s.p.y+=dz;
    walkScroll(s);
    const q=scrollFrame(s);
    group.position.set(q.ox,0,q.oz);
    draw(s,s.now,{x:s.p.x,z:s.p.y-5,...settings,scroll:q});
    group.updateMatrixWorld();
    return q;
  }
  t.after(()=>{
    useScrollFoot(s.p,null);
    draw.dispose();
    root.traverse(o=>o.geometry?.dispose());
  });
  return {s,group,root,draw,step,state,u:root.children[0].material.uniforms};
}

test('山影先于山体，触纸后才回暖，停步和折返不消耗揭景进度',()=>{
  const q={x:0,z:8,sign:-100};
  const at=(z,t=1)=>scrollSkyPhases({...q,z},t,false);
  assert.deepEqual(at(8),{echo:.82,rise:0,dawn:0,combat:0});
  assert.deepEqual(at(8),at(8,900));
  assert.ok(at(0).echo>at(8).echo&&at(0).rise===0);
  assert.equal(at(-6).echo,1);
  assert.ok(at(-6).rise>0&&at(-6).rise<at(-16).rise);
  assert.deepEqual(at(-16),at(-16,293));
  assert.ok(at(-16).rise>0&&at(-16).rise<1);
  assert.equal(at(-48).rise,1);
  assert.equal(scrollSkyPhases({...q,combat:true},0,false).combat,1);
  const stamp={...q,z:-48,sign:10,won:true};
  const dawn=(u,reduced=false)=>scrollSkyPhases(stamp,10+u*sealTime,reduced).dawn;
  near(dawn(.48),0);
  assert.ok(dawn(.64)>0&&dawn(.64)<dawn(.82));
  near(dawn(1),1);
  assert.equal(dawn(.47,true),0);
  assert.equal(dawn(.49,true),1);
  assert.equal(scrollSkyPhases({...q,signed:true},10,false).dawn,1);
  for(const x of [-10000,-48,0,24,192,10000])near(scrollRidge(x),scrollRidge(x+192));
});

test('入口、卷内图和退卷均隔离原岸与旧天空，减动无漂移，重复回收不重放资源',t=>{
  const {s,root,draw,step,state,u}=setup(t);
  const old=new Group(),walk=springHorizon(old),chart=springSurveyBanks(old);
  const hills=old.getObjectByName('SpringHorizon'),map=old.getObjectByName('SpringSurveyBanks');
  t.after(()=>{walk.dispose();chart.dispose();old.traverse(o=>o.geometry?.dispose());});
  const before=root.children.map(o=>[o.geometry,o.material]);
  for(let n=0;n<20;n++){
    state.inside=false;
    walk(s,n,wide);chart(s,n,{atlas:true});
    draw(s,n,{...wide,scroll:null});
    assert.ok(!root.visible&&hills.visible&&map.visible);
    state.inside=true;
    walk(s,n,wide);chart(s,n,{atlas:true});
    step(0,0,{...wide,reduced:true});
    assert.ok(root.visible&&!hills.visible&&!map.visible);
    assert.equal(u.moment.value,0);
    assert.equal(root.children.length,3);
    root.children.forEach((o,i)=>{
      assert.equal(o.geometry,before[i][0]);
      assert.equal(o.material,before[i][1]);
    });
  }
  draw({...s,spring:false},1,{...wide,scroll:scrollFrame(s)});
  assert.ok(!root.visible);
  let materials=0,geometry=0;
  for(const [g,m] of before){
    g.addEventListener('dispose',()=>geometry++);
    m.addEventListener('dispose',()=>materials++);
  }
  draw.dispose();draw.dispose();step();
  assert.ok(!root.visible);
  assert.equal(materials,3);
  assert.equal(geometry,0);
});

test('三档共用网格，远岸背水和天空合计至多三批，近视锥完全剔除',t=>{
  const {root,step}=setup(t);
  const [ranges,water,sky]=root.children;
  let bytes=0;
  for(const o of root.children){
    const g=o.geometry;
    assert.equal(o.layers.mask,1<<paintOnlyLayer);
    assert.equal(g.attributes.color,undefined);
    assert.ok(!o.castShadow&&!o.receiveShadow);
    assert.equal(o.material.transparent,o===ranges);
    assert.equal(o.material.depthWrite,o===water);
    if(o===ranges)assert.ok(o.material.forceSinglePass);
    assert.ok(!Object.values(o.material.uniforms).some(v=>v.value?.isTexture));
    for(const a of [...Object.values(g.attributes),g.index]){
      bytes+=a.array.byteLength;
      assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  }
  assert.ok(bytes<330000);
  step(0,-56);
  const counts=[];
  for(const quality of [0,1,2]){
    step(0,0,{...wide,quality});
    assert.ok(ranges.visible&&water.visible&&sky.visible);
    const {start,count}=ranges.geometry.drawRange;
    assert.ok(start+count<=ranges.geometry.index.count);
    counts.push((count+water.geometry.index.count+sky.geometry.index.count)/3);
  }
  assert.ok(counts[0]<3600&&counts[0]<counts[1]&&counts[1]<counts[2]&&counts[2]<15000);
  // In a broad view the submerged lip can enter just one corner.
  // The two backing triangles must precede that lip, without the sky.
  step(0,0,{...wide,vista:0,phi:.777,w:36.85,h:36.85*9/16});
  assert.ok(water.visible&&!ranges.visible&&!sky.visible);
  step(0,0,{...wide,vista:0,phi:.777,w:24.24,h:24.24*9/16});
  assert.ok(root.children.every(o=>!o.visible));
  t.diagnostic('mesh bytes '+bytes+' / triangles Q0..Q2 '+counts.join(', '));
});

test('V 远眺逐级显出三重山，横屏转场只取当前需要的完整山带',t=>{
  const {root,step,s}=setup(t);
  const [range,water,sky]=root.children,g=range.geometry;
  const q={...step(0,-31.999),entry:-100,ask:0};
  const p={...s.p,speed:0,drift:0,floor:0};
  for(const ratio of [16/9,21/9])for(const quality of [0,1,2]){
    const seen=new Set();
    let last=0;
    for(let tick=0;tick<=38;tick++){
      const look=scrollLook(q,p,tick/60,ratio,false);
      step(0,0,{...look,h:look.w/ratio,quality});
      if(!range.visible)continue;
      assert.ok(water.visible);
      const {start,count}=g.drawRange;
      assert.ok(start>=0&&start+count<=g.index.count&&count>=last);
      const band=g.attributes.shelf.getX(g.index.getX(start));
      assert.equal(g.attributes.shelf.getX(g.index.getX(start+count-1)),0);
      seen.add(band);
      last=count;
    }
    assert.deepEqual([...seen],[0,1,2]);
    assert.ok(sky.visible);
    const still=scrollLook(q,p,1,ratio,true);
    step(0,0,{...still,h:still.w/ratio,quality,reduced:true});
    assert.ok(!range.visible&&!sky.visible);
  }
});

test('横屏开卷先见水中峰，远眺才叠山，收至行走镜头后剔除，退场同步回收材质',t=>{
  const {root,step,u,s}=setup(t);
  const [range,water,sky]=root.children;
  const camera=new OrthographicCamera(-10,10,6,-6,.1,72);
  const p={...s.p,speed:0,floor:0,drift:0};
  const entry=scrollLook(scrollFrame(s),p,0,16/9,false);
  entry.h=entry.w*9/16;
  step(0,0,entry);
  assert.ok(!range.visible&&sky.visible&&water.visible);
  assert.ok(u.sceneBeat.value.x>.75&&u.sceneBeat.value.y===0);
  const {theta,phi,x,y,z}=entry;
  camera.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  camera.lookAt(x,y,z);
  camera.updateMatrixWorld();
  springLens(camera,entry);
  const level=water.geometry.attributes.position.getY(0);
  const line=r=>450*(1-new Vector3(p.x,level,p.y-r).project(camera).y);
  assert.ok(line(44)-line(119)>53,'space for the reflected peaks at 1600×900');
  t.diagnostic('reflection rows '+[119,44].map(r=>line(r).toFixed(1)).join('..'));
  const walk=scrollLook(scrollFrame(s),p,6,16/9,false);
  step(0,0,{...walk,h:walk.w*9/16});
  assert.ok(root.children.every(m=>!m.visible));
  step(0,-24,wide);
  assert.ok(range.visible&&sky.visible&&water.visible);
  assert.ok(u.sceneBeat.value.y>0&&u.sceneBeat.value.y<1);
  const g=range.geometry,{start,count}=g.drawRange;
  let last=2;
  for(let i=start;i<start+count;i++){
    const band=g.attributes.shelf.getX(g.index.getX(i));
    assert.ok(band<=last,'thin pigments must be ordered far to near');
    last=band;
  }
  assert.equal(last,0);
  step(0,-26,wide);
  assert.equal(u.sceneBeat.value.y,1);
  let disposed=0;
  for(const m of root.children)m.material.addEventListener('dispose',()=>disposed++);
  for(const m of root.children)m.geometry.dispose();
  assert.equal(disposed,3);
  assert.equal(root.visible,false);
});

test('跨页往返 100 次，10 公里远行后按原路折返，投影、相位、资源复用稳定',t=>{
  const {s,root,step,u}=setup(t);
  const buffers=root.children.map(o=>o.geometry.attributes.position.array);
  const [ridge]=root.children,p=ridge.geometry.attributes.position;
  const eye=new OrthographicCamera(-15,15,8.4375,-8.4375,.1,190);
  // Track the base of the very first column through the same sheared
  // projection as theatre. World and camera must rebase on the same step.
  function projected(){
    const {theta,phi,y}=wide,x=s.p.x,z=s.p.y-5;
    eye.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
    eye.lookAt(x,y,z);
    eye.updateMatrixWorld();
    springLens(eye,{...wide,x,z});
    return new Vector3().fromBufferAttribute(p,0).applyMatrix4(ridge.matrixWorld).project(eye);
  }
  step(23.999,-31.999);
  const projection=projected(),phase=u.phase.value.clone();
  for(let i=0;i<100;i++){
    const far=step(.002,-.002);
    assert.equal(far.i,1);assert.equal(far.j,-1);
    assert.ok(projected().distanceTo(projection)*960<.01);
    assert.ok(u.phase.value.distanceTo(phase)<.004);
    const back=step(-.002,.002);
    assert.equal(back.i,0);assert.equal(back.j,0);
    near(u.phase.value.distanceTo(phase),0);
  }
  const home=step(-23.999,31.999);
  const start=u.phase.value.clone(),stain=u.stain.value.clone(),air=u.distanceInk.value.clone();
  let pages=0,prev=home,peak=0;
  for(const dx of [1,-1]){
    for(let i=0;i<10000;i++){
      const prior=u.phase.value.x;
      const previousX=u.distanceInk.value.x,previousY=u.distanceInk.value.y;
      const q=step(dx);
      if(prev.i!==q.i)pages++;
      peak=Math.max(peak,q.x);
      near(q.x-prev.x,dx);
      near(Math.sin((u.phase.value.x-prior-dx)*Math.PI/96),0);
      near(Math.sin((u.distanceInk.value.x-previousX-dx/1740)*Math.PI),0);
      near(Math.sin((u.distanceInk.value.y-previousY-dx/892)*Math.PI),0);
      assert.ok(q.trail.length<=256&&q.nodes.length<=16);
      near(ridge.matrixWorld.elements[12],s.p.x);
      near(ridge.matrixWorld.elements[14],s.p.y);
      prev=q;
    }
  }
  near(peak,10000);
  assert.equal(pages,416);
  near(prev.x,home.x);near(prev.z,home.z);
  near(u.phase.value.distanceTo(start),0);
  near(u.stain.value.distanceTo(stain),0);
  near(u.distanceInk.value.distanceTo(air),0);
  assert.equal(root.children.length,3);
  root.children.forEach((o,i)=>assert.equal(o.geometry.attributes.position.array,buffers[i]));
  t.diagnostic('10 km out, 10 km back, '+pages+' page changes, '+prev.trail.length+' retained trail samples');
});
