import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {areas,dist,inside,ahead,clear} from '../src/game/land.js';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {whaleBaffles} from '../src/game/ebb/whale-pressure.js';
import {whaleBaffleYaw} from '../src/game/ebb/whale-baffle-set.js';
import {wheelAt} from '../src/game/ebb/gillwheel-set.js';
import {slipPressure} from '../src/game/ebb/whale-slip.js';
import {stitchPath} from '../src/game/ebb/lung-letter.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {whaleSlipReplay,whaleSlipCheckpoint} from './ebb-whale-slip-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const o=islands.Bronchus,a=areas.Bronchus;
const {show,named,point,bounds}=await actorStage();
const steps=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
function surface(root){
 const mesh=clearanceMesh(),p=new Vector3();
 root.traverseVisible(m=>{
  if(!m.isMesh)return;
  const pos=m.geometry.attributes.position,idx=m.geometry.index;
  for(let j=0;j<(idx?.count||pos.count);j+=3){
   mesh.add([0,1,2].map(i=>p.fromBufferAttribute(pos,idx?idx.getX(j+i):j+i).applyMatrix4(m.matrixWorld).toArray()));
  }
 });
 return mesh;
}

test('the mould is hollow and the three working parts occupy the original collision feet, without hiding a stopped charge',()=>{
 const s=whaleSlipReplay('moored').s;
 show(s);
 const group=named('WhaleDrydock'),deck=surface(named('DryDockBed')),body=surface(group);
 assert.equal(group.getObjectByName('TideGauge'),undefined);
 assert.equal(group.getObjectByName('WhaleSlipPaint'),undefined);
 assert.equal(named('DryDockBed').material.uniforms.printGain.value,0);
 assert.equal(named('RepairCover').material.uniforms.printGain.value,0);
 const hull=bounds('WhaleMould');
 assert.ok(hull.bottom<ebbEstuarySurface&&hull.top>4);
 for(let x=o.x-14.1;x<o.x+14.1;x+=.105)for(let y=o.y-12.4;y<o.y+12.4;y+=.105){
  if(!inside(a,{x,y},.012))continue;
  assert.ok(deck.heights(x,y).some(h=>Math.abs(h)<.01),'through the floor at '+[x,y]);
  if(clear({x,y},.013,o.id))assert.ok(body.heights(x,y).every(h=>h<.065),'a false wall at '+[x,y]);
 }
 for(const [i,name] of ['RepairBed','GateBallast','EccentricPump'].entries()){
  const wall=a.walls[i],bed=surface(named(name));
  assert.ok(dist(point(name),wall)<.001);
  assert.ok(bounds(name).top<1.78);
  for(let k=0;k<43;k++){
   const q=ahead(wall,k*Math.PI*2/43,wall.r*.913);
   assert.ok(bed.heights(q.x,q.y).some(h=>h>.082),'invisible heel of '+name);
  }
 }
});

test('the two asymmetric ramps cover the signed survey under foot, with no upright intercepting either shoulder',()=>{
 show(whaleSlipReplay('moored').s);
 const shell=surface(named('WhaleMould'));
 for(const [slug,name] of [['GillsToBronchus','GillTimber'],['AirlockToBronchus','DuctPlate']]){
  const g=crossings[slug].lung,item=named(name),road=surface(item);
  assert.equal(item.material.uniforms.printGain.value,0);
  const points=item.geometry.attributes.position;
  const p=new Vector3();let sides=0;
  for(let i=0;i<points.count;i++){
   p.fromBufferAttribute(points,i).applyMatrix4(item.matrixWorld);
   const q=gradeProfile(g,p.x,p.z);
   if(p.y<=q.floor+.046)continue;
   assert.ok(q.edge<-.067,'raised face in the signed path '+[p.x,p.y,p.z]);
   sides++;
  }
  assert.ok(sides>100,'missing outer coaming');
  const [l,r,b,t]=g.bounds;
  for(let x=l;x<r;x+=.091)for(let y=b;y<t;y+=.091){
   const q=gradeProfile(g,x,y);
   if(q.edge<.377)continue;
   assert.ok(Math.abs(Math.max(...road.heights(x,y))-q.floor)<.031,'missing or raised deck '+[x,y]);
   assert.ok(shell.heights(x,y).every(h=>h<=q.floor+.025),'outboard timber over walk '+[x,y]);
  }
 }
});

test('a normal voyage leaves the trough, defeats the whale, follows the note and returns over both entrances',()=>{
 for(const [tag,floor,id] of [['lock',0,'Airlock'],['duct',-.64,'Airlock'],['mouth',0,o.id],
  ['carrier',1.22,o.id],['gills',0,'Gills'],['north',0,o.id],['airlock',0,'Airlock'],['east',0,o.id]]){
  const cp=whaleSlipCheckpoint(tag);
  assert.ok(validCheckpoint(cp),tag);
  const s=replayTheater(cp).s;
  assert.equal(s.id,id,tag);
  assert.ok(Math.abs(s.p.floor-floor)<.003);
  assert.ok(s.p.hp>0&&!s.fight);
  const cleared=!['lock','duct','mouth'].includes(tag);
  assert.equal(s.tide.ledger[o.key]==='won',cleared);
  assert.equal(s.tide.arc.readings.filter(q=>q===o.id).length,+cleared);
 }
});

function baffles(){
 const result=[];
 named('WhaleDrydock').traverseVisible(m=>{if(m.name.startsWith('WhaleBaffle'))result.push(m);});
 return result;
}
function checkRibs(s){
 const z=s.fight?.strokes?.find(z=>z.shape==='lee'&&!z.cut);
 const real=whaleBaffles(z),seen=baffles();
 assert.equal(seen.length,real.length);
 for(const [k,{angle,radius,asset}] of real.entries()){
  const item=seen[k];
  assert.equal(item.name,'WhaleBaffle'+asset+'80');
  assert.equal(item.rotation.y,whaleBaffleYaw(angle));
  assert.deepEqual(item.scale.toArray(),[radius,1,radius]);
  assert.deepEqual(item.position.toArray(),[z.x-o.x,.021,z.y-o.y]);
 }
 return seen.length;
}

test('a real intake draws in the hide, the exhale releases it and brine remains readable after the lips retract',()=>{
 const neutral=()=>named('BreathingPatch').geometry.attributes.position.array.slice();
 show(whaleSlipReplay('moored').s);
 const origin=neutral();
 for(const [tag,count] of [['bare-1-ready',3],['gift-1-ready',4],['bare-2-ready',3]]){
  const j=whaleSlipReplay(tag),s=j.s;
  const advance=()=>{
   const before=checkpoint(s),a=slipPressure(s);
   assert.ok(validCheckpoint(before));
   show(s);assert.equal(checkRibs(s),count);
   assert.deepEqual(checkpoint(s).state,before.state);
   const copy=replayTheater(before).s;
   assert.deepEqual(slipPressure(copy),a);
   return a;
  };
  steps(j,53);assert.ok(advance().draw>.59);
  assert.ok(named('Breather').rotation.x<-.237);
  const pulled=neutral();
  assert.notDeepEqual(pulled,origin);
  show(s,true,390/844);
  assert.deepEqual(neutral(),origin);
  assert.ok(Math.abs(named('Breather').rotation.x)<1e-8);
  assert.equal(checkRibs(s),count);
  for(let n=0;n<113&&slipPressure(s).draw;n++)j.step({});
  assert.deepEqual(advance(),{draw:0,spit:0});
  assert.deepEqual(neutral(),origin);
  for(let n=0;n<251&&slipPressure(s).spit<.75;n++)j.step({});
  assert.ok(advance().spit>.74);
  assert.ok(named('Breather').rotation.x>.095);
  assert.ok(neutral().some((v,i)=>(v-origin[i])*(pulled[i]-origin[i])<-.02));
  for(let n=0;n<125&&s.fight.strokes.some(z=>z.shape==='lee');n++)j.step({});
  show(s);
  assert.equal(checkRibs(s),0);
  assert.ok(Math.abs(named('Breather').rotation.x)<1e-8);
  assert.deepEqual(neutral(),origin);
  if(tag==='bare-2-ready')assert.ok(s.fight.strokes.some(z=>z.kind==='brine'&&z.t<z.wind));
 }
});

test('the flexible leaf cannot make a stale attack out of a cut or out-of-room pressure stroke',()=>{
 const s=whaleSlipReplay('bare-1-ready',63).s;
 const inactive={draw:0,spit:0};
 assert.ok(slipPressure(s).draw>.73);
 assert.deepEqual(slipPressure({...s,id:'Gills'}),inactive);
 assert.deepEqual(slipPressure(s,true),inactive);
 const dead=s.fight.strokes.map(z=>({...z,cut:true}));
 assert.deepEqual(slipPressure({...s,fight:{...s.fight,strokes:dead}}),inactive);
 show(s);
 assert.ok(named('Breather'));
 show(whaleSlipReplay('paper').s);
 assert.equal(named('Breather'),undefined);
 assert.ok(named('LungStitch82'));
});

test('the working cam and its submerged plunger stay joined and only the repaired float runs the wheel',()=>{
 for(const tag of ['bare','repair']){
  const j=whaleSlipReplay(tag),s=j.s;
  let first,head=0;
  const inspect=reduced=>{
   show(s,reduced);
   const a=wheelAt(s,s.now,reduced);
   assert.equal(named('PumpCam').rotation.z,a.angle);
   const pivot=point('PumpCam',.326,.069,.72),rod=point('PumpRod',0,.396,0);
   assert.ok(Math.hypot(dist(pivot,rod),pivot.z-rod.z)<.00001,'arm detached from crank');
   assert.ok(dist(point('PumpRod'),point('PumpHead'))<.00001);
   assert.ok(Math.abs(point('PumpRod').z-point('PumpHead').z)<.00001);
   assert.equal(!!named('LungSpareJoint82'),a.live);
   return point('PumpHead');
  };
  for(let i=0;i<11;i++){
   const p=inspect(false);first??=p;
   assert.ok(dist(first,p)<.00001);
   head=Math.max(head,Math.abs(first.z-p.z));steps(j,67);
  }
  assert.equal(head>.1,tag==='repair');
  const still=inspect(true);steps(j,85);
  assert.deepEqual(inspect(true),still);
 }
});

test('the real treadle, needle and note travel in order, including reduced motion and a reload mid-feed',()=>{
 const path=stitchPath(o,letter(o.id));
 for(const tag of ['repair','bare'])for(const calm of [false,true]){
  const j=whaleSlipReplay(tag),s=j.s;
  show(s,calm);
  assert.equal(named('RepairCover'),undefined);
  assert.ok(dist(point('LungLetter82'),path.inlet)<.001);
  const needle=point('LungStitchNeedle82').z;
  assert.equal(deepSignal(s)?.id,'letter');
  j.press('interact');show(s,calm);
  steps(j,17);show(s,calm);
  assert.ok(named('LungStitchTreadle82').rotation.x<-.036);
  assert.ok(dist(point('LungLetter82'),path.inlet)<.001);
  steps(j,12);show(s,calm);
  assert.ok(point('LungStitchNeedle82').z<needle-.039);
  if(calm)assert.equal(named('LungStitchWheel82').rotation.z,0);
  const midway=checkpoint(s);
  steps(j,25);show(s,calm);
  assert.ok(dist(point('LungLetter82'),path.inlet)>.3&&dist(point('LungLetter82'),path.note)>.3);
  steps(j,34);show(s,calm);
  assert.ok(dist(point('LungLetter82'),path.note)<.003);
  steps(j,13);show(s,calm);
  assert.equal(named('LungLetter82'),undefined);
  assert.equal(point('LungStitchNeedle82').z,needle);
  const restored=replayTheater(midway).s;
  show(restored,calm);
  assert.equal(named('LungLetter82'),undefined);
  assert.equal(restored.tide.arc.readings.filter(r=>r===o.id).length,1);
 }
});

test('the same actor stage neither replays a feed across saves nor carries a displaced needle into the past',()=>{
 for(const calm of [false,true]){
  const j=whaleSlipReplay('paper');
  show(j.s,calm);assert.ok(named('LungLetter82'));
  const idle=point('LungStitchNeedle82').z;
  show(whaleSlipReplay('taken').s,calm);
  assert.equal(named('LungLetter82'),undefined);
  show(j.s,calm);j.press('interact');show(j.s,calm);steps(j,30);show(j.s,calm);
  assert.ok(point('LungStitchNeedle82').z<idle-.04);
  show(whaleSlipReplay('bare').s,calm);
  assert.equal(point('LungStitchNeedle82').z,idle);
  assert.ok(named('LungLetter82'));
  show(whaleSlipReplay('east').s,calm);
  assert.equal(named('LungLetter82'),undefined);
 }
});

test('the old pressure save can lose, retry or stand down without granting a machine, paper or phantom shelter',()=>{
 for(const result of ['again','settle']){
  const j=whaleSlipReplay('gift-1-ready',52),s=j.s;
  show(s);assert.equal(checkRibs(s),4);assert.ok(slipPressure(s).draw>.35);
  for(let k=0;k<2200&&!s.panel;k++)j.step({});
  assert.equal(s.panel?.type,'retry');
  const i=s.panel.items.findIndex(q=>q.key===result);
  assert.ok(i>=0);j.press('#'+i);steps(j,121);
  show(s);
  assert.equal(checkRibs(s),0);
  assert.deepEqual(slipPressure(s),{draw:0,spit:0});
  assert.equal(!!s.fight,result==='again');
  assert.equal(s.tide.arc.rallies[o.key].held,result==='settle');
  assert.ok(named('RepairCover'));
  assert.equal(named('LungStitch82'),undefined);
  assert.equal(named('LungLetter82'),undefined);
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});
