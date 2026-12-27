import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {scrollSize,scrollRidge,scrollSpines,scrollAt} from '../src/game/ebb/spring-scroll-terrain.js';
import {mountScrollLand} from '../src/game/ebb/spring-scroll-land.js';
import {scrollPerch,valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {ridgeFoldTime} from '../src/game/ebb/spring-scroll-land-crease.js';
import {ternFlight} from '../src/game/ebb/spring-scroll-flight.js';
import {clearRidgeSight} from '../src/game/ebb/spring-scroll-boom.js';
import {clearanceMesh} from './surface-clearance.mjs';

const seed=214,{abs,min,max,hypot}=Math;
const page=(i,j)=>({i,j,seed,spines:scrollSpines(seed,i,j),ridge:scrollRidge(seed,i,j)});
function passAt(data,side,age,reduced=false){
 const q={...data.ridge,side,halfSide:side,sides:3,progress:0,back:0,
  openAt:2,halfAt:2,far:false,crossed:false};
 q.bird=ternFlight(q,data,2+age,reduced);
 return q;
}
function sample(g,i,j,nearX,nearZ,range){
 const p=g.attributes.position,a=g.index.array,mesh=clearanceMesh();
 const point=k=>[p.getX(k)+scrollSize*i,p.getY(k),p.getZ(k)+scrollSize*j];
 const x=nearX-scrollSize*i,z=nearZ-scrollSize*j;
 for(let n=0;n<g.drawRange.count;n+=3){
  const l=a[n],m=a[n+1],r=a[n+2];
  if(l===m||m===r)continue;
  if(min(p.getX(l),p.getX(m),p.getX(r))>x+range||max(p.getX(l),p.getX(m),p.getX(r))<x-range||
     min(p.getZ(l),p.getZ(m),p.getZ(r))>z+range||max(p.getZ(l),p.getZ(m),p.getZ(r))<z-range)continue;
  mesh.add([point(l),point(m),point(r)]);
 }
 return mesh;
}
function compare(g,original){
 for(const name of ['position','normal','scrollCliff','uv','color'])
  assert.deepEqual(g.attributes[name].array,original.attributes[name].array,name);
 assert.deepEqual(g.index.array,original.index.array);
 assert.equal(g.drawRange.count,original.drawRange.count);
}

test('回踩触发帧保留前一翼，栖台不动，岩脚先沉、两岸错时让出，端态逐值复原',t=>{
 const rock=valleyPage(null),base=valleyPage(null),g=rock.mesh.geometry;
 t.after(()=>{g.dispose();base.mesh.geometry.dispose();});
 assert.equal(ridgeFoldTime,.31);
 let peak=0,samples=0,drift=0;
 for(const [i,j] of [[2,0],[-2,0],[-5,3],[-3,-2]])for(const side of [1,2]){
  const data=page(i,j),q=data.ridge,p=scrollPerch(seed,i,j);
  const sign=side===1?1:-1,v=sign*(q.r+1.65);
  const x=q.x+v*q.nx,z=q.z+v*q.nz;
  base.print(data,3-side);rock.print(data,3);
  const position=g.attributes.position;
  let before=base.mesh.geometry.attributes.position.array.slice(),moving=0;
  for(let n=0;n<=Math.ceil(ridgeFoldTime*120);n++){
   const pass=passAt(data,side,n/120);
   rock.open(data,pass,x,z);
   if(!n){
    compare(g,base.mesh.geometry);
    base.print(data,3);
   }
   // The feather centre and the outer edge of the short lead-in
   // must still render the exact same standing fold, frame by frame.
   const rim=sign*(q.r+1.02);
   base.open(data,pass,q.x+rim*q.nx,q.z+rim*q.nz);
   compare(g,base.mesh.geometry);
   if(n===12){
    const local=g.attributes.normal.array.slice();
    g.computeVertexNormals();
    assert.deepEqual(g.attributes.normal.array,local);
   }
   const version=position.version;
   rock.open(data,pass,x,z);
   assert.equal(position.version,version);
   let step=0;
   const a=position.array;
   for(let k=0;k<a.length;k+=3){
    if(before[k]===a[k]&&before[k+1]===a[k+1]&&before[k+2]===a[k+2])continue;
    step=max(step,hypot(before[k]-a[k],before[k+1]-a[k+1],before[k+2]-a[k+2]));
    const h=scrollAt(data,a[k]+i*scrollSize,a[k+2]+j*scrollSize).floor+.005;
    assert.ok(abs(a[k+1]-h-g.attributes.uv.getY(k/3))<.000002);
   }
   if(step>.001)moving++;
   peak=max(peak,step);before.set(a);
   const actual=sample(g,i,j,p.x,p.z,.05);
   drift=max(drift,abs(max(...actual.heights(p.x,p.z))-p.y));
   samples++;
  }
  assert.ok(moving>=25);
  base.print(data,3);compare(g,base.mesh.geometry);
 }
 assert.ok(peak<.45&&drift<.00001,[peak,drift].join(','));
 t.diagnostic(samples+' frames, max step '+peak.toFixed(4)+' m, perch drift '+drift.toExponential(2)+' m');
});

test('同岸举灯从完整山脊展开，已压一面的来访者保留原印，半途重入不跳形',t=>{
 const rock=valleyPage(null),base=valleyPage(null),g=rock.mesh.geometry;
 t.after(()=>{g.dispose();base.mesh.geometry.dispose();});
 const a=g.attributes.position.array;
 let peak=0;
 for(const [i,j] of [[2,0],[-2,-8]])for(const side of [1,2]){
  const data=page(i,j),q=data.ridge,v=(side===1?1:-1)*(q.r+1.65);
  const x=q.x-.38*q.ux+v*q.nx,z=q.z-.38*q.uz+v*q.nz;
  // Starting on a pristine bank must not invent a pressed wing.
  // A lingering single print can also be on the offering bank itself.
  for(const from of [0,side]){
   rock.print(data,3);
   base.print(data,from);
   let moving=0;
   const previous=a.slice();
   for(let n=0;n<=Math.ceil(ridgeFoldTime*120);n++){
    const pass={...passAt(data,side,n/120),offer:{side,from}};
    rock.open(data,pass,x,z);
    if(n===0)compare(g,base.mesh.geometry);
    if(n===17){
     base.print(data,3);
     base.open(data,pass,x,z);
     compare(g,base.mesh.geometry);
    }
    if(n){
     let step=0;
     for(let k=0;k<a.length;k+=3)step=max(step,hypot(a[k]-previous[k],a[k+1]-previous[k+1],a[k+2]-previous[k+2]));
     if(step>.001)moving++;
     peak=max(peak,step);
    }
    previous.set(a);
   }
   assert.ok(moving>=25);
   base.print(data,3);compare(g,base.mesh.geometry);
  }
 }
 assert.ok(peak<.45,String(peak));
 t.diagnostic('Max step '+peak.toFixed(4)+' m at 120 Hz');
});

test('内缘立即斜闪和冲过半途折返，实走碰撞先通，纸面以上无挡脚的中缝',t=>{
 const rock=valleyPage(null),g=rock.mesh.geometry;
 t.after(()=>g.dispose());
 let probes=0;
 for(const [i,j] of [[2,0],[-2,0],[-5,3],[-3,-2]])for(const side of [1,2]){
  const data=page(i,j),q=data.ridge,sign=side===1?1:-1;
  const state={seed,pass:{i,j,sides:3}};
  for(const retreat of [false,true]){
   rock.print(data,3);
   let far=Infinity;
   for(let n=0;n<=24;n++){
    const k=retreat&&n>9?max(0,18-n):n;
    const travel=k<16?.328*k-.0051*k*(k-1):4.024+.075*(k-16);
    const v=sign*(q.r+.551-travel),u=.025*travel;
    rock.open(data,passAt(data,side,n/120),q.x+q.ux*u+q.nx*v,q.z+q.uz*u+q.nz*v);
    // A reversed step cannot bring the lip back over the previous footprint.
    far=min(far,v*sign);
    const mesh=sample(g,i,j,q.x,q.z,q.r+3);
    for(const base of new Set([v,far*sign]))for(const lateral of [-1.2,u,1.2]){
     const x=q.x+q.ux*lateral+q.nx*base,z=q.z+q.uz*lateral+q.nz*base;
     assert.ok(scrollAt(state,x,z).clearance>=.377);
     for(let l=0;l<=12;l++){
      const d=l===12?0:.377,angle=Math.PI*l/6;
      const a=x+d*Math.cos(angle),b=z+d*Math.sin(angle);
      const top=max(...mesh.heights(a,b)),floor=scrollAt(state,a,b).floor;
      assert.ok(top<=floor+.005,[i,j,n,side,top,floor].join(','));
      probes++;
     }
    }
   }
  }
 }
 t.diagnostic(probes+' unobstructed sole and perimeter samples');
});

test('回踩贴岩时钩腹先让，立即斜闪的面甲和双眼在折面以上',t=>{
 // Seed 214, 120 Hz. Each row records page, side, tick since open,
 // root XZ and the old actor/rock intersection points in scroll metres.
 const contacts=[
  [-3,-2,1,3,-130.90927513,-83.89668239,[
   ['HoneyR',-131.89502551,2.69276192,-84.23248943],
   ['RiceGlaze',-131.81732565,2.70692406,-84.40906437]]],
  [-3,-2,1,4,-131.18651560,-84.01906988,[
   ['HoneyL',-131.98647631,2.65305993,-84.76436825],
   ['RiceGlaze',-132.01764080,2.58969097,-84.70927904]]],
  [-2,-8,1,6,-81.311182,-371.44396355,[
   ['HoneyR',-82.36739558,2.05808348,-371.90432951],
   ['RiceGlaze',-82.39385109,2.16566073,-371.78947820]]],
  [-1,-4,2,0,-61.90571613,-179.69620962,[
   ['PruningHook',-61.17217994,1.87508454,-180.27167972]]]
 ];
 const rock=valleyPage(null),g=rock.mesh.geometry;
 t.after(()=>g.dispose());
 for(const [i,j,side,n,px,pz,points] of contacts){
  const data=page(i,j);
  rock.print(data,3);
  rock.open(data,passAt(data,side,n/120),px,pz);
  const mesh=sample(g,i,j,px,pz,1.6);
  for(const [part,x,y,z] of points){
   assert.ok(hypot(x-px,z-pz)<1.5);
   for(let k=0;k<=12;k++){
    const r=k===12?0:.04,a=Math.PI*k/6;
    const top=max(...mesh.heights(x+r*Math.cos(a),z+r*Math.sin(a)));
    assert.ok(top<y-.02,[i,j,side,n,part,top,y].join(','));
   }
  }
 }
});

test('实机镜头取到当前折痕，按图即收、早关还原，冷跳、重进和减动可直接读端态',t=>{
 const light=lighting({info:{}},true),group=new Group();
 const draw=mountScrollLand({group,batch:deltaBatch,light}),base=valleyPage(null);
 t.after(()=>{group.traverse(o=>o.geometry?.dispose());light.dispose();base.mesh.geometry.dispose();});
 const i=2,j=0,data=page(i,j),q=data.ridge,v=q.r+1.65;
 const x=q.x+q.nx*v,z=q.z+q.nz*v,ox=319-i*scrollSize,oz=-137-j*scrollSize;
 const state={seed,i,j,pass:{i,j,sides:3,crossed:false}};
 const frame=(n,reduced=false)=>({state,i,j,x,z,ox,oz,seed,reduced,pass:passAt(data,1,n/120,reduced)});
 function prepare(f,atlas=false){
  const tiles=draw.prepare(f,atlas);
  const tile=tiles.find(a=>a.i===i&&a.j===j);
  const p={x:x+ox,y:z+oz,floor:scrollAt(state,x,z).floor};
  const aim={x:p.x,y:p.floor+.72,z:p.y,w:22,phi:.59,theta:.1};
  clearRidgeSight(aim,f,p,tiles,16/9,2+(f.pass?.bird?.age||0),f.reduced);
  assert.ok([aim.x,aim.y,aim.z,aim.phi].every(Number.isFinite));
  return tile;
 }
 base.print(data,3);
 const tile=prepare(frame(11)),g=tile.rock.mesh.geometry;
 const peak=tile.summit.mesh.geometry.attributes.position,version=peak.version;
 const paper=tile.sheet.mesh.geometry.attributes.position,flat=paper.version;
 const change=g.attributes.position.array.slice();
 assert.notDeepEqual(change,base.mesh.geometry.attributes.position.array);
 prepare({...frame(11),pass:null},true);
 compare(g,base.mesh.geometry);
 prepare(frame(11));
 assert.deepEqual(g.attributes.position.array,change);
 prepare(frame(12,true));compare(g,base.mesh.geometry);
 prepare(frame(12));assert.notDeepEqual(g.attributes.position.array,change);
 prepare({...frame(13),pass:null});compare(g,base.mesh.geometry);
 assert.equal(peak.version,version);assert.equal(paper.version,flat);
 const restored=frame(14);
 restored.pass.openAt=-100;restored.pass.halfSide=0;restored.pass.bird={visible:false};
 prepare(restored);compare(g,base.mesh.geometry);
 prepare(frame(2));
 draw.prepare({...frame(15),i:i+3,x:x+3*scrollSize,pass:null});
 assert.equal(prepare(frame(11)).rock.mesh.geometry,g);
 assert.deepEqual(g.attributes.position.array,change);
 prepare(frame(38));compare(g,base.mesh.geometry);
});
