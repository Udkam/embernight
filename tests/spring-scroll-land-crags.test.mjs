import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3,Group,GLTFLoader,MeshoptDecoder} from '../src/vendor/three.min.js';
import {scrollAt,scrollRidge,scrollSize,scrollSpines} from '../src/game/ebb/spring-scroll-terrain.js';
import {valleyPage,scrollPerch,scrollPine,surveyPage,pageBuffer} from '../src/game/ebb/spring-scroll-land-pages.js';
import {ternFlight} from '../src/game/ebb/spring-scroll-flight.js';
import {mountScrollTern} from '../src/game/ebb/spring-scroll-tern.js';
import {clearanceMesh} from './surface-clearance.mjs';

const seed=214;
const data=(i,j)=>({i,j,seed,spines:scrollSpines(seed,i,j)});
const {abs,min,max}=Math;
test('双壁与低阶共用原岩批次，过门留空，重新印页无上一页的岩层',t=>{
 const rock=valleyPage(null),g=rock.mesh.geometry,{position:p,scrollCliff:c}=g.attributes;
 t.after(()=>g.dispose());
 const page=data(2,0),q=scrollRidge(seed,2,0);
 const peaks=[0,0],relief=scrollPerch(seed,2,0);
 rock.print(page,3);
 const vertices=p.array.slice(),layers=c.array.slice(),count=g.drawRange.count;
 for(const k of new Set(g.index.array.subarray(0,count))){
  const x=p.getX(k)+2*scrollSize-q.x,z=p.getZ(k)-q.z;
  assert.ok(c.getZ(k)>=0&&c.getZ(k)<=1);
  if(abs(x)>12||abs(z)>12)continue;
  const u=q.ux*x+q.uz*z,v=q.nx*x+q.nz*z;
  assert.ok(abs(u-c.getX(k))<.00001&&abs(v-c.getY(k))<.00001);
  assert.ok(abs(u)>1.59999);
  const side=u<0?0:1;
  peaks[side]=max(peaks[side],p.getY(k));
 }
 assert.ok(peaks.every(y=>y>relief.y+4.6&&y<14.5));
 assert.equal(g.groups.length,0);
 assert.ok(count<3*9000);
 for(const args of [[0,0],[2,-3],[1,2],[0,-1]])rock.print(data(...args),0);
 rock.print(page,3);
 assert.deepEqual(p.array,vertices);assert.deepEqual(c.array,layers);
 assert.equal(g.drawRange.count,count);
 t.diagnostic('peaks '+peaks.join(' / ')+' m, '+count/3+' faces, one draw');
});

test('两峰端盖共边绕序一致，斜松生在真岩缝，湿痕随实际纸面而非水平面',t=>{
 const rock=valleyPage(null),g=rock.mesh.geometry,{position:p,scrollCliff:c,uv}=g.attributes;
 t.after(()=>g.dispose());
 const q=scrollRidge(seed,2,0),root=scrollPine(seed,2,0),store=pageBuffer();
 assert.ok(root&&root.dx<0&&abs(Math.hypot(root.dx,root.dz)-1)<1e-8);
 assert.equal(scrollPine(seed,0,0),null);
 rock.print(surveyPage(store,seed,2,0),0);
 // The staging buffer is reused before the summit opens. The stone
 // needs the resident sheet's heights, not the next survey's values.
 surveyPage(store,seed,-5,-3);
 rock.print(data(2,0),3);
 const edges=new Map(),shore=[0,0,0,0],points=new Set();
 let error=0,anchor=Infinity;
 for(let k=0;k<g.drawRange.count;k+=3){
  const tri=[0,1,2].map(i=>g.index.getX(k+i));
  if(new Set(tri).size<3)continue;
  for(let n=0;n<3;n++){
   const a=tri[n],b=tri[(n+1)%3],key=min(a,b)*p.count+max(a,b);
   if(edges.has(key))assert.notEqual(edges.get(key),a<b,'backwards cap '+a+' / '+b);
   edges.set(key,a<b);
   points.add(a);
  }
 }
 for(const n of points){
  const x=p.getX(n)+2*scrollSize,y=p.getY(n),z=p.getZ(n),rise=uv.getY(n);
  const bed=scrollAt({seed},x,z);
  error=max(error,abs(rise-(y-bed.floor-.005)));
  anchor=min(anchor,Math.hypot(root.x-x,root.y-y,root.z-z));
  if(abs(x-q.x)>12||abs(z-q.z)>12)continue;
  if(rise>.06&&rise<.55&&bed.clearance>-.45)
   shore[(c.getX(n)<0?0:1)+(c.getY(n)<0?0:2)]++;
 }
 assert.ok(shore.every(n=>n>=9));
 assert.ok(anchor<2e-6&&error<1e-6);
 t.diagnostic(edges.size+' indexed edges, wet toes '+shore.join('/')+', bank error '+error.toExponential(2)+' m');
});

test('低爪座与短脊两种不利情况，实装尾羽和左右下拍不入墙',async t=>{
 const file=readFileSync(new URL('../src/game/ebb/spring-scroll-tern.glb',import.meta.url));
 const asset=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'');
 const group=new Group(),render=mountScrollTern(asset,group,{material:()=>({})});
 const bird=asset.scene.getObjectByName('TingPaper'),ids=bird.geometry.attributes.skinIndex;
 const rock=valleyPage(null),g=rock.mesh.geometry,position=g.attributes.position;
 t.after(()=>g.dispose());
 const check=[];
 for(let k=0;k<ids.count;k++){
  const name=bird.skeleton.bones[ids.getX(k)].name;
  if(/^(Tail02|Flight[LR][12])$/.test(name))check.push(k);
 }
 const v=new Vector3();
 let samples=0,gap=Infinity;
 for(const [i,j] of [[2,0],[1,2],[-3,-2],[-5,-3],[5,3],[5,-9],[0,2]]){
  const page=data(i,j),q=scrollRidge(seed,i,j),solid=clearanceMesh();
  const vertex=k=>[position.getX(k)+i*scrollSize,position.getY(k),position.getZ(k)+j*scrollSize];
  rock.print(page,3);
  for(let k=0;k<g.drawRange.count;k+=3)
   solid.add([0,1,2].map(d=>vertex(g.index.getX(k+d))));
  // Frames either side of the low gathering tail and of the first
  // long gliding downbeat. Validate the deployed, quantised skeleton.
  for(const halfSide of [1,2])for(const tick of [0,31,65,93,207,209,211,215,220,224]){
   const pass={...q,openAt:0,sides:3,side:halfSide,halfSide,halfAt:-100,progress:1,back:1};
   pass.bird=ternFlight(pass,page,tick/120);
   render({},{scroll:{pass,ox:0,oz:0}});
   group.updateMatrixWorld(true);
   for(const k of check){
    bird.getVertexPosition(k,v).applyMatrix4(bird.matrixWorld);
    const top=max(...solid.heights(v.x,v.z));
    if(!Number.isFinite(top))continue;
    gap=min(gap,v.y-top);samples++;
    assert.ok(v.y>=top-.001,[i,j,tick,halfSide,k,v.y-top].join(' '));
   }
  }
 }
 assert.ok(samples>1000);
 t.diagnostic(samples+' skin samples over rock, minimum vertical gap '+gap.toFixed(4)+' m');
});
