import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {orchardTide} from '../src/game/ebb/spring-orchard-tide.js';

function bed(){
 const root=new Group(),ink=orchardTide(root);
 const e={x:2,y:-1,age:3,phase:1,id:68};
 const s={p:{x:.6,y:.2},fight:{strokes:[]}};
 const mesh=root.getObjectByName('SpringWaterPetals');
 const render=(quality=2,still=false,weapon=null)=>{
   ink.render(s,e,weapon,{phi:.57},quality,still);
   const g=mesh.geometry,n=g.drawRange.count;
   const vertices=g.index.array.subarray(0,n);
   let size=0;
   for(const i of vertices)size=Math.max(size,i+1);
   assert.equal(root.children.length,1);
   assert.equal(n%6,0);
   assert.equal(mesh.visible,n>0);
   assert.ok(size<=(still?1700:[4140,8830,13920][quality]));
   const p=g.attributes.position.array.slice(0,size*3);
   assert.ok(p.every(Number.isFinite));
   assert.ok(g.attributes.wet.array.subarray(0,size*4).every(Number.isFinite));
   return p;
 };
 return {ink,mesh,e,s,render};
}
const bud=(t,more={})=>({kind:'bud',x:2,y:1,id:8,t,owner:68,r:1.4,wind:.74,life:1.54,...more});
const height=p=>Math.max(...p.filter((_,i)=>i%3===1));

test('映花庭两岸水花与花影复用一份深度网格，回退、取消和重来不留残影',()=>{
 const {s,render,mesh,ink}=bed();
 assert.equal(mesh.material.depthTest,true);
 assert.equal(mesh.material.depthWrite,false);
 const z=bud(.49);
 s.fight.strokes=[z,bud(.3,{x:-.7})];
 const before=render();
 assert.ok(height(before)>.55);
 z.t=.82;
 assert.ok(height(render())>height(before)+.35);
 z.t=.49;
 assert.deepEqual(render(),before);
 s.fight.strokes=[bud(.39,{cut:true}),bud(.38,{hit:true}),bud(2),bud(.2,{owner:66}),bud(.3,{veiled:.31})];
 assert.equal(render().length,0);
 s.fight.strokes=[z];render();ink.hide();
 assert.equal(mesh.geometry.drawRange.count,0);
 assert.equal(mesh.visible,false);
});

test('播种从杖尖生发，招式被反制时撤去，低动不做循环绕转',()=>{
 const {e,render}=bed();
 const a=e.attack={id:'sow',wind:.7,left:.32,stage:'wind'};
 const weapon={tip:{x:1.5,y:-1.7,h:2.1}};
 assert.equal(render().length,0);
 const f=render(2,false,weapon),quiet=render(0,true,weapon);
 assert.ok(f.length>quiet.length&&quiet.length>0);
 assert.ok(Math.abs(f[0]-1.5)<1e-5&&Math.abs(f[1]-2.1)<1e-5&&Math.abs(f[2]+1.7)<1e-5);
 a.left=.096;
 assert.notDeepEqual(f,render(2,false,weapon));
 assert.deepEqual(quiet,render(0,true,weapon));
 a.contact=true;
 assert.equal(render(2,false,weapon).length,0);
});

test('浮瓣起落给中心安全区留白，水面轮廓与飞溅在同一招式时钟上',()=>{
 const {s,render}=bed();
 const z=bud(.55,{kind:'flower',x:0,y:0,hole:2.61,r:9.72,a:.2,spin:1.04,lobes:6,life:1.45});
 s.fight.strokes=[z];
 for(const q of [0,1,2]){
   for(const age of [.01,.54,.681,.74,.822,.89,1.04,1.419]){
     z.t=age;
     const p=render(q);
     assert.ok(p.length);
     for(let i=0;i<p.length;i+=3)assert.ok(Math.hypot(p[i],p[i+2])>=z.hole-.001);
   }
 }
});

test('越池后源点与落点独立衰减，命中停时不累积，减动只保留落处',()=>{
 const {e,s,render}=bed();
 Object.assign(e,{phase:2,depart:{x:-7,y:0},land:{x:6,y:1},leap:1.25,phaseTime:.59,petalfall:e.age+.59});
 s.fight.strokes=[bud(.55)];
 const front=render();
 assert.ok(height(front)>1.53);
 const still=render(0,true);
 for(let i=0;i<still.length;i+=3)assert.ok(Math.hypot(still[i]-6,still[i+2]-1)<1.2);
 assert.deepEqual(render(),front);
 s.fight.strokes=[];
 e.age=e.petalfall+.14;e.phaseTime=0;
 assert.equal(render(0,true).length,0);
 const land=render();
 assert.ok(land.length&&height(land)>.47);
 assert.deepEqual(render(),land);
 e.age=e.petalfall+.98;
 assert.equal(render().length,0);
});
