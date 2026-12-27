import test from 'node:test';
import assert from 'node:assert/strict';
import {move} from '../src/game/land.js';
import {useScrollFoot} from '../src/game/ebb/spring-scroll-foot.js';
import {distantHeron,passFrame} from '../src/game/ebb/spring-scroll-pass.js';
import {unfolded,walkScroll,inWindow} from '../src/game/ebb/spring-scroll-space.js';
import {scrollAt,scrollBed,scrollRidge,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {upliftField} from '../src/game/ebb/spring-scroll-uplands.js';

const pages=[[2,0],[-2,0],[-2,5],[1,-6],[-5,3],[2,5],[-2,6]];
const {abs,floor,max}=Math;
const page=x=>floor(x/scrollSize+.5);

test('both sides of each solid ridge have an uphill path across leaf seams and back',t=>{
 // Local n offsets at the foot (u = 0..24) and on the far shoulder
 // (u = 45.95). Start on a feather, walk around each mountain in turn,
 // then retrace the same route. The old axial line ran under both cliffs.
 const routes=[
  [[4,4],[-4,0]], [[4,0],[-4,0]], [[4,0],[-4,5]], [[3,0],[-3,-3]],
  [[-13,0],[-4,0]], [[-14,0],[-5,-9]], [[4,4],[-3,0]],
 ];
 let steps=0,highest=0,east=0,worst=0,seams=0;
 for(const [id,[i,j]] of pages.entries())for(const dir of [-1,1]){
  const g=scrollRidge(214,i,j),[bank,exit]=routes[id][dir<0?0:1];
  const point=(u,v)=>({x:g.x+dir*g.ux*u+g.nx*v,z:g.z+dir*g.uz*u+g.nz*v});
  const start=point(0,Math.sign(bank)*(g.r+1.65)),{x,z}=start;
  const a={inside:true,i:page(x),j:page(z),seed:214,entry:0,marks:0,signed:false,home:''};
  const p={...inWindow(a,start),floor:scrollAt(a,x,z).floor,r:.377,bridge:'ew'};
  const s={p,id:'Landscape',spring:true,now:0,done:{},shots:[],fx:[],fields:[],tide:{arc:{scroll:a},trail:[]}};
  useScrollFoot(p,a);
  const toe=point(0,bank),side=point(24,bank);
  let prev=start;
  for(const next of [toe,side,point(45.95,exit),side,toe,start]){
   const count=Math.ceil(Math.hypot(next.x-prev.x,next.z-prev.z)/.12);
   const dx=(next.x-prev.x)/count,dz=(next.z-prev.z)/count,step=Math.hypot(dx,dz);
   for(let k=1;k<=count;k++){
    const previous=p.floor,from=a.i,row=a.j;
    const dist=move(p,dx,dz);
    assert.ok(abs(dist-step)<1e-7,'blocked on '+[i,j,dir,k]);
    s.now+=step/9.06;walkScroll(s);
    if(from!==a.i||row!==a.j)seams++;
    const at=unfolded(a,p);
    assert.ok(abs(at.x-prev.x-k*dx)<1e-8&&abs(at.z-prev.z-k*dz)<1e-8);
    assert.ok(abs(scrollAt(a,at.x,at.z).floor-p.floor)<1e-7);
    worst=max(worst,abs(previous-p.floor));
    highest=max(highest,p.floor);
    if(i===2&&j===0)east=max(east,p.floor);
    steps++;
   }
   prev=next;
  }
  assert.ok(abs(p.floor-scrollAt(a,x,z).floor)<1e-7);
 }
 assert.ok(worst<.088&&highest>3.5&&east>3&&seams>=14,[worst,highest,east,seams].join(', '));
 t.diagnostic(steps+' steps, '+seams+' seams, highest shoulder '+highest.toFixed(3)+' m, largest step '+worst.toFixed(4)+' m');
});

test('the fold is fixed to the sheet, preserves its shore and never raises the return tracks',()=>{
 const sample=upliftField(scrollSize,scrollRidge);
 const values=[];
 for(const [i,j] of pages){
  const g=scrollRidge(214,i,j);
  for(const sign of [-1,1])for(let t=0;t<=45;t+=.5){
   const x=g.x+sign*t*g.ux,z=g.z+sign*t*g.uz;
   const k=sample(214,x,z,page(x),page(z),-30);
   if(t<=g.length/2+g.r+1.7)assert.equal(k,0);
   assert.equal(sample(214,x,z,page(x),page(z),2),0);
   const closed=scrollAt({seed:214},x,z);
   const opened=scrollAt({seed:214,pass:{i,j,sides:3}},x,z);
   assert.equal(opened.floor,closed.floor);
   values.push([x,z,k,closed.floor]);
  }
 }
 // Evict all folded pages and sample in reverse, also after a different seed.
 for(let i=32;i<40;i++)for(let j=-8;j<0;j++){
  sample(511,48*i,48*j,i,j,-30);
  scrollBed(511,48*i,48*j);
 }
 for(const [x,z,k,h] of values.reverse()){
  assert.equal(sample(214,x,z,page(x),page(z),-30),k);
  assert.equal(scrollAt({seed:214},x,z).floor,h);
 }
});

test('seeing the resting heron from the far bank never claims the visit or plays the puzzle',()=>{
 const g=scrollRidge(214,2,0),s={now:122.8},r={};
 const a={seed:214,i:2,j:0,marks:0,inside:true};
 function at(d){
  const x=g.x,z=g.z+d;
  a.i=page(x);a.j=page(z);
  const active=passFrame(s,a,r,x,z);
  return {active,view:active||distantHeron(s,a,r,x,z)};
 }
 // The next page may also have a roost, but not this one.
 assert.notEqual(at(28.1).view?.x,g.x);
 const from=at(21.296);
 assert.equal(from.active,null);
 assert.equal(from.view.bird.visible,true);
 assert.equal(a.pass,undefined);
 assert.equal(r.gate,null);
 const edge=at(19.01),next=at(18.99);
 assert.equal(edge.active,null);
 assert.ok(next.active&&!next.active.appeared);
 assert.deepEqual(edge.view.bird,next.view.bird);
 assert.deepEqual(at(22).view.bird,from.view.bird);
 assert.equal(a.pass,undefined);
 assert.equal(a.marks,0);
 for(const key of ['cut','death','fight']){
  s[key]=true;assert.equal(at(21).view,null);delete s[key];
 }
 a.pass={i:-2,j:0,sides:1};
 assert.equal(at(18).view,null);
});
