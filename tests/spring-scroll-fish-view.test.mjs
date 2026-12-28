import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {layout,applyLayout,primary} from '../src/game/layout.js';
import {checkpoint} from '../src/game/tide/record.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {nearby} from '../src/game/libretto.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {scrollAt} from '../src/game/ebb/spring-scroll-terrain.js';
import {doorway,scrollFrame} from '../src/game/ebb/spring-scroll-space.js';
import {mountScrollFish} from '../src/game/ebb/spring-scroll-fish-view.js';
import {fishHint} from '../src/game/ebb/spring-scroll-fish-hint.js';

const ferry=JSON.parse(readFileSync(new URL('./fixtures/landscape-61-entry.json',import.meta.url),'utf8')).state;
function visit(t){
 const j=visitGarden(ferry.seed,{},{spring:true});
 j.data=checkpoint({...ferry,spring:true,cut:null,p:{...ferry.p,...doorway}});
 j.resume();j.step();
 const {s}=j,group=new Group(),draw=mountScrollFish({group});
 const get=name=>group.getObjectByName(name);
 const tick=(n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
 const rush=()=>{j.press('dash');tick(20,{x:Math.SQRT1_2,y:-Math.SQRT1_2});};
 const block=()=>{j.press('guard');j.step({guard:true});};
 const hint=opts=>fishHint(s,opts,nearby(s));
 t.after(()=>group.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}}));
 function frame(opts={}){
  const q=scrollFrame(s,!!opts.reduced);
  if(q)group.position.set(q.ox,0,q.oz);
  draw(s,s.now,{scroll:q,...opts});
  group.updateMatrixWorld(true);
  return q;
 }
 frame();assert.equal(group.children.length,0);
 j.press('interact');
 return {s,j,group,get,tick,rush,block,hint,frame};
}

test('the shoal is lazy, lies on the actual wet bank and never draws over a map, sign or fight',t=>{
 const {s,get,frame,hint,tick,group}=visit(t);
 frame({atlas:true});assert.equal(group.children.length,0);
 const q=frame(),set=get('WhiteFerryShoal'),fish=get('ScrollJadeFish'),drop=get('ScrollFishPearl');
 assert.equal(set.children.length,3);
 for(const mesh of set.children)assert.ok(mesh.layers.isEnabled(paintOnlyLayer)&&mesh.material.depthTest);
 assert.equal(drop.visible,false);
 assert.ok(fish.geometry.index.count<750*3);
 const u=fish.material.uniforms;
 const [lead,left,right]=u.body.value;
 assert.ok(Math.min(Math.abs(lead.x-left.x),Math.abs(lead.x-right.x))>.46);
 for(const {x,y,z,w} of u.body.value){
  const bed=scrollAt(q.state,x,z);
  assert.ok(bed.water>.47);
  assert.ok(Math.abs(y-bed.floor-.075*w)<1e-6);
 }
 for(const opts of [{atlas:true},{wardrobe:true},{scroll:{...q,signing:true}},{scroll:{...q,combat:true}}]){
  frame(opts);assert.equal(set.visible,false);
 }
 assert.equal(fishHint({...s,fight:{}}),null);
 assert.equal(fishHint(s,{}, {id:'reverse'}),null);
 tick(270,{y:-1});assert.equal(frame().fish,null);
 assert.equal(set.visible,false);assert.equal(group.children.length,1);assert.equal(hint(),null);
});

test('the gold catch is framed at the paw only on accepted ticks; rebound gives the leading gill the light',t=>{
 const {s,get,rush,tick,frame,block,hint}=visit(t);
 const binding=layout;
 t.after(()=>applyLayout(binding));
 assert.ok(applyLayout({...binding,'guard.0.0':binding['guard.0.1'],'guard.0.1':binding['guard.0.0']}));
 assert.ok(hint().includes(primary('guard')));
 rush();tick(47);
 assert.equal(frame().fish.phase,'leap');
 const drop=get('ScrollFishPearl'),pearl=drop.material.uniforms.pearl.value;
 assert.ok(drop.visible&&pearl.x===0&&pearl.y===0);
 assert.match(hint(),/等水珠/);
 tick(1);
 const q=frame(),p=s.p,site=drop.position.clone();
 assert.equal(q.fish.phase,'catch');assert.ok(pearl.x===1&&pearl.y===1&&pearl.z>.96);
 assert.ok(hint().startsWith(primary('guard'))&&hint({pad:true}).startsWith(primary('guard',true)));
 assert.ok(Math.abs(site.x-q.x-.84*Math.cos(p.a))<1e-6&&Math.abs(site.z-q.z-.84*Math.sin(p.a))<1e-6);
 assert.ok(site.y-p.floor>.76&&site.y-p.floor<.9);
 for(const reduced of [false,true]){
  frame({reduced});
  assert.deepEqual(drop.position,site);
  for(const aspect of [16/9,21/9]){
   const f=scrollLook(q,p,s.now,aspect,reduced);
   f.h=f.w/aspect;
   const c=new OrthographicCamera(-f.w/2,f.w/2,f.h/2,-f.h/2,.1,240);
   c.rotation.order='YXZ';c.rotation.set(-f.phi,f.theta,0);
   c.position.set(f.x,f.y,f.z).addScaledVector(c.getWorldDirection(new Vector3()),-32);
   c.updateMatrixWorld();springLens(c,f);
   const seen=drop.getWorldPosition(new Vector3()).project(c);
   assert.ok(Math.abs(seen.x)<.8&&Math.abs(seen.y)<.67&&Math.abs(seen.z)<1);
  }
 }
 tick(15);block();
 assert.equal(frame().fish.phase,'follow');
 assert.deepEqual(drop.position,site);assert.equal(pearl.y,0);
 tick(55);frame();
 const uniforms=get('ScrollJadeFish').material.uniforms,lead=uniforms.body.value[0];
 assert.ok(Math.hypot(drop.position.x-lead.x,drop.position.z-lead.z)<.08);
 tick(16);frame();assert.ok(!drop.visible&&uniforms.reply.value.x>.95);
 assert.match(hint(),/跟上/);
});

test('both early and late splashes stay at the spill, permit a retry, and never become a catch',t=>{
 for(const early of [true,false]){
  const {rush,tick,get,frame,block,hint}=visit(t);
  rush();tick(early?15:91);
  if(early)block();
  assert.equal(frame().fish.phase,'miss');
  const d=get('ScrollFishPearl'),mark=d.position.clone();
  assert.match(hint(),early?/挡早了/:/水珠落了/);
  tick(20,{x:-1});frame();
  assert.ok(d.visible&&!d.material.uniforms.pearl.value.x);
  assert.equal(d.position.x,mark.x);assert.equal(d.position.z,mark.z);
  assert.ok(d.position.y<mark.y);
  tick(130);assert.equal(frame().fish.phase,'idle');assert.equal(d.visible,false);
  assert.match(hint(),/闪过青鱼/);
 }
});

test('listening takes the objective line, and following across a page never snaps back to the first pool',t=>{
 const {s,j,rush,tick,get,frame,block,hint}=visit(t);
 rush();tick(63);j.press('springSight');
 assert.equal(hint(),null);
 block();assert.equal(frame().fish.phase,'follow');
 const fish=get('ScrollJadeFish').material.uniforms;
 let crossed=false;
 for(let i=1;i<=539;i++){
  tick(1,{x:1});if(i%9&&i<514)continue;
  const q=frame({reduced:true});
  crossed||=q.i===1;
  if(i>=160){
   for(const v of fish.body.value){
    assert.ok(Math.hypot(q.x-v.x,q.z-v.z)<3.7);
    assert.ok(Math.abs(v.x+q.ox-s.p.x)<3.7);
   }
   assert.ok(fish.stroke.value.every(v=>v.w===0));
  }
 }
 assert.ok(crossed&&fish.reply.value.w<.01);
 tick(2);frame();assert.equal(get('WhiteFerryShoal').visible,false);
});

function splash(mesh){
 const g=mesh.geometry,{position:v,pigment:k}=g.attributes;
 const sample=[];
 for(const i of new Set(g.index.array.subarray(0,g.drawRange.count))){
  if(k.getW(i)<.05)continue;
  sample.push([v.getX(i)+mesh.position.x,v.getY(i),v.getZ(i)+mesh.position.z,k.getW(i)]);
 }
 return sample;
}

test('the fish and returning drop send up separate sprays, with reduced and low-quality views sharing one bounded brush',t=>{
 const {s,j,get,frame,tick,block}=visit(t);
 j.press('dash');
 const marks=new Map(),heights=()=>Math.max(...splash(get('ScrollFishWake')).map(v=>v[1]));
 let largest=0;
 for(let i=1;i<=211;i++){
  if(i===84)block();
  else tick(1,i<=20?{x:Math.SQRT1_2,y:-Math.SQRT1_2}:{});
  frame();
  const wake=get('ScrollFishWake');
  largest=Math.max(largest,wake.geometry.drawRange.count);
  if(![32,66,96,137,157,211].includes(i))continue;
  const full=splash(wake),saved=structuredClone(s);
  marks.set(i,heights());
  frame({reduced:true});assert.ok(heights()<.16);
  frame({quality:0});assert.ok(heights()<.27);
  frame();assert.deepEqual(splash(wake),full);
  assert.deepEqual(structuredClone(s),saved);
 }
 assert.ok(largest<3600&&get('WhiteFerryShoal').children.length===3);
 for(const k of [32,96,157])assert.ok(marks.get(k)>.27,'no flying water on step '+k);
 for(const k of [66,137,211])assert.ok(marks.get(k)<.16,'stale spray on step '+k);
});

test('a real bead clears the visor in a continuous arc, then shrinks its light at the accepted contact',t=>{
 const {s,get,rush,tick,frame}=visit(t);
 rush();
 const q0=frame(),drop=get('ScrollFishPearl'),g=drop.geometry;
 assert.equal(q0.fish.phase,'leap');
 const v=g.getAttribute('position');
 let hi=-Infinity,lo=Infinity;
 for(let i=0;i<v.count;i++){
  const z=v.getZ(i);
  if(z>1.5)continue;
  hi=Math.max(hi,z);lo=Math.min(lo,z);
 }
 assert.ok(lo<-.87&&hi>.87&&g.index.count/3<270);
 let prev,prior=1,peak=0;
 for(let i=21;i<=109;i++){
  tick(1);
  const q=frame(),p=s.p,f=scrollLook(q,p,s.now,16/9,false);
  const k=drop.material.uniforms.pearl.value;
  if(!drop.visible)continue;
  f.h=f.w*9/16;
  const cam=new OrthographicCamera(-f.w/2,f.w/2,f.h/2,-f.h/2,.1,240);
  cam.rotation.order='YXZ';cam.rotation.set(-f.phi,f.theta,0);
  cam.position.set(f.x,f.y,f.z).addScaledVector(cam.getWorldDirection(new Vector3()),-32);
  cam.updateMatrixWorld();springLens(cam,f);
  const pos=drop.getWorldPosition(new Vector3()).project(cam);
  const head=new Vector3(p.x,p.floor+1.34,p.y).project(cam);
  const dx=(pos.x-head.x)*576,dy=(pos.y-head.y)*324;
  if(Math.abs(dx)<24)assert.ok(dy>46,'crossed the porcelain at '+i);
  if(prev)assert.ok(prev.distanceTo(drop.position)<.221,'discontinuous flight at '+i);
  prev=drop.position.clone();peak=Math.max(peak,dy);
  assert.equal(k.x,Number(q.fish.phase==='catch'));
  if(k.x){assert.ok(k.z<=prior);prior=k.z;}
 }
 assert.ok(peak>61&&prior<.08);
});
