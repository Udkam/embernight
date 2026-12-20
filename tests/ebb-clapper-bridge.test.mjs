import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from '../src/vendor/three.min.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {tideLand} from '../src/game/land.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {clockBackReady,clockBackchannel} from '../src/game/ebb/clock-backchannel.js';
import {mountClappers} from '../src/game/ebb/clapper-shed.js';
import {clapperPose,cordHole} from '../src/game/ebb/clapper-bridge.js';
import {atFish,heading} from '../src/game/ebb/clapper-fish.js';
import {clapperReplay} from './ebb-clapper-walk.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';

const home=islands.Clappers,paper=letter(home.id);
const worth=s=>[s.p.hp,s.p.maxHp,s.cash,s.stats.coins,s.stats.fights,s.p.openRoutes,
 [...s.tide.arc.readings],[...s.tide.arc.secrets]];
function ticks(j,n,check){
 const notes=[];
 for(let k=1;k<=n;k++){
  j.s.notes.length=0;
  j.step({});
  const hits=j.s.notes.filter(a=>a.clip==='stave');
  for(const a of hits)notes.push({...a,tick:k});
  check?.(j.s,k,hits);
 }
 return notes;
}

test('both waves use the physical watch stroke clock, even as hit stop separates the two sounds',()=>{
 for(const tag of ['first','last']){
  const j=clapperReplay(tag);
  const knocks=ticks(j,295,(s,k,hits)=>{
   assert.equal(clapperPose(s).thread,-1);
   assert.ok(!deepSignal(s));
   if(!hits.length)return;
   assert.equal(hits.length,1);
   const z=s.fight.strokes.find(v=>v.kind==='watch'&&v.t>=v.wind&&v.t-v.wind<.01);
   assert.ok(z?.fired);
   const i=+(z.r>5),q=clapperPose(s);
   assert.equal(hits[0].pitch,i?.79:1.21);
   assert.ok(q.strikes[i]>.99&&q.echoes[i]>.99&&q.echoes[1-i]===0);
   assert.deepEqual(clapperPose(s,true).strikes,[0,0]);
   assert.ok(clapperPose(s,true).echoes[i]>0);
   assert.equal(s.notes.filter(v=>v.clip==='peg'&&v.delay===.037).length,1);
  });
  assert.deepEqual(knocks.map(a=>a.pitch),[1.21,.79]);
  assert.ok((knocks[1].tick-knocks[0].tick)/120>.63);
 }
});

test('a real defeat, retry and re-entry do not leave a false letter, pull or phantom third stroke',()=>{
 const j=clapperReplay('first'),s=j.s;
 for(let i=0;i<3300&&!s.death;i++)j.step({});
 assert.ok(s.death);assert.equal(s.p.hp,0);
 for(let i=0;i<360&&!s.panel;i++)j.step({});
 assert.equal(s.panel?.type,'retry');
 assert.equal(clapperPose(s).letter,false);
 assert.deepEqual(clapperPose(s).echoes,[0,0]);
 j.press('accept');
 while(s.countdown)j.step({});
 assert.equal(s.id,home.id);assert.equal(s.p.hp,s.p.maxHp);
 assert.equal(s.fight.index,0);assert.equal(clapperPose(s).thread,-1);
 assert.equal(ticks(j,36).length,0);
 assert.equal(s.tide.arc.readings.includes(home.id),false);
});

test('the first pull waits for the letter to close, while the three holes remain repeatable without payment',()=>{
 const j=clapperReplay('letter'),s=j.s;
 assert.equal(deepSignal(s).id,'letter');
 const before=s.now;
 j.press('interact');
 assert.equal(s.panel?.type,'talk');
 assert.deepEqual(ticks(j,171),[]);
 assert.equal(s.now,before);
 assert.deepEqual(clapperPose(s).strikes,[0,0]);
 assert.equal(clapperPose(s).lit,false);
 j.press('accept');
 const saved=worth(s);
 const first=ticks(j,191,(s,n)=>{
  assert.equal(clapperPose(s).lit,n>=28);
  if(n<119)assert.notEqual(deepSignal(s)?.id,'plankCord');
  if(n===12){
   const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
   const born=replayTheater(cp),q=clapperPose(born.s);
   assert.ok(q.lit&&!q.letter&&q.thread===-1);
   assert.equal(ticks(born,161).length,0);
  }
 });
 assert.deepEqual(first.map(a=>a.tick),[28,105]);
 for(const k of [0,1,2,0]){
  const v=cordHole(paper,k);walkTheater(j,[[v.x,v.y]]);
  const offer=deepSignal(s);assert.equal(offer.id,'plankCord');assert.equal(offer.k,k);
  assert.notEqual(deepSignal(s,true)?.id,'plankCord');
  j.press('interact');
  const notes=ticks(j,211,(s,n)=>{
   if(n===41)j.press('interact');
   if(n<100)assert.equal(clapperPose(s).thread,k);
  });
  assert.deepEqual(notes.map(a=>a.pitch),[1.21,.79].map(p=>p*[.859,1,1.174][k]));
  assert.equal(clapperPose(s).thread,-1);
  assert.deepEqual(worth(s),saved);assert.ok(validCheckpoint(checkpoint(s)));
 }
 walkTheater(j,[[221,9]]);assert.equal(deepSignal(s).id,'recall');
 assert.equal(clockBackReady(s),false);
});

test('taking the letter never opens the south sluice, while a genuine earned old return still descends and climbs',
 {skip:!process.env.EAVES_FIXTURE},()=>{
 const closed=clapperReplay('read');
 walkTheater(closed,[[222.47,17.97]]);
 for(let i=0;i<172;i++)closed.step({x:0,y:1});
 assert.ok(!clockBackReady(closed.s)&&closed.s.p.y<21.4&&closed.s.p.floor===0);
 const open=clapperReplay('open'),s=open.s;
 assert.ok(clockBackReady(s)&&clapperPose(s).letter);
 walkTheater(open,[[paper.x,paper.y]]);
 open.press('interact');open.press('accept');ticks(open,190);
 assert.ok(clapperPose(s).lit);const prev=worth(s);
 const points=crossings[clockBackchannel].clock.points;
 for(const path of [points.slice().reverse(),points]){
  let floor=0;walkTheater(open,path,s=>floor=Math.min(floor,s.p.floor));
  assert.ok(floor<-.77);assert.deepEqual(worth(s),prev);
 }
 assert.equal(s.id,home.id);assert.ok(clapperPose(s).lit);
 assert.equal(clapperPose(s).thread,-1);
});

function mounted(){
 const group=new Group(),lamps=[];
 group.position.set(home.x,0,home.y);
 const batch=()=>{
  const faces=[];
  return {facet(points,colour){
   assert.ok(Number.isFinite(colour)&&points.flat().every(Number.isFinite));
   faces.push(points);
  },bake(material){const mesh=new Group();mesh.material=material;mesh.userData.faces=faces;return mesh;}};
 };
 const light={material:()=>({uniforms:{},fragmentShader:'float cutaway=1.;if(wick.w>.001){}'})};
 const build=mountClappers(home,paper,group,batch,light);
 const node=name=>group.getObjectByName(name);
 const draw=(s,reduced=false)=>{build(s,{reduced},lamps);group.updateMatrixWorld(true);};
 const faces=mesh=>mesh.userData.faces.map(f=>f.map(v=>new Vector3(...v).applyMatrix4(mesh.matrixWorld)));
 return {group,lamps,node,draw,faces};
}

test('the full board edge follows real support and no tall member intrudes on the playable floor',()=>{
 const {group,node,draw,faces}=mounted(),s=clapperReplay('letter').s;
 draw(s);
 const supported=(v,r)=>tideLand.support({x:v.x,y:v.z},r,s.p);
 for(const face of faces(node('SoundingBoards'))){
  for(const [k,p] of face.entries()){
   const to=face[(k+1)%face.length];
   for(let i=0;i<12;i++)assert.ok(supported(p.clone().lerp(to,i/12),.001));
  }
 }
 for(const part of group.children){
  for(const p of faces(part).flat()){
   if(p.y>.19&&p.y<2.45)assert.ok(!supported(p,.225),part.name);
  }
 }
});

// Intersect the real transformed hammer head with each front-facing
// shell quad at the same axial station and height. A negative gap means
// that the head has cut through the wood.
function gap({node,faces},k){
 const shell=node('NightWatchFish'),[x,,z]=atFish(home)(0,0,0);
 const C=Math.cos(heading),S=Math.sin(heading);
 const local=v=>{
  const u=v.x-home.x-x,w=v.z-home.y-z;
  return [u*C+w*S,v.y-shell.position.y,w*C-u*S];
 };
 const head=faces(node('WatchMallet'+k)).flat().filter(v=>v.y<3).map(local);
 let near=Infinity;
 for(const face of faces(shell)){
  if(face.length!==4)continue;
  const [a,b,c,d]=face.map(local);
  if(Math.abs(a[0]-b[0])<=.05||Math.abs(a[0]-d[0])>.00001)continue;
  for(const [x,h,z] of head){
   const u=(x-a[0])/(b[0]-a[0]);
   if(u<0||u>1)continue;
   const at=(l,r,i)=>l[i]+(r[i]-l[i])*u;
   const lo=at(a,b,1),hi=at(d,c,1);
   if(Math.abs(hi-lo)<.0001)continue;
   const t=(h-lo)/(hi-lo);
   if(t<0||t>1)continue;
   near=Math.min(near,z-at(a,b,2)*(1-t)-at(d,c,2)*t);
  }
 }
 return near;
}
test('each pull lights only one cord and both hammers meet wood on their own sound frame',()=>{
 const m=mounted(),{draw,node,lamps}=m,j=clapperReplay('letter'),s=j.s;
 draw(s);assert.ok(node('WangziStrip').visible&&!node('WudouLight').visible);
 j.press('interact');draw(s);
 assert.ok(gap(m,0)>.22&&gap(m,1)>.16);
 assert.ok(!node('WangziStrip').visible);
 assert.deepEqual([0,1,2].map(k=>node('PluckedCord'+k).visible),[false,true,false]);
 j.press('accept');
 ticks(j,187,(s,n,notes)=>{
  draw(s);
  assert.equal(lamps.length,+(n>=28));
  if(!notes.length)return;
  const k=+(notes[0].pitch<1);
  assert.ok(Math.abs(gap(m,k))<.012&&gap(m,1-k)>.165);
  assert.ok(node('WudouLight').visible&&node('WudouLight').position.y>2.67);
  assert.ok(node('SoundingBoards').material.uniforms.plankBeats.value.toArray()[k]>.99);
  draw(s,true);
  assert.ok(gap(m,0)>.22&&gap(m,1)>.16);
  assert.equal(node('WudouLight').position.y,1.69);
  assert.ok(!node('TighteningKnot').visible&&node('WudouLight').visible);
 });
 assert.ok(!node('PluckedCord1').visible&&node('WudouLight').visible);
 draw(clapperReplay('first').s);assert.equal(lamps.length,0);
});
