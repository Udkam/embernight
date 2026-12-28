import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {strikePlayer} from '../src/game/contact.js';
import {local,direction} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {stepPressGrip,pressGrip} from '../src/game/ebb/spring-press-trial.js';
import {brushRipple} from '../src/game/ebb/spring-ink-step.js';
import {drawPressGrip} from '../src/game/ebb/spring-press-sight.js';
import {strokePadding,drawStroke,lineAcross,penAngle} from '../src/game/ebb/strokes.js';
import {traceKind,tracePulse,tracePoint} from '../src/game/ebb/borrowed-ink-trace.js';
import {drawSpringWriting,writtenOnFloor} from '../src/game/ebb/spring-duel-writing.js';

const {sin,cos,abs,hypot}=Math;
const near=(a,b)=>assert.ok(abs(a-b)<1e-6,a+' vs '+b);
function match(scribe,trial=false){
 const j=visitGarden(214,{},{spring:true}),{s}=j;
 s.id=s.tide.arc.chapter=scribe?'Landscape':'Registry';
 Object.assign(s.p,local(s.id));
 if(trial){
  s.tide.ledger.undertowRegistry='won';
  Object.assign(s.tide.chronicle,{modern:true,docket:'return',paperInvite:'return',
   paperHome:'return',paperHanded:'return'});
 }
 const model=scribe?'Shanshui':'NailSeal';
 engage(s,s.id,{key:(trial?'encore':'undertow')+s.id,waves:[[model]]});
 j.stageWave();
 const e=s.enemies[0];
 s.fight.timer=4;
 s.fx.length=0; // discard the opening splash to isolate each footprint
 Object.assign(e,local(s.id,[scribe?-4:-2,0]),{gather:0,windCD:0});
 Object.assign(s.p,local(s.id,[scribe?4:0,0]),{blink:0,shield:0});
 e.a=direction(e,s.p);
 return {s,e};
}

function draw(s,reduced=false,env={windups:[]}){
 const dye=[],trace=[];
 const batch=rows=>({base:v=>assert.equal(v,0),ribbon(...points){
  for(const p of points){
   const [x,z,h,c,o]=p;
   assert.ok(Number.isFinite(x+z+h+c[0]+c[1]+c[2]+o));
   assert.ok(o>=0&&o<=1);
  }
  rows.push(...points);
 }});
 const result=drawSpringWriting(s,{quality:reduced?0:2,reduced},env,batch(dye),batch(trace));
 return {dye,trace,all:dye.concat(trace),result};
}
function coordinate([x,y],q,a){
 x-=q.x;y-=q.y;
 return [x*cos(a)+y*sin(a),y*cos(a)-x*sin(a)];
}

test('双印分面浸朱，转向与击发的每一笔都避开计入角色半径的白槽',()=>{
 const {s,e}=match(false);
 const z=drawStroke(s,e,'seal',s.p,2.731,2.396,.198,19,
  {shape:'box',a:-.338,docketGap:.728,docketTurn:1,veiled:1.519});
 const pad=strokePadding(s.p),r=z.r+pad,gap=z.docketGap-pad;
 assert.equal(draw(s).all.length,0);
 assert.equal(writtenOnFloor(s,z),false);
 for(const reduced of [false,true])for(const a of [.143,-.651,1.637])for(const age of [1.519,2.3,2.396,2.475,2.57]){
  z.t=age;z.a=a;
  const out=draw(s,reduced);
  assert.ok(writtenOnFloor(s,z)&&out.all.length>100);
  const xy=out.all.map(p=>coordinate(p,z,a));
  near(Math.min(...xy.map(q=>abs(q[0]))),gap);
  near(Math.max(...xy.flat().map(abs)),r);
  for(let i=0;i<xy.length;i+=4){
   const sign=Math.sign(xy[i][0]);
   for(const [x,y] of xy.slice(i,i+4))assert.ok(sign*x>=gap-1e-6&&abs(y)<=r+1e-6);
  }
  z.t+=.0001;
  assert.equal(writtenOnFloor(s,z),false);
 }
 z.t=z.life;
 assert.deepEqual(draw(s).all,[]);
 z.t=z.wind;z.hit=true;
 assert.deepEqual(draw(s).all,[]);
 assert.ok(writtenOnFloor(s,z));
});

test('两股墨线在白缝、桥口和弯钩处留足缺口，泼墨不吃掉友方回击',()=>{
 const {s,e}=match(true),pad=strokePadding(s.p);
 const z=lineAcross(s,e,'ink',s.p,.251,10.434,1.216,1.373,1.441,18,
  {margin:13.117,aperture:1.297,bridgeAt:8.48,bridgeW:1.65,brush:1});
 const cuts=[[z.margin,z.aperture-pad],[z.bridgeAt,z.bridgeW-pad]];
 for(const [x,w] of cuts)for(const side of [-1,1])for(const offset of [-.15,-.063,0,.052,.303]){
  z.t=(x+side*w+offset)/z.reach*z.wind/1.483;
  const out=draw(s);
  assert.ok(writtenOnFloor(s,z));
  const points=out.all.map(p=>coordinate(p,z,penAngle(z))[0]);
  for(const [m,half] of cuts){
   for(let j=0;j<points.length;j+=4){
    const sign=Math.sign(points[j]-m);
    for(const u of points.slice(j,j+4))assert.ok(sign*(u-m)>=half-1e-6);
   }
  }
 }
 z.cut=true;
 telegraph(s,e,'flyingInk');
 e.attack.left=STEP;
 warningStep(s,e,STEP);
 assert.equal(s.shots.length,7);
 const hostile=s.shots[0],friendly={...hostile,ally:true},other={...hostile,owner:e.id+1};
 s.shots.push(friendly,other);
 const before=structuredClone(s.shots);
 const {all,result}=draw(s);
 assert.deepEqual(result.dryScene.shots,[friendly,other]);
 assert.deepEqual(s.shots,before);
 assert.ok(all.some(v=>abs(v[2]-.891)<1e-6));
 assert.ok(all.some(v=>v[2]>.94));
 assert.deepEqual(draw(s).all,all);
});

test('悬针从实脚收窄，水墨只在提交世界深度后让画布交出警示',()=>{
 for(const reduced of [false,true]){
  const {s,e}=match(true);
  telegraph(s,e,'brushDive');
  const a=e.attack;
  while(!a.locked)warningStep(s,e,STEP);
  assert.ok(a.reach>0);
  const canvas=()=>{
   let n=0;
   const noop=()=>{},c={globalAlpha:1,save:noop,restore:noop,beginPath:noop,
    moveTo:noop,rect:noop,clip:noop,ellipse:noop};
   brushRipple({c,shape(){n++;}},s,e,q=>[q.x,q.y],reduced);
   return n;
  };
  assert.ok(canvas()>0);
  const d=draw(s,reduced);
  assert.ok(d.all.length>0);
  assert.equal(canvas(),0);
  while(a.stage==='wind')warningStep(s,e,STEP);
  warningStep(s,e,STEP);
  assert.ok(canvas()>0);
  const out=draw(s,reduced),r=a.width+.891*s.p.r;
  const ahead=out.all.map(p=>coordinate(p,a.origin,a.a)[0]);
  const x=(e.x-a.origin.x)*cos(a.a)+(e.y-a.origin.y)*sin(a.a);
  near(Math.min(...ahead),x-r);near(Math.max(...ahead),a.reach+r);
  assert.deepEqual(draw(s,reduced).all,out.all);
  assert.equal(canvas(),0);
  assert.equal(draw({...s,spring:false}).result,undefined);
  assert.equal(writtenOnFloor({...s,spring:false},a),false);
  assert.equal(draw({...s,death:1}).result,undefined);
  assert.ok(canvas()>0);
 }
});

test('合押预警保留实际两条半径，提审未开始或已被打断时不补画',()=>{
 const {s,e}=match(false,true);
 stepPressGrip(s,e,STEP,strikePlayer);
 const g=pressGrip(s,e);
 assert.ok(g);
 const captured=draw(s,true).all;
 const radial=points=>points.map(([x,y])=>hypot(x-g.x,y-g.y));
 near(Math.min(...radial(captured)),g.near);
 assert.ok(radial(captured).some(d=>abs(d-g.reach)<1e-6));
 assert.ok(writtenOnFloor(s,g));
 drawPressGrip({shape:()=>assert.fail('重复绘制合押')},s,null,true);
 g.age=g.stageTime=g.wind-.001;
 assert.deepEqual(draw(s,true).all.map(p=>p.slice(0,3)),captured.map(p=>p.slice(0,3)));
 e.stagger=.1;
 assert.deepEqual(draw(s).all,[]);
 assert.equal(writtenOnFloor(s,g),false);
});

test('追墨在三枚足印的拐角处接合，收笔仍锚在实笔尖',()=>{
 const {s,e}=match(true),inkTrail=[[0,0],[3,0],[3,3]].map(q=>local(s.id,q));
 const z=drawStroke(s,e,'followWetInk',inkTrail[0],.68,1,.98,14,
  {shape:traceKind,inkTrail,reach:6});
 z.t=1.465;
 const [start,end]=tracePulse(z);
 assert.ok(start<3&&end>3);
 const p=tracePoint(z,end),q=draw(s);
 assert.ok(q.all.some(v=>hypot(v[0]-p.x,v[1]-p.y)<1e-6&&v[2]>.1));
 assert.ok(writtenOnFloor(s,z));
 z.cut=true;
 telegraph(s,e,'flyingInk');
 Object.assign(e.attack,{stage:'recover',inkPose:1,verbBeat:2,live:.146,left:.49});
 const brushTip={x:e.x+.92,y:e.y+1.14,z:.116},env={brushTip,windups:[]};
 const a=draw(s,false,env);
 assert.ok(a.all.some(v=>hypot(v[0]-brushTip.x,v[1]-brushTip.y)<1e-6));
 assert.deepEqual(draw(s,false,env).all,a.all);
 assert.deepEqual(draw(s,false).all,[]);
});

test('悬针离纸后水纹留在初触处，停帧不接长，减动不加飞沫',()=>{
 const {s,e}=match(true);
 telegraph(s,e,'brushDive');
 const a=e.attack;
 while(a.stage==='wind')warningStep(s,e,STEP);
 const center={x:e.x+.98,y:e.y,z:.173};
 const env={windups:[{e,a,tip:{...center}}]};
 const tip=env.windups[0].tip;
 draw(s,false,env);
 for(let j=0;j<12;j++)warningStep(s,e,STEP);
 tip.x=e.x+.98;
 assert.ok(tip.x-center.x>1.7);
 const out=draw(s,false,env);
 const splash=rows=>rows.filter(([x,y,z])=>abs(z-.061)<.00001&&hypot(x-center.x,y-center.y)<.92);
 assert.ok(splash(out.all).length>=64);
 assert.deepEqual(draw(s,false,env).all,out.all);
 assert.deepEqual(splash(draw(s,true,env).all),[]);
 assert.deepEqual(draw(s,false,env).all,out.all);
});

test('铺桥和渡白只留下脚边水纹，保留重击、命中字和其他落光',()=>{
 const {s}=match(true);
 s.fight.brushFerry=true;
 const lay={kind:'smash',x:s.p.x,y:s.p.y,t:.158,time:.396,tone:'mint',r:2.037};
 const step={...lay,kind:'ring',time:.399,r:1.733,t:0};
 const other=[{...lay,time:.487,r:1.784},{...lay,time:.43,r:1.311},
  {...step,kind:'word'},{...step,kind:'cut',key:'quake'},{...lay,tone:'gold'}];
 s.fx.push(lay,step,...other);
 const full=draw(s).all;
 assert.ok(full.length>0&&full.every(v=>v[2]>.03&&v[2]<.27));
 assert.deepEqual(draw(s).all,full);
 assert.ok(writtenOnFloor(s,lay)&&writtenOnFloor(s,step));
 assert.ok(other.every(f=>!writtenOnFloor(s,f)));
 const quiet=draw(s,true).all;
 assert.ok(quiet.length>0&&quiet.length<full.length);
 assert.ok(quiet.every(v=>v[2]===.091));
 s.fight.brushFerry=false;
 draw(s);
 assert.equal(writtenOnFloor(s,lay),false);
 assert.equal(writtenOnFloor(s,step),true);
});

test('敕令与截水只交出本招的两道旧红光，未锁时跟人，锁住后不改物理半径',()=>{
 for(const scribe of [false,true]){
  const {s,e}=match(scribe);
  telegraph(s,e,scribe?'brushWash':'edict');
  const a=e.attack;
  s.p.y+=.32;
  while(!a.locked)warningStep(s,e,STEP);
  const anchor={...a.origin};
  s.p.y-=.53;
  const r=a.reach+s.p.r*.891*.67;
  const points=draw(s).all;
  assert.ok(points.some(([x,y])=>abs(hypot(x-anchor.x,y-anchor.y)-r)<1e-6));
  assert.ok(points.every(([x,y])=>hypot(x-anchor.x,y-anchor.y)<=r+1e-6));
  while(a.stage==='wind')warningStep(s,e,STEP);
  const old=s.fx.filter(f=>f.tone==='red'&&(f.kind==='ring'||f.kind==='smash'));
  assert.equal(old.length,2);
  const own={...old[0],tone:'gold'};
  s.fx.push(own);
  const h={e,a},other={e:{id:e.id+1},a};
  const env={windups:[h,other]};
  const {result}=draw(s,false,env);
  assert.deepEqual(result.windups,[other]);
  assert.deepEqual(env.windups,[h,other]);
  for(const f of old)assert.ok(writtenOnFloor(s,f));
  assert.equal(writtenOnFloor(s,own),false);
 }
});
