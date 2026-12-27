import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {scrollAt,scrollRidge,scrollSize,scrollSpines} from '../src/game/ebb/spring-scroll-terrain.js';
import {pageBuffer,paperPage,scrollPine,surveyPage,valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {mountainPage} from '../src/game/ebb/spring-scroll-land-massif.js';
import {mountScrollSky} from '../src/game/ebb/spring-scroll-sky.js';
import {peaks} from '../src/game/ebb/spring-scroll-sky-pool.js';
import {clearanceMesh} from './surface-clearance.mjs';

const seed=214;
const near=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);
function page(i=2,j=0){
 const ridge=scrollRidge(seed,i,j);
 return {i,j,seed,x:ridge.x,z:ridge.z,ox:319-i*scrollSize,oz:-137-j*scrollSize,
  entry:1,sign:-100,pass:{...ridge,sides:3,openAt:-100,halfAt:-100}};
}
function place(t){
 const group=new Group(),draw=mountScrollSky({group});
 const find=name=>group.getObjectByName(name);
 function frame(q,options={}){
  if(q)group.position.set(q.ox,0,q.oz);
  draw({spring:true,now:14},14,{quality:2,phi:.571,theta:0,vista:.46,w:24.24,h:13.64,
    y:1.2,...options,scroll:q});
  group.updateMatrixWorld();
  return {ridge:find('ScrollGorge'),pine:find('ScrollCragPine')};
 }
 t.after(()=>{draw.dispose();group.traverse(o=>o.geometry?.dispose());});
 return {frame,draw,group};
}
function camera(view){
 const {x,y,z,w,h,phi,theta}=view;
 const cam=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
 cam.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
 cam.lookAt(x,y,z);cam.updateMatrixWorld();springLens(cam,view);
 return cam;
}

// Apply the same two plan-view offsets as the vertex shader. The
// undisturbed geometry is shared by all pages, even when a bank moves.
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
function gorgeVertex(ridge,k){
 const {position:p,strata}=ridge.geometry.attributes;
 const v=new Vector3().fromBufferAttribute(p,k);
 if(strata.getY(k)<-.5){
  const w=smooth(7,13,Math.abs(v.x))*(1-smooth(15,28,Math.abs(v.x)));
  const {spur,leftBank,rightBank}=ridge.material.uniforms,t=spur.value;
  v.z+=w*(v.x<0?t.y:t.w);v.x+=w*(v.x<0?t.x:t.z);
  const bank=(v.x<0?leftBank:rightBank).value;
  const bend=1-smooth(bank.y,bank.y+5,Math.abs(v.x-bank.x));
  const reach=smooth(8.8,13,Math.abs(bank.x));
  const fold=smooth(6,13,Math.abs(v.x))*(1-smooth(16.5,22.5,Math.abs(v.x)));
  v.z-=(1-reach)*(v.x<0?15.8:9.5)*fold+reach*bank.z*bend;
 }
 return v;
}

test('四座水中倒峰在三档山体上都找到同一顶点，山口和近松至多两批',t=>{
 const {frame}=place(t),q=page(),{ridge,pine}=frame(q);
 const sizes=[],parts=[ridge,pine],bytes=parts.reduce((sum,{geometry:g})=>
   sum+[g.index,...Object.values(g.attributes)].reduce((n,a)=>n+a.array.byteLength,0),0);
 assert.ok(bytes<190000);
 for(const mesh of parts){
  assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
  assert.equal(mesh.geometry.groups.length,0);
  assert.ok(mesh.material.depthTest);
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
 }
 assert.ok(!ridge.material.depthWrite&&pine.material.forceSinglePass);
 for(const quality of [0,1,2]){
  frame(q,{quality});
  let faces=0;
  for(const mesh of parts){
   const g=mesh.geometry,p=g.attributes.position,{start,count}=g.drawRange;
   assert.ok(mesh.visible&&count%3===0&&start+count<=g.index.count);
   const used=new Set(g.index.array.subarray(start,start+count));
   for(const k of used)assert.ok(k<p.count);
   faces+=count/3;
   if(mesh!==ridge)continue;
   for(const [x,z,y] of peaks){
    let closest=Infinity;
    for(const k of used)closest=Math.min(closest,Math.hypot(p.getX(k)-x,p.getY(k)-y,p.getZ(k)-z));
    assert.ok(closest<.00001);
   }
  }
  assert.ok(faces<=[1600,3600,8000][quality]);
  sizes.push(faces);
 }
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<sizes[2]);
 t.diagnostic(bytes+' bytes, Q0..2 '+sizes.join('/')+' triangles');
});

test('坡松随山体分档，所有保留的根均穿入同一档的坡面，远雾里没有独树',t=>{
 const {frame}=place(t),q=page(),counts=[];
 for(const quality of [0,1,2]){
  const {ridge}=frame(q,{quality}),g=ridge.geometry,{start,count}=g.drawRange;
  const used=new Set(g.index.array.subarray(start,start+count));
  const {strata:s,position:p}=g.attributes;
  const ledges=[...used].filter(k=>s.getX(k)<1.5&&s.getY(k)===0);
  const plants=[];
  for(const k of used){
   if(s.getX(k)<1.5)continue;
   assert.equal(s.getY(k),0);
   // Two opposing vertices of the trunk cross the rooting point.
   if(s.getX(k)!==2||s.getX(k+1)!==2)continue;
   assert.ok(used.has(k+1)&&used.has(k+2));
   const h=s.getZ(k),a=new Vector3().fromBufferAttribute(p,k),b=new Vector3().fromBufferAttribute(p,k+1);
   const root=a.clone().lerp(b,.5);
   assert.ok(ledges.some(i=>{
    const anchor=new Vector3().fromBufferAttribute(p,i);
    return anchor.distanceTo(root)<.138*h&&anchor.y>root.y&&p.getY(k+2)>anchor.y&&
      anchor.x>a.x&&anchor.x<b.x;
   }),'unanchored tree '+k+' at Q'+quality);
   plants.push(root);
  }
  assert.ok(plants.some(v=>v.x< -3)&&plants.some(v=>v.x>16));
  counts.push(plants.length);
 }
 assert.ok(counts[0]>0&&counts[1]>counts[0]&&counts[2]>counts[1]);
 t.diagnostic('rooted trees Q0..2 '+counts.join('/'));
});

test('实体两岸承接中山，纵向窄页让出侧路，陡俯只保留实物',t=>{
 const {frame}=place(t),rock=mountainPage(null);
 t.after(()=>rock.mesh.geometry.dispose());
 // Track both the foot of the actual render mesh and the collision
 // outline. Within a sloping bank those need not have the same height.
 for(const [i,j] of [[2,0],[-2,0],[-8,-7],[-2,-8]]){
  const q=page(i,j),{ridge}=frame(q);
  rock.print({i,j,seed,spines:scrollSpines(seed,i,j)});
  const g=rock.mesh.geometry,p=g.attributes.position,cut=clearanceMesh();
  for(let n=0;n<g.drawRange.count;n+=3)cut.add([0,1,2].map(k=>{
   const id=g.index.getX(n+k);
   return [p.getX(id),p.getY(id),p.getZ(id)];
  }));
  const {leftBank,rightBank}=ridge.material.uniforms;
  const {strata}=ridge.geometry.attributes;
  for(const bank of [leftBank.value,rightBank.value]){
   let contacts=0;
   for(let k=1;k<strata.count;k++){
    if(strata.getY(k)!==-1||Math.abs(strata.getX(k)-.065)>.001)continue;
    const v=gorgeVertex(ridge,k);
    if(Math.abs(v.x-bank.x)>.001)continue;
    const toe=gorgeVertex(ridge,k-1),x=q.x+toe.x*ridge.scale.x,z=q.z+toe.z;
    const heights=cut.heights(x-i*scrollSize,z-j*scrollSize);
    assert.ok(Math.min(...heights)<toe.y&&Math.max(...heights)>toe.y);
    assert.ok(scrollAt({seed},q.x+v.x*ridge.scale.x,q.z+v.z).clearance<0);
    contacts++;
   }
   assert.equal(contacts,1);
  }
 }
 // In the mirrored pass the solid ends before both shoulders. The
 // former dark cone was only three metres north of the centreline.
 const narrow=page(-1,-4),{ridge}=frame(narrow),s=ridge.geometry.attributes.strata;
 let vertices=0;
 for(let k=0;k<s.count;k++){
  if(s.getY(k)!==-1)continue;
  const v=gorgeVertex(ridge,k);
  if(v.y<=0||Math.abs(v.x)<9||Math.abs(v.x)>22.5)continue;
  assert.ok(v.z< -6,'stray shelf '+v.toArray());
  vertices++;
 }
 assert.ok(vertices>200);
 const q=page(-8,-7);
 let previous=1;
 for(let k=0;k<=44;k++){
  frame(q,{phi:.58+k*.01});
  const amount=ridge.visible?ridge.material.uniforms.cove.value.z:0;
  assert.ok(previous>=amount&&previous-amount<.043);
  previous=amount;
 }
 assert.equal(previous,0);
 assert.ok(!frame(q,{phi:1.14,reduced:true}).ridge.visible);
 assert.equal(frame(q,{phi:.31}).ridge,ridge);
 assert.ok(ridge.visible);
});

test('展翅广角下右肩下坡只染一层，横穿雾带没有折返的竖边',t=>{
 // Seed 214, launch frame at 1600x900 with the actual follow lag.
 const {frame}=place(t),q=page();
 const w=27.62055,h=w*9/16,x=332.42497,y=4.01106,z=-125.10677;
 const phi=.391795,theta=.122895,view={x,y,z,w,h,phi,theta,vista:.677};
 const cam=camera(view);
 for(const quality of [0,1,2]){
  const {ridge}=frame(q,{...view,quality});
  const g=ridge.geometry,{position:p,strata}=g.attributes,{start,count}=g.drawRange;
  const cut=clearanceMesh();
  for(let i=start;i<start+count;i+=3){
   const k=g.index.getX(i);
   if(strata.getY(k)!==-1||p.getX(k)<10)continue;
   const [a,b,c]=[i,i+1,i+2].map(n=>{
    const id=g.index.getX(n),v=gorgeVertex(ridge,id);
    v.applyMatrix4(ridge.matrixWorld).project(cam);
    return [25*(1+v.x),p.getY(id),450/32*(1-v.y)];
   });
   // Screen y increases downward, so front faces have negative signed area.
   if((b[0]-a[0])*(c[2]-a[2])<(c[0]-a[0])*(b[2]-a[2]))cut.add([a,b,c]);
  }
  for(let py=386;py<=443;py+=7)for(let px=1321;px<=1347;px+=2){
   const layers=cut.heights(px/32,py/32).filter(v=>v>.35);
   // A point exactly on a shared edge belongs to both triangles.
   assert.ok(layers.length&&Math.max(...layers)-Math.min(...layers)<.0001,'Q'+quality+' at '+px+','+py);
  }
 }
});

test('16∶9 与 21∶9 抬镜至远眺，纸面浸入远水前两侧已褪墨，顶角有天空承接',t=>{
 const {frame,group}=place(t),q={...page(),x:110.500744,z:13.758975};
 const water=group.getObjectByName('ScrollBackwater'),sky=group.getObjectByName('ScrollDawn');
 const flood=water.geometry.attributes.position.getY(0);
 const store=pageBuffer(),paper=paperPage(null),g=paper.mesh.geometry,p=g.attributes.position;
 t.after(()=>g.dispose());
 const smooth=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
 const shore=[];
 // Intersect the actual one-metre indexed triangles after the paper's
 // 20..43 m descent. The deepest river crosses before the dry cliffs.
 for(let i=q.i-1;i<=q.i+1;i++)for(let j=q.j-1;j<=q.j+1;j++){
  paper.print(surveyPage(store,seed,i,j));
  const vertices=[];
  for(let k=0;k<p.count;k++){
   const x=p.getX(k)+i*scrollSize,z=p.getZ(k)+j*scrollSize,y=p.getY(k);
   const fall=smooth(20,43,Math.hypot(x-q.x,z-q.z));
   vertices.push(new Vector3(x+q.ox,y-(y+.9)*fall,z+q.oz));
  }
  for(let k=0;k<g.index.count;k++){
   const a=vertices[g.index.getX(k)],b=vertices[g.index.getX(k%3===2?k-2:k+1)];
   if(a.y>=flood&&b.y<flood)shore.push(a.clone().lerp(b,(flood-a.y)/(b.y-a.y)));
  }
 }
 // Flight ticks 184 and 228, then V at +79 ticks. Includes follow lag.
 let least=1;
 for(const ratio of [16/9,21/9])for(const [x,y,z,h,phi,theta,vista,opening] of [
  [332.72665,7.12606,-125.79111,21.80179,.379015,.122895,.677,0],
  [332.91594,7.65679,-125.79201,22.77577,.379001,.122895,.677,0],
  [333.50078,2.37754,-127.00106,12.01359,.232969,.016819,.99,1]
 ]){
  const view={x,y,z,w:h*ratio,h,phi,theta,vista,opening},cam=camera(view);
  frame(q,view);
  assert.ok(water.visible&&sky.visible);
  const count=[0,0];
  for(const point of shore){
   const v=point.clone().project(cam);
   if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>1)continue;
   count[v.x<0?0:1]++;
   const r=Math.hypot(point.x-q.ox-q.x,point.z-q.oz-q.z);
   // Worst-case paper grain offsets the 14..44 m wash by -.62 m.
   least=Math.min(least,smooth(14,44,r-.62));
  }
  assert.ok(count.every(n=>n>32));
 }
 assert.ok(least>.97);
 t.diagnostic('minimum air at the visible paper edge '+least.toFixed(4));
});

test('十公里换页往返与反向山脊，树干穿进实际三角岩缝，短岩不留松影',t=>{
 const {frame}=place(t),{pine,ridge}=frame(page()),rock=valleyPage(null);
 const a=pine.geometry.attributes.position,b=ridge.geometry.attributes.position;
 t.after(()=>rock.mesh.geometry.dispose());
 for(const [i,j] of [[2,0],[3,0],[5,0],[209,2],[2,0]]){
  const q=page(i,j),site=scrollPine(seed,i,j),view=frame(q);
  assert.equal(view.pine,pine);assert.equal(view.ridge,ridge);
  assert.equal(pine.visible,!!site);
  assert.equal(ridge.scale.x,q.pass.ux*q.pass.uz<=0?1:-1);
  if(!site)continue;
  const {x,y,z,dx,dz}=site;
  near(pine.position.x,x);near(pine.position.y,y);near(pine.position.z,z);
  const out=new Vector3(1,0,0).applyQuaternion(pine.quaternion);
  near(out.x,dx);near(out.z,dz);
  // Use a cross section looking into the rock along the root, so even
  // the overhangs of an almost vertical wall contribute to the test.
  rock.print({i,j,seed,spines:scrollSpines(seed,i,j)},3);
  const g=rock.mesh.geometry,v=g.attributes.position,cut=clearanceMesh();
  for(let n=0;n<g.drawRange.count;n+=3){
   cut.add([n,n+1,n+2].map(index=>{
    const k=g.index.getX(index);
    const u=v.getX(k)+i*scrollSize-x,w=v.getZ(k)+j*scrollSize-z;
    return [u*dz-w*dx,u*dx+w*dz,v.getY(k)-y];
   }));
  }
  const wall=Math.max(...cut.heights(0,0));
  near(wall,0,.00001);
  for(let k=0;k<8;k++)assert.ok(a.getX(k)<wall-.16);
  assert.ok(a.getX(24)>wall+.25);
  // The active camera page may have changed while the same ridge is
  // still visible. Its world position must receive the shift only once.
  frame({...q,i:i+1,ox:q.ox-scrollSize});
  near(pine.matrixWorld.elements[12],x+q.ox-scrollSize);
  near(ridge.matrixWorld.elements[12],q.pass.x+q.ox-scrollSize);
 }
 assert.equal(pine.geometry.attributes.position,a);
 assert.equal(ridge.geometry.attributes.position,b);
 assert.equal(a.version+b.version,0);
});

test('远眺、减动与跑离不会留下山影，战斗、山图和退出关闭两批且各释放一次',t=>{
 const {frame,draw}=place(t),q=page(),{ridge,pine}=frame(q);
 const {cove,moment,valleyVeil}=ridge.material.uniforms;
 assert.equal(moment,pine.material.uniforms.moment);
 near(valleyVeil.value,1);
 frame(q,{opening:1,phi:.216,vista:.99});near(valleyVeil.value,.36);
 frame(q,{reduced:true});near(moment.value,0);
 let previous=1;
 for(let k=0;k<190;k++){
  frame({...q,x:q.x+.1*k});
  const amount=ridge.visible?cove.value.z:0;
  assert.ok(previous>=amount&&previous-amount<.015);
  previous=amount;
 }
 assert.ok(!ridge.visible&&!pine.visible);
 for(const [input,options] of [[null],[{...q,pass:null}],[{...q,combat:true}],
   [{...q,signing:true}],[q,{atlas:true}],[q,{wardrobe:true}],[q,{home:true}]]){
  frame(q);assert.ok(ridge.visible&&pine.visible);
  frame(input,options);assert.ok(!ridge.visible&&!pine.visible);
  near(valleyVeil.value,0);
 }
 frame(q);
 let disposed=0;
 for(const mesh of [ridge,pine])mesh.material.addEventListener('dispose',()=>disposed++);
 draw.dispose();draw.dispose();frame(q);
 assert.equal(disposed,2);assert.ok(!ridge.visible&&!pine.visible);
});

// Reproduce two populated slots in the live land pool. The sky runs
// before their first survey and must not draw a second pine on the way in.
function resident(group,i){
 const tile=new Group(),low=valleyPage(null),upper=mountainPage(null);
 tile.name='ScrollPage';tile.position.set(i*scrollSize,0,0);
 tile.add(low.mesh,upper.mesh);group.add(tile);
 const data={i,j:0,seed,spines:scrollSpines(seed,i,0)};
 low.print(data,i===2?3:0);upper.print(data);
 return {tile,low:low.mesh,upper:upper.mesh};
}

test('南岸望入邻页时山和松先到，跨过十九米切换后松根仍在同一块岩壁',t=>{
 const {group,frame}=place(t),q=page(),v={opening:1,phi:.044,vista:.99};
 const {tile,upper,low}=resident(group,2);
 const at=(x,z,approach)=>({...q,j:1,oz:q.oz-scrollSize,x:q.x+x,z:q.z+z,
    pass:approach?{...q.pass,sides:0}:null});
 const edge=at(-4.43,18.63,false);
 upper.visible=false;
 assert.ok(!frame(edge,v).pine?.visible);
 upper.visible=true;
 const {ridge,pine}=frame(at(-5,20.7,false),v);
 assert.ok(pine.visible&&ridge.visible);
 const root=pine.position.clone();
 const alpha=()=>pine.material.uniforms.amount.value;
 assert.ok(alpha()>.8&&alpha()<.92);
 frame(edge,v);
 const before=alpha();
 const next=frame(at(-4.36,18.48,true),v);
 assert.ok(next.pine===pine&&next.ridge===ridge);
 assert.ok(before>.98&&alpha()>=before&&alpha()-before<.01);
 assert.ok(root.equals(pine.position));
 assert.equal(group.getObjectByName('ScrollPassAir').children.filter(x=>x.name==='ScrollCragPine').length,1);
 const side=new Vector3(1,0,0).applyQuaternion(pine.quaternion),wall=clearanceMesh();
 for(const {geometry:g} of [upper,low]){
  const a=g.attributes.position;
  for(let n=0;n<g.drawRange.count;n+=3)wall.add([n,n+1,n+2].map(k=>{
   const i=g.index.getX(k),x=a.getX(i)+tile.position.x-root.x,z=a.getZ(i)-root.z;
   return [x*side.z-z*side.x,x*side.x+z*side.z,a.getY(i)-root.y];
  }));
 }
 near(Math.max(...wall.heights(0,0)),0,.00001);
 const arm=pine.geometry.attributes.position;
 assert.ok(arm.getX(0)*pine.scale.x<-.16&&arm.getX(24)*pine.scale.x>.19);
 assert.equal(frame(edge,{...v,atlas:true}).pine.visible,false);
 assert.equal(frame({...edge,state:{pass:{i:3,j:0}}},v).ridge.visible,false);
});

test('从望山切回山脚时，机臂越过山肩的短促抬升不令松和后山闪退',t=>{
 const {frame}=place(t),q=page();
 q.pass.sides=0;
 // Four-tick samples and the two-tick stop at visit-lantern:foot.
 for(const [d,phi,opening] of [[10.3961,.3627,.7716],[10.0984,.4284,.7328],
  [9.8008,.4941,.6924],[9.6519,.5269,.6716],[9.6519,.4696,.6292],[9.6519,.4122,.5859]]){
  const {ridge,pine}=frame({...q,z:q.z+d},{phi,opening});
  assert.ok(ridge.visible&&ridge.material.uniforms.cove.value.z>.99);
  assert.ok(pine.visible&&pine.material.uniforms.amount.value>.99);
 }
});

// Interpolate NDC depth on clipped screen-space fronts. A transparent
// mountain in front of opaque rock still leaves a contour in post.
function projection(mesh,cam,width,band){
 const g=mesh.geometry,shadow=clearanceMesh(),range=g.drawRange;
 const isGorge=mesh.name==='ScrollGorge';
 const points=Array.from({length:g.attributes.position.count},(_,i)=>{
  const world=isGorge?gorgeVertex(mesh,i):new Vector3().fromBufferAttribute(g.attributes.position,i);
  const v=world.applyMatrix4(mesh.matrixWorld).project(cam);
  return [width/64*(1+v.x),v.z,900/64*(1-v.y)];
 });
 for(let n=range.start;n<range.start+range.count;n+=3){
  if(band!=null&&g.attributes.strata.getY(g.index.getX(n))!==band)continue;
  const a=points[g.index.getX(n)],b=points[g.index.getX(n+1)],c=points[g.index.getX(n+2)];
  if(Math.max(Math.abs(a[1]),Math.abs(b[1]),Math.abs(c[1]))>1)continue;
  if(isGorge&&(b[0]-a[0])*(c[2]-a[2])>=(c[0]-a[0])*(b[2]-a[2]))continue;
  shadow.add([a,b,c]);
 }
 return (x,y)=>Math.min(...shadow.heights(x/32,y/32));
}

test('举灯望山与放鹭抬镜时，东侧岩肩向谷中退开，原竖条后仍有连续中坡',t=>{
 const {frame}=place(t),q=page();
 // Each cut needs continuous rock behind the arm, plus an uninterrupted
 // view of the wooded slope. The raised east spur can cover part of the
 // lower cut, but must fall away below the upper one at every LOD.
 // [left, right, row, minimum visible run in pixels]
 const views=[
  // Retain the earlier V framing, including the original (1312,310).
  [{x:324.91439,y:3.69119,z:-109.79673,w:27.73524,theta:0,phi:.096097,vista:.99},
    [[1283,1291,118,9],[1284,1348,247,28],[1312,1456,310,64]]],
  // visit-lantern, wider V from the south bank and the flight at near173.
  [{x:324.91439,y:4.351676,z:-109.79673,w:31.672624,theta:0,phi:.096097,vista:.99},
    [[1283,1291,118,9],[1295,1330,247,36],[1312,1456,310,48]]],
  [{x:332.838168,y:6.731003,z:-125.492485,w:39.581735,theta:.007879,phi:.414793,vista:.677},
    [[1186,1194,96,9],[1186,1280,146,60],[1206,1300,246,48],[1228,1340,285,92]]]
 ];
 for(const [view,cuts] of views){
  const cam=camera({...view,h:view.w*9/16});
  for(const quality of [0,1,2]){
   const {ridge}=frame(q,{...view,quality});
   const arm=projection(ridge,cam,1600,-1),hill=projection(ridge,cam,1600,0);
   // A new shoulder may extend below the crest. Retain the continuous
   // middle wall along the full old seam, including the flight at y=180.
   for(let y=cuts[0][2];y<=cuts.at(-1)[2];y+=2){
    const x=cuts[0][0];
    assert.ok(Number.isFinite(hill(x,y)),'Q'+quality+' broken wall at '+x+','+y);
   }
   for(const [left,right,y,minimum] of cuts){
    let run=0,longest=0;
    for(let x=left;x<=right;x++){
     const z=hill(x,y);
     assert.ok(Number.isFinite(z),'Q'+quality+' missing hill at '+x+','+y);
     run=z<arm(x,y)?run+1:0;
     longest=Math.max(longest,run);
    }
    assert.ok(longest>=minimum,'Q'+quality+' row '+y+' visible '+longest+' of '+minimum);
   }
  }
 }
});

test('放鹭时西坡低滩与纸面连续相接，原露白处不再透出干纸三角',t=>{
 const {frame,group}=place(t),q={...page(),x:110.500744,z:13.758975};
 // visit-lantern, near173 at 1600x900. Compare the actual projected
 // triangles against the undropped paper, a stricter upper bound.
 const view={x:332.838168,y:6.731003,z:-125.492485,w:39.581735,h:22.264726,
    theta:.007879,phi:.414793,vista:.677};
 const paper=paperPage(null),g=paper.mesh.geometry;
 paper.print(surveyPage(pageBuffer(),seed,q.i,q.j));
 g.setDrawRange(0,g.index.count);
 paper.mesh.position.set(q.i*scrollSize,0,q.j*scrollSize);
 group.add(paper.mesh);frame(q,view);
 const cam=camera(view),sheet=projection(paper.mesh,cam,1600);
 for(const quality of [0,1,2]){
  const {ridge}=frame(q,{...view,quality}),ledge=projection(ridge,cam,1600);
  for(let y=406;y<=422;y+=2)for(let x=518;x<=554;x+=2){
   const depth=sheet(x,y);
   assert.ok(Number.isFinite(depth)&&ledge(x,y)<depth,'Q'+quality+' at '+x+','+y);
  }
 }
});

test('过门后 V 和超宽起飞的旧裂缝处，中山退在两页实体山脚之后',t=>{
 const {group,frame}=place(t),q=page(),near=resident(group,2),next=resident(group,3);
 // Follow lag measured in unfolded metres at 320 view, 325 lift and 328 approach.
 const shots=[
  // Follow the full return, including the new shoulder on the next
  // page. Its shortened upper flank starts beyond the old x1750 limit.
  [1600,3.588,2.378,-.290,12.7113,.22416,.01682,.99,near.upper,[[1315,320],[1400,355,96],[1440,407,159]]],
  // The shortened eastern spur now ends below both original scanlines.
  // Verify the entire exposed background there and both sides of the
  // new slope below, where a real depth overlap is still required.
  [2100,2.829,7.196,.925,21.91,.28556,.12268,.677,next.upper,
   [[1730,411,210,true],[1730,426,210,true],[1730,445,210],[1730,467,210],[1730,485,210]]],
  [2100,2.829,7.196,.925,21.91,.28556,.12268,.677,next.low,[[1860,677],[1900,585],[1940,490]]],
  // The eroded tip of the next page now stops below row 277. Keep
  // checking the full exposed strip as well as the new overlapping toe.
  [2100,-3.25,3.04,12.66,13.54,.04417,0,.99,next.low,
   [[1880,277,70,true],[1880,360,70],[1880,396,70],[1880,418,70]]]
 ];
 let hits=0;
 for(const [width,dx,y,dz,h,phi,theta,vista,rock,samples] of shots){
  const view={x:q.ox+q.x+dx,y,z:q.oz+q.z+dz,w:h*width/900,h,phi,theta,vista};
  const cam=camera(view),{ridge}=frame(q,view);
  const bank=projection(rock,cam,width);
  for(const quality of [0,1,2]){
   frame(q,{...view,quality});
   const mountain=projection(ridge,cam,width);
   for(const [x,z,reach=0,aboveTip=false] of samples){
    // The solid slopes have moved the silhouette on either side of
    // the path. Sweep across both edges of the former arch. Every
    // column must have a surface; real rock owns the nearer depth.
    let overlaps=0,exposed=0;
    for(let px=x-reach;px<=x+reach;px++){
     const front=bank(px,z),back=mountain(px,z);
     if(reach&&!Number.isFinite(front)){
      assert.ok(Number.isFinite(back),'gap at '+px+','+z);
      exposed++;
      continue;
     }
     assert.ok(Number.isFinite(front)&&front<back,'Q'+quality+' at '+px+','+z);
     if(Number.isFinite(back))overlaps++;
    }
    if(aboveTip)assert.equal(exposed,2*reach+1);
    else if(reach)assert.ok(overlaps>=16&&exposed>=16,
      'Q'+quality+' at '+x+','+z+': '+overlaps+' overlaps, '+exposed+' exposed');
    hits+=overlaps;
   }
  }
 }
 assert.ok(hits>=20);
 t.diagnostic(hits+' depth comparisons with both layers present');
});

test('南岸和展翅两侧延出画外，横移六米时越远的岩脊移得越少',t=>{
 const q=page(),{frame}=place(t),{ridge}=frame(q),g=ridge.geometry;
 const views=[[-5,3.44,16.92,13.55,.073,0,.99],[2.51,4.01,1.61,15.54,.31,.12,.677],
  [2.83,7.196,.925,21.91,.28556,.12268,.677],
  // visit-lantern: the wider view from the far bank and the fly-away.
  [-5,3.69119,16.91956,15.60107,.096097,0,.99],[2.92376,6.731,1.2238,22.26473,.414793,.007879,.677]];
 const origin={x:q.x+q.ox,z:q.z+q.oz};
 for(const [dx,y,dz,h,phi,theta,vista] of views)for(const width of [1600,2100]){
  const cam=camera({x:origin.x+dx,y,z:origin.z+dz,w:h*width/900,h,phi,theta,vista});
  const depth=projection(ridge,cam,width);
  const cover=Array.from({length:40},(_,k)=>Number.isFinite(depth((k+.5)*width/40,33)));
  assert.ok(cover[0]&&cover.at(-1)&&cover.filter(Boolean).length>=30);
 }
 // Track actual vertices in the overlapping pages of the same pan.
 const cameras=[3,-3].map(dx=>camera({x:origin.x+dx,y:2.37,z:origin.z+10,w:21,h:11.8125,
    phi:.223,theta:0,vista:.99}));
 const bands=[[],[],[],[]];
 let peak=0;
 for(let k=0;k<g.attributes.position.count;k++){
  const p=gorgeVertex(ridge,k);
  peak=Math.max(peak,p.y);
  if(p.y<4||p.y>9)continue;
  const [a,b]=cameras.map(cam=>p.clone().applyMatrix4(ridge.matrixWorld).project(cam));
  if(Math.max(Math.abs(a.x),Math.abs(a.y),Math.abs(b.x),Math.abs(b.y))>1)continue;
  bands[1+g.attributes.strata.getY(k)].push(800*(b.x-a.x));
 }
 assert.ok(peak>=75);
 const shifts=bands.map(x=>x.sort((a,b)=>a-b)[x.length>>1]);
 t.diagnostic('six-metre pan '+shifts.map(x=>x?.toFixed(1)).join('/')+' px');
 for(let i=1;i<4;i++)assert.ok(shifts[i-1]>shifts[i]+12);
});
