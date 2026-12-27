import test from 'node:test';
import assert from 'node:assert/strict';
import {areas} from '../src/game/land.js';
import {tideLand} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {serviceSlug,serviceHandle} from '../src/game/ebb/machine-cut.js';
import {layServiceDrive,serviceApron,layServiceJoints,layServiceRod,serviceJoint,mountWeightYard} from '../src/game/ebb/machine-set.js';

test('the counterweight apron ends at the real trough and stands on existing ground',()=>{
 const a=areas.Counter,faces=[];
 const drive=layServiceDrive({facet(q){faces.push(q);}},a);
 const [mx,my,h]=crossings[serviceSlug].machine.points[0];
 assert.deepEqual(serviceApron.latch,[serviceHandle.x,serviceHandle.y]);
 assert.deepEqual(serviceApron.mouth,[mx,my]);
 assert.equal(h,0);
 assert.equal(faces.length,16);
 const [x,y,z]=drive.at(drive.span,0,0);
 assert.ok(Math.hypot(x+a.x-mx,z+a.y-my,y)<1e-8);
 for(const f of faces)for(let u=0;u<=8;u++)for(let v=0;v<=8;v++){
  const p=f[0].map((x,i)=>(x*(8-u)*(8-v)+f[1][i]*u*(8-v)+f[2][i]*u*v+f[3][i]*(8-u)*v)/64);
  assert.ok(p[1]>=.014&&p[1]<=.019);
  assert.equal(tideLand.site({x:p[0]+a.x,y:p[2]+a.y},.001),'Counter');
 }
});

import {passage} from './ebb-pilot.mjs';
import {creeks,roadAllowed,finished,keyhole} from '../src/game/ebb/delta.js';
import {clockBackchannel,clockBackReady} from '../src/game/ebb/clock-backchannel.js';
import {reverseMarks} from '../src/game/ebb/pendula-rite.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

test('the same chapter entry supports public and lower journeys and a real return to the same point',()=>{
 const totals=[];
 for(const open of [true,false]){
  const trace=passage({seed:214,order:[],collect:false,finish:false,sideTrip({s,roam,walk,command,battle,menu,wait}){
   const state=()=>assert.ok(validCheckpoint(checkpoint(s)));
   const use=(id,slug)=>{
    const road=creeks[s.id].find(q=>q.to===id&&q.path.slug===slug);
    assert.ok(road&&roadAllowed(s,road.path),slug+': '+s.id+' -> '+id);
    roam(id,[road]);state();
   };
   roam('Sounding');state();
   for(const k of ['Catch','Winder','Counter']){battle(k); assert.ok(finished(s,k));}
   const path=crossings[serviceSlug];
   assert.ok(!roadAllowed(s,path));
   if(open){
    walk(serviceHandle,.7);command('interact');menu('resume');
    use('Winder',serviceSlug);use('Counter',serviceSlug);
   }else{
    const [x,y]=path.machine.points[5];
    const d=Math.hypot(x-s.p.x,y-s.p.y);
    wait(540,{x:(x-s.p.x)/d,y:(y-s.p.y)/d});
    assert.equal(s.id,'Counter');assert.equal(s.p.floor,0);
   }
   use('Winder','WinderToCounter');
   for(const k of ['Turret','Pendula']){battle(k);assert.ok(finished(s,k));}
   for(const i of open?[1,0,2]:[1]){walk(reverseMarks[i],.679);command('interact');wait(16);}
   if(s.panel)menu('resume');
   for(const k of ['Bells','Firetrail','Clappers']){battle(k);assert.ok(finished(s,k));}
   assert.equal(clockBackReady(s),open);
   if(open)use('Pendula',clockBackchannel);
   else{assert.ok(!roadAllowed(s,crossings[clockBackchannel]));roam('Firetrail');roam('Pendula');}
   roam('Counter');roam('Catch');roam('Sounding');state();
   assert.equal(s.id,'Sounding');assert.ok(s.p.hp>0);totals.push(s.cash);
  }});
  assert.equal(trace.bouts.filter(v=>v.id!=='Sounding').length,8);
 }
 assert.equal(totals[0],totals[1]);
});

test('each original key independently opens the same real Rook battle',()=>{
 for(const key of ['Winder','Counter']){
  const other=key==='Winder'?'Counter':'Winder';
  const p=passage({seed:214,order:[],collect:false,finish:false,stop:'Turret-start',sideTrip({s,roam,battle}){
   roam('Sounding');battle('Catch');
   assert.equal(keyhole(s,'Turret'),'先清发条井或配重塘');
   battle(key);
   assert.ok(finished(s,key)&&!finished(s,other));
   if(key==='Counter')battle('Pendula');
   assert.equal(keyhole(s,'Turret'),'');
   battle('Turret');
  }});
  assert.equal(p.j.s.id,'Turret');
  assert.ok(p.j.s.fight?.rookRails&&p.j.s.enemies.some(e=>e.model==='GearRook'&&e.hp>0));
  assert.ok(finished(p.j.s,key)&&!finished(p.j.s,other));
  assert.ok(validCheckpoint(checkpoint(p.j.s)));
 }
});

test('the existing spindle and the old trough overlap the sleeves at both travel limits',()=>{
 const a=areas.Counter,drive=layServiceDrive({facet(){}},a),g=[],rod=[];
 layServiceJoints({facet(q){g.push(q);}},drive.at);layServiceRod({facet(q){rod.push(q);}},drive.at);
 const {latch,outlet,rod:[rear,front],stroke}=serviceJoint;
 assert.ok(Math.abs(drive.span-outlet[1])<.00025);
 // Directly surveyed along-axis endpoints of the original model's visible
 // spindle at the height of the liner, after each original rotation.
 for(const [pin,travel] of [[.4759699,0],[.85154975,stroke]]){
  assert.ok(pin>latch[0]&&pin<latch[1]);
  assert.ok(latch[1]-(rear+travel)>.42);
  assert.ok(front+travel-outlet[0]>.5&&front+travel<outlet[1]);
 }
 assert.ok(g.length===11&&rod.length===2);
 const u=(serviceApron.mouth[0]-serviceApron.latch[0])/drive.span;
 const v=(serviceApron.mouth[1]-serviceApron.latch[1])/drive.span;
 for(const [faces,gaps] of [[g,[0]],[rod,[0,stroke]]])for(const slide of gaps)
  for(const f of faces)for(let u0=0;u0<=8;u0++)for(let v0=0;v0<=8;v0++){
   const p=f[0].map((q,i)=>(q*(8-u0)*(8-v0)+f[1][i]*u0*(8-v0)+f[2][i]*u0*v0+f[3][i]*(8-u0)*v0)/64);
   assert.ok(p[1]>.02&&p[1]<.071);
   assert.equal(tideLand.site({x:p[0]+a.x+slide*u,y:p[2]+a.y+slide*v},.001),'Counter');
  }
});

test('the real stage update moves only the old piston before/after lawful opening',()=>{
 const group={children:[],add(...nodes){this.children.push(...nodes);}};
 const machine={rotation:{y:0}};
 const count=()=>({cap(){},facet(){},bake(){return {position:{x:0,y:0,z:0}};}});
 const update=mountWeightYard(areas.Counter,group,()=>machine,count,{});
 assert.equal(group.children.length,3);
 const status=weightService=>({tide:{arc:{weightService}}});
 update(status(false));
 const p=group.children[2].position,old=[p.x,p.y,p.z],closed=machine.rotation.y;
 update(status(true));
 assert.ok(Math.abs(Math.hypot(p.x,p.z)-serviceJoint.stroke)<1e-8&&p.y===0);
 assert.notEqual(machine.rotation.y,closed);
 for(const x of group.children.slice(0,2))assert.deepEqual(Object.values(x.position),old);
 update(status(false));
 assert.deepEqual([p.x,p.y,p.z],old);
 assert.equal(machine.rotation.y,closed);
});

import {escapement,rookEscapement} from '../src/game/ebb/afterhours.js';
import {roomPlate,roomWorkPrint} from '../src/game/ebb/murals.js';

test('only the Rotary Fort print quiets ornaments; its original main dial is identical',()=>{
 const draw=render=>{
  const marks=[],record=(kind,args)=>marks.push([kind,alpha,scope.slice(),args]),scope=[];
  let alpha=1;
  const m=Object.fromEntries(['rect','line','fill','oval','round'].map(k=>[k,(...args)=>record(k,args)]));
  Object.assign(m,{grad:(...a)=>a,spot:(...a)=>a,
   rand:()=>.457,range:(a,b)=>(a+b)*.5,diff:()=>.028,
   group:(x,y,a,s,f)=>{ record('group',[x,y,a,s]);scope.push([x,y,a]);f();scope.pop();},
   alpha:(a,f)=>{const v=alpha;alpha*=a;f();alpha=v;},
  });
  render(m);return marks;
 };
 const a=draw(escapement),b=draw(rookEscapement);
 const parent=(ops,n)=>ops.filter(([k,,scope,v])=>k==='group'&&!scope.length&&v[0]===512&&v[1]===512&&v[3]===1).length-n;
 const dial=ops=>ops.filter(([k,,scope,v])=>k==='round'&&!scope.length&&v[0]===512&&v[1]===512);
 const gear=ops=>ops.filter(([k,,scope,v])=>k==='group'&&!scope.length&&[[192,317],[317,195],[356,310],[726,193],[826,325],[851,670],[710,756],[601,843],[259,719],[156,558]].some(([x,y])=>x===v[0]&&y===v[1]));
 const aux=ops=>ops.filter(([k,,scope,v])=>k==='round'&&!scope.length&&v[2]===51);
 assert.deepEqual(dial(a),dial(b));assert.ok(dial(a).length>9);
 assert.equal(parent(a,120),27);assert.equal(parent(b,120),9);
 assert.equal(gear(a).length,10);assert.equal(gear(b).length,0);
 assert.deepEqual(aux(b).map(q=>q[1]),[.29,.29,.29]);
 assert.equal(roomPlate('Turret'),null); // same old shader family
 assert.equal(roomWorkPrint('Turret'),21);
 for(const k of ['Counter','Winder','Pendula','Bells','Clappers','Gills','UnlitToll'])assert.equal(roomWorkPrint(k),null);
});

import {poseRookTorque,rookTorque} from '../src/game/ebb/rook-pose.js';
import {Euler} from '../src/vendor/three.min.js';

test('locked car poses visibly wind through launch to braking without translating any joint',()=>{
 const base={id:'turretMarch',locked:true,wind:1.036,duration:.538,recovery:1.113};
 const cases=[{stage:'wind',left:1.036},{stage:'wind',left:.31},{stage:'live',live:.24},
  {stage:'live',live:.538},{stage:'recover',left:1.113},{stage:'recover',left:.9},{stage:'recover',left:0}];
 for(const reduced of [false,true]){
  const drive=cases.map(c=>rookTorque({...base,...c},reduced));
  assert.equal(drive[0].grip,0);assert.ok(drive[1].grip>.7);
  assert.ok(drive[2].thrust>.7);assert.equal(drive[3].thrust,drive[4].thrust);
  assert.ok(drive[5].brake>.7);assert.ok(Math.abs(drive[6].brake)<1e-10);
  const parts=Object.fromEntries(['ArmL','ArmR','Head','Orbit','Body','Wheel'].map((k,i)=>[k,{rotation:new Euler(),position:[i,i+1,i+2]}]));
  const before=Object.values(parts).map(o=>o.position.slice());
  poseRookTorque({...base,...cases[5]},k=>parts[k],reduced);
  assert.ok(parts.Head.rotation.x===0&&parts.Orbit.rotation.z>.2);
  assert.deepEqual(Object.values(parts).map(o=>o.position),before);
  for(const key of ['Body','Wheel','ArmL','ArmR','Head'])assert.deepEqual(parts[key].rotation.toArray().slice(0,3),[0,0,0]);
 }
 assert.equal(rookTorque({...base,locked:false,stage:'wind',left:.2}),null);
 assert.equal(rookTorque({...base,id:'turretShot',stage:'wind',left:.2}),null);
});

import {serviceChoiceLead} from '../src/game/ebb/machine-cut.js';
test('the junction camera lead is zero at all valid lever presses, leaves the two axes distinct and cannot leak out of the fork',()=>{
 const p=(x,y)=>({x,y,floor:0}), s={id:'Counter',tide:{voyage:true,arc:{weightService:true}}};
 for(let k=0;k<360;k++){
  const a=k*Math.PI/180, q=p(serviceHandle.x+1.739*Math.cos(a),serviceHandle.y+1.739*Math.sin(a));
  assert.equal(serviceChoiceLead({...s,p:q},true),null);
  assert.equal(serviceChoiceLead({...s,p:q},false),null);
 }
 for(const q of [p(246.633,30.772),p(248.503,27.989)]){
  assert.ok(serviceChoiceLead({...s,p:q},true).x>.25);
  assert.equal(serviceChoiceLead({...s,p:q},true).z,0);
  assert.ok(serviceChoiceLead({...s,p:q},false).z>.25);
  for(const patch of [{id:'Winder'},{fight:{}},{cut:{}},{death:1},{p:p(250.146,25.118)},{p:p(247.103,32.269)}])
   assert.equal(serviceChoiceLead({...s,p:q,...patch},true),null);
 }
 for(const k of [-1,1]){
  let old=0;
  for(let n=0;n<=210;n++){
   const r=k>0?n*.055:(210-n)*.055, q=p(serviceHandle.x,serviceHandle.y+r);
   const next=serviceChoiceLead({...s,p:q},true)?.x??0;
   assert.ok(Math.abs(old-next)<.174);old=next;
  }
  assert.equal(old,0);
 }
});
