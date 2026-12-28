import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {swordsman} from '../src/game/swordsman.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {mountScrollWake} from '../src/game/ebb/spring-scroll-wake.js';
import {scrollAt,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {springBearing} from '../src/game/ebb/spring-dash.js';
import {martenMotion} from '../src/game/ebb/marten-motion.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {scrollSignal,touchScroll} from '../src/game/ebb/spring-scroll-path.js';
import {callScroll,enterScroll,foldScroll,leaveScroll,scrollFrame,sendLateLetter,setScrollFocus,skipSeal,
 startSeal,walkScroll} from '../src/game/ebb/spring-scroll-space.js';

const near=(a,b,e=1e-5)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
const alone={boat:null};
function scene(t){
 const j=visitGarden(214,{sound:0},{spring:true}),{s}=j;
 s.id=s.tide.arc.chapter='Landscape';
 s.now=10;s.panel=null;s.cut=null;
 assert.ok(enterScroll(s));
 const group=new Group(),draw=mountScrollWake({group});
 const mesh=group.getObjectByName('ScrollWake'),g=mesh.geometry;
 const state=s.tide.arc.scroll;
 t.after(()=>{g.dispose();mesh.material.dispose();});
 function place(x,z){
  s.p.x=319+x-state.i*scrollSize;s.p.y=-137+z-state.j*scrollSize;
  s.p.floor=scrollAt(state,x,z).floor;
  walkScroll(s);
 }
 function frame(overrides={},settings={}){
  const q={...scrollFrame(s),...overrides};
  group.position.set(q.ox,0,q.oz);
  draw(s,s.now,{quality:2,scroll:q,...settings});
  group.updateMatrixWorld();
  const count=g.drawRange.count,rows=[];
  assert.equal(!!count,mesh.visible);
  assert.ok(count<=3600&&count%3===0);
  const top=Math.max(...g.index.array.subarray(0,count));
  const {position:p,pigment:c}=g.attributes;
  for(let i=0;i<=top;i++){
   const x=p.getX(i)+mesh.position.x,z=p.getZ(i)+mesh.position.z;
   const y=p.getY(i),alpha=c.getW(i);
   assert.ok(Number.isFinite(x+y+z)&&alpha>=0&&alpha<=1);
   rows.push({x,y,z,alpha});
  }
  return rows;
 }
 return {s,j,state,group,mesh,draw,frame,place};
}

test('静音问路先见朝向，.24 秒回纹，低档与减动都有方向，原地无漂移',t=>{
 const {s,frame}=scene(t);
 assert.equal(frame(alone).length,0);
 assert.ok(callScroll(s));
 const [paper,row]=s.notes.slice(-2);
 assert.equal(paper.clip,'plume');near(row.delay,.24);
 s.now=10.119;
 const first=frame(alone,{quality:0});
 assert.ok(first.length&&first.every(p=>p.z<3.4&&p.z>0));
 s.now=10.245;
 const second=frame(alone,{quality:0});
 assert.ok(second.length>first.length&&Math.max(...second.map(p=>p.z))>Math.max(...first.map(p=>p.z)));
 const quiet={quality:0,reduced:true},steady=frame(alone,quiet);
 s.now=11.5;
 assert.deepEqual(frame(alone,quiet),steady);
 setScrollFocus(s,{x:17.5,z:-7.2,kind:'shelter'});
 assert.ok(callScroll(s));
 s.now+=.51;
 const east=frame(alone,quiet);
 assert.ok(east.length&&east.every(p=>p.x>0&&p.z<8));
 s.now+=2.2;
 assert.equal(frame(alone).length,0);
});

test('卷内实镜投影让开头标，低机位返程不进字幕区，翻滚不叠画问路和足浪',t=>{
 const {s,frame}=scene(t);
 const p=s.p,ratio=16/9;
 s.now+=5;
 assert.ok(callScroll(s));
 let space=Infinity;
 for(const reduced of [false,true])for(const age of [.12,.36,.52,1.32,2.05]){
  s.now=15+age;
  const q=scrollFrame(s),f=scrollLook(q,p,s.now,ratio,reduced);
  const h=f.w/ratio;
  f.h=h;f.z-=.381;
  const {theta,phi,x,y,z,w}=f;
  const camera=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  camera.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  camera.lookAt(x,y,z);camera.updateMatrixWorld();springLens(camera,f);
  const project=(point,height)=>{
   const a=new Vector3(point.x,height,point.y).project(camera);
   return {x:800*(a.x+1),y:450*(1-a.y)};
  };
  for(const dir of [-1,1]){
   p.a=dir*Math.PI/2;
   const cue=dir>0?{kind:'home',x:0,z:24}:q.cue;
   const rows=frame({...alone,cue},{...f,reduced}).filter(v=>v.alpha>.24);
   assert.ok(rows.length);
   const [[ax,ay]]=springBearing(p,project);
   for(const v of rows){
    const pt=project({x:v.x+q.ox,y:v.z+q.oz},v.y);
    if(dir<0)space=Math.min(space,ay-pt.y);
    else assert.ok(pt.y<759&&Math.hypot(pt.x-ax,pt.y-ay)>15);
   }
  }
 }
 assert.ok(space>8,'头标至问路 '+space);
 t.diagnostic('1600×900，问路至朝北头标最小净距 '+space.toFixed(1)+'px');
 s.now=17.07;
 swordsman(s,{x:0,y:-1},.01);
 assert.ok(s.fx.some(v=>v.kind==='dust'));
 p.dodge={t:.09};
 assert.equal(frame(alone).length,0);
 p.dodge=null;
 assert.ok(frame(alone).length);
});

test('问路绕开脚心和山脚，跨页贴合相同地形，大页号依然保留细纹',t=>{
 const {s,frame,state,place,mesh}=scene(t);
 place(10.1,-10);
 const obstacle=frame({...alone,ask:9.5,entry:0,cue:{x:10.1,z:-19,kind:'ford'}});
 assert.ok(obstacle.length&&obstacle.every(p=>scrollAt(state,p.x,p.z).clearance>0));
 const nearCue=frame({...alone,ask:9.5,entry:0,cue:{x:10.1,z:-10,kind:'master'}});
 assert.ok(nearCue.length&&nearCue.every(p=>Math.hypot(p.x-10.1,p.z+10)>.56));
 s.now=10.6;
 for(const i of [0,1,-2,2**30,-(2**30)]){
  const x=i*scrollSize+23.87,z=i*scrollSize-2;
  place(x,z);
  const rows=frame({...alone,ask:10,cue:{x:x+23,z,kind:'home'}});
  assert.ok(rows.length&&rows.every(p=>p.x>x+.9&&p.x<x+5.7));
  for(const p of rows){
   const above=p.y-scrollAt(state,p.x,p.z).floor;
   assert.ok(above>.046&&above<.146,'贴纸 '+above);
  }
  near(mesh.matrixWorld.elements[12],319);near(mesh.matrixWorld.elements[14],-137);
  assert.ok(new Set(rows.map(p=>p.z)).size>55);
 }
});

test('落脚采用实际步点，走过页缝不跟脚滑动，水纹比干折宽，爪迹与战斗扬尘不会再画一遍',t=>{
 const {s,place,frame}=scene(t);
 place(23.85,-12);
 s.now+=.06;
 assert.equal(frame(alone).length,0);
 swordsman(s,{x:1,y:0},.01);
 walkScroll(s);
 const f=s.fx.find(p=>p.kind==='dust');
 assert.ok(f);f.t=.05;
 const dry=frame(alone);
 assert.ok(dry.length);
 place(24.14,-12);
 const across=frame(alone);
 assert.equal(across.length,dry.length);
 for(let k=0;k<dry.length;k++)near(across[k].x,dry[k].x);
 f.paw=true;
 assert.equal(frame(alone).length,0);
 s.fx.length=0;s.p.foot=0;
 place(28,-12);
 swordsman(s,{x:1,y:0},.01);
 s.fx.at(-1).t=.05;
 const water=frame(alone);
 assert.ok(water.length>dry.length);
 const width=rows=>Math.max(...rows.map(p=>Math.abs(p.z+12)));
 assert.ok(width(water)>width(dry)*1.25);
 assert.equal(frame(alone,{reduced:true}).length,0);
 s.fx.at(-1).t=.255;
 assert.equal(frame(alone).length,0);
});

test('白渡涉水取真实支撑爪，水珠有上抛与回落，停步、切图和减动都不续喷',t=>{
 const {s,j,state,frame,mesh}=scene(t);
 const input={x:Math.SQRT1_2,y:-Math.SQRT1_2};
 const rise=rows=>Math.max(0,...rows.map(p=>p.y-scrollAt(state,p.x,p.z).floor));
 frame(alone);
 for(let i=1;i<52;i++){j.step(input);frame(alone);}
 j.step(input);
 const pad=martenMotion(s.p),key=pad.loadL?'L':'R';
 assert.ok(pad.moving&&pad['load'+key]);
 const u=pad['x'+key]+.102*Math.sin(pad['toe'+key]);
 const v=pad['z'+key]+.102*Math.cos(pad['toe'+key]);
 const q=scrollFrame(s);
 const x=q.x+u*Math.sin(pad.yaw)+v*Math.cos(pad.yaw);
 const z=q.z-u*Math.cos(pad.yaw)+v*Math.sin(pad.yaw);
 assert.ok(scrollAt(state,x,z).water>.47);
 const fresh=frame(alone);
 assert.ok(fresh.some(p=>Math.hypot(p.x-x,p.z-z)<.18));
 const rows=[];
 for(let i=1;i<=84;i++){
  j.step({});rows.push(frame(alone));
  if(i===16){
   const low=frame(alone,{quality:0});
   assert.ok(low.length&&rise(low)<.19);
   assert.deepEqual(frame(alone),rows.at(-1));
  }
 }
 assert.ok(rise(rows[15])>.24);
 assert.ok(rise(rows[36])<.14);
 assert.equal(rows.at(-1).length,0);
 assert.equal(mesh.visible,false);
 for(let i=0;i<33;i++)j.step(input);
 assert.ok(frame(alone).length);
 assert.equal(frame(alone,{reduced:true}).length,0);
 assert.equal(frame(alone,{atlas:true}).length,0);
 assert.equal(frame(alone).length,0);
});

test('两次取镜之间折回白渡，原地的水花随旧步态清零',t=>{
 const {s,j,frame}=scene(t);
 const run={x:Math.SQRT1_2,y:-Math.SQRT1_2};
 frame(alone);
 for(let i=0;i<65;i++)j.step(run);
 assert.ok(frame(alone).length>0);
 assert.ok(foldScroll(s));
 j.step({});j.step({});
 assert.equal(frame(alone).length,0);
 for(let i=0;i<65;i++)j.step(run);
 assert.ok(frame(alone).length>0);
});

test('同一条白渡斜跑在连续渲染、慢帧和中途直接取镜时具有相同的水花',t=>{
 function sample(interval){
  const {j,frame}=scene(t);
  frame(alone);
  for(let i=1;i<=102;i++){
   j.step({x:Math.SQRT1_2,y:-Math.SQRT1_2});
   if(i%interval===0)frame(alone);
  }
  return frame(alone);
 }
 const reference=sample(1);
 assert.ok(reference.length>0);
 for(const interval of [4,27,80,101,160])assert.deepEqual(sample(interval),reference);
});

test('留白汊只在实际出水时应答一次，已有节点与跨页同一回声不重放',t=>{
 const {s,state,place,frame}=scene(t);
 state.marks=3;
 const low={quality:0,reduced:true};
 // Walk from the paper corner to the ford on its actual diagonal.
 // Keep consecutive samples just over the director's 65 cm spacing.
 place(17.5,-7.2);assert.equal(frame(alone,low).length,0);
 let wet=false;
 for(let i=1;i<=23;i++){
  const x=17.5+15.5*i/23,z=-7.2-7*i/23;
  s.now+=.12;place(x,z);
  const {water}=scrollAt(state,x,z);
  if(water>=.47)wet=true;
  if(wet&&water<=.22)break;
  assert.equal(frame(alone,low).length,0);
 }
 assert.ok(wet);
 assert.equal(state.marks,19);
 const first=frame(alone,low);
 assert.ok(first.length);
 s.now+=.3;assert.deepEqual(frame(alone,low),first);
 s.now+=1;assert.equal(frame(alone,low).length,0);
 s.now+=.2;place(33,-14.2);state.marks|=4;
 assert.ok(frame(alone,low).length);
 s.now+=.2;place(144,144);assert.equal(frame(alone,low).length,0);
 const node={kind:'echo',id:'echo/1/1',x:144,z:144,motif:3,done:true};
 s.now+=.12;state.marks|=1<<8;
 assert.ok(frame({...alone,nodes:[node]}).length);
 s.now+=.17;place(288,144);
 assert.equal(frame({...alone,nodes:[{...node,x:288,id:'echo/2/1'}]}).length,0);
});

test('绕干路到留白汊只收一折，涉水抵达才让双纹朝候舟枝收拢',t=>{
 function ford(marks){
  const {s,state,place,frame}=scene(t);
  state.marks=marks;
  place(33,-14.2);
  assert.equal(frame(alone).length,0);
  state.marks|=4;s.now+=.04;
  return frame(alone,{reduced:true});
 }
 const dry=ford(3),wet=ford(3|16);
 assert.ok(dry.length&&dry.every(p=>p.z< -14.2));
 assert.ok(wet.length>dry.length&&wet.some(p=>p.z> -14.2)&&wet.some(p=>p.z< -14.2));
});

test('空舟尾端随真船转向，停船收短，减动画面可静止，离岸过远不留尾流',t=>{
 const {s,frame}=scene(t);
 const b=scrollFrame(s).boat;
 const idle=frame();
 assert.ok(idle.length);
 for(const a of [b.a,0,-Math.PI/2,2.91]){
  const boat={...b,a};
  const points=frame({boat},{quality:0,reduced:true});
  const along=points.map(p=>(b.x-p.x)*Math.cos(a)+(b.z-p.z)*Math.sin(a));
  near(Math.min(...along),1.275);
  assert.ok(Math.max(...along)<2.56);
  s.now+=.08;
  assert.deepEqual(frame({boat},{quality:0,reduced:true}),points);
 }
 const moved={...b,z:b.z-1};
 s.now+=.16;
 const travelling=frame({boat:moved}),reach=points=>Math.max(...points.map(p=>p.z-moved.z));
 assert.ok(reach(travelling)>3.8);
 for(let i=0;i<5;i++){s.now+=.16;frame({boat:moved});}
 assert.ok(reach(frame({boat:moved}))<2.4);
 assert.equal(frame({boat:{...b,visible:false}}).length,0);
 assert.equal(frame({boat:{...b,z:-32}}).length,0);
});

for(const reduced of [false,true]){
 test('送信舟按印、回水、离岸、消隐与主线同步'+(reduced?'，减动低档':''),t=>{
  const {s,state,place,frame}=scene(t);
  const show=age=>{
   s.now=10+age;walkScroll(s);
   return frame({},{quality:reduced?0:2,reduced});
  };
  s.done.Landscape=true;
  place(1,-48);
  assert.ok(startSeal(s));
  assert.equal(show(1.151).length,0);
  const press=show(1.153);
  assert.ok(state.signed&&press.length);
  assert.ok(press.every(p=>p.y>.299&&Math.hypot(p.x-.43,p.z+48.53)<.36));
  assert.ok(show(1.535).every(p=>p.y>.299));
  const release=show(1.537);
  assert.ok(release.some(p=>p.x<-.54&&p.y<.12));
  assert.ok(release.some(p=>p.x>.51&&p.y<.12));
  assert.equal(scrollFrame(s).boat.z,-48);
  const before=show(1.967),after=show(1.969);
  assert.ok(after.length>before.length&&scrollFrame(s).boat.z< -48);
  const river=show(3.42),b=scrollFrame(s).boat;
  assert.ok(river.length>0&&river.every(p=>p.y<.15&&p.z>b.z+1));
  const leaving=show(5.22);
  const peak=rows=>Math.max(...rows.map(p=>p.alpha));
  assert.ok(leaving.length>0&&peak(leaving)<.37*peak(river));
  assert.equal(show(5.52).length,0);
  assert.ok(!scrollFrame(s).boat.visible);
 });
}

test('补寄书信从离岸起算，问路先到东北借影，影子应步后可循纹回白渡',t=>{
 const {s,state,place,frame}=scene(t);
 s.done.Landscape=true;
 Object.assign(state,{signed:true,reply:true});
 place(1,-48);
 sendLateLetter(s);
 assert.ok(callScroll(s));
 s.now+=.3;
 const guest=frame(alone,{reduced:true});
 assert.ok(guest.length&&guest.every(p=>p.y<.18));
 assert.equal(scrollFrame(s).cue.kind,'shadow');
 assert.ok(guest.some(p=>p.z< -51&&p.x>2));
 s.now+=3.54;place(3.17,-55.13);
 const signal=scrollSignal(s);
 assert.equal(signal.node.kind,'shadow');
 assert.ok(touchScroll(s,signal));
 s.now+=.21;place(3.42,-55.13);
 assert.equal(scrollFrame(s).shadow.stepAt,-100);
 s.now+=.22;place(3.54,-55.13);
 near(scrollFrame(s).shadow.stepAt,s.now);
 s.now+=.86;walkScroll(s);
 assert.ok(scrollFrame(s).shadow.answered);
 assert.equal(scrollFrame(s).cue.kind,'home');
 assert.ok(callScroll(s));
 s.now+=.33;
 const home=frame(alone,{reduced:true});
 assert.ok(home.length&&home.every(p=>p.z> -54),'问路纸纹朝南');
});

test('战斗、死亡、跳过按印和收卷清零，重入不重放旧指引，不改脚点、标志或绘制资源',t=>{
 const {s,state,place,draw,frame,group,mesh}=scene(t);
 const g=mesh.geometry,mat=mesh.material,{position,pigment}=g.attributes;
 assert.equal(group.children.length,1);
 assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
 assert.equal(mesh.renderOrder,2);
 assert.ok(mat.forceSinglePass&&mat.depthTest&&mat.transparent&&!mat.depthWrite);
 assert.ok(callScroll(s));s.now+=.5;
 const before=JSON.stringify([s.fx,s.notes,s.p,state]);
 assert.ok(frame().length);
 assert.equal(JSON.stringify([s.fx,s.notes,s.p,state]),before);
 assert.equal(frame({},{atlas:true}).length,0);
 assert.equal(frame({combat:true}).length,0);
 assert.equal(frame(alone).length,0);
 for(const key of ['fight','death','cut']){
  s[key]={};assert.equal(frame().length,0);s[key]=null;
 }
 s.done.Landscape=true;place(1,-48);
 assert.ok(startSeal(s));s.now+=1.2;walkScroll(s);assert.ok(frame().length);
 skipSeal(s);
 assert.equal(frame().length,0);
 assert.ok(leaveScroll(s));
 draw(s,s.now,{scroll:scrollFrame(s)});
 assert.ok(!mesh.visible&&!g.drawRange.count);
 s.now+=1;assert.ok(enterScroll(s));
 assert.equal(frame().length,0);
 for(let i=0;i<75;i++){
  s.now+=.04;
  frame({ask:s.now-.48,cue:{x:0,z:-18,kind:'master'}},{quality:i%3,reduced:i%4===0});
 }
 s.spring=false;assert.equal(frame({ask:s.now}).length,0);
 assert.equal(group.children.length,1);
 assert.ok(mesh.geometry===g&&mesh.material===mat&&g.attributes.position===position&&
  g.attributes.pigment===pigment);
});
