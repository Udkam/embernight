import test from 'node:test';
import assert from 'node:assert/strict';
import {gradeSupport} from '../src/game/tide/ground.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {springMartenFx} from '../src/game/ebb/spring-marten-fx.js';
import {martenMotion} from '../src/game/ebb/marten-motion.js';
import {martenDash} from '../src/game/ebb/spring-marten-fx-dash.js';
import {slipPetals} from '../src/game/ebb/spring-marten-fx-slip.js';
import {dashPad,dashBed,kickWater} from '../src/game/ebb/spring-marten-fx-water.js';

function trial(input={x:1,y:0},spring=true){
 const game=visitGarden(214,{},{spring}),{s}=game,{p}=s;
 const hero={root:{visible:true},parts:{Moonblade:{visible:true}}};
 const draw=springMartenFx(hero);
 const step=n=>{for(let i=0;i<n;i++)game.step(input);};
 function paint(reduced=false){
  const points=[];
  // Match vapor.batch's conversion from relative grade to world height.
  function batch(){
   let base=0;
   return {
    base(h){base=h;},
    ribbon(...rows){
     assert.equal(rows.length,4);
     for(const [x,z,h,rgb,a] of rows){
      assert.ok([x,z,h+base,...rgb,a].every(Number.isFinite));
      if(a>0)points.push([x,z,h+base,a]);
     }
    }
   };
  }
  const skip=draw(s,s.now,{mode:'play',quality:2,reduced},{},batch(),batch(),false);
  return {points,skip};
 }
 return {game,s,p,step,paint};
}
const blink=s=>s.fx.find(f=>f.kind==='blink'&&f.tone==='mint'&&f.time===.148);
const near=(q,[x,z])=>Math.hypot(x-q.x,z-q.y);

test('a live dash follows the actor, settles once and only replaces its own blink',()=>{
 const {game,s,p,step,paint}=trial();
 game.press('dash');
 step(3);
 const wake=s.fx.find(f=>f.kind==='wake'),start=paint();
 assert.ok(wake&&start.points.length&&!start.skip?.(wake));
 step(8);
 const before=structuredClone(s.fx),middle=paint();
 assert.ok(p.dodge&&middle.points.some(v=>near(p,v)<1.5));
 assert.deepEqual(paint().points,middle.points);
 assert.deepEqual(s.fx,before);
 step(11);
 const end=blink(s);
 assert.ok(!p.dodge&&end);
 step(3);
 const {points,skip}=paint();
 assert.ok(points.some(v=>near(end.to,v)<1.5));
 assert.ok(skip(end));
 for(const other of [wake,{...end,tone:'gold'},{...end,time:.3},{...end,enemy:true},{...end,to:null}])
  assert.ok(!skip(other));
 step(16);
 assert.ok(!blink(s)&&!paint().points.length);
});

test('a guard cancel has no landing even while the takeoff wake is alive',()=>{
 const {game,s,p,step,paint}=trial();
 game.press('dash');
 step(14);
 assert.ok(p.dodge&&paint().points.length);
 game.press('guard');
 step(1);
 assert.ok(p.guard&&!p.dodge&&!blink(s)&&s.fx.some(f=>f.kind==='wake'));
 assert.equal(paint().points.length,0);
});

test('sliding into the west bank never projects a full dash through the wall',()=>{
 const {game,s,p,step,paint}=trial({x:-1,y:0});
 step(165);
 const start={x:p.x,y:p.y};
 game.press('dash');
 step(11);
 assert.ok(p.dodge&&p.dodge.walked>2&&near(start,[p.x,p.y])<.6);
 assert.ok(paint().points.every(v=>near(start,v)<2.5));
 step(13);
 const end=blink(s),{points,skip}=paint();
 assert.ok(end&&skip(end)&&points.length);
 assert.ok(points.every(v=>near(start,v)<2.5));
});

test('the uphill landing uses the accepted height of the northern path',()=>{
 const {game,s,p,step,paint}=trial({x:0,y:-1});
 step(190);
 const low=p.floor;
 game.press('dash');
 step(22);
 const end=blink(s),height=p.floor;
 assert.ok(end&&height>low+.8);
 // The actor has continued uphill after the gust disappeared.
 step(16);
 const {points}=paint();
 assert.ok(points.length&&near(end.to,[p.x,p.y])>.7);
 assert.ok(points.every(v=>near(end.to,v)<1.15&&v[2]>=height-.04));
 assert.deepEqual(paint().points,points);
});

test('the pond keeps a low sheet of spray but the submerged grade of the wooden road stays dry',()=>{
 for(const [x,y,pond] of [[262,-141,true],[244.216,-96.286,false]]){
  const {game,s,p,step,paint}=trial();
  Object.assign(p,{x,y,floor:gradeSupport({x,y},.02,null,p)?.floor??0});
  game.step({});
  game.press('dash');
  step(22);
  const height=p.floor;
  assert.ok(blink(s)&&(pond?s.id==='Aurora':height<-.35));
  step(10);
  const {points}=paint();
  assert.ok(points.length);
  assert.equal(points.some(v=>v[2]<height+.1),pond);
 }
});

test('the dye pools and wind field own the landing reaction after the passing gust',()=>{
 for(const id of ['DyeFlat','WindField']){
  const {game,s,p,step,paint}=trial();
  const field=springFields.find(q=>q.id===id),[x,y]=field.center;
  Object.assign(p,{x,y,floor:field.sample(x,y).floor});
  game.step({});
  game.press('dash');
  step(11);
  assert.ok(p.dodge&&paint().points.length,id);
  step(21);
  const end=blink(s),{points,skip}=paint();
  assert.ok(end&&end.t>=.075&&skip(end),id);
  assert.equal(points.length,0,id);
 }
});

// Record the same two triangle strips as vapor, including transparent
// vertices. No view, random seed, scene attachment or previous draw.
function patches(draw){
 const trace=[],dye=[];
 const pen=out=>({ribbon(...r){out.push(r);}});
 draw(pen(trace),pen(dye));
 const all=[...trace,...dye];
 for(const patch of all)for(const [x,z,h,rgb,k] of patch){
  assert.ok([x,z,h,...rgb,k].every(Number.isFinite));
  assert.ok(k>=0&&k<=1);
 }
 return {trace,dye,all};
}

test('蹬起的水珠有闭合侧面，沿出射方向越过顶点，再落回同一片池水',()=>{
 const {p}=trial(),site=dashBed(p,{x:265,y:-139,floor:0});
 assert.ok(site.wet);
 const shot=t=>patches((trace,dye)=>kickWater(p,site,.71,t,.159,1,true,trace,dye));
 function centre(t){
  const {trace,dye}=shot(t);
  // The two shaded facets and one narrow glint have common poles.
  const ring=dye.findIndex(([a,,,b],i)=>a===dye[i+1]?.[0]&&b===dye[i+1]?.[3]);
  assert.ok(ring>=0);
  const [head,left,right,tail]=dye[ring],top=dye[ring+1][2];
  assert.equal(dye[ring+1][1],right);
  assert.ok(trace.some(r=>r[0]===head&&r[1]===top&&r[2]===left&&r[3]===tail));
  const diff=v=>[0,1,2].map(i=>v[i]-left[i]);
  const [x,y,z]=diff(head),[a,b,c]=diff(right),[d,e,f]=diff(top);
  assert.ok(Math.abs(x*(b*f-c*e)+y*(c*d-a*f)+z*(a*e-b*d))>1e-5);
  return [0,1,2].map(i=>(left[i]+right[i]+top[i])/3);
 }
 const a=centre(.045),b=centre(.081),c=centre(.117);
 assert.ok(a[2]>.12&&b[2]>a[2]&&b[2]>c[2]);
 assert.ok(near(site,a)<near(site,b)&&near(site,b)<near(site,c));
 for(const i of [0,1])assert.ok(Math.abs(c[i]-2*b[i]+a[i])<.003);
 assert.ok(c[2]-2*b[2]+a[2]<-.08);
 for(let tick=0;tick<20;tick++){
  const {all}=shot(tick/120);
  assert.ok(all.flat().every(v=>v[2]>site.floor&&v[2]<site.floor+.46));
 }
 assert.equal(shot(.159).all.length,0);
});

test('从石岸斜穿池边，擦身留在原处，落水认接地脚，回头后水花不跟脚走',()=>{
 const {p,s,game,step}=trial({x:-.35,y:.935});
 Object.assign(p,{x:272.023,y:-144.3,floor:0});
 game.step({});
 assert.equal(dashBed(p,p).wet,false);
 game.press('dash');
 step(5);
 const a=p.dodge.a,at=s.now;
 const graze={x:p.x,y:p.y,floor:p.floor,springSlip:true,kind:'ring',a};
 assert.equal(dashBed(p,graze).wet,false);
 // Only the effects input is supplied here. Acceptance and hit stop are
 // covered by the real first encounter in spring-marten-fx.test.mjs.
 const ink=(detail,petals)=>{
  const t=s.now-at,choice={a,left:.57-t,span:.57};
  const shot={...s,fx:[{...graze,t},...s.fx]};
  return patches((trace,dye)=>{
   martenDash(shot,trace,dye,1,detail,choice);
   if(petals)slipPetals(p,choice,trace,dye,1,detail,false);
  }).all;
 };
 let spot;
 for(let tick=5;tick<=34;tick++){
  if(tick>5)game.step(tick<=18?{x:-.35,y:.935}:tick>=23?{x:1}:{});
  const high=ink(true,true),low=ink(false,true);
  assert.ok(high.length<=110&&low.length<high.length);
  assert.deepEqual(ink(true,true),high);
  if(tick===22){
   const q=martenMotion(p);
   spot=dashBed(p,dashPad(q,q.padliftL<q.padliftR?-1:1));
   assert.ok(blink(s)&&spot.wet);
   assert.ok(ink(true,false).flat().some(v=>near(spot,v)<.13&&v[2]<.05));
  }
 }
 assert.ok(near(spot,[p.x,p.y])>.5);
 const foam=ink(true,false).flat();
 assert.ok(foam.length&&foam.every(v=>near(spot,v)<1&&near(graze,v)>2));
});

test('reduced motion and ordinary visits add no dash ribbons',()=>{
 for(const spring of [true,false]){
  const {game,s,step,paint}=trial(undefined,spring);
  game.press('dash');
  step(11);
  assert.ok(s.p.dodge);
  assert.equal(paint(spring).points.length,0);
  step(14);
  const end=blink(s),{points,skip}=paint(spring);
  assert.ok(end);
  assert.equal(points.length,0);
  if(!spring)assert.ok(!skip?.(end));
 }
});

test('踏月凭同拍同落点收掉直线，留住三刃，弯笔随左右手交替',()=>{
 const {game,p,s,step,paint}=trial();
 p.focus=100;
 game.press('art');
 step(15);
 const first=s.fx.find(f=>f.kind==='blink');
 assert.ok(first&&first.time===.27);
 for(const other of [{...first,enemy:true},{...first,t:first.t+.01},{...first,to:{x:first.to.x+.1,y:first.to.y}}]){
  s.fx.push(other);
  assert.ok(!paint().skip(other));
  s.fx.pop();
 }
 for(let i=0;i<3;i++){
  const cut=s.fx.find(f=>f.kind==='cut'&&f.index===i),jump=s.fx.findLast(f=>f.kind==='blink');
  const before=structuredClone(s.fx),{points,skip}=paint(),still=paint(true);
  assert.ok(cut?.key==='flurry'&&cut.sickle&&!skip(cut)&&skip(jump));
  assert.ok(still.skip(jump)&&!still.skip(cut)&&!still.points.length);
  assert.ok(points.length&&points.every(([x,z])=>x>=jump.x&&x<=jump.to.x&&(z-jump.y)*cut.side>=0));
  assert.ok(points.some(([,z])=>(z-jump.y)*cut.side>.12));
  assert.deepEqual(s.fx,before);
  step(18);
  const tail=paint();
  assert.ok(tail.skip(jump)&&!tail.points.length);
  if(i<2)step(i?10:7);
 }
});

test('崩山按实际落点分开两道短痕，保留钟波和敌方砸地',()=>{
 const {game,s,p,paint}=trial();
 game.press('heavy');
 for(let i=0;i<62;i++)game.step({heavy:true});
 for(let i=0;i<29;i++)game.step({});
 const hit=s.fx.find(f=>f.kind==='smash');
 assert.ok(hit&&p.swing.key==='quake');
 // Isolate the floor response after interrupting the follow-through.
 p.swing=null;
 const {points,skip}=paint();
 assert.ok(skip(hit)&&points.length&&points.every(v=>near(hit,v)<1.6));
 assert.ok(points.some(v=>v[0]>hit.x+.95)&&points.some(v=>v[0]<hit.x-.95));
 assert.ok(!skip({...hit,enemy:true})&&!skip({...hit,time:.624,r:4.69}));
 assert.equal(paint(true).points.length,0);
 for(let i=0;i<27;i++){
  game.step({});
  assert.ok(paint().points.every(v=>near(hit,v)<hit.r));
 }
 assert.ok(s.fx.includes(hit)&&paint().skip(hit)&&!paint().points.length);
});
