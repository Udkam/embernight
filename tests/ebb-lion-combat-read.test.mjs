import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {ahead,direction,dist,PI,wrap} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {touched} from '../src/game/ebb/paint.js';
import {lionAct} from '../src/game/ebb/lion-actors.js';
import {lionRail,lionDangerLive,lionRailReply} from '../src/game/ebb/lion-rail.js';
import {lionFuseLayout,paintSnippedFuses} from '../src/game/ebb/lion-fuse-sight.js';
import {creeks} from '../src/game/ebb/delta.js';
import {passage} from './ebb-pilot.mjs';

const real=process.env.EAVES_FIXTURE;
const fixture=name=>JSON.parse(readFileSync(new URL('./'+name,import.meta.url),'utf8'));
const old=fixture('ebb-lion84-fixture.json'),poses=fixture('ebb-lion86-fixture.json');
function restore(save){
 assert.ok(validCheckpoint(save));
 const j=new Crossing(save.state.seed,structuredClone(save),{},{});
 j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
function pair(){
 return restore(JSON.parse(readFileSync(resolve(real,'182d-native-natural-pair.json'),'utf8')));
}
const onRail=(z,u,v)=>ahead(ahead(z,z.a,u),z.a+PI/2,v);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

// Capture the production floor pass in world coordinates, including the
// shared alpha stack. This is a geometry test, not a screenshot comparison.
function floor(s,z,reduced=true){
 const calls=[],stack=[],noop=()=>{};
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},
  restore(){this.globalAlpha=stack.pop();}},{get:(o,k)=>o[k]??noop});
 const d=new Proxy({c,group:f=>f(),shape:(points,fill,stroke,width)=>calls.push({points,fill,stroke,width,alpha:c.globalAlpha}),
  segment:(x,y,u,v)=>calls.push({seam:[[x,y],[u,v]]}),circle:()=>calls.push({spark:true})},
  {get:(o,k)=>o[k]??noop});
 const view={viewport:{scaleX:1},project:(x,y)=>({x,y})};
 strokeLayer(d,{...s,fight:{...s.fight,strokes:[z],verse:null}},view,
  {u:1,w:1280,h:720,portrait:false},{reduced});
 assert.equal(stack.length,0);
 return calls;
}

test('a live firecracker keeps its full foot perimeter after sparks, then retires exactly once',()=>{
 const {s}=restore(old.first),z=s.fight.strokes.find(q=>q.kind==='fuse'),pad=s.p.r*.226;
 const pose=t=>({...z,t:z.wind+t});
 assert.ok(floor(s,pose(.08),false).some(q=>q.spark));
 assert.ok(!floor(s,pose(.08),true).some(q=>q.spark));
 const end=pose(z.life-z.wind-.001),late=floor(s,end,false);
 assert.ok(!late.some(q=>q.spark));
 assert.ok(late[0].alpha>=.72);
 for(const [x,y] of late[0].points){
  close(dist({x,y},z),z.r+pad);
  const a=direction(z,{x,y});
  assert.ok(touched(z,ahead(z,a,z.r+pad-.001),pad));
  assert.ok(!touched(z,ahead(z,a,z.r+pad+.001),pad));
 }
 for(const spent of [{hit:true},{cut:true},{t:z.life}])
  assert.deepEqual(floor(s,{...end,...spent}),[]);
});

test('the first live paper clears both faces and the next blast without hopping around its rim', {skip:!real},()=>{
 const save=JSON.parse(readFileSync(resolve(real,'243-lion-original-door.json'),'utf8'));
 // Orthographic approximations of the two HUD scales. The hero moves
 // normally through each wave; no positions or camera data enter a save.
 const views=[[390,844,390/482,20,16,12],[1280,720,720/805,47,31,35]];
 const bearings=[new Set(),new Set()],moved=[0,0];
 let id,greyChecked=false;
 passage({fromCheckpoint:save,collect:false,sideTrip({s,roam,battle}){
  const go=to=>roam(to,[creeks[s.id].find(q=>q.to===to)]);
  go('HourDrum');battle('HourDrum');go('LongWatch');battle('LongWatch');
 },inspect(s){
  if(s.id!=='LongWatch'||!s.fight.strokes?.length)return;
  const all=s.fight.strokes.filter(z=>z.kind==='fuse'&&!z.cut&&!z.hit&&z.t<z.life);
  if(!all.length)return;
  id??=all[0].id;
  for(const [i,[w,h,unit,sx,sy,sz]] of views.entries()){
   const project=(p,lift=.067)=>[(w/2+(p.x-s.p.x)*sx)/unit,(h/2+(p.y-s.p.y)*sy-(lift-.067)*sz)/unit];
   const layout=lionFuseLayout(s,all,project,sx/unit,w/unit,h/unit);
   for(const z of all){
    const [x,y]=project(z),p=layout.placed.get(z);
    if(x<0||y<0||x>w/unit||y>h/unit)continue;
    assert.ok(p,'every in-frame blast in this route retains a number');
    assert.equal(layout.covered(p.x,p.y,15,19,11),false);
    if(!p.from)continue;
    const dx=(p.from[0]-x)*unit/sx,dy=(p.from[1]-y)*unit/sy;
    close(Math.hypot(dx,dy),z.r+s.p.r*.226);
    for(const other of all)if(other!==z){
     const [u,v]=project(other);
     assert.ok(Math.hypot((p.x-u)*unit/sx,(p.y-v)*unit/sy)>other.r+s.p.r*.226);
    }
    if(z.id===id){
     bearings[i].add(Math.round(Math.atan2(dy,dx)*8/PI));
     moved[i]++;
    }
   }
   const removed=all.find(z=>z.snipped)?.snipped;
   if(!greyChecked&&removed){
    let paper=0;
    const draw=layout=>paintSnippedFuses({shape:()=>paper++,segment(){}},s,all,project,w/unit,h/unit,layout);
    draw();
    if(paper){
     const [x,y]=project(removed);
     draw({...layout,placed:new Map([[all[0],{x,y}]])});
     draw({...layout,covered:()=>true});
     assert.equal(paper,1);
     greyChecked=true;
    }
   }
  }
 }});
 assert.ok(greyChecked);
 for(const i of [0,1]){
  assert.ok(moved[i]>70);
  assert.equal(bearings[i].size,1);
 }
});

test('the late gong keeps the real notch open on both sides, even for a wider inherited gap',()=>{
 const {s}=restore(old.second),z=s.fight.strokes.find(q=>q.kind==='gong'),pad=s.p.r*.226;
 for(const gap of [z.gap,z.gap+.191]){
  const ring={...z,gap,t:z.life-.002};
  const commands=floor(s,ring),[rim]=commands;
  assert.ok(rim.alpha>=.72&&rim.fill);
  for(const {points} of commands)for(const [x,y] of points){
   const angle=Math.abs(wrap(direction(z,{x,y})-z.a));
   assert.ok(angle>=gap-1e-6,'no marker in the escape notch');
  }
  for(const [x,y] of rim.points)close(Math.abs(dist(z,{x,y})-z.r),z.reach+pad);
  for(const sign of [-1,1]){
   assert.ok(!touched(ring,ahead(z,z.a+sign*(gap-.001),z.r),pad));
   assert.ok(touched(ring,ahead(z,z.a+sign*(gap+.001),z.r),pad));
  }
  assert.deepEqual(floor(s,{...ring,hit:true}),[]);
 }
});

test('paired cloth covers the padded contact rectangle, with fixed single and double seams', {skip:!real},()=>{
 const {s}=pair(),pad=s.p.r*.226,[a,b]=s.fight.strokes.filter(z=>z.kind===lionRail);
 const [first,second]=[a,b].map(z=>{
  const warning=floor(s,z),unfurled=floor(s,{...z,t:z.wind-.11,verbThrown:z===b},false);
  const active=floor(s,{...z,verbThrown:true,t:z.life-.001});
  const [rim]=active;
  assert.ok(rim.fill&&rim.alpha>=.72);
  const w=z.r+pad,h=z.reach+pad;
  for(const [i,[u,v]] of [[-pad,-w],[h,-w],[h,w],[-pad,w]].entries()){
   const [x,y]=rim.points[i];
   close(dist({x,y},onRail(z,u,v)),0);
  }
  for(const u of [-pad+.001,h-.001]){
   assert.ok(touched(z,onRail(z,u,w-.001),pad));
   assert.ok(!touched(z,onRail(z,u,w+.001),pad));
  }
  const seams=q=>q.filter(x=>x.seam).map(({seam:[[x,y],[u,v]]})=>(x+u)*.5);
  const start=seams(warning);
  assert.ok(start.length>=3);
  for(const step of [unfurled,active])seams(step).forEach((x,i)=>close(x,start[i]));
  return start;
 });
 assert.equal(second.length,2*first.length);
});

test('the real one-tick release lag, inside escape, outside escape and overshoot agree with both floor cues', {skip:!real},()=>{
 for(const [offset,first,second] of [[0,true,false],[1.54,false,false],[-1.54,false,false],[3.12,false,true]]){
  const j=pair(),s=j.s,[a,b]=s.fight.strokes.filter(z=>z.kind===lionRail),hp=s.p.hp;
  const goal=ahead(s.p,direction(a,b),offset);
  let lag=false,answered=false,retired=false;
  for(let i=0;i<244;i++){
   if(a.t>=a.wind&&!a.verbThrown){
    assert.equal(lionDangerLive(a),false);
    const pre=floor(s,a)[0],live=floor(s,{...a,verbThrown:true})[0];
    assert.notEqual(pre.fill,live.fill);
    assert.ok(pre.width<live.width);
    lag=true;
   }
   if(!retired&&(a.hit||b.hit)){
    assert.deepEqual(floor(s,a.hit?a:b),[]);
    retired=true;
   }
   const e=s.enemies.find(q=>q.model==='YearLion');
   if(!answered&&lionRailReply(s,e,true)?.load){
    const p=lionAct(e,0,0,0,true);
    assert.ok(p.jaw<.1&&p.head<.1,'the first operator has settled');
    assert.ok(validCheckpoint(checkpoint(s)));
    answered=true;
   }
   const dir=direction(s.p,goal);
   j.step(dist(s.p,goal)<.08?{}:{x:Math.cos(dir),y:Math.sin(dir)});
  }
  assert.ok(lag&&answered);
  assert.equal(retired,first||second);
  assert.deepEqual([a.hit,b.hit,s.p.hp],[first,second,hp-(first||second?20:0)]);
 }
});

test('a locked old radial bow and a cloth bow read differently while a clipped leap actually lands',()=>{
 const e=restore(poses.bowLion).s.enemies.find(q=>q.model==='YearLion');
 const pose=(attack,t=0)=>lionAct({...e,attack},t,0,0,true);
 const radial=pose(e.attack),cloth={...e.attack,verbBeat:4};
 assert.ok(radial.jaw>.55&&pose(cloth).jaw<.2);
 assert.ok(radial.footLead<0&&pose(cloth).footLead>0);
 assert.deepEqual(pose(cloth),pose(cloth,87));
 const source=restore(poses.leapLion).s.enemies.find(q=>q.model==='YearLion').attack;
 for(const duration of [.095,.556]){
  const leap={...source,duration,stage:'live'};
  const apex=pose({...leap,live:duration*.5}),touch=pose({...leap,live:duration});
  assert.ok(apex.lift>0&&touch.lift<0);
  assert.ok(pose({...leap,stage:'recover',left:leap.recovery*.8}).lift<=0);
 }
});

test('the two short chain recoveries do not impersonate the end of the longer follow-up',()=>{
 for(const [id,next] of [['tiltLion','bowLion'],['shakeLion','tossLion']]){
  const e=restore(poses[id]).s.enemies.find(q=>q.model==='YearLion');
  const rest=attack=>lionAct({...e,attack,next:null},0,0,0,true);
  const finish=rest({...e.attack,stage:'recover',left:0});
  const pause=lionAct({...e,attack:null,next},0,0,0,true);
  const ready=rest({...e.attack,id:next,stage:'wind',winded:0});
  assert.deepEqual(finish,pause);
  assert.notDeepEqual(finish,rest(null));
  close(Math.round(finish.head*100)/100,Math.round(ready.head*100)/100);
  assert.deepEqual(rest({...e.attack,id:next,stage:'recover',left:0}),rest(null));
 }
});
