import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3,GLTFLoader,MeshoptDecoder} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {scrollSize,scrollRidge,scrollSpines,scrollRoots,scrollAt,scrollSupport} from '../src/game/ebb/spring-scroll-terrain.js';
import {mountScrollLand} from '../src/game/ebb/spring-scroll-land.js';
import {scrollWashMap} from '../src/game/ebb/spring-scroll-relief.js';
import {mountainPage} from '../src/game/ebb/spring-scroll-land-massif.js';
import {valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {inWindow,scrollFrame} from '../src/game/ebb/spring-scroll-space.js';
import {useScrollFoot} from '../src/game/ebb/spring-scroll-foot.js';
import {ternFlight} from '../src/game/ebb/spring-scroll-flight.js';
import {mountScrollTern} from '../src/game/ebb/spring-scroll-tern.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {worldFaces,ray} from './spring-mesh-contact.mjs';

const seed=214;
const data=(i,j)=>({i,j,seed,spines:scrollSpines(seed,i,j)});
const {min,max,abs,hypot}=Math;
function survey(rock,i,j,sides=0){
 rock.print(data(i,j),sides);
 const g=rock.mesh.geometry,p=g.attributes.position,solid=clearanceMesh();
 const at=k=>[p.getX(k)+i*scrollSize,p.getY(k),p.getZ(k)+j*scrollSize];
 for(let k=0;k<g.drawRange.count;k+=3)
  solid.add([0,1,2].map(d=>at(g.index.getX(k+d))));
 return solid;
}

test('山体双面封底，旧檐下没有可走空洞，褶顶与真实纸面相接',t=>{
 const rock=mountainPage(null),g=rock.mesh.geometry;
 t.after(()=>g.dispose());
 const {position:p,uv,scrollCliff:c}=g.attributes;
 const q=scrollRidge(seed,2,0),solid=survey(rock,2,0);
 const count=g.drawRange.count,xyz=p.array.slice(),edges=new Map();
 const peaks=[0,0],wet=[0,0];
 let low=Infinity,high=-Infinity,error=0;
 for(let k=0;k<count;k+=3){
  for(let d=0;d<3;d++){
   const a=g.index.getX(k+d),b=g.index.getX(k+(d+1)%3);
   const key=min(a,b)*p.count+max(a,b),entry=edges.get(key)??0;
   assert.ok(a!==b&&abs(entry)<2);
   const sign=a<b?1:-1;
   if(entry)assert.equal(sign,-entry);
   edges.set(key,entry?2:sign);
  }
 }
 assert.ok([...edges.values()].every(v=>v===2));
 for(const k of new Set(g.index.array.subarray(0,count))){
  const x=p.getX(k)+2*scrollSize,y=p.getY(k),z=p.getZ(k);
  const u=(x-q.x)*q.ux+(z-q.z)*q.uz,v=(x-q.x)*q.nx+(z-q.z)*q.nz;
  const side=u<0?0:1;
  assert.ok(abs(u)>1.6&&abs(c.getX(k)-u)<.00001&&abs(c.getY(k)-v)<.00001);
  assert.ok(c.getZ(k)>=0&&c.getZ(k)<=1&&abs(uv.getX(k)-.805)<1e-6);
  const a=scrollAt({seed},x,z);
  error=max(error,abs(y-a.floor-.005-uv.getY(k)));
  if(uv.getY(k)>.01&&uv.getY(k)<.43)wet[side]++;
  low=min(low,x);high=max(high,x);peaks[side]=max(peaks[side],y);
 }
 assert.ok(peaks[0]>24&&peaks[1]>18&&high-low>34);
 assert.ok(error<1e-6&&wet.every(n=>n>6)&&count/3<7400);
 for(const r of scrollRoots(seed,2,0)){
  const x=r.x+.5*r.dx,z=r.z+.5*r.dz,bed=scrollAt({seed},x,z);
  const heights=solid.heights(x,z);
  assert.ok(min(...heights)<bed.floor&&max(...heights)>bed.floor+3);
 }
 for(const r of scrollRoots(seed,2,0)){
  // The old arch and both supporting pillars are now a single body.
  // Each vertical probe must enter solid rock before reaching the bed
  // and exit underground. Collision is sampled independently of the mesh.
  let probes=0;
  const n=r.outline.length;
  assert.equal(n,36);
  const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
  for(let k=1;k<n/2;k++)for(const s of [.18,.47,.81]){
   const a=mix(r.outline[k-1],r.outline[k],s);
   const b=mix(r.outline[n-k],r.outline[n-k-1],s);
   for(const w of [.036,.137,.32,.583,.841,.963]){
    const {x,z}=mix(a,b,w),bed=scrollAt({seed},x,z);
    const hits=solid.heights(x,z);
    assert.ok(min(...hits)<bed.floor-1&&max(...hits)>bed.floor,
      [k,s,w,x,z,bed.floor,...hits].join(','));
    assert.ok(bed.clearance<0&&bed.kind==='rock');
    probes++;
   }
  }
  assert.equal(probes,306);
 }
 for(const dir of [-1,1]){
  const u=dir*(q.length*.5+q.r+1.65),a=q.x+q.ux*u,b=q.z+q.uz*u;
  // The old axial route is narrower than the player's radius. A
  // little farther under the old span, solid rock meets the ground.
  assert.ok(scrollAt({seed},a,b).clearance<.377);
  const x=a+2.24*dir*q.nx,z=b+2.24*dir*q.nz,bed=scrollAt({seed},x,z);
  assert.ok(bed.clearance<0&&max(...solid.heights(x,z))>bed.floor+.12);
 }
 rock.print(data(0,0));
 assert.equal(rock.mesh.visible,false);
 rock.print(data(-8,-8));rock.print(data(2,0));
 assert.deepEqual(p.array,xyz);
 t.diagnostic([high-low,...peaks].map(n=>n.toFixed(2)).join(' / ')+' m, '+count/3+' triangles, UV error '+error.toExponential(2));
});

test('同岸望山能读出长坡、鞍部与侧峰，临水边缘不再升成直柱',t=>{
 const rock=mountainPage(null),g=rock.mesh.geometry;
 t.after(()=>g.dispose());
 const q=scrollRidge(seed,2,0);
 rock.print(data(2,0));
 const {position:p,scrollCliff:c,uv}=g.attributes,ids=g.index.array;
 // Slice the actual triangulated skyline viewed from the southern bank.
 // Intersect edges rather than relying on a particular tessellation.
 function crest(x){
  const plane=q.x+x-2*scrollSize;
  let top=-Infinity;
  for(let k=0;k<g.drawRange.count;k++){
   const a=ids[k],b=ids[k%3===2?k-2:k+1],left=p.getX(a),right=p.getX(b);
   if((left-plane)*(right-plane)>0||left===right)continue;
   top=max(top,p.getY(a)+(p.getY(b)-p.getY(a))*(plane-left)/(right-left));
  }
  assert.ok(Number.isFinite(top));
  return top;
 }
 const [foot,knee,high,divide,saddle,spur,shore]=[-5,-8.5,-12.5,9.25,12,13,15.25].map(crest);
 assert.ok(foot<6&&knee>foot+6&&high>knee+9&&high>divide+5);
 assert.ok(divide>18&&saddle<divide-8&&spur>saddle+1&&shore<spur-4);
 // The neighbouring page has a particularly thin western spur. A
 // shoulder without enough ground behind it must taper into shingle.
 let samples=0;
 for(const [i,j] of [[2,0],[3,0],[-2,-8]]){
  rock.print(data(i,j));
  const ridge=scrollRidge(seed,i,j),roots=scrollRoots(seed,i,j);
  for(const k of new Set(ids.subarray(0,g.drawRange.count))){
   const x=p.getX(k)+i*scrollSize,z=p.getZ(k)+j*scrollSize;
   const root=roots.find(r=>r.side===Math.sign(ridge.ux*c.getX(k)));
   if(!root.edges.some(a=>{
    const dx=x-a.x,dz=z-a.z,u=max(0,min(1,(dx*a.dx+dz*a.dz)*a.inv));
    return (dx-u*a.dx)**2+(dz-u*a.dz)**2<.55**2;
   }))continue;
   assert.ok(uv.getY(k)<1.9,[i,j,k,uv.getY(k)].join(','));
   samples++;
  }
 }
 assert.ok(samples>3000);
 t.diagnostic([foot,knee,high,divide,saddle,spur,shore].map(x=>x.toFixed(2)).join(' / ')+' m, '+samples+' bank vertices');
});

test('过门看右肩是一段相接的阶坡，低处折面顺坡入水',t=>{
 const rock=valleyPage(null),g=rock.mesh.geometry;
 t.after(()=>g.dispose());
 const q=scrollRidge(seed,2,0),cut=survey(rock,2,0,3);
 const at=(u,v)=>[q.x+q.ux*u+q.nx*v,q.z+q.uz*u+q.nz*v];
 const crest=(u,v)=>max(...cut.heights(...at(u,v)));
 // Follow the bench along three parallel sections. A detached pinnacle
 // or a gap between the old blades cannot pass by matching the top alone.
 let step=0,lo=Infinity,hi=-Infinity,foot=0;
 for(const v of [.24,.68,1.14]){
  let y=crest(4.3,v);
  for(let k=1;k<=14;k++){
   const next=crest(4.3+k*.1,v);
   lo=min(lo,next);hi=max(hi,next);
   step=max(step,abs(next-y));y=next;
  }
  assert.ok(crest(2.36,v)<2&&crest(7.74,v)>9);
 }
 assert.ok(lo>5&&hi<6.4&&step<.2);
 // At the foot of the fold sample the actual bank in metres. Once
 // the pass opens, the runout must not present an upside-down facet.
 const {normal,uv,scrollCliff:cliff}=g.attributes;
 for(const k of new Set(g.index.array.subarray(0,g.drawRange.count))){
  const u=cliff.getX(k),v=cliff.getY(k);
  if(u<1.98||u>2.55||v<1.25||v>2.11||uv.getY(k)<-.045)continue;
  assert.ok(normal.getY(k)>0,[k,u,v,normal.getY(k)].join(','));
  foot++;
 }
 for(const v of [2.28,2.56,2.92,3.15]){
  const [x,z]=at(1.8,v);
  assert.ok(crest(1.8,v)<scrollAt({seed},x,z).floor);
 }
 assert.ok(foot>10);
 t.diagnostic(foot+' toe vertices, maximal step '+step.toFixed(3)+' m per 0.1 m');
});

test('坡岸横过纸格也保持出土，窄山鼻贴地让出绕行时刀钩的摆幅',t=>{
 const rock=mountainPage(null);
 t.after(()=>rock.mesh.geometry.dispose());
 // A long lip crossed this uphill paper edge below the surface even
 // though the vertices at either end were clear of it.
 const lip=survey(rock,-6,-8),x=-6*scrollSize-4.56702155809,z=-8*scrollSize+18;
 const bed=scrollAt({seed},x,z).floor+.005,heights=lip.heights(x,z);
 assert.ok(min(...heights)<bed&&max(...heights)>bed+.017);
 // Outbound step 6211 at the narrow eastern toe. PruningHook vertex
 // 489 is already inside the plan, so the hook has to clear the top.
 // The reduced-motion route also clips a western toe at step 4648.
 for(const [i,j,a,b,hook] of [[-2,-5,-88.4299,-259.7918,2.0034],[3,0,125.5779,1.9802,1.7251]]){
  const foot=scrollAt({seed},a,b),top=max(...survey(rock,i,j).heights(a,b));
  assert.ok(foot.clearance<0&&top>foot.floor+.005);
  assert.ok(top<hook-.15);
 }
});

test('跨页轮廓与硬碰撞一致，半压、重入和开山都不移脚，邻页和白羽可达',t=>{
 const legs=scrollRoots(seed,2,0);
 assert.equal(legs.length,2);
 const seam=2.5*scrollSize;
 assert.ok(legs.some(r=>r.x1>seam));
 for(const sides of [0,1,2,3]){
  const state={inside:true,seed,i:2,j:0,pass:{i:2,j:0,sides}};
  // The eastern toe lies on both leaves. Its interior must stay hard
  // even when the origin changes independently of this mountain.
  for(const x of [seam-.1,seam,seam+.1]){
   const z=5,bed=scrollAt(state,x,z);
   assert.ok(bed.clearance<0);
   for(const i of [2,3]){
    state.i=i;
    const to=inWindow(state,{x,z});
    assert.equal(scrollSupport(to,.377,bed,state),false);
   }
  }
  for(const dir of [-1,1]){
   const r=legs.find(w=>w.side===dir);
   const edge=r.outline.reduce((a,b)=>dir*b.x>dir*a.x?b:a);
   const x=edge.x+dir*.45,z=edge.z;
   const foot=scrollAt(state,x,z),to=inWindow(state,{x,z});
   assert.ok(abs(foot.clearance-.45)<1e-6);
   assert.equal(scrollSupport(to,.377,foot,state),true);
   assert.ok(abs(to.floor-foot.floor)<1e-7);
  }
 }
 let many=0,room=Infinity;
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  const q=scrollRidge(seed,i,j);
  if(!q)continue;
  const roots=scrollRoots(seed,i,j);
  assert.equal(roots.length,2);
  for(const r of roots){
   many++;
   for(const {x,z} of r.outline){
    const bar=scrollAt({seed},x,z);
    assert.ok(bar.clearance<1e-6);
    const u=(x-q.x)*q.ux+(z-q.z)*q.uz;
    assert.ok(u*r.side*Math.sign(q.ux)>1.6);
    room=min(room,hypot(x-i*scrollSize,z-j*scrollSize));
   }
   // The start section is embedded in the old spine, never an
   // unrelated stack of stones separated by a narrow walkable crack.
   const a=r.outline[0],b=r.outline.at(-1);
   const x=(a.x+b.x)*.5-q.x,z=(a.z+b.z)*.5-q.z;
   const u=x*q.ux+z*q.uz,v=x*q.nx+z*q.nz;
   assert.ok(hypot(max(0,abs(u)-q.length*.5),v)<q.r);
   for(const side of [-1,1])for(const d of [-1.1,1.1]){
    const u=side*4.55,v=r.side*(q.r+1.65+d);
    assert.ok(scrollAt({seed},q.x+q.ux*u+q.nx*v,q.z+q.uz*u+q.nz*v).clearance>.53);
   }
  }
 }
 assert.ok(many===320&&room>=4.32-1e-6);
 t.diagnostic(many+' solid slopes, nearest centre '+room.toFixed(3)+' m');
});

test('山图在邻页单独看见跨界岩脚，36 点取自同一外轮廓，开山重印缺口',()=>{
 const panel={},gradient={addColorStop(){}},polygons=[];
 let path;
 const ink={
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},
  translate(){},createRadialGradient(){return gradient;},
  createLinearGradient(){return gradient;},putImageData(){},drawImage(){},save(){},restore(){},
  rotate(){},scale(){},fill(){},fillRect(){},beginPath(){path=[];},
  moveTo(x,z){path.push([x,z]);},lineTo(x,z){path.push([x,z]);},
  closePath(){if(path.length===36)polygons.push(path);},clip(){},stroke(){},ellipse(){}
 };
 const ctx={canvas:{ownerDocument:{createElement:()=>({getContext:()=>ink})}}};
 const r=scrollRoots(seed,2,0).find(r=>r.side===1),x=122.25,z=5;
 assert.ok(x-2>2.5*scrollSize&&x<r.x1);
 const f={seed,state:{},signed:false};
 const draw=()=>scrollWashMap(ctx,panel,f,x,z,4,4,false);
 const first=draw();
 f.state.pass={i:2,j:0,sides:1};
 assert.equal(draw(),first);
 f.state.pass.sides=3;
 assert.notEqual(draw(),first);
 assert.equal(polygons.length,2);
 for(const points of polygons)for(const [k,a] of r.outline.entries()){
  const [u,v]=points[k];
  assert.ok(abs(u/first.width*4+x-2-a.x)<1e-6);
  assert.ok(abs(v/first.height*4+z-2-a.z)<1e-6);
 }
});

test('山在进入折鹭引路区之前已经就位，19 米往返不换网格，山图和战斗单独收起',t=>{
 const light=lighting({info:{}},true),group=new Group();
 const draw=mountScrollLand({group,batch:deltaBatch,light});
 t.after(()=>{group.traverse(o=>o.geometry?.dispose());light.dispose();});
 const a={inside:true,i:2,j:1,seed,home:'',entry:0,marks:0,signed:false};
 const s={id:'Landscape',spring:true,now:0,run:true,p:{r:.377,bridge:'ew',speed:0},
  done:{},fields:[],fx:[],enemies:[],shots:[],tide:{arc:{scroll:a},trail:[]}};
 const q=scrollRidge(seed,2,0);
 useScrollFoot(s.p,a);
 function at(distance,atlas=false,combat=false){
  const point={x:q.x,z:q.z+distance};
  Object.assign(s.p,inWindow(a,point),{floor:scrollAt(a,point.x,point.z).floor});
  const scroll=scrollFrame(s);
  if(distance>19)assert.equal(scroll.pass,null);
  draw(s,s.now,{scroll:{...scroll,combat},atlas});
  const slot=group.children.find(o=>o.name==='ScrollPage'&&o.position.x===2*scrollSize&&o.position.z===0);
  return slot.getObjectByName('ScrollMassif');
 }
 const early=at(21.3),version=early.geometry.attributes.position.version;
 assert.equal(early.visible,true);
 for(const d of [19.02,18.98,19.01,21.3]){
  const same=at(d);
  assert.ok(same===early&&same.visible);
  assert.equal(same.geometry.attributes.position.version,version);
 }
 assert.equal(at(21.3,true).visible,false);
 assert.equal(at(21.3,false,true).visible,false);
 assert.equal(at(21.3).visible,true);
});

async function deployedTern(){
 const file=readFileSync(new URL('../src/game/ebb/spring-scroll-tern.glb',import.meta.url));
 const asset=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
 const group=new Group(),draw=mountScrollTern(asset,group,{material:()=>({})});
 const skin=asset.scene.getObjectByName('TingPaper'),keys=skin.geometry.attributes.skinIndex;
 return {group,draw,skin,keys};
}

test('开山前后两爪踏在真实栖面，普通模式蹬离，减动模式保持支撑',async t=>{
 const {group,draw,skin,keys}=await deployedTern();
 const ridge=valleyPage(null),v=new Vector3(),feet=[[],[]];
 t.after(()=>ridge.mesh.geometry.dispose());
 for(let k=0;k<keys.count;k++){
  const bone=skin.skeleton.bones[keys.getX(k)].name;
  if(bone==='FootL'||bone==='FootR')feet[bone==='FootL'?0:1].push(k);
 }
 assert.ok(feet.every(f=>f.length>0));
 let error=0;
 for(const [i,j] of [[2,0],[-1,-4],[-8,-7],[-2,-8]]){
  const q=scrollRidge(seed,i,j),home=data(i,j);
  for(const sides of [0,1,2,3]){
   const solid=survey(ridge,i,j,sides);
   const pass={...q,side:1,sides,openAt:0,halfAt:-100,progress:1,back:1};
   for(const reduced of [false,true])for(const tick of sides===3?[0,27,54,78]:[0]){
    pass.bird=ternFlight(pass,home,tick/120,reduced);
    draw({},{scroll:{pass,ox:0,oz:0,x:q.x,z:q.z}});
    group.updateMatrixWorld(true);
    for(const foot of feet){
     let gap=Infinity;
     for(const k of foot){
      skin.getVertexPosition(k,v).applyMatrix4(skin.matrixWorld);
      gap=min(gap,v.y-max(...solid.heights(v.x,v.z)));
     }
     assert.ok(Number.isFinite(gap));
     if(!reduced&&tick===78)assert.ok(gap>.10);
     else error=max(error,abs(gap));
    }
   }
  }
 }
 assert.ok(error<.001,'toe contact error '+error);
 t.diagnostic('maximum vertical toe contact error '+(error*1000).toFixed(3)+' mm');
});

test('折鹭真实飞羽与头肩越过四处邻页山坡，起飞与后段都核验',async t=>{
 const {group,draw,skin,keys}=await deployedTern();
 const rock=mountainPage(null),v=new Vector3();
 t.after(()=>rock.mesh.geometry.dispose());
 const points=[];
 for(let k=0;k<keys.count;k++){
  const bone=skin.skeleton.bones[keys.getX(k)].name;
  if(/^(Flight[LR][12345]|Skull|ShoulderL|Tail0[12]|FootL)$/.test(bone))points.push(k);
 }
 // The right primaries clipped the next page for 30 ticks. The body
 // cleared that edge but met a different slope late in the ascent.
 for(const [i,j,frames] of [
  [-8,-7,[178,180,182,184,191,204,207,265,279,289]],[-7,-5,[384,388,400,404,434,442,451]],
  [2,3,[378,390,395,399,407]],[-8,6,[116,125,248,286,302,310]]
 ]){
  const home=data(i,j),q=scrollRidge(seed,i,j),solid=survey(rock,i,j-1);
  let nearest=Infinity,probes=0;
  for(const side of [1,2])for(const tick of frames){
   const pass={...q,side,halfSide:side,sides:3,openAt:0,halfAt:-100,progress:1,back:1};
   pass.bird=ternFlight(pass,home,tick/120);
   draw({},{scroll:{pass,ox:0,oz:0,x:pass.x,z:pass.z}});
   group.updateMatrixWorld(true);
   for(const k of points){
    skin.getVertexPosition(k,v).applyMatrix4(skin.matrixWorld);
    const top=max(...solid.heights(v.x,v.z));
    if(!Number.isFinite(top))continue;
    nearest=min(nearest,v.y-top);
    probes++;
   }
  }
  assert.ok(probes>50&&nearest>.25,[i,j,probes,nearest].join(' '));
  t.diagnostic(i+','+j+' / '+probes+' local vertex samples, closest vertical gap '+nearest.toFixed(3)+' m');
 }
 // The old arch on the north leaf used to leave less than a metre to
 // this wing. Test the lateral ray even when the roof is now far away.
 const i=-8,j=6,pass={...scrollRidge(seed,i,j),side:2,halfSide:2,sides:3,openAt:0,halfAt:-100,progress:1,back:1};
 pass.bird=ternFlight(pass,data(i,j),116/120);
 draw({},{scroll:{pass,ox:0,oz:0,x:pass.x,z:pass.z}});
 group.updateMatrixWorld(true);
 rock.print(data(i,j-1));
 rock.mesh.position.set(i*scrollSize,0,(j-1)*scrollSize);
 rock.mesh.updateMatrixWorld(true);
 const faces=worldFaces(rock.mesh).slice(0,rock.mesh.geometry.drawRange.count/3);
 let lateral=Infinity;
 const north=new Vector3(0,0,-1);
 for(const k of points){
  if(skin.skeleton.bones[keys.getX(k)].name!=='FlightL5')continue;
  skin.getVertexPosition(k,v).applyMatrix4(skin.matrixWorld);
  for(const f of faces){
   if(f.lo.x>v.x||f.hi.x<v.x||f.lo.y>v.y||f.hi.y<v.y||f.lo.z>v.z)continue;
   const d=ray(v,north,f);
   if(d>=0)lateral=min(lateral,d);
  }
 }
 assert.ok(lateral>2&&lateral<14,'lateral gap '+lateral);
 t.diagnostic('FlightL5 northward gap '+lateral.toFixed(3)+' m');
});
