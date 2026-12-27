import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Vector4} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {scrollSize,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';
import {scrollPerch,pageBuffer,surveyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {mountainPage} from '../src/game/ebb/spring-scroll-land-massif.js';
import {launchAt} from '../src/game/ebb/spring-scroll-launch.js';
import {mountScrollPaper} from '../src/game/ebb/spring-scroll-paper.js';
import {findPines,pineRun} from '../src/game/ebb/spring-scroll-paper-pines.js';

const seed=214;
const {hypot,min,sign,atan2}=Math;

// A contact uniform can remain correct even if a branch is accidentally
// moved. Check actual drawn twig edges against the incident rock faces,
// close to the chosen socket. Ignore tangency and distant canopy hits.
function entersLedge(pine,rock,root){
 const seat=new Vector3(root.x,root.y,root.z);
 const relative=(g,k)=>new Vector3().fromBufferAttribute(g.attributes.position,k).sub(seat);
 const edges=[],radius=.23*root.size,indices=pine.index.array;
 for(let i=0;i<pine.drawRange.count;i+=3){
  for(let j=0;j<3;j++){
   const a=relative(pine,indices[i+j]),b=relative(pine,indices[i+(j+1)%3]);
   if(Math.min(a.length(),b.length())<radius)edges.push([a,b]);
  }
 }
 const ids=rock.index.array,at=new Vector3(),area=new Vector3();
 for(let i=0;i<rock.drawRange.count;i+=3){
  const j=ids[i]===root.k?0:ids[i+1]===root.k?1:ids[i+2]===root.k?2:-1;
  if(j<0)continue;
  const b=relative(rock,ids[i+(j+1)%3]),c=relative(rock,ids[i+(j+2)%3]);
  const n=new Vector3().crossVectors(b,c);
  for(const [start,end] of edges){
   const d=start.dot(n),e=end.dot(n);
   if(d*e>=0)continue;
   at.lerpVectors(start,end,d/(d-e));
   if(at.length()>radius)continue;
   const s=area.crossVectors(b,at).dot(n),t=area.crossVectors(at,c).dot(n);
   if(s>0&&t>0&&s+t<n.lengthSq())return true;
  }
 }
 return false;
}

test('小松扎在实山肩上，离开栖石、爪印和折鹭展开的飞行面', t=>{
 const layer=mountainPage(null),g=layer.mesh.geometry,buf=pageBuffer();
 t.after(()=>g.dispose());
 let distance=Infinity,count=0;
 for(const [i,j] of [[2,0],[-2,0],[-5,3],[-3,-2],[-1,-4],[3,-2],[2**27,2]]){
  const ridge=scrollRidge(seed,i,j),dir=sign(ridge.ux);
  layer.print(surveyPage(buf,seed,i,j));
  const {position:p,normal:n,scrollCliff:c,uv}=g.attributes;
  const used=new Set(g.index.array.subarray(0,g.drawRange.count));
  const anchors=findPines(g,new Vector4(0,0,ridge.ux,ridge.uz));
  if(i===2&&j===0)assert.ok(anchors.length>=2);
  assert.ok(anchors.length<=3);
  const seat=scrollPerch(seed,i,j),yaw=atan2(dir*ridge.uz,dir*ridge.ux);
  for(const a of anchors){
   count++;
   assert.ok(used.has(a.k));
   assert.deepEqual([a.x,a.y,a.z],[p.getX(a.k),p.getY(a.k),p.getZ(a.k)]);
   assert.ok(n.getY(a.k)>=.2&&uv.getY(a.k)>=1.29,'tree on a shelf above the high water');
   assert.ok(c.getX(a.k)*dir>8&&c.getY(a.k)*dir>4.8);
   for(let frame=0;frame<=456;frame+=3){
    const fly=launchAt(yaw,frame/120);
    // In local page metres, compare against the entire moving axis,
    // including the first lift when the heron is closest to the ledge.
    distance=min(distance,hypot(a.x+i*scrollSize-seat.x-fly.x,a.z+j*scrollSize-seat.z-fly.z));
   }
  }
 }
 assert.ok(count>=6&&distance>4.55);
 t.diagnostic(count+' roots, minimum horizontal distance to flight axis '+distance.toFixed(3)+' m');
});

test('近山小松只用一批，翻页和收翼不重长，减动静止，地图与作战收起',t=>{
 const group=new Group(),tile=new Group(),light=lighting({info:{}},true);
 const art=mountScrollPaper({group,light,sample:()=>0});
 const top=mountainPage(art.stone),buf=pageBuffer();
 tile.name='ScrollPage';tile.position.x=2*scrollSize;group.add(tile);tile.add(top.mesh);
 top.print(surveyPage(buf,seed,2,0));
 t.after(()=>{group.traverse(m=>m.geometry?.dispose());art.material.dispose();light.dispose();});
 const r=scrollRidge(seed,2,0),x=r.x,z=r.z;
 const pass={...r,sides:0,halfAt:-100,openAt:-100,side:0,tracks:[],progress:0,back:0};
 const scene={i:2,j:0,x,z,seed,entry:0,state:{seed},sign:-100,marks:0,trail:[],nodes:[],pass};
 function draw(settings={},flags={}){
  const q={...scene,...settings,oz:-137,ox:319-(settings.i??scene.i)*scrollSize};
  art.draw({spring:true,tide:{arc:{}},p:{x:q.x+q.ox,y:q.z+q.oz,floor:0},now:34},34,{scroll:q,...flags});
  return group.getObjectByName('ScrollShoulderPines');
 }
 const pine=draw();
 const u=art.stone.uniforms;
 assert.equal(u.rockThicket.value,pine?.material.uniforms.amount.value);
 const rootMarks=u.rockShoots.value;
 const {position:pos,scrollCliff:cliff}=top.mesh.geometry.attributes;
 const roots=findPines(top.mesh.geometry,u.faultAxis.value);
 for(const [n,a] of roots.entries()){
  assert.ok(entersLedge(pine.geometry,top.mesh.geometry,a),'buried roots must intersect the printed ledge');
  const offset=n*4;
  assert.equal(rootMarks[offset],sign(r.ux)*cliff.getX(a.k));
  assert.equal(rootMarks[offset+1],sign(r.ux)*cliff.getY(a.k));
  assert.equal(rootMarks[offset+2],pos.getY(a.k));
  assert.equal(rootMarks[offset+3],Math.fround(a.size));
 }
 const woods=pineRun(top.mesh.geometry,u.faultAxis.value,roots);
 assert.ok(woods.length>2&&woods.length<=8);
 for(const tree of woods){
  assert.ok(entersLedge(pine.geometry,top.mesh.geometry,tree),'the entire run must grip the rock');
  assert.ok(tree.u>=7.86&&tree.v>=4.86);
 }
 assert.ok(Math.max(...woods.map(t=>t.y))-Math.min(...woods.map(t=>t.y))>1.65);
 assert.ok(Math.max(...woods.map(t=>t.size))>1.73*min(...woods.map(t=>t.size)));
 assert.deepEqual(pineRun(top.mesh.geometry,u.faultAxis.value,roots.slice(0,1)),[]);
 if(roots.length===3){
  const [,b,c]=roots;
  assert.ok(hypot(b.x-c.x,b.y-c.y,b.z-c.z)<=1.18,'the low sprays should form a clump');
 }
 assert.ok(pine?.visible&&pine.material.uniforms.amount.value>.96);
 const g=pine.geometry,{position,colour}=g.attributes;
 const order=g.index.array.subarray(0,g.drawRange.count);
 assert.ok(order.length>0&&order.length<=7200&&order.length%3===0);
 const ids=new Set(order),version=position.version;
 let inner=Infinity,across=Infinity;
 for(const k of ids){
  assert.ok(k<position.count&&k<colour.count);
  const a=position.getX(k)+pine.position.x-x,b=position.getZ(k)+pine.position.z-z;
  inner=min(inner,sign(r.ux)*(r.ux*a+r.uz*b));
  across=min(across,sign(r.ux)*(r.nx*a+r.nz*b));
  assert.ok(Number.isFinite(position.getY(k)+colour.getX(k)+colour.getY(k)+colour.getZ(k)));
 }
 assert.ok(inner>7&&across>4.55);
 for(const sides of [0,1,2,3]){
  assert.equal(draw({i:3,pass:{...pass,sides}},{reduced:true}),pine);
  assert.ok(pine.visible);
  assert.equal(u.rockShoots.value,rootMarks);
 }
 for(const flags of [{atlas:true},{wardrobe:true}]){
  assert.ok(!draw({},flags).visible);
  assert.equal(u.rockThicket.value,0,'no painted root after hiding the branch');
 }
 for(const q of [{combat:true},{x:x-32},{pass:null,preview:null}])assert.ok(!draw(q).visible);
 assert.ok(draw({pass:null,preview:{x,z}}).visible);
 // From the southern bank the opposite slope is 28 m from the lens.
 // It must retain a few dark trees and its own receding blue tone.
 assert.ok(draw({x:x-5,z:z+20.7,pass:null,preview:{x,z}}).visible);
 assert.ok(pine.material.uniforms.air.value>.36);
 assert.equal(position.version,version);
 assert.equal(u.rockThicket.value,pine.material.uniforms.amount.value);
 assert.equal(group.children.filter(o=>o.name===pine.name).length,1);
 assert.equal(pine.position.x,tile.position.x);
 top.print(surveyPage(buf,seed,2,0));
 draw();assert.equal(position.version,version+1);
 top.mesh.visible=false;assert.ok(!draw().visible);
 let disposed=0;
 for(const m of [pine.geometry,pine.material])m.addEventListener('dispose',()=>disposed++);
 art.stone.dispose();assert.equal(disposed,2);assert.equal(pine.parent,null);
 t.diagnostic(ids.size+' vertices, '+order.length/3+' triangles, nearest U '+inner.toFixed(2)+' m');
});
