import test from 'node:test';
import assert from 'node:assert/strict';
import {bladeImpact,bladePainted,edgeFlecks,pinBlade,swordWake} from '../src/game/ebb/spring-blade-ink.js';
import {combatArt} from '../src/game/warnings.js';
import {threads} from '../src/game/tide/threads.js';

const frame={theta:0,phi:.7,quality:2};
const batch=rows=>({base(){},ribbon(...row){rows.push(row);}});
const xyz=a=>a.slice(0,3);
const brightest=rows=>Math.max(...rows.flat().map(q=>q[4]));
// Stand the local cutting plane on XZ, then sweep the three authored
// landmarks along Y. A new wrist matrix is enough to change the attack.
function blade(y,z=1){
 return {heel:{x:.734,y,z:z-.123},belly:{x:1.328,y,z:z+.059},tip:{x:1.801,y,z:z+.498}};
}
function contact(){
 const mark={kind:'contact',x:1.328,y:0,floor:0,height:1.059,a:0,t:0,time:.136,
  response:'edge',target:2,serial:1,material:'metal',body:'brass',size:.79,tone:'ivory'};
 const shards={...mark,kind:'shards',serial:2,time:.409,n:5,span:1.52};
 const cut={kind:'cut',key:'cut',index:0,x:0,y:0,r:2.42,a:0,serial:3,t:0,time:.211,hit:true};
 const p={x:0,y:0,z:0,floor:0,a:0,hp:110};
 const s={spring:true,id:'Aurora',tide:{voyage:true},fight:{},p,enemies:[],fields:[],shots:[],fx:[mark,shards,cut]};
 return {s,mark,shards,cut};
}
function pin({s,cut},speed=30){
 pinBlade(s,cut,[blade(-speed/120),blade(0)],ago=>blade((cut.t-ago)*speed));
}
function strike({s,mark},warning=false,reduced=false){
 const light=[],ink=[];
 const shown=edgeFlecks(mark,s,{...frame,reduced},batch(light),batch(ink),warning);
 return {light,ink,shown};
}
function brush(travel,key='cut',hit=true,s={p:{x:0,y:0}}){
 const light=[],ink=[],path=travel.map(y=>blade(y));
 swordWake(path,{key,hit},batch(ink),1,key==='draw'||key==='dive',key==='dive',true,batch(light),frame,s);
 return {light,ink};
}

test('刀尖走实刃，腕速加宽飞白，换向收窄，掠过瓷面或挥空时收墨',()=>{
 const steps=[-.8,-.4,0,.4,.8],fast=brush(steps),slow=brush(steps.map(y=>y*.05));
 const turn=brush([-.8,-.4,0,-.4,-.8]);
 assert.deepEqual(xyz(fast.light.at(-2)[2]),[1.801,.8,1.498]);
 assert.equal(fast.light[0][0][4],0);
 const width=q=>1.801-q.light[3][3][0];
 assert.ok(width(fast)>width(slow)*1.7&&width(fast)>width(turn)*1.7);
 assert.ok(brightest(fast.ink)>brightest(slow.ink)*4);
 assert.ok(brightest(fast.ink)>brightest(brush(steps,'cut',false).ink));
 const near=brush(steps,'cut',true,{p:{x:1.801,y:0}});
 assert.ok(near.light[2][2][4]<fast.light[2][2][4]*.3);
 const reverse=brush(steps,'draw'),lift=brush(steps,'lift'),dive=brush(steps,'dive');
 assert.ok(reverse.ink[5][3][1]<0&&fast.ink[5][3][1]>0);
 assert.ok(lift.ink.length>fast.ink.length&&dive.ink.length===lift.ink.length);
 assert.notDeepEqual(lift.light[3][3][3],dive.light[3][3][3]);
 for(const q of [fast,slow,turn,near,reverse,lift,dive])
  for(const v of [...q.ink,...q.light].flat()){
   assert.ok(v.flat().every(Number.isFinite));
   assert.ok(v[4]>=-1e-12&&v[4]<=1);
  }
});

test('低扫衣摆取刃高，击停锁实点，隔帧取样不沿回锋滑走',()=>{
 const a=contact();
 a.mark.height=1.335;
 pinBlade(a.s,a.cut,[blade(-.3,.31),blade(0,.31)],ago=>blade(-36*ago,.31));
 const first=strike(a),at=first.light[0][0];
 assert.ok(first.shown&&first.light.length===3&&first.ink.length===3);
 assert.ok(at[2]<.63&&at[2]>.37);
 assert.ok(first.light.every(row=>row[0].slice(0,3).every((q,i)=>q===at[i])));
 pinBlade(a.s,a.cut,[blade(1.5),blade(2)],()=>assert.fail('停帧重取挥刀'));
 assert.deepEqual(strike(a),first);
 const b=contact();b.mark.height=1.335;
 a.mark.t=a.cut.t=b.mark.t=b.cut.t=.025;
 pinBlade(b.s,b.cut,[blade(.5),blade(1)],ago=>blade(36*(.025-ago),.31));
 assert.deepEqual(strike(b),strike(a));
 assert.deepEqual(xyz(strike(a).light[0][0]),xyz(at));
 a.mark.t=a.mark.time;
 assert.equal(strike(a).shown,false);
});

test('刃口第 17、33、43 截的实点不退回控制点折线，采样次数与截面数无关',()=>{
 for(const [x,z] of [[.999712,-.049616],[1.4048,.079832],[1.690432,.296288]]){
  const a=contact();
  a.mark.x=x;a.mark.height=1+z;
  let count=0;
  pinBlade(a.s,a.cut,[blade(-.3),blade(0)],ago=>{count++;return blade(-36*ago);});
  const hit=strike(a).light[0][0];
  assert.ok(Math.hypot(hit[0]-x,hit[1],hit[2]-1-z)<1e-9);
  assert.equal(count,1);
 }
 const late=contact();
 late.mark.t=late.cut.t=.025;
 pinBlade(late.s,late.cut,[blade(0),blade(.9)]);
 assert.equal(bladeImpact(late.s,late.mark),false);
});

test('低扫的袍面反光对准两种视角下的钢刃，切换视角不移动碎屑，不盖脸',()=>{
 const a=contact(),phi=.475;
 a.s.enemies=[{id:a.mark.target,r:1.2}];
 a.mark.a=.8;
 pin(a);
 for(const theta of [0,1.11]){
  const lens=theta?{shoulder:true,boom:10.8,vista:.88,x:.27,z:.63,y:1.55}:{};
  const light=[];
  edgeFlecks(a.mark,a.s,{...frame,phi,theta,...lens},batch(light),batch([]),false);
  assert.equal(light.length,5);
  const [x,y,z]=xyz(light[0][0]);
  assert.deepEqual([x,y,z],[1.328,0,1.059]);
  function project(p){
   const dx=p[0]-(lens.x||0),dy=p[1]-(lens.z||0),dz=p[2]-(lens.y||0);
   const side=dx*Math.cos(theta)-dy*Math.sin(theta),along=dx*Math.sin(theta)+dy*Math.cos(theta);
   const depth=dz*Math.sin(phi)+along*Math.cos(phi),w=lens.vista?1-lens.vista*depth/lens.boom:1;
   return [side/w,(dz*Math.cos(phi)-along*Math.sin(phi))/w,depth];
  }
  const [u,v,d]=project(light[0][0]),[,l,r]=light[3],p=project(l),q=project(r);
  assert.ok(p[2]>d&&Math.hypot((p[0]+q[0])/2-u,(p[1]+q[1])/2-v)<.005);
 }
 const front=[];
 edgeFlecks(a.mark,a.s,{...frame,theta:-1.815,phi},batch(front),batch([]),false);
 assert.equal(front.length,3);
 Object.assign(a.s.p,{x:a.mark.x,y:a.mark.y,z:a.mark.height-1.34});
 assert.equal(strike(a).light.length,3);
});

test('实触方向随钢刃，材质与破势分层，预警收光，超出实刃的伤害留在目标上',()=>{
 const a=contact(),b=contact();
 pin(a);pin(b,-30);
 assert.deepEqual(xyz(strike(a).light[0][0]),[1.328,0,1.059]);
 assert.ok(strike(a).light[0][3][1]>0&&strike(b).light[0][3][1]<0);
 a.mark.t=.04;
 const metal=strike(a);
 a.mark.response='break';const split=strike(a),warning=strike(a,true);
 assert.ok(split.light.length>metal.light.length&&warning.light.length<metal.light.length);
 assert.ok(brightest(warning.light)<brightest(split.light)*.54);
 a.mark.response='edge';
 const colours=new Set(['china','wood','metal','paper'].map(material=>{
  a.mark.material=material;
  return strike(a).light[1][1][3].join();
 }));
 assert.equal(colours.size,4);
 const far=contact();far.mark.x=2.99;
 pin(far);
 assert.deepEqual(xyz(strike(far).light[0][0]),[2.99,0,1.059]);
});

test('挥空、敌招、受阻、格挡及另一拍的接触不会被这次实刃接管',()=>{
 for(const change of [
  a=>a.cut.hit=false,a=>a.cut.enemy=true,a=>a.cut.kind='ring',a=>a.mark.enemy=true,
  a=>a.s.spring=false,a=>a.mark.guardSerial=8,a=>a.mark.t=.01,a=>a.mark.response='glance',
  a=>a.mark.target=0,a=>a.mark.serial=9,a=>a.mark.response='cast',a=>a.mark.x=9,
  a=>a.s.fx.splice(1,0,{...a.cut,serial:2})
 ]){
  const a=contact();change(a);pin(a);
  assert.equal(bladeImpact(a.s,a.mark),false,String(change));
  assert.equal(strike(a).shown,false);
  assert.equal(bladePainted(a.s,a.shards),false);
 }
});

function hud({s},withTheatre,reduced=false){
 const marks=[];
 const d=new Proxy({group:fn=>fn()},{get:(o,k)=>o[k]??((...args)=>marks.push([k,...args]))});
 const view={viewport:{scaleX:60,scaleY:48,shoulder:true,yaw:0},
  project:(x,y,h)=>({x:700+60*x,y:450+48*y-h*32,w:1})};
 if(withTheatre)view.stats=()=>({});
 combatArt(d,s,view,{w:1440,h:810,u:1},{reduced,numbers:true});
 return marks;
}
function spray({s},reduced=false){
 const light=[];
 threads(s,0,{windups:[],falls:[],loads:[]},{trace:batch(light),dye:batch([]),glow(){},grain:()=>.4,reduced});
 return light;
}

test('实刃只替换命中和配对碎屑，减动、普通版与纯画布始终保留原反馈',()=>{
 const a=contact();
 const original=hud(a,true),quiet=hud(a,true,true),baseline=spray(a);
 assert.ok(original.length>0&&quiet.length>0&&baseline.length>0);
 pin(a);
 assert.equal(strike(a,false,true).shown,false);
 assert.deepEqual(hud(a,true),original);
 assert.equal(strike(a).shown,true);
 assert.deepEqual(spray(a),[]);
 assert.deepEqual(spray(a,true),spray(contact(),true));
 assert.ok(bladePainted(a.s,a.mark)&&bladePainted(a.s,a.shards));
 assert.deepEqual(hud(a,false),original);
 assert.deepEqual(hud(a,true,true),quiet);
 const blank=hud(a,true);
 assert.ok(blank.length<original.length);
 const stray={...a.shards,serial:7};a.s.fx.push(stray);
 assert.ok(hud(a,true).length>blank.length);
 assert.ok(!bladePainted(a.s,stray));
 a.s.fx.pop();a.s.spring=false;
 assert.deepEqual(spray(a),baseline);
 assert.deepEqual(hud(a,true),hud(a,false));
 assert.ok(hud(a,true).length>blank.length);
});

test('落燕只在实绘后替换同拍的交叉亮纹，追击、敌招及空斩仍保留',()=>{
 for(const variant of ['dive','miss','enemy','counter','other','under']){
  const a=contact();
  Object.assign(a.cut,{key:'dive',heavy:true,side:-1,tone:'mint',hit:variant!=='miss'});
  a.mark.response='weight';
  const streak={kind:'streak',x:2.165,y:0,height:1.106,serial:5,t:0,time:.211,a:0,side:-1,tone:'mint'};
  if(variant==='enemy')streak.enemy=true;
  if(variant==='other')streak.side=1;
  a.s.fx.push({kind:'smash',serial:4,t:0,time:.487},streak);
  if(variant==='counter')a.s.fx.splice(4,0,{...a.cut,serial:4});
  if(variant==='under'){
   a.mark.t=a.shards.t=a.cut.t=streak.t=.135;
   a.mark.height=.05;
   pinBlade(a.s,a.cut,[blade(-.3),blade(0)],ago=>blade(0,-.4+36*(ago-a.cut.t)));
  }else pin(a);
  assert.equal(bladePainted(a.s,streak),false);
  strike(a,false,true);
  assert.equal(bladePainted(a.s,streak),false);
  const r=strike(a);
  if(variant==='under')assert.ok(!r.shown&&!r.light.length&&!r.ink.length);
  assert.equal(bladePainted(a.s,streak),variant==='dive',variant);
 }
});
