import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {move} from '../src/game/land.js';
import {lighting} from '../src/game/lacquer.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {scrollSize,scrollAt,scrollSpines,scrollRidge,scrollSupport,passHalfWidth} from '../src/game/ebb/spring-scroll-terrain.js';
import {mountScrollLand} from '../src/game/ebb/spring-scroll-land.js';
import {scrollPerch,valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {enterScroll,foldScroll,leaveScroll,scrollState,scrollFrame,walkScroll,inWindow} from '../src/game/ebb/spring-scroll-space.js';
import {clearanceMesh} from './surface-clearance.mjs';

const {abs,min,max,hypot}=Math;
const close=(x,y,e=1e-6)=>assert.ok(abs(x-y)<e,x+' / '+y);
const at=(a,u,v)=>({x:a.x+u*a.ux+v*a.nx,z:a.z+u*a.uz+v*a.nz});
const floor=(s,p)=>scrollAt(s,p.x,p.z).floor;
const pages=[[214,2,0],[214,-2,0],[214,0,2],[214,0,-2],[360576,19,-26]];
for(let k=0;k<35;k++)pages.push([17+101*k,k-17,-59+k*7]);

test('仅在远页最长山脊开放，真实净宽 3.2 米，短脊端帽、邻岩和原地高保持',t=>{
 assert.equal(passHalfWidth,1.6);
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
  assert.equal(scrollRidge(214,i,j),null);
  assert.equal(scrollPerch(214,i,j),null);
  const rock=scrollSpines(214,i,j)[0];
  assert.ok(scrollAt({seed:214,pass:{i,j,sides:3}},i*48+rock.x,j*48+rock.z).clearance<0);
 }
 let probes=0,shortest=Infinity,closest=Infinity;
 for(const [seed,i,j] of [...pages,[214,2**30,-7]]){
  const original={seed,i,j,inside:true},q=scrollRidge(seed,i,j),spines=scrollSpines(seed,i,j);
  const pass={i,j,sides:3,crossed:false},s={...original,pass};
  const lengths=spines.map(a=>a.length2);
  assert.equal(q.index,lengths.indexOf(max(...lengths)));
  assert.equal(scrollRidge(seed,i,j,[spines[0],spines[0]]).index,0);
  close(q.ux*q.nx+q.uz*q.nz,0);close(hypot(q.ux,q.uz),1);
  shortest=min(shortest,q.length);
  for(const gate of [{...pass,i:i+1},{...pass,sides:1},{...pass,sides:2}]){
   const p={...original,pass:gate};
   assert.deepEqual(scrollAt(p,q.x,q.z),scrollAt(original,q.x,q.z));
  }
  for(const [k,a] of spines.entries())if(k!==q.index){
   const x=i*48+a.x,z=j*48+a.z;
   assert.deepEqual(scrollAt(s,x,z),scrollAt(original,x,z));
  }
  for(const sign of [-1,1]){
   for(let k=-18;k<=18;k++)for(const pad of [-1.1,0,1.1]){
    const p=at(q,k*.25,sign*(q.r+1.65+pad));
    closest=min(closest,scrollAt(original,p.x,p.z).clearance);
   }
   for(let k=0;k<=32;k++)for(const u of [0,1.222,1.224,1.601]){
    const p=at(q,sign*u,(k/16-1)*q.r);
    const old=scrollAt(original,p.x,p.z),open=scrollAt(s,p.x,p.z);
    for(const field of ['floor','water','ink','depth','rock'])assert.equal(open[field],old[field]);
    const to={...inWindow(s,p),floor:91};
    const accepted=scrollSupport(to,.377,old,s);
    if(u<=1.222)assert.ok(accepted&&open.kind!=='rock');
    if(k===16){
     close(open.clearance,1.6-u,2e-5);
     assert.equal(accepted,u<=1.222);
    }
    close(to.floor,accepted?old.floor:91,2e-5);probes++;
   }
  }
 }
 assert.ok(shortest<3.2&&closest>.54);
 t.diagnostic(probes+' support probes, shortest '+shortest.toFixed(3)+' m, track clearance '+closest.toFixed(3)+' m');
});

test('原岩网格半压不漏，全开无残面，折鹭爪点不随开口和复位漂移',t=>{
 const rock=valleyPage(null),g=rock.mesh.geometry;
 t.after(()=>g.dispose());
 let rays=0,faces=0,error=0;
 for(const [seed,i,j] of pages){
  const data={seed,i,j,spines:scrollSpines(seed,i,j)},a=scrollRidge(seed,i,j);
  const seat=scrollPerch(seed,i,j),p=g.attributes.position,ids=g.index.array;
  const vertex=n=>[p.getX(n)+i*scrollSize,p.getY(n),p.getZ(n)+j*scrollSize];
  let original;
  for(const sides of [0,1,2,3,0]){
   rock.print(data,sides);
   const active=ids.subarray(0,g.drawRange.count),used=1+max(...active);
   if(!original)original={ids:active.slice(),xyz:p.array.slice(0,3*used)};
   else if(!sides){
    assert.deepEqual(active,original.ids);
    assert.deepEqual(p.array.subarray(0,3*used),original.xyz);
   }
   const mesh=clearanceMesh();
   for(let k=0;k<active.length;k+=3){
    mesh.add([vertex(ids[k]),vertex(ids[k+1]),vertex(ids[k+2])]);faces++;
   }
   const lip=mesh.heights(seat.x,seat.z);
   assert.ok(lip.length);
   error=max(error,min(...lip.map(y=>abs(y-seat.y))));
   // Ting at 3.37x, looking east along the ridge. The two splayed
   // footprints are staggered; the central origin alone cannot bear it.
   const east=a.ux<0?-1:1;
   for(const [lo,hi,back,front] of [[-.336,-.063,.156,.825],[.084,.357,-.722,-.053]]){
    for(const x of [lo,hi])for(const z of [back,front]){
     const px=seat.x+east*(a.ux*z-a.nx*x),pz=seat.z+east*(a.uz*z-a.nz*x);
     const d=max(...mesh.heights(px,pz));
     close(d,seat.y,.0001);
    }
   }
   if(sides!==3){
    assert.ok(max(...mesh.heights(a.x,a.z))>floor(data,a));
    continue;
   }
   for(const n of new Set(active)){
    const [x,,z]=vertex(n);
    assert.ok(scrollAt({seed,pass:{i,j,sides}},x,z).clearance<.000003);
   }
   for(let u=-1.59;u<1.6;u+=.15)for(let v=-a.r-.6;v<a.r+.6;v+=.15){
    const q=at(a,u,v);
    assert.equal(mesh.heights(q.x,q.z).length,0);rays++;
   }
  }
 }
 assert.ok(error<.0001);
 t.diagnostic(faces+' indexed triangles, '+rays+' clear rays, perch error '+error.toExponential(3)+' m');
});

test('实步回踩、绕山、双向穿行，收卷重入及九格回收不留旧缺口',t=>{
 const {s}=visitGarden(214,{},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';s.seen.Landscape=true;
 assert.ok(enterScroll(s));
 const seed=s.seed,i=2,j=0,a=scrollRidge(seed,i,j),v=a.r+1.65;
 const group=new Group(),light=lighting({info:{}},true),show=mountScrollLand({group,batch:deltaBatch,light});
 t.after(()=>light.dispose());
 let steps=0;
 function draw(atlas=false){
  const scroll=scrollFrame(s);
  if(atlas)scroll.pass=null;
  show(s,s.now,{scroll,atlas});
  const tile=group.children.find(o=>o.name==='ScrollPage'&&o.position.x===scroll.i*48&&o.position.z===scroll.j*48);
  return {rock:tile.getObjectByName('ScrollEscarpment').geometry,sheet:tile.getObjectByName('ScrollLeaf').geometry};
 }
 function start(x,z,p){
  const state=scrollState(s);
  state.i=x;state.j=z;
  Object.assign(s.p,inWindow(state,p),{floor:floor(state,p)});
  return draw();
 }
 const state=scrollState(s);
 function walk(u,w){
  const point=at(a,u,w),end=inWindow(state,point),dx=end.x-s.p.x,dz=end.y-s.p.y;
  const n=Math.ceil(hypot(dx,dz)/.13);
  for(let k=0;k<n;k++){
   close(move(s.p,dx/n,dz/n),hypot(dx,dz)/n);
   s.now+=1/60;walkScroll(s);steps++;
  }
  const landed=inWindow(state,point);
  close(s.p.x,landed.x);close(s.p.y,landed.y);close(s.p.floor,floor(state,point));
 }
 const {rock,sheet}=start(i,j,at(a,-2.8,v));
 const position=rock.attributes.position,leaf=sheet.attributes.position;
 const base=position.array.slice(),initial=leaf.version;
 walkScroll(s);
 walk(1.45,v);walk(-1.1,v);
 assert.equal(state.pass.sides,1);
 draw();assert.notDeepEqual(position.array,base);
 assert.ok(scrollAt(state,a.x,a.z).clearance<0);
 // The old short turn lies inside the solid mountain. Step around its
 // eastern toe, cross the page boundary and come back to the far print.
 const tip=at(a,a.length/2+a.r+.85,0);
 assert.ok(scrollAt(state,tip.x,tip.z).clearance<0);
 walk(3.4,v);walk(4,10);walk(11,12.5);walk(17,10);
 assert.equal(state.i,3);assert.equal(state.pass.sides,1);
 walk(19,3.5);walk(10,-5.6);walk(4,-v);walk(2.8,-v);
 assert.equal(state.i,2);assert.equal(state.pass.sides,1);
 walk(-1.45,-v);walk(1.1,-v);
 assert.equal(state.pass.sides,3);
 draw();
 // The foothold is open immediately. Compare a restored visit with
 // the settled mesh, not the first frame of the moving shoulder.
 const turning=position.array.slice();
 assert.ok(scrollAt(state,a.x,a.z).clearance>.377);
 s.now+=.38;
 draw();
 assert.notDeepEqual(position.array,turning);
 const opened=position.array.slice(),version=position.version;
 assert.equal(initial,leaf.version);
 walk(0,-v);walk(0,v);assert.equal(state.pass.crossed,true);
 walk(0,-v);draw(true);draw();
 assert.equal(position.version,version);
 assert.ok(foldScroll(s));draw();
 assert.ok(leaveScroll(s));assert.ok(enterScroll(s));
 const saved=scrollState(s);
 assert.deepEqual(saved.pass,{i,j,sides:3,crossed:true});
 assert.equal(start(i+3,j,{x:(i+3)*48,z:0}).rock,rock);
 assert.equal(start(i,j,a).rock,rock);
 assert.deepEqual(position.array,opened);
 delete saved.pass;
 draw(true);
 assert.deepEqual(position.array,base);
 assert.ok(scrollAt(saved,a.x,a.z).clearance<0);
 assert.equal(group.children.filter(q=>q.name==='ScrollPage').length,9);
 t.diagnostic(steps+' accepted movement frames');
});
