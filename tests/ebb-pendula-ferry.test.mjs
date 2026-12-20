import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {Group} from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {cache,islands} from '../src/game/ebb/delta.js';
import {clockBackReady} from '../src/game/ebb/clock-backchannel.js';
import {reverseFrame,reverseMarks,reverseMount,reverseSignal} from '../src/game/ebb/pendula-rite.js';
import {mountPendulaRite} from '../src/game/ebb/pendula-rite-set.js';
import {ferryPull,ferryLights,ferrules,towHeading,towSeats,lineAt,runs} from '../src/game/ebb/pendula-pull.js';
import {westApron,repairBay} from '../src/game/ebb/pendula-bank.js';
import {hitchingRail,lampSill,striker} from '../src/game/ebb/pendula-gear.js';
import {ferrySlipway} from '../src/game/ebb/pendula-apron.js';
import {pendulaReplay} from './ebb-pendula-ferry.mjs';

const trip=pendulaReplay(),home=islands.Pendula;
function resume(cp){
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
function mounted(){
 const group=new Group();
 const batch=()=>({facet(points,c){assert.ok(Number.isFinite(c)&&points.flat().every(Number.isFinite));},bake:()=>new Group()});
 const draw=mountPendulaRite(home,group,batch,{material:()=>({uniforms:{}})});
 return {draw,node:k=>group.getObjectByName(k)};
}
function visit(check){
 const j=resume(trip.fromCheckpoint),s=j.s;
 let count=0,notes=[];
 const drain=()=>{
  for(const a of s.notes)if(['peg','crock','stave'].includes(a.clip))notes.push({...a,time:s.now});
  s.notes.length=0;
 };
 for(const row of trip.tape){
  if(typeof row==='string'){j.press(row);drain();}
  else{
   const [n,x,y,m]=row;
   assert.equal(m,0);
   for(let k=0;k<n;k++){j.step({x,y});drain();}
  }
  count++;
  const label=Object.keys(trip.marks).find(k=>trip.marks[k]===count);
  if(label){check(label,s,ferryPull(s),notes);notes=[];}
 }
}

test('the dry run takes up slack but only the three real pulls draw the ferry home',()=>{
 const heard=[];
 let provisional;
 visit((label,s,q,notes)=>{
  const f=reverseFrame(s),lights=ferryLights(s);
  const at=['west','north','east'].indexOf(label);
  if(at>=0){
   assert.equal(q.paid,0);
   assert.equal(f.pledge,0);
   assert.ok(!cache(s,4));
   const k=[1,0,2][at],p=reverseMarks[k];
   assert.ok(q.contacts[k].called);
   assert.equal(notes.length,1);
   assert.equal(notes[0].clip,'peg');
   assert.ok(lights.some(v=>v.x===p.x&&v.y===p.y));
   assert.deepEqual(q.contacts.map(c=>c.taut),[false,false,false]);
   heard.push(notes[0]);
  }
  if(label==='still'){
   assert.equal(lights.length,1);
   assert.equal(lights[0].x,reverseMount.x);
   assert.equal(q.contacts.filter(c=>c.shown).length,3);
   assert.equal(q.contacts.filter(c=>c.light).length,0);
  }
  if(label==='first'){
   provisional=checkpoint(s);
   assert.ok(q.paid>0&&q.paid<1);
  }
  if(label==='return'){
   assert.equal(f.pledge,3);
   assert.equal(q.paid,3);
   assert.equal(reverseSignal(s),null);
   assert.equal(s.tide.arc.secrets.filter(k=>k==='cog').length,1);
   assert.equal(clockBackReady(s),false);
   assert.ok(!lights.some(v=>v.x===reverseMount.x));
  }
 });
 assert.deepEqual(heard.map(v=>v.pitch),[1.04,.87,1.21]);
 assert.ok(heard[0].pan<-.34&&Math.abs(heard[1].pan)<.02&&heard[2].pan>.41);
 const partial=resume(provisional),held=ferryPull(partial.s);
 assert.deepEqual(held.contacts.map(c=>c.taut),[false,true,false]);
 assert.ok(held.contacts.every(c=>!c.shown&&!c.called&&!c.pulse));
 assert.equal(held.paid,1);
});

test('the order is not engraved in advance, and the empty socket persists after taking the core',()=>{
 const {draw,node}=mounted();
 const teeth=()=>[0,1,2].filter(k=>node('EtchedTooth'+k).visible||node('SetTooth'+k).visible);
 visit((label,s,q)=>{
  draw(s);
  const shown={drum:[],pull:[],west:[1],north:[0,1],east:[0,1,2],still:[0,1,2]};
  if(label in shown)assert.deepEqual(teeth(),shown[label],label);
  if(label==='pull'){
   assert.ok(node('Pull1').visible);
   draw(s,{reduced:true});
   assert.ok(!node('Pull1').visible);
  }
  if(label==='still')assert.equal(q.paid,0);
  if(label==='miss')assert.ok(node('Pull2').visible);
  if(label==='return'){
   assert.ok(!node('WheelCore').visible&&node('WindHome').visible);
   const j=resume(checkpoint(s));
   draw(j.s);
   assert.equal(node('WheelCore').visible,false);
   assert.deepEqual(teeth(),[0,1,2]);
  }else if(!q.owned)assert.equal(node('WheelCore').visible,true);
 });
});

test('wrong end and repeated first tooth sound the actual next cleat, with no remote input or saved echo',()=>{
 const responses=[];
 visit((label,s,q,notes)=>{
  if(label==='miss'){
   assert.match(s.toast.msg,/从朱二重来/);
   assert.deepEqual(notes.map(n=>n.clip),['crock']);
   const j=resume(checkpoint(s));
   for(let k=0;k<145;k++)j.step({});
   assert.ok(!j.s.notes.some(n=>n.clip==='peg'));
   assert.equal(ferryPull(j.s).paid,0);
  }
  if(label==='kept'){
   assert.equal(reverseFrame(s).pledge,1);
   assert.equal(q.paid,1);
   assert.ok(q.contacts[1].taut&&!q.contacts[0].taut);
   assert.match(s.toast.msg,/首齿还在.*青一/);
   assert.deepEqual(notes.map(n=>n.clip),['crock','peg']);
   const gap=notes[1].time-notes[0].time;
   assert.ok(gap>=.41&&gap<.43);
  }
  if(label==='restart'||label==='kept'){
   const echo=notes.at(-1);
   assert.equal(echo.clip,'peg');
   assert.ok(q.contacts[reverseFrame(s).echo].called);
   responses.push(echo);
  }
 });
 assert.deepEqual(responses.map(a=>a.pitch),[1.04,.87]);
 assert.ok(responses[0].pan<-.65&&responses[1].pan>.28);
});

test('cleats meet the existing anchors, the entire skiff stays in water and the path never grows new obstructions',()=>{
 const walkable=(x,z,r)=>tideLand.support({x:home.x+x,y:home.y+z},r,
  {...trip.j.s.p,bridge:'ns',floor:0,openRoutes:0x7fffffff},null);
 for(const [k,p] of reverseMarks.entries()){
  const [x,z]=lineAt(k,1);
  assert.ok(Math.hypot(home.x+x-p.x,home.y+z-p.y)<.001);
  assert.ok(runs[k].some(([u,v])=>u===home.props[k][0]&&v===home.props[k][1]));
 }
 const b={facet(points){
  for(const [x,h,z] of points)if(h>.18)assert.ok(!walkable(x,z,.36),[x,h,z].join(','));
 }};
 westApron(home,b);repairBay(home,b);hitchingRail(b);
 const a=Math.cos(towHeading),u=Math.sin(towHeading);
 for(const s of [trip.fromCheckpoint.state,trip.j.s]){
  const {skiff}=ferryPull(s,true);
  for(const {x,beam} of towSeats)for(const t of [-1.1,-.55,0,.55,1.1]){
   assert.ok(!walkable(skiff[0]+x*a-t*beam*u,skiff[2]+x*u+t*beam*a,.01));
  }
 }
});

test('the tread covers the old stone footing and every new oil spout stays within physical tapping reach',()=>{
 const area=points=>Math.abs(points.reduce((n,[x,z],i)=>{
  const [u,v]=points[(i+1)%points.length];
  return n+x*v-z*u;
 },0))/2;
 const coverage=new Map();
 ferrySlipway(home,{facet(p){
  const h=p[0][1];
  assert.ok(h<.05&&p.every(v=>v[1]===h));
  coverage.set(h,(coverage.get(h)||0)+area(p.map(([x,,z])=>[x,z])));
 }});
 const [bed,,laid]=[...coverage.entries()].sort(([a],[b])=>a-b).map(q=>q[1]);
 assert.ok(Math.abs(bed-area(home.edge))<.0001);
 assert.ok(laid>.94*bed&&laid<=bed);
 for(const [i,{key:[x,z],spout:[u,v]}] of ferrules.entries()){
  const withinReach=(p,dx,dz)=>{
   for(const [a,,c] of p){
    const X=a+dx,Z=c+dz;
    assert.ok(Math.hypot(X-x,Z-z)<1.713);
    assert.ok(home.props.every(([m,n,r])=>Math.hypot(X-m,Z-n)>r));
   }
  };
  lampSill({facet:p=>withinReach(p,0,0)},i);
  striker({facet:p=>withinReach(p,x+u,z+v-.245)},i,true);
 }
});

test('reduced motion holds the hull steady, the two old gates only open together on a lawful return', {skip:!process.env.EAVES_FIXTURE},()=>{
 const {draw,node}=mounted();
 for(const [name,open] of [['71-awarded',false],['150-old149-Clappers-won',true],['166-real-missing-wheel',false]]){
  const cp=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+name+'.json','utf8'));
  const j=resume(cp),s=j.s;
  draw(s,{reduced:true});
  assert.equal(node('ReturnGrateFoot').visible,!open);
  const hull=node('LastFerry').position.clone();
  for(let i=0;i<81;i++)j.step({});
  draw(s,{reduced:true});
  assert.ok(node('LastFerry').position.equals(hull));
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});
