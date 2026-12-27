import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {mountScrollLand,mountSpringScroll} from '../src/game/ebb/spring-scroll-land.js';
import {islands} from '../src/game/ebb/delta.js';
import {scrollAt,scrollBed,scrollSample} from '../src/game/ebb/spring-scroll-terrain.js';
import {areas,move} from '../src/game/land.js';
import {scrollFrame,walkScroll,unfolded} from '../src/game/ebb/spring-scroll-space.js';
import {useScrollFoot} from '../src/game/ebb/spring-scroll-foot.js';
import {inkHit} from '../src/game/ebb/quill.js';
import {clearanceMesh} from './surface-clearance.mjs';

const {abs,hypot,max,min}=Math;
function view(light=lighting({info:{}},true),batch=deltaBatch){
 const group=new Group(),show=mountScrollLand({group,batch,light});
 const a={inside:true,i:0,j:0,seed:214,marks:0,home:'',signed:false,entry:0};
 const p={x:319,y:-129,r:.377,speed:0,floor:0,bridge:'ew'};
 const s={p,id:'Landscape',spring:true,run:true,now:0,done:{},shots:[],fx:[],fields:[],
  tide:{arc:{scroll:a},trail:[]},enemies:[]};
 useScrollFoot(p,a);
 function draw(reduced=false){
  const scroll=scrollFrame(s);
  group.position.set(scroll.ox,0,scroll.oz);
  show(s,s.now,{scroll,reduced});
  return scroll;
 }
 function visit(i,j,x=0,z=0){
  a.i=i;a.j=j;p.x=319+x;p.y=-137+z;
  p.floor=scrollSample(a,p.x,p.y).floor;
  return draw();
 }
 return {a,p,s,group,visit,draw};
}
function leaves(group){
 const set=new Map();
 group.traverseVisible(mesh=>{
  if(!['ScrollLeaf','ScrollWriting'].includes(mesh.name))return;
  const {x,z}=mesh.parent.position;
  set.set([x/48,z/48].join(),mesh);
 });
 assert.equal(set.size,9);
 return set;
}
function surface(g){
 const map=clearanceMesh(),p=g.attributes.position,a=g.index.array;
 const at=i=>[p.getX(i),p.getY(i),p.getZ(i)];
 let area=0;
 for(let k=0;k<a.length;k+=3){
  const v=at(a[k]),b=at(a[k+1]),c=at(a[k+2]);
  const twice=(b[2]-v[2])*(c[0]-v[0])-(b[0]-v[0])*(c[2]-v[2]);
  assert.ok(twice>0);
  area+=twice/2;
  map.add([v,b,c]);
 }
 assert.ok(abs(area-48*48)<1e-6);
 return (x,z)=>max(...map.heights(x,z));
}
function seams(group,a){
 const set=leaves(group);
 let knots=0;
 const eq=(p,k,q,l)=>{
  const u=p.geometry.attributes,v=q.geometry.attributes;
  assert.equal(u.position.getY(k),v.position.getY(l));
  for(const channel of ['normal','color','scrollCurrent'])for(let i=0;i<3;i++){
   const n=u[channel].itemSize;
   assert.equal(u[channel].array[n*k+i],v[channel].array[n*l+i]);
  }
  knots++;
 };
 for(let i=a.i-1;i<=a.i+1;i++)for(let j=a.j-1;j<=a.j+1;j++){
  const m=set.get([i,j].join()),east=set.get([i+1,j].join()),south=set.get([i,j+1].join());
  assert.ok(m);
  for(let k=0;k<=48;k++){
   if(east)eq(m,49*k+48,east,49*k);
   if(south)eq(m,49*48+k,south,k);
  }
 }
 return knots;
}

test('half-metre steps across random page corners and instant reversals share geometry, wash and true support',t=>{
 const {a,p,s,group,visit,draw}=view();
 visit(0,0);
 const ids=new Set([...leaves(group).values()].map(m=>m.geometry));
 let n=281,knots=0,steps=0,error=0;
 const next=()=>((n=Math.imul(n,1664525)+1013904223>>>0)%299)-149;
 for(let k=0;k<14;k++){
  const dx=k&1?1:-1,dz=k&2?1:-1;
  visit(next(),next(),dx*21.75,dz*21.75);
  const start=unfolded(a,p);
  for(const way of [1,-1])for(let h=0;h<14;h++){
   const old=unfolded(a,p),i=a.i,j=a.j,d=.5*Math.SQRT1_2*way;
   assert.ok(abs(move(p,d*dx,d*dz)-.5)<1e-7);
   s.now+=.06;walkScroll(s);
   const frame=draw();
   assert.ok(abs(frame.x-old.x-d*dx)<1e-6&&abs(frame.z-old.z-d*dz)<1e-6);
   const m=leaves(group).get([a.i,a.j].join());
   assert.ok(ids.has(m.geometry));
   const x=p.x-319+24,z=p.y+137+24,u=x%1,v=z%1;
   const b=Math.floor(x)+49*Math.floor(z),y=k=>m.geometry.attributes.position.getY(k);
   const floor=y(b)*(1-max(u,v))+y(b+50)*min(u,v)+y(b+(u>v?1:49))*abs(u-v);
   error=max(error,abs(floor-p.floor-.005));steps++;
   if(a.i!==i||a.j!==j){
    assert.equal(abs(a.i-i)+abs(a.j-j),2);
    knots+=seams(group,a);
   }
  }
  const end=unfolded(a,p);
  assert.ok(hypot(end.x-start.x,end.z-start.z)<1e-6);
 }
 assert.ok(error<1e-6);
 assert.equal(knots,28*12*49);
 t.diagnostic(steps+' half steps, '+knots+' exact edge matches, peak error '+error.toExponential(2)+' m');
});

test('the nine leaves have no seam, navigation disc or invisible old coast in the valley',t=>{
 const {a,group,visit}=view();
 visit(0,0);
 const tiles=leaves(group);
 let probes=0,peaks=0,error=0;
 for(const [key,m] of tiles){
  const height=surface(m.geometry),[i,j]=key.split(',').map(Number);
  for(let x=-24;x<=24;x+=.5)for(let z=-24;z<=24;z+=.5){
   const h=height(x,z),floor=scrollAt(a,x+i*48,z+j*48).floor;
   error=max(error,abs(h-floor-.005));probes++;
  }
  const rock=m.parent.getObjectByName('ScrollEscarpment');
  if(!rock.visible)continue;
  const {attributes:{position:p},drawRange,index}=rock.geometry;
  for(let k=0;k<drawRange.count;k++){
   const n=index.getX(k);
   const q=scrollBed(a.seed,p.getX(n)+48*i,p.getZ(n)+48*j);
   assert.ok(q.clearance<=.00001);
   if(k%3===0)peaks++;
  }
 }
 assert.equal(group.getObjectByName('ScrollBindings'),undefined);
 assert.equal(group.getObjectByName('ScrollPleats'),undefined);
 assert.ok(!group.getObjectByName('ScrollInkDam').visible);
 assert.ok(error<1e-6&&peaks>3000);
 t.diagnostic(probes+' half-metre rays, '+peaks+' rock faces, peak error '+error.toExponential(2)+' m');
});

test('approaching the original quay prepares the real slots, and a reversal cannot overwrite the future arena',()=>{
 const light=lighting({info:{}},true),group=new Group(),original=new Group(),lamps=[{}];
 original.name='XuanGate';group.add(original);
 let calls=0;
 const batch=()=>{calls++;return deltaBatch();};
 const outside=mountSpringScroll({o:islands.Landscape,court:{group,lamps,draw(){}},batch,light});
 const s={id:'Landscape',seed:214,p:{x:316.106,y:-129.972},tide:{arc:{}},spring:false};
 outside.draw(s,0,{});
 assert.equal(calls,0);assert.ok(original.visible);
 s.spring=true;
 for(let k=0;k<16;k++)outside.draw(s,k/60,{});
 assert.equal(original.visible,false);
 assert.equal(group.getObjectByName('ScrollLeaf'),undefined);
 const built=calls;
 s.spring=false;outside.draw(s,1,{});
 assert.ok(original.visible&&!group.getObjectByName('SpringScroll').visible);
 assert.equal(outside.lamps,lamps);
 const valley=view(light,batch);
 valley.visit(0,0,0,8);
 assert.equal(calls,built);
 assert.equal(valley.group.getObjectByName('ScrollScreens').visible,false);
 assert.equal(seams(valley.group,valley.a),12*49);
 valley.visit(0,-1,0,20);
 assert.equal(valley.group.getObjectByName('ScrollWriting'),undefined);
 const leaf=leaves(valley.group).get('0,-1');
 const first=leaf.geometry.attributes.scrollCurrent.array.slice();
 valley.visit(3,2);
 assert.notDeepEqual(leaf.geometry.attributes.scrollCurrent.array,first);
 valley.visit(0,-1,0,18);
 for(let k=0;k<20;k++)valley.draw();
 const net=valley.group.getObjectByName('ScrollWriting');
 assert.ok(!net.visible&&leaf.visible);
 assert.deepEqual(net.geometry.attributes.scrollCurrent.array.slice(0,first.length),first);
 valley.s.fight={key:'undertowLandscape',strokes:[],timer:0};
 valley.draw();
 assert.equal(leaves(valley.group).get('0,-1'),net);
 assert.ok(!leaf.visible);
 assert.equal(calls,built);
});

test('the four cuts unfold in sequence, stay inside their own socket and settle immediately for reduced motion',t=>{
 const {group,s,draw,visit}=view();
 visit(0,-1);
 const mesh=group.getObjectByName('ScrollScreens'),p=mesh.geometry.attributes.position;
 const seats=islands.Landscape.props;
 const seat=Array.from({length:p.count},(_,j)=>seats.findIndex(([x,z,r])=>
  hypot(p.getX(j)-x,p.getZ(j)-z)<=r+.00001));
 const rest=p.array.slice();
 let poses=0,widest=0;
 const sample=()=>{
  const high=[0,0,0,0];
  for(let k=0;k<p.count;k++){
   const n=seat[k],[x,z,r]=seats[n],dx=p.getX(k)-x,dz=p.getZ(k)-z;
   widest=max(widest,(dx*dx+dz*dz)/(r*r));
   high[n]=max(high[n],p.getY(k));
  }
  assert.ok(widest<=1.00001);
  poses++;
  return high;
 };
 const base=sample();
 assert.ok(max(...base)<.76&&min(...base)>.38);
 const master={model:'Shanshui',hp:2000,x:319,y:-141,r:1.139,phase:1};
 s.enemies=[master];
 const b=s.fight={key:'undertowLandscape',timer:0,strokes:[]};
 let open;
 for(let i=0;i<=63;i++){
  b.timer=i/60;draw();open=sample();
  if(i===16)assert.ok(open[0]>base[0]+.22&&open[2]===base[2]);
 }
 assert.ok(open[0]>open[3]&&open[3]>open[2]&&open[2]>open[1]);
 const steady=p.array.slice();
 b.timer=.021;draw(true);assert.deepEqual(p.array,steady);
 master.phase=2;b.inkAt=1.2;
 for(let i=0;i<=75;i++){
  b.timer=b.inkAt+i/60;draw();sample();
 }
 const end=p.array.slice();
 b.timer=b.inkAt+.04;draw(true);assert.deepEqual(p.array,end);
 s.fight=null;s.enemies=[];draw();
 assert.deepEqual(p.array,rest);
 t.diagnostic(poses+' poses, '+p.count/3+' triangles, maximum socket radius used '+Math.sqrt(widest).toFixed(4));
});

test('the four hinges, the battle net and both kinds of dry margin respect the original collisions',()=>{
 const {group,s,a,visit,draw}=view();
 visit(0,-1);
 const coarse=leaves(group).get('0,-1'),screens=group.getObjectByName('ScrollScreens');
 const dam=group.getObjectByName('ScrollInkDam');
 const original=screens.geometry.attributes.position.array.slice();
 const master={model:'Shanshui',hp:2000,x:319,y:-141,r:1.139,phase:1};
 s.enemies=[master];
 const b=s.fight={key:'undertowLandscape',timer:2,inkAt:2,strokes:[]};
 draw();
 const writing=leaves(group).get('0,-1');
 assert.equal(writing.name,'ScrollWriting');
 assert.ok(dam.visible&&!coarse.visible);
 assert.equal(writing.material,coarse.material);
 assert.equal(seams(group,a),12*49);
 let horizontal=0,high=0;
 master.phase=2;
 for(const t of [0,.291,.626,.847,.995,1.25]){
  b.timer=2+t;
  draw();
  const p=screens.geometry.attributes.position.array;
  for(let j=0;j<p.length;j+=3){
   const x=p[j],z=p[j+2];
   assert.ok(areas.Landscape.walls.some(w=>hypot(x+319-w.x,z-137-w.y)<=w.r+.00001));
   horizontal=max(horizontal,hypot(x-original[j],z-original[j+2]));
   high=max(high,p[j+1]);
  }
 }
 assert.ok(horizontal>.15&&high>3.4);
 const mark={kind:'ink',shape:'lane',x:308.566,y:-137,brush:1,r:1.216,
  reach:20.868,margin:13.117,aperture:1.297,bridgeAt:6.8,bridgeW:1.326,
  a:0,spin:0,t:1.53,wind:1.373,life:2.814};
 b.strokes=[mark];draw();
 const g=writing.geometry,p=g.attributes.position,height=surface(g);
 let ink=0;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),z=p.getZ(j);
  if(abs(x)>20.8||abs(z)>16.7||abs(p.getY(j)-.005)<1e-6)continue;
  assert.ok(inkHit(mark,x+319-mark.x,z,0));ink++;
  assert.ok(hypot(x,z)>s.p.r&&hypot(x,z+4)>master.r);
 }
 assert.ok(ink>100);
 for(const [m,w] of [[mark.margin,mark.aperture],[mark.bridgeAt,mark.bridgeW]])
  for(let x=m-w;x<=m+w;x+=.07)for(let z=-2;z<=2;z+=.12)
   assert.ok(abs(height(x+mark.x-319,z)-.005)<1e-6);
 mark.paperSafe=true;draw();
 for(let j=0;j<p.count;j++)if(abs(p.getX(j))<20.8&&abs(p.getZ(j))<16.7)
  assert.ok(abs(p.getY(j)-.005)<1e-6);
 s.fight=null;s.enemies=[];
 draw(true);
 assert.equal(leaves(group).get('0,-1'),coarse);
 assert.ok(!dam.visible&&!writing.visible);
});
