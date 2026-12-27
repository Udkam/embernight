import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {ahead} from '../src/game/land.js';
import {engage} from '../src/game/opposition.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {mountScrollLand} from '../src/game/ebb/spring-scroll-land.js';
import {enterScroll,walkScroll,scrollFrame} from '../src/game/ebb/spring-scroll-space.js';
import {mountScrollWake} from '../src/game/ebb/spring-scroll-wake.js';
import {wetOnPaper} from '../src/game/ebb/spring-scroll-wake-ink.js';
import {scrollInkRim,scrollInkSpans} from '../src/game/ebb/spring-scroll-wake-rim.js';
import {lineAcross,seal,penAngle,strokePadding} from '../src/game/ebb/strokes.js';
import {inkHit,profile} from '../src/game/ebb/quill.js';
import {touched} from '../src/game/ebb/paint.js';
import {carryBridge,observeBridge} from '../src/game/ebb/ink-borrow.js';

const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
function arrange(t){
 const {s}=visitGarden(214,{sound:0},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';s.now=10;s.cut=s.panel=null;
 assert.ok(enterScroll(s));
 s.p.y-=56;
 walkScroll(s);
 engage(s,s.id,{key:'undertowLandscape',waves:[['Shanshui']]});
 const e=s.enemies.find(q=>q.model==='Shanshui');
 const z=lineAcross(s,e,'ink',s.p,.251,10.434,1.216,1.373,1.441,18,
  {margin:13.117,aperture:1.297,brush:3});
 const red=seal(s,e,s.p,1.593,2.764,19,.387);
 const group=new Group(),light=lighting({info:{}},true);
 const config={group,light,batch:deltaBatch};
 const ground=mountScrollLand(config),draw=mountScrollWake(config);
 const get=name=>group.getObjectByName(name);
 function frame(reduced=false){
  const f={scroll:scrollFrame(s),quality:reduced?0:2,reduced};
  group.position.set(f.scroll.ox,0,f.scroll.oz);
  ground(s,s.now,f);draw(s,s.now,f);
  group.updateMatrixWorld(true);
  return get('ScrollWetInk');
 }
 t.after(()=>{
  const meshes=new Set();
  group.traverse(q=>{if(q.geometry)meshes.add(q.geometry);});
  for(const g of meshes)g.dispose();
  light.dispose();
 });
 return {s,e,z,red,frame,get,draw};
}

function rim(s,z,reduced){
 const ellipses=[],edges=[],lines=[],points=[];
 let clips=0,level=0;
 const c={beginPath(){},rect(){},moveTo(){},clip(){clips++;},
  ellipse(...p){ellipses.push(p);},save(){level++;},restore(){level--;}};
 const project=(q,y)=>[800+50*(q.x-319),450+28*(q.y+137)-41*y];
 const d={c,segment(...p){edges.push(p);},circle(...p){points.push(p);},
  shape(path,fill){assert.equal(fill,null);lines.push(path);}};
 const seen=scrollInkRim(d,s,z,project,50,{w:1600,h:900},reduced);
 assert.equal(level,0);assert.equal(clips,ellipses.length);
 return {seen,lines,edges,points,ellipses,project};
}

test('墨和朱印只在卷内落到真实变形纸面，头肩分别裁剪，帧间和普通场景无残留',t=>{
 const {s,z,e,red,get,frame,draw}=arrange(t);
 z.t=red.t=.57;
 assert.equal(rim(s,z).seen,false);
 const before=JSON.stringify(s.fight.strokes);
 const ink=frame(),paper=get('ScrollWriting');
 assert.ok(ink.visible&&paper.visible&&!get('ScrollWake').visible);
 assert.equal(ink.geometry,paper.geometry);
 assert.deepEqual(ink.matrixWorld.elements,paper.matrixWorld.elements);
 assert.equal(ink.layers.mask,1<<paintOnlyLayer);
 const m=ink.material,u=m.uniforms;
 assert.ok(m.depthTest&&m.polygonOffset&&!m.depthWrite&&m.forceSinglePass);
 assert.equal(u.used.value,2);
 assert.ok(wetOnPaper(s,z)&&wetOnPaper(s,red));
 assert.equal(u.form.value[1].x,0);near(u.form.value[1].y,red.r);
 // The seal call must receive the time vector on the real lighting material.
 assert.match(m.fragmentShader,/red\s*=\s*seal\(p\/\(f\.y\+pad\),\s*b,\s*tooth/);
 const live=rim(s,z),stamp=rim(s,red);
 assert.equal(live.ellipses.length,2);assert.equal(stamp.ellipses.length,2);
 assert.equal(live.points.length,0,'笔锋进入天然缺口时不能在安全区画朱点');
 assert.equal(live.lines.length,4);
 assert.equal(stamp.lines.length,2);
 const [,hat,,ry]=live.ellipses[1];
 assert.ok(hat-ry<live.project(e,4.7)[1]&&hat+ry>live.project(e,1.1)[1]);
 assert.equal(JSON.stringify(s.fight.strokes),before);
 for(const side of [-1,1]){
  const r=red.r+strokePadding(s.p);
  const a=penAngle(red),at=x=>ahead(red,a,side*x);
  assert.ok(touched(red,at(r-.001),strokePadding(s.p)));
  assert.ok(!touched(red,at(r+.001),strokePadding(s.p)));
 }
 z.hit=true;red.paperSafe=true;
 assert.equal(frame().visible,false);
 assert.equal(rim(s,z).lines.length,0);
 z.hit=false;red.paperSafe=false;
 assert.equal(frame(),ink);
 draw(s,s.now,{scroll:null});assert.ok(!ink.visible&&!rim(s,z).seen);
 draw({...s,spring:false},s.now,{scroll:scrollFrame(s)});
 assert.ok(!ink.visible&&!wetOnPaper(s,z));
});

test('四笔墨形的真判定、金色缺口与纸桥边界一致，转角、大小和减动不改变步宽',t=>{
 const {s,z,frame}=arrange(t);
 Object.assign(z,{bridgeAt:6.43,bridgeW:1.326});
 const pad=strokePadding(s.p);
 let probes=0;
 for(const [brush,a] of [.251,Math.PI/2,-.932,.786].entries()){
  Object.assign(z,{brush,a,t:.46});
  for(const reduced of [false,true]){
   const u=frame(reduced).material.uniforms;
   const base=u.base.value[0],gate=u.gate.value[0],form=u.form.value[0];
   near(base.z,Math.cos(a));near(base.w,Math.sin(a));
   near(form.x,z.reach);near(form.y,z.r);near(form.z,brush);
   near(gate.x,z.margin);near(gate.y,z.aperture-pad);
   near(gate.z,z.bridgeAt);near(gate.w,z.bridgeW-pad);
   near(gate.w-u.stepInset.value,z.bridgeW-s.p.r*.32);
   const {spans}=scrollInkSpans(z,pad);
   assert.equal(spans.length,3);
   near(spans[0][0],-pad);near(spans.at(-1)[1],z.reach+pad);
   const seen=rim(s,z,reduced);
   assert.equal(seen.lines.length,6);
   assert.equal(seen.edges.length,8);
   assert.equal(seen.points.length,reduced?0:2);
   for(let x=-.1;x<z.reach+.1;x+=.053){
    const {c,r}=profile(z,x);
    const inInk=spans.some(([a,b])=>x>=a&&x<=b);
    assert.equal(inkHit(z,x,c,pad),inInk);
    for(const v of [0,-r-pad+.001,r+pad-.001,r+pad+.001]){
     const p=ahead(ahead(z,a,x),a+Math.PI/2,c+v);
     assert.equal(touched(z,p,pad),inInk&&Math.abs(v)<=r+pad);
     probes++;
    }
   }
  }
 }
 t.diagnostic(probes+' 次真实墨线接触采样');
});

test('借来的纸桥由伤害时钟签成，逆向和顺向过桥均要踏过两岸，不能靠出图提前触发',t=>{
 const {s,z,red,frame}=arrange(t);
 const a=z.a+Math.PI/2,x=6.43,middle=ahead(ahead(z,z.a,x),a,profile(z,x).c);
 s.fight.inkArt={point:{...middle,a},bridges:0,crossed:false};
 assert.ok(carryBridge(s,z));near(z.bridgeAt,x);
 for(const dir of [-1,1]){
  const k=s.fight.inkArt;
  k.crossed=false;k.reading=null;z.t=z.wind-.0001;
  Object.assign(s.p,ahead(middle,a,dir*.68));
  observeBridge(s,z);
  assert.equal(k.reading,null);
  for(const reduced of [false,true]){
   const u=frame(reduced).material.uniforms;
   assert.equal(u.beat.value[0].z,0);
   assert.ok(!k.crossed&&rim(s,z,reduced).edges.length);
  }
  z.t=z.wind;
  for(const reduced of [false,true]){
   const u=frame(reduced).material.uniforms;
   assert.equal(u.beat.value[0].z,1);
   assert.equal(u.beat.value[1].z,0);
   assert.ok(!k.crossed&&rim(s,z,reduced).edges.length);
  }
  observeBridge(s,z);assert.ok(!k.crossed);
  Object.assign(s.p,ahead(middle,a,-dir*.68));
  observeBridge(s,z);assert.ok(k.crossed);
 }
 z.cut=true;red.t=red.wind;
 const u=frame(true).material.uniforms;
 assert.equal(u.used.value,1);assert.equal(u.beat.value[0].z,1);
 red.t=red.life;
 assert.equal(frame(true).visible,false);
});
