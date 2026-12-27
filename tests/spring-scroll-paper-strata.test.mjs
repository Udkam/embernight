import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {sightline} from '../src/game/tide/glints.js';
import {scrollSight} from '../src/game/ebb/spring-scroll-wash.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {scrollRidge,scrollBed,scrollRoots,scrollSize,scrollAt} from '../src/game/ebb/spring-scroll-terrain.js';
import {pageBuffer,surveyPage,valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {mountainPage} from '../src/game/ebb/spring-scroll-land-massif.js';
import {mountScrollPaper} from '../src/game/ebb/spring-scroll-paper.js';
import {faultSurvey} from '../src/game/ebb/spring-scroll-paper-strata.js';
import {surveyShore} from '../src/game/ebb/spring-scroll-paper-shore.js';

const seed=214;
const six=u=>[...u.faultNear.value.toArray(),...u.faultFar.value.toArray()];

test('山脚遇到反向轮廓和远页仍从外岸取水，换页复用两道坡线的缓冲',()=>{
 const u={},samples=[];
 const measure=surveyShore(u,(s,x,z)=>{
  samples.push({s,x,z});
  return {water:z<0?.84:.12};
 });
 const edges=u.faultEdges.value;
 const origin={x:scrollSize*2**30,z:-3};
 const sections=[-1,1].map(side=>({
  side,outline:Array.from({length:36},(_,i)=>{
   const a=side*i*Math.PI/18;
   return {x:origin.x+10*side+3*Math.cos(a),z:origin.z+3*Math.sin(a)};
  })
 }));
 measure(seed,origin,sections);
 assert.equal(samples.length,72);
 assert.equal(edges.byteLength,72*4*4);
 for(const [i,{outline:p}] of sections.entries()){
  const box=u.faultBounds.value[i],centre=origin.x+sections[i].side*10;
  for(let j=0;j<36;j++){
   const k=4*(36*i+j),sample=samples[36*i+j];
   assert.equal(sample.s,seed);
   assert.ok(Math.abs(Math.hypot(sample.x-centre,sample.z-origin.z)-4.16)<.00002);
   assert.ok(Math.abs(edges[k]-(p[j].x-origin.x))<.00001);
   assert.ok(Math.abs(edges[k+1]-(p[j].z-origin.z))<.00001);
   assert.ok(edges[k]>box.x&&edges[k]<box.z&&edges[k+1]>box.y&&edges[k+1]<box.w);
   assert.ok(Math.abs(edges[k+2]-(sample.z<0?.84:.12))<1e-6);
   const next=p[(j+1)%36];
   const squared=(next.x-p[j].x)**2+(next.z-p[j].z)**2;
   assert.ok(Math.abs(edges[k+3]*squared-1)<1e-6);
  }
 }
 measure(seed,origin,[sections[1]]);
 assert.equal(u.faultEdges.value,edges);
 const [absent,present]=u.faultBounds.value;
 assert.ok(absent.x>absent.z&&present.x<present.z);
 assert.equal(samples.length,108);
});

test('六处羽道和七十二处岸缘从真实汊水取色，半压、穿口、翻页不重采，收卷清空权重',()=>{
 const paper={uniforms:{}},stone={uniforms:{}},u=paper.uniforms;
 let probes=0;
 const draw=faultSurvey(paper,stone,(...args)=>{probes++;return scrollBed(...args);});
 const first=scrollRidge(seed,2,0);
 const q={seed,x:first.x,z:first.z,i:2,j:0};
 draw(q,first);
 assert.equal(probes,78);
 const banks=six(u),outline=u.faultEdges.value.slice();
 // The solid mountain reaches two of the old, previously wet tips.
 // The centre of each walk remains over ink.
 assert.deepEqual(banks.slice(0,3),[1,1,0]);
 assert.ok(banks[3]>0&&banks[3]<.22);
 assert.deepEqual(banks.slice(4),[1,1]);
 const shore=outline.filter((_,index)=>index%4===2);
 assert.ok(shore.some(x=>x===0)&&shore.some(x=>x===1)&&shore.some(x=>x>0&&x<1));
 for(const [key,v] of Object.entries(u))assert.equal(v,stone.uniforms[key]);
 assert.equal(u.faultRock.value.x,first.length*.5);
 assert.equal(u.faultRock.value.z,first.r);
 assert.equal(u.faultRock.value.w,1);
 for(const sides of [1,3]){
  draw({...q,i:3,ox:175},{...first,sides});
  assert.equal(probes,78);
  assert.deepEqual(six(u),banks);
  assert.deepEqual(u.faultEdges.value,outline);
 }
 let prior=1;
 for(let j=0;j<=32;j++){
  draw({...q,x:q.x+14+j*5/32},first);
  const k=u.faultRock.value.w;
  assert.ok(k>=0&&prior>=k&&prior-k<.05);
  prior=k;
 }
 assert.equal(prior,0);
 for(const [i,j] of [[-3,-2],[3,-2],[2**30,3],[-(2**30),3]]){
  const r=scrollRidge(seed,i,j);
  draw({seed,x:r.x,z:r.z},r);
  const expected=[];
  for(const v of [r.r+1.65,-r.r-1.65])
   for(const along of [-r.length*.5,0,r.length*.5])
    expected.push(scrollBed(seed,r.x+r.ux*along+r.nx*v,r.z+r.uz*along+r.nz*v).water);
  assert.deepEqual(six(u),expected);
  if(i===-3){
   assert.ok(expected.every(x=>x===0),'a dry valley must not have a painted waterline');
   assert.ok(u.faultEdges.value.every((x,k)=>k%4!==2||x===0));
  }
  if(i===3){
   assert.ok(expected[1]>.47&&expected[1]<1,'the stream reaches the middle of the positive bank');
   assert.deepEqual(expected.slice(3),[0,0,0],'the opposite bank stays dry');
  }
 }
 assert.equal(probes,5*78);
 draw(null,null);
 assert.equal(u.faultRock.value.w,0);
});

test('远眺时先接支脚再显白羽，水色随真实山根过页，收起时两处都不留暗印',()=>{
 const paper={uniforms:{}},u=paper.uniforms;
 let calls=0;
 const draw=faultSurvey(paper,{uniforms:{}},(...args)=>{calls++;return scrollBed(...args);});
 for(const [i,j] of [[2,0],[-8,-7],[3,0]]){
  const r=scrollRidge(seed,i,j),p={x:r.x,z:r.z};
  const q={seed,x:p.x+28,z:p.z,ox:319-i*48,oz:-137-j*48};
  const before=calls;
  for(const [dist,w] of [[28,0],[24.5,.5],[21,1],[19,1]]){
   draw({...q,x:r.x+dist},null,p);
   assert.equal(u.faultBank.value.z,w);
   assert.equal(u.faultRock.value.w,0);
   assert.equal(calls,before+72);
  }
  for(const root of scrollRoots(seed,i,j)){
   const axis=u.faultAxis.value,v=u.faultEdges.value;
   assert.equal(root.outline.length,36);
   for(const [index,edge] of root.edges.entries()){
    const k=4*((root.side<0?0:36)+index);
    assert.ok(Math.hypot(axis.x+v[k]-q.ox-edge.x,axis.y+v[k+1]-q.oz-edge.z)<.000002);
    assert.ok(Math.abs(v[k+3]/edge.inv-1)<.000001);
   }
   assert.equal(root.side<0?u.faultBank.value.x:u.faultBank.value.y,root.r);
  }
  const start=u.faultAxis.value.x;
  draw({...q,x:p.x+19,ox:q.ox-48},r,null);
  assert.equal(u.faultBank.value.z,1);
  assert.equal(u.faultRock.value.w,0);
  assert.ok(Math.abs(u.faultAxis.value.x-start+48)<1e-9);
  assert.equal(calls,before+78);
 }
 draw(null,null);
 assert.equal(u.faultBank.value.z,0);
});

test('实拍路线两面岩根的入土点与露头共用湿岸轮廓，邻页石壁在另一层',t=>{
 const layer=mountainPage(null),page=pageBuffer(),g=layer.mesh.geometry;
 t.after(()=>g.dispose());
 const u={},measure=surveyShore(u),edge=u.faultEdges.value;
 const {position,scrollCliff,uv}=g.attributes;
 let error=0,contacts=0;
 for(const [i,j] of [[2,0],[3,0],[-3,-2],[3,-2],[-1,-4]]){
  const r=scrollRidge(seed,i,j);
  measure(seed,r,scrollRoots(seed,i,j));
  layer.print(surveyPage(page,seed,i,j));
  const roots=[new Map(),new Map()];
  for(const k of new Set(g.index.array.subarray(0,g.drawRange.count))){
   if(scrollCliff.getZ(k)>.013)continue;
   const x=position.getX(k)+i*scrollSize-r.x,z=position.getZ(k)+j*scrollSize-r.z;
   const side=scrollCliff.getX(k)*r.ux<0?0:1;
   let best=Infinity;
   for(let n=0;n<36;n++){
    const a=4*(side*36+n),b=4*(side*36+(n+1)%36);
    const dx=edge[b]-edge[a],dz=edge[b+1]-edge[a+1];
    const px=x-edge[a],pz=z-edge[a+1];
    const f=Math.max(0,Math.min(1,(px*dx+pz*dz)*edge[a+3]));
    best=Math.min(best,Math.hypot(px-dx*f,pz-dz*f));
   }
   error=Math.max(error,best);
   const key=x+'/'+z,foot=roots[side];
   foot.set(key,(foot.get(key)||0)|(uv.getY(k)>0?1:2));
   contacts++;
  }
  for(const foot of roots){
   assert.ok(foot.size>=36);
   for(const value of foot.values())assert.equal(value,3,'the visible and buried lips must meet');
  }
 }
 assert.ok(error<.000003);
 const r=scrollRidge(seed,2,0);
 layer.print(surveyPage(page,seed,3,0));
 let least=Infinity;
 for(const k of new Set(g.index.array.subarray(0,g.drawRange.count))){
  const x=position.getX(k)+3*scrollSize-r.x,z=position.getZ(k)-r.z;
  least=Math.min(least,Math.hypot(x*r.ux+z*r.uz-scrollCliff.getX(k),
    x*r.nx+z*r.nz-scrollCliff.getY(k)));
 }
 assert.ok(least>1.84,'the far wall must use its own bedding and reflected light');
 t.diagnostic(contacts+' contacts, maximum planar deviation '+error.toExponential(3)+' m');
});

test('两片实岩共用米制断面，山脚高度与折口低岸均对齐真实纸坡',t=>{
 const low=valleyPage(null),high=mountainPage(null),page=pageBuffer();
 t.after(()=>{low.mesh.geometry.dispose();high.mesh.geometry.dispose();});
 let samples=0,over=0,err=0;
 for(const [i,j] of [[2,0],[-3,-2],[5,-9],[0,2]]){
  const r=scrollRidge(seed,i,j),data=surveyPage(page,seed,i,j);
  low.print(data,3);high.print(data);
  for(const layer of [low,high]){
   const g=layer.mesh.geometry,{position,scrollCliff,uv}=g.attributes;
   for(const k of new Set(g.index.array.subarray(0,g.drawRange.count))){
    const tag=layer===high?.805:.78;
    assert.ok(Math.abs(uv.getX(k)-tag)<1e-6,'high walls and low roots need distinct weathering');
    const x=position.getX(k)+i*scrollSize,z=position.getZ(k)+j*scrollSize;
    const u=(x-r.x)*r.ux+(z-r.z)*r.uz,v=(x-r.x)*r.nx+(z-r.z)*r.nz;
    const seam=Math.hypot(scrollCliff.getX(k)-u,scrollCliff.getY(k)-v);
    // Unrelated lower spurs retain their own coordinate systems.
    if(layer===low&&seam>=.04)continue;
    assert.ok(seam<.00001&&Math.abs(u)>1.59999);
    const level=position.getY(k),paper=scrollAt({seed},x,z).floor+.005;
    err=Math.max(err,Math.abs(uv.getY(k)-(level-paper)));
    if(level-paper>=13)over++;
    samples++;
   }
  }
 }
 assert.ok(err<.000003&&over>250&&samples>10000);
 t.diagnostic(samples+' vertices, '+over+' above 13 m, peak relief error '+err.toExponential(3)+' m');
});

test('实山不随镜头剖开，普通与减动只允许画师屏风沿用遮挡避让',t=>{
 const group=new Group(),light=lighting({info:{}},true);
 const sheet=mountScrollPaper({group,light,sample:(x,z)=>scrollAt({seed},x,z).floor+.005});
 t.after(()=>{group.traverse(m=>m.geometry?.dispose());sheet.stone.dispose();sheet.material.dispose();light.dispose();});
 const r=scrollRidge(seed,2,0),x=r.x,z=r.z;
 const pass={...r,sides:3,halfAt:5,openAt:6,side:1,tracks:[],progress:0,back:0};
 const q={seed,state:{seed},x,z,i:2,j:0,ox:319-96,oz:-137,entry:0,pass,sign:-100,nodes:[],trail:[],marks:0};
 const s={spring:true,now:8,p:{x:x+q.ox,y:z+q.oz,floor:scrollAt({seed},x,z).floor,speed:0},tide:{arc:{}}};
 const u=sheet.stone.uniforms;
 const show=(flags={},scroll=q)=>sheet.draw(s,s.now,{scroll,...flags});
 show();
 const bank=u.faultRock.value.toArray();
 assert.equal(bank[3],1);
 assert.equal(group.children.length,1,'no added meshes for the stone or moss');
 for(const flag of [{atlas:true},{wardrobe:true}]){
  show(flag);
  assert.equal(u.faultRock.value.w,0);
  show(flag,{...q,pass:null,preview:pass});
  assert.equal(u.faultBank.value.z,0);
 }
 show({},{...q,combat:true});assert.equal(u.faultRock.value.w,0);
 show({reduced:true});assert.deepEqual(u.faultRock.value.toArray(),bank);
 assert.equal(sheet.material.uniforms.faultRock,u.faultRock);
 const {vertexShader:vs,fragmentShader:fs}=sheet.stone;
 assert.ok(vs.indexOf('cliffAltitude = q.y;')>0&&vs.indexOf('cliffAltitude = q.y;')<vs.indexOf('float veil=smoothstep'));
 // Two independent guards used to cut the mountains: ordinary level
 // ground (walkers) and the painter's court (scrollCast).
 assert.ok(fs.includes('if(cliffFace.z<-.5){'+sightline+'}'));
 assert.ok(fs.includes('if(cliffFace.z<-.5){\n  '+scrollSight+'\n }'));
 const surface=fs.slice(fs.indexOf('vec2 q=world.xz-paperGrid.xy;'),fs.indexOf('// SUN_AFTER_VALE'));
 assert.ok(surface.length>1000);
 assert.doesNotMatch(surface.replace(scrollSight,''),/\bdiscard\b|gl_FragDepth|cliffVeil/);
 const positions=vs.slice(vs.indexOf('cliffAltitude = q.y;'),vs.indexOf('world = q.xyz;'));
 assert.ok(positions.indexOf('if(radius>20.)')>0);
 assert.match(positions,/if\(radius>22\.&&faultBank\.z>0\./);
 assert.doesNotMatch(positions,/cliffEye|cameraPosition|viewMatrix|projectionMatrix|quillWind|paperStep/);
 assert.equal(u.pier.value,1);assert.equal(u.peel.value,0);assert.equal(u.fade.value,1);
 assert.ok(sheet.stone.depthWrite&&!sheet.stone.transparent);
 assert.equal(sheet.stone.clippingPlanes,null);
 assert.equal(u.faultEdges,sheet.material.uniforms.faultEdges);
 for(const mat of [sheet.stone,sheet.material]){
  assert.match(mat.vertexShader,/shoreContact\(q.xz-faultAxis.xy\)/);
  assert.doesNotMatch(mat.fragmentShader,/faultEdges\[/);
  assert.match(mat.fragmentShader,/grit\(faultStrike\(/);
 }
 const strata=fs.indexOf('float division=level-');
 assert.ok(strata>0&&strata<fs.indexOf('float faceN=fold.y'));
 assert.match(fs,/float trace=[^;]*faultRock\.w/);
 assert.match(sheet.material.fragmentShader,/reserve\*=faultRock\.w/);
 for(const d of [19,16.5,14]){
  const slope=shore=>({...q,x:r.x+d,pass:{...pass,sides:shore}});
  for(const side of [0,1,2,3]){
   show({},slope(side));
   assert.ok(Math.abs(u.faultRock.value.w-(19-d)/5)<1e-9);
  }
 }
 show({}, {...q,pass:null,preview:pass});assert.equal(u.faultRock.value.w,0);
 show();
 const toe=new Vector3(s.p.x,s.p.floor,s.p.y);
 const camera=new OrthographicCamera(-12,12,6.75,-6.75,.1,72);
 let worst=0;
 for(const [pitch,vista] of [[1.14,0],[.217,.99],[.571,.46],[1.3,.24]]){
  const axis=new Vector3(.3*Math.cos(pitch),Math.sin(pitch),Math.sqrt(.91)*Math.cos(pitch));
  const target=toe.clone().add(new Vector3(-1.62,3.36,-2.51));
  camera.position.copy(target).addScaledVector(axis,32);camera.lookAt(target);
  camera.updateMatrixWorld();camera.updateProjectionMatrix();
  springLens(camera,{...target,h:13.5,w:24,vista});
  const m=camera.projectionMatrix.elements;
  const eye=axis.multiplyScalar(m[15]).addScaledVector(camera.position.clone().sub(toe),-m[11]).normalize();
  const pivot=toe.clone().project(camera);
  for(const d of [4,10,15,20]){
   const pixel=toe.clone().addScaledVector(eye,d).project(camera);
   worst=Math.max(worst,Math.hypot((pivot.x-pixel.x)*800,(pivot.y-pixel.y)*450));
  }
 }
 assert.ok(worst<1e-6);
 t.diagnostic('camera axis deviation '+worst.toExponential(3)+' px');
});
