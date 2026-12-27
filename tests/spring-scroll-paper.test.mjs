import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {scrollAt,scrollBed} from '../src/game/ebb/spring-scroll-terrain.js';
import {pageBuffer,paperPage,surveyPage,writingPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {islands} from '../src/game/ebb/delta.js';
import {scrollNodes} from '../src/game/ebb/spring-scroll-chapter.js';
import {scrollRidgeGLSL,scrollSkyPhases} from '../src/game/ebb/spring-scroll-sky-ink.js';
import {mountScrollPaper} from '../src/game/ebb/spring-scroll-paper.js';

function fixture(){
 const group=new Group(),light=lighting({info:{}},true);
 const state={entry:0,i:0,j:0,seed:214,home:'archive',inside:true,marks:0,signed:false};
 let samples=0;
 const sample=(x,z)=>{samples++;return scrollAt(state,x,z).floor+.005;};
 const s={now:6,p:{x:319,y:-129,speed:6.614},enemies:[],tide:{arc:{}}};
 const q={state,...state,trail:[],ask:-100,sign:-100,won:false,combat:false};
 const set=mountScrollPaper({group,light,sample});
 const print=group.getObjectByName('ScrollPawTrail');
 function draw(x,z,marks=0,flags={}){
  Object.assign(state,{i:Math.floor((x+24)/48),j:Math.floor((z+24)/48),marks});
  Object.assign(q,{...state,x,z,ox:319-state.i*48,oz:-137-state.j*48,nodes:scrollNodes(state,x,z)});
  group.position.set(q.ox,0,q.oz);
  s.p.x=x+q.ox;s.p.y=z+q.oz;
  set.draw(s,s.now,{...flags,scroll:q});
 }
 return {group,light,state,s,q,set,print,draw,samples:()=>samples,uniforms:set.material.uniforms};
}

function marks(mesh){
 const g=mesh.geometry,{position,sole,born}=g.attributes;
 return Array.from({length:g.drawRange.count/6},(_,j)=>{
  const k=4*j;
  return {x:(position.getX(k)+position.getX(k+2))*.5,
   z:(position.getZ(k)+position.getZ(k+2))*.5,
   dx:position.getX(k+3)-position.getX(k),
   dz:position.getZ(k+3)-position.getZ(k),
   child:sole.getW(k)>1.5,water:sole.getZ(k),t:born.getX(k)};
 });
}

test('the page changes its render origin without moving or reallocating the tracked ink',t=>{
 const {group,q,s,print,draw,uniforms:u,samples}=fixture();
 const {geometry:g}=print,arrays=g.attributes;
 assert.equal(print.layers.mask,1<<paintOnlyLayer);
 assert.equal(print.material.depthWrite,false);
 q.trail=Array.from({length:256},(_,j)=>({x:23.9+(j-255)*.65,z:96,t:j*.13}));
 s.now=34;
 draw(23.93,96,31);
 const v=arrays.position.version,reads=samples(),before=marks(print);
 assert.ok(before.length>15&&before.length<=36);
 assert.ok(reads<=144);
 draw(24.06,96,31);
 assert.equal(q.i,1);
 assert.ok(Math.hypot(s.p.x-u.paperGrid.value.x-q.x,s.p.y-u.paperGrid.value.y-q.z)<1e-10);
 assert.equal(arrays.position.version,v);
 assert.equal(reads,samples());
 assert.deepEqual(marks(print),before);
 q.trail.shift();
 q.trail.push({x:24.55,z:96,t:34});
 draw(24.6,96,31);
 assert.deepEqual(marks(print)[1],before[0],'trimming history must not reverse the feet');
 const bytes=g.index.array.byteLength+Object.values(arrays).reduce((n,a)=>n+a.array.byteLength,0);
 assert.ok(bytes<=5200);
 for(const x of [10000,-10000,48,-48,23.8]){
  q.trail=[{x:x-.65,z:96,t:35},{x,z:96,t:36}];
  draw(x,96,31);
  assert.equal(group.children.length,1);
  assert.equal(arrays.position,print.geometry.attributes.position);
  assert.ok(Math.abs(marks(print)[0].x-x)<.002);
 }
 t.diagnostic(bytes+' bytes, '+before.length+' prints, zero uploads at the fold');
});

test('the backwards trail leads east, then real wet prints admit smaller companions at the ford',()=>{
 const {q,print,draw,state,uniforms:u}=fixture();
 draw(1,-10);
 const child=marks(print);
 assert.ok(child.length>=7&&child.every(m=>m.child&&m.dx<0&&m.dz>0));
 assert.ok(child.at(-1).x>child[0].x+4);
 q.trail=Array.from({length:26},(_,j)=>({x:16.65+.65*j,z:-12,t:.11*j}));
 draw(33,-12,15);
 assert.ok(marks(print).some(m=>m.water>.7));
 assert.ok(!marks(print).some(m=>m.child));
 assert.ok(u.paperSeal.value.z<.5);
 draw(33,-12,31);
 const trail=marks(print),pairs=trail.filter(m=>m.child);
 assert.ok(pairs.length>1&&pairs.length<10);
 assert.ok(pairs.every(m=>m.water>.7&&Math.abs(m.x-28)<3.4));
 assert.equal(u.paperSeal.value.z,1);
 const {position}=print.geometry.attributes;
 for(let i=0;i<4*trail.length;i++){
  const p=scrollAt(state,position.getX(i),position.getZ(i));
  assert.ok(Math.abs(position.getY(i)-p.floor-.029)<.00002);
 }
 q.trail=[];
 draw(33,-12,31);
 assert.equal(print.visible,false,'history does not invent a new step');
 assert.equal(u.paperSeal.value.z,1,'the ford still remembers the crossing');
});

test('the page and stone follow the sky, preserve combat contrast and distinguish the two boats',()=>{
 const {s,state,q,print,draw,light,set,uniforms:u}=fixture();
 const common=light.material();
 for(const m of [set.material,set.stone]){
  const shader={fragmentShader:m.fragmentShader};
  m.onBeforeCompile(shader);
  assert.ok(shader.fragmentShader.includes(scrollRidgeGLSL));
  assert.notEqual(m.uniforms.gardenSun,common.uniforms.gardenSun);
  assert.equal(m.uniforms.printGain.value,0);
  assert.equal(m.uniforms.paperSky.value,u.paperSky.value);
 }
 for(const z of [8,0,-6,-20,-48]){
  draw(0,z);
  const {echo,rise,dawn}=scrollSkyPhases(q,s.now,false);
  assert.deepEqual(u.paperSky.value.toArray(),[echo,rise,dawn,0]);
 }
 q.trail=[{x:0,z:-47,t:3},{x:0,z:-47.67,t:4}];
 q.combat=true;
 s.enemies=[{model:'Shanshui',hp:43,x:320,y:-138}];
 draw(0,-48);
 assert.equal(print.visible,false);
 assert.equal(u.paperSky.value.w,1);
 assert.equal(u.paperStep.value.y,0);
 assert.equal(u.scrollCast.value.z,320);
 q.combat=false;q.won=true;q.sign=10;
 s.now=11.15;
 draw(0,-48);
 assert.equal(u.paperSeal.value.y,0);
 assert.equal(print.visible,false);
 state.signed=true;s.now=11.16;
 draw(0,-48);
 assert.equal(u.paperSeal.value.y,1);
 assert.ok(u.paperSeal.value.x>0&&u.paperSeal.value.x<.2);
 assert.equal(u.paperStep.value.z,0);
 draw(0,-48,0,{reduced:true});
 assert.equal(u.paperSeal.value.x,32);
 assert.equal(u.paperStep.value.y,0);
 s.now=13;s.tide.arc.inkFerry=true;
 draw(0,-48);
 assert.equal(u.paperStep.value.z,1);
 assert.equal(print.visible,true);
 draw(0,-48,0,{atlas:true});
 assert.equal(print.visible,false);
 assert.deepEqual(u.scrollCast.value.toArray(),[-900,-900,-900,-900]);
 set.draw(s,s.now,{scroll:null});
 assert.equal(print.visible,false);
});

test('the signed shoreline follows the same wet and dry crossing over the page seam',t=>{
 const {state,set:{material,stone}}=fixture();
 assert.match(material.vertexShader,/paperFlow = scrollCurrent;/);
 assert.match(material.fragmentShader,/water=mix\(smoothstep\(-\.36,\.39,depth\),damp,\.131\)/);
 assert.ok(!stone.vertexShader.includes('scrollCurrent'));
 const page=(i,j)=>{
  const p=paperPage(material);
  p.print(surveyPage(pageBuffer(),state.seed,i,j));
  return p.mesh;
 };
 const left=page(0,0),right=page(1,0),master=page(0,-1);
 const current=m=>m.geometry.attributes.scrollCurrent;
 const duel=writingPage(islands.Landscape,master,state.seed).mesh;
 for(const m of [left,right,master,duel]){
  assert.equal(current(m).count,m.geometry.attributes.position.count);
  assert.ok(current(m).array.every(Number.isFinite));
 }
 for(let k=0;k<49;k++)for(let n=0;n<3;n++){
  assert.equal(current(left).array[3*(49*k+48)+n],current(right).array[3*49*k+n]);
  assert.equal(current(left).array[3*k+n],current(duel).array[3*(49*48+k)+n]);
 }
 // B to C across the actual triangle split. Compare interpolated ink
 // to the continuous wet/dry tests, including the sub-metre approach.
 let peak=0,wet=0,dryAfter=0;
 for(let j=0;j<=1000;j++){
  const x=17.5+15.5*j/1000,z=-7.2-7*j/1000;
  const m=x<24?left:right;
  const u=x-Math.floor(x),v=z-Math.floor(z);
  const a=Math.floor(x)+(x<24?24:-24)+49*(Math.floor(z)+24);
  const lerp=f=>f(a)*(1-Math.max(u,v))+f(a+50)*Math.min(u,v)+f(a+(u>v?1:49))*Math.abs(u-v);
  const d=lerp(k=>current(m).getZ(k)),g=lerp(k=>m.geometry.attributes.color.getY(k));
  const h=Math.max(0,Math.min(1,(d+.36)/.75));
  const colour=.869*h*h*(3-2*h)+.131*g;
  const bed=scrollBed(state.seed,x,z);
  peak=Math.max(peak,Math.abs(bed.water-colour));
  if(bed.water>=.47){assert.ok(colour>.22);wet++;}
  if(bed.water<=.22&&wet){assert.ok(colour<.47);dryAfter++;}
 }
 assert.ok(peak<.092&&wet>100&&dryAfter>100);
 t.diagnostic('1,001 shore samples, maximum wetness error '+peak.toFixed(4));
});

test('the first glimpse of the waiting branch stays on the east lip, not the centre of the river',()=>{
 for(let seed=0;seed<1024;seed++){
  const under=scrollBed(seed,3.68,3);
  assert.ok(under.depth<=0&&under.depth>-.25&&under.clearance>.42);
  assert.ok(scrollBed(seed,3,3).water>=.47);
  assert.ok(scrollBed(seed,4.4,3).water<=.22);
 }
});
