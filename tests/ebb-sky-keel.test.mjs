import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {areas,inside,clear} from '../src/game/land.js';
import {islands} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface as level} from '../src/game/ebb/depth.js';
import {wetLine} from '../src/game/ebb/keel-wash.js';
import {timingWheels,toothPhase} from '../src/game/ebb/sky-clockwork.js';
import {shoeLevel,leverAngle,heelCount} from '../src/game/ebb/sky-treadles.js';
import {mooringPoints} from '../src/game/ebb/orrery-mooring.js';
import {shutterRadius} from '../src/game/ebb/orrery-shutter.js';
import {reelPose,shutterLight} from '../src/game/ebb/sky-winch.js';
import {handOffer} from '../src/game/ebb/hand-offer.js';
import {gateAt} from '../src/game/ebb/moon-pool.js';
import {railCuts} from '../src/game/ebb/sky-keel.js';
import {signals} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {skyReplay} from './ebb-sky-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {handReplay,closeHand} from './ebb-hand-replay.mjs';

const o=islands.Epicycle;
const near=(a,b,d=.0001)=>assert.ok(Math.abs(a-b)<d,a+' ≠ '+b);
let stage;
const getScene=async()=>stage??=await actorStage();
const run=(j,n)=>{while(n-->0)j.step({});};

test('dry bamboo, submerged bronze and a twisted fin generate a wake only at the real crossing',()=>{
 const a=[0,level-1,0],b=[0,level+1,2],c=[2,level+1,2],d=[2,level-1,0];
 const pairs=[];
 const add=(a,b)=>pairs.push([a,b]);
 for(const y of [-.1,.1])wetLine([a,b,c,d].map(([x,,z])=>[x,level+y,z]),add);
 assert.equal(pairs.length,0);wetLine([a,b,c,d],add);
 assert.equal(pairs.length,2);
 let length=0;
 for(const [[x,z],[w,v]]of pairs){near(z,1);near(v,1);length+=Math.abs(w-x);}
 near(length,2);
});

test('32, 24 and 20 teeth share a pitch and meet the gap on the adjacent shaft',()=>{
 for(let i=0;i<2;i++){
  const [x,z,n]=timingWheels[i],[y,w,k]=timingWheels[i+1];
  near(z,w);near((y-x)/(n+k),6.564/56);
  for(const t of [0,.138,1,3.9,17.83,3478.36]){
   const centre=(toothPhase(i,t)*n+toothPhase(i+1,t)*k)/(2*Math.PI)+2*.302;
   near(centre,.5);
  }
 }
});

test('each of the four approach widths stays clear of the hull and the tall yard, with only three visors in play',async()=>{
 let sections=0;
 railCuts(o,(a,b)=>{
  for(const t of [0,.25,.5,.75,1])assert.equal(gateAt(o,a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),.147),false);
  sections++;
 });
 assert.ok(sections>86);
 const scene=await getScene(),p=new Vector3();
 const win=handReplay('boat').s;
 for(const s of [skyReplay('Epicycle-knock').s,win]){
  scene.show(s);
  for(const name of ['KeelAndVisors','FinYard','SilkFin']){
   const m=scene.named(name),points=m.geometry.attributes.position;
   const found=new Set();
   for(let i=0;i<points.count;i++){
    p.fromBufferAttribute(points,i).applyMatrix4(m.matrixWorld);
    if(p.y<.219)continue;
    const at={x:p.x,y:p.z};
    if(!inside(areas.Epicycle,at,.304))continue;
    const index=o.props.findIndex(([x,z,r])=>Math.hypot(x+o.x-p.x,z+o.y-p.z)<=r+.015);
    assert.ok(index>=0&&name==='KeelAndVisors',name+' over open deck at '+[p.x,p.z]);
    found.add(index);
   }
   assert.equal(found.size,name==='KeelAndVisors'?3:0);
  }
  const top=scene.bounds('WakeAtTheTail');
  near(top.top,level+.029);near(top.bottom,top.top);
  assert.ok(scene.bounds('TideWheel0').top<0);near(scene.bounds('HornGlass').top,0,.019);
 }
});

test('forty-eight pairs have individual yokes, waves travel from bow to stern only after victory',async()=>{
 const scene=await getScene(),s=skyReplay('Epicycle-knock').s;
 scene.show(s);
 const first=scene.named('SoleBank0-0');
 for(let r=0;r<2;r++){
  let n=0;
  for(let k=0;k<6;k++)n+=scene.named('SoleBank'+r+'-'+k).userData.pairs;
  assert.equal(n,heelCount);
  for(let i=1;i<n;i++)assert.ok(shoeLevel(i,r)-shoeLevel(i-1,r)>.86);
 }
 const before=first.rotation.z;
 const j=handReplay('boat');
 scene.show(j.s,true);
 near(first.rotation.z,before);
 const k=scene.named('TideWheel0'),a=k.rotation.y;
 run(j,37);scene.show(j.s,true);
 near(first.rotation.z,before);near(a,k.rotation.y);
 scene.show(j.s);
 for(let i=0;i<6;i++){
  const a=scene.named('SoleBank0-'+i).rotation.z,b=scene.named('SoleBank1-'+i).rotation.z;
  near((a+b)/2,before);near(a,leverAngle(0,j.s.now,true,i));
 }
 assert.ok(Math.abs(k.rotation.y-a)>.0001);
 assert.ok(scene.named('SilkFin').rotation.x>0);
 scene.show(s);
 near(scene.named('SoleBank0-0').rotation.z,before);
 assert.ok(scene.named('SilkFin').rotation.x<0);
});

for(const [slot,id] of ['west','east'].entries())test(id+' line stays on its aimed bearing and releases on impact',async()=>{
 const scene=await getScene(),j=skyReplay(id),s=j.s;
 const z=s.fight.strokes.find(z=>z.orreryPort===slot),angle=z.a;
 const [x,y]=mooringPoints[slot];
 near(z.x,o.x+x);near(z.y,o.y+y);
 assert.ok(clear({x:z.x,y:z.y},.35,o.id));
 scene.show(s);
 const p=scene.point('Hawse'+slot);
 near(p.x,z.x);near(p.y,z.y);
 assert.ok(!scene.named('TautSilk'+(1-slot)));
 const a=reelPose(s,slot);
 run(j,137);scene.show(s);
 const v=reelPose(s,slot);
 assert.ok(v.armed&&v.pull>a.pull);
 near(scene.named('TautSilk'+slot).rotation.y,-angle);
 near(scene.named('Ratchet'+slot).rotation.y,-v.rest-v.turn);
 const clone=structuredClone(s);
 clone.fight.strokes.find(z=>z.orreryPort===slot).cut=true;
 assert.equal(reelPose(clone,slot).armed,false);
 scene.show(s,true);near(scene.named('Ratchet'+slot).rotation.y,-v.rest);
 near(scene.named('Hawse'+slot).rotation.y,-angle);
 run(j,101);scene.show(s);
 assert.ok(!reelPose(s,slot).armed&&!scene.named('TautSilk'+slot));
});

test('only the high flash lights the face of a cup, with no lingering glow on a different cast',()=>{
 const mat={uniforms:{},fragmentShader:'if(wick.w>.001)'};
 const paint=shutterLight(o,mat),value=mat.uniforms.irisStroke.value;
 const j=skyReplay('iris'),s=j.s,z=s.fight.strokes.find(h=>h.kind==='skyShutter');
 paint(s,false);const before=value.w;
 run(j,98);paint(s,false);
 near(value.x,z.x);near(value.y,z.y);near(value.z,shutterRadius);assert.ok(value.w>before);
 const cups=mat.uniforms.brassCup.value;
 o.props.forEach(([x,y,r],i)=>{near(cups[i].x,o.x+x);near(cups[i].y,o.y+y);near(cups[i].z,r);});
 paint(s,true);const still=value.w;run(j,14);paint(s,true);near(still,value.w);
 paint(skyReplay('west').s,false);near(value.w,0);
});

test('the sail rests on the left palm during the real exchange, never duplicates on reload',async()=>{
 const scene=await getScene(),j=handReplay('boat'),s=j.s;
 assert.equal(signals(s).id,'letter');
 scene.show(s);const place=scene.point('ShoeInHand');
 assert.ok(Math.hypot(place.x-s.p.x,place.y-s.p.y)>.94);
 j.press('interact');
 const check=()=>{
  const q=handOffer(s),at=scene.point('ShoeInHand');
  assert.ok(q.confirmed);
  near(at.x,q.palm.x);near(at.y,q.palm.y);near(at.z,q.palm.z+.035);
 };
 scene.show(s);check();closeHand(j);run(j,1);scene.show(s,false,390/844);check();
 const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
 scene.show(replayTheater(cp).s);
 assert.ok(!scene.named('ShoeInHand'));assert.ok(scene.named('FootOfTheSky'));
 run(j,123);scene.show(s);assert.ok(!scene.named('ShoeInHand'));
 assert.equal(s.tide.arc.readings.filter(id=>id===o.id).length,1);
});
