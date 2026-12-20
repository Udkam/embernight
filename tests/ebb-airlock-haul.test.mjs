import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {airlockStart,airlockInputs} from './airlock-float-replay.mjs';
import {airlockRoom,airGoal,airStops,airPull,airCell,airDock,airSpacing,airlockState,slideFloat} from '../src/game/ebb/airlock-layout.js';
import {mountAirlock} from '../src/game/ebb/airlock-set.js';
import {airTravel,guideLip,haulLine,haulAdvice} from '../src/game/ebb/airlock-haul.js';
import {inlay} from '../src/game/ebb/marquetry.js';
import {islands} from '../src/game/ebb/delta.js';
import {workSignal,table,practice} from '../src/game/ebb/workshops.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';

const data=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const source=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const bank=islands[airlockRoom],eps=1e-6;

function rig(){
 const root=new T.Group();
 const put=(name,x,z,size=1,yaw=0,h=0)=>{
  const m=source.scene.getObjectByName(name).clone(true);
  m.position.set(x,h,z);m.scale.setScalar(size);m.rotation.y=yaw;root.add(m);
  return m;
 };
 const batch=()=>{
  const points=[];
  return {facet(v){points.push(...v.flat());},bake(mat){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
   return new T.Mesh(g,mat);
  }};
 };
 const render=mountAirlock(bank,put,root,batch,{material:()=>new T.ShaderMaterial()});
 const get=n=>root.getObjectByName('Airlock'+n);
 const draw=(j,reduced=false)=>{render(j.s,{reduced});root.updateMatrixWorld(true);};
 const ropes=()=>root.children.filter(q=>q.name==='AirlockTowline81'&&q.visible);
 return {root,get,draw,ropes,box:get('Float81')};
}
const advance=(j,n,keys={})=>{for(let i=0;i<n;i++)j.step(keys);};
function pullHere(){
 const {actions}=airlockInputs([1]);
 const j=airlockStart();
 for(const [n,x,y] of actions[0].travel)advance(j,n,{x,y});
 assert.equal(workSignal(j.s).k,1);
 return j;
}
test('the actual destination, adjacent rib and side traveller agree on every unoccupied cell and bearing',()=>{
 const b=table(airlockStart().s).b;
 let count=0;
 for(let i=0;i<16;i++)if(!airStops.includes(i)&&i!==airGoal)for(const [k,[dx,dz]] of airPull.entries()){
  const path=haulLine(i,k),p=airCell(i),q=airCell(path.to);
  const expected=airStops.find(r=>{
   const a=airCell(r);
   return Math.abs(q.x+dx*airSpacing-a.x)<eps&&Math.abs(q.y+dz*airSpacing-a.y)<eps;
  });
  assert.equal(path.to,slideFloat(i,k));
  assert.equal(path.rib,expected??null,JSON.stringify([i,k]));
  assert.equal(path.seals,path.to===airGoal);
  assert.deepEqual(path.handle,[airDock*dx,airDock*dz]);
  assert.deepEqual(path.carriage,[dx?dx*guideLip:p.x,dz?dz*guideLip:p.y]);
  assert.equal(path.blocked,i===path.to);
  assert.ok(Math.abs(path.socket[0]-q.x-.957*dx)<eps&&Math.abs(path.socket[1]-q.y-.957*dz)<eps);
  const label=haulAdvice(i,k,6,b);
  assert.ok(!label.includes('先拉东索'));
  for(const [j,n] of ['北索','东索','南索','西索'].entries())assert.equal(label.includes(n),slideFloat(path.to,j)!==path.to);
  count++;
 }
 assert.equal(count,48);
});

test('only an in-reach hand gets a one-stroke preview and all five real GLB braid spans meet the travellers',()=>{
 const {root,get,box,draw,ropes}=rig();
 const pre=airlockStart();
 draw(pre);assert.equal(ropes().length,0);
 assert.equal(get('StopFace').visible,false);assert.ok(!get('Recovery').visible);
 const j=airlockStart('inlay'),before=checkpoint(j.s);
 draw(j);
 assert.equal(get('StopFace').visible,true);assert.equal(get('BearingFace').visible,false);
 assert.ok(get('Recovery').visible);
 assert.deepEqual(get('Traveller').position.toArray(),[guideLip,0,airCell(5).y]);
 const cords=ropes();assert.equal(cords.length,5);
 for(const [i,m] of cords.entries()){
  const n=m.getObjectByName('AirlockTowBraid81');
  const pos=n.geometry.attributes.position;
  const a=m.position,b=cords[i+1]?.position||new T.Vector3(airDock,.326,0);
  assert.ok(Math.abs(a.x-b.x)<eps||Math.abs(a.z-b.z)<eps);
  let low=Infinity,high=Infinity;
  const p=new T.Vector3();
  for(let k=0;k<pos.count;k++){
   p.fromBufferAttribute(pos,k).applyMatrix4(n.matrixWorld);
   low=Math.min(low,p.distanceTo(a));high=Math.min(high,p.distanceTo(b));
  }
  assert.ok(Math.max(low,high)<.174,JSON.stringify([i,low,high]));
 }
 assert.ok(get('Clasp1').rotation.z>1);
 assert.ok(box.getObjectByName('AirlockHoops'));
 assert.deepEqual(checkpoint(j.s).state,before.state);
 draw(j,true);assert.equal(ropes().length,5);
 assert.equal(root.getObjectByName('AirlockStopFace').visible,true);
});

test('a second east tug during coast does not teleport the float or advise pulling east through the same wall',()=>{
 const j=pullHere(),{box,get,draw}=rig();
 draw(j);j.press('interact');draw(j);advance(j,12);draw(j);
 assert.equal(airlockState(j.s).slot,15);
 const x=box.position.x;
 assert.ok(x> -1&&x<0);
 j.press('interact');advance(j,1);draw(j);
 assert.ok(box.position.x>x&&box.position.x-x<.24);
 assert.match(j.s.toast.msg,/已抵东舱壁/);assert.doesNotMatch(j.s.toast.msg,/东索/);
 const paused=box.position.toArray();
 draw(j);assert.deepEqual(box.position.toArray(),paused);
 advance(j,41);draw(j);
 assert.ok(get('BearingFace').visible&&box.position.y>.019);
 assert.equal(box.position.x,airCell(15).x);
 assert.equal(airlockState(j.s).steps,2);
 advance(j,30);draw(j);
 assert.equal(box.position.y,.003);
 assert.ok(validCheckpoint(checkpoint(j.s)));
});

test('a delayed first draw uses the original stroke time, a reload and reduced motion take the committed berth',()=>{
 const j=pullHere(),{draw,box}=rig();
 j.press('interact');advance(j,14);
 const p=airTravel(j.s),cp=checkpoint(j.s);
 assert.ok(!p.settled&&p.draw&&p.line.k===1&&p.x>0&&p.x<1);
 draw(j);
 assert.deepEqual(box.position.toArray(),[p.x,p.lift+.003,p.y]);
 assert.deepEqual(airTravel(j.s),p);
 assert.deepEqual(checkpoint(j.s).state,cp.state);
 const arrived=airTravel(j.s,true);
 assert.ok(arrived.settled&&arrived.x===airCell(15).x);
 const restored=new Crossing(cp.state.seed,cp,{},{});
 restored.resume();
 assert.deepEqual(airTravel(restored.s),arrived);
 draw(restored);
 assert.equal(box.position.x,airCell(15).x);
});

test('only the obsolete blocked hint is retired on resume, and the south label clears the reset handle',()=>{
 const {iFrames}=airlockInputs([1,1,-1]);
 const msg='先拉东索。铜浮箱会等碰到舱壁或舱肋才停。';
 const saved=iFrames.move2;
 function restore(text){
  const state=structuredClone(saved.state);
  state.toast.msg=text;
  const cp=checkpoint(state);
  assert.ok(validCheckpoint(cp));
  const j=new Crossing(cp.state.seed,cp,{},{});j.resume();return j;
 }
 const j=restore('没有变化。'+msg);
 assert.equal(j.s.toast,null);
 for(const other of ['机关已复位。'+msg,'这盏已应，换一盏。'])assert.equal(restore(other).s.toast.msg,other);
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 assert.equal(workSignal(j.s).k,-1);
 const before=checkpoint(j.s);
 for(const scale of [17,34]){
  const labels=[],hands=[];
  const at=(p,h=0)=>[scale*(p.x-bank.x),scale*((p.y-bank.y)*.54-h*.842)];
  const d={segment(){},text:name=>labels.push(name),circle:(x,y,_,a,b)=>hands.push(b)};
  inlay(d,j.s,at);
  assert.deepEqual(labels,['牵北索','牵东索','牵西索']);
  assert.equal(hands.filter(col=>col==='#f7c66f').length,1);
 }
 assert.deepEqual(checkpoint(j.s).state,before.state);
 j.press('interact');advance(j,16);
 const dip=airTravel(j.s);
 assert.ok(dip.reset&&!dip.draw&&!dip.line&&dip.lift<-.53);
 advance(j,19);
 assert.ok(airTravel(j.s).settled&&!airTravel(j.s).showsReset);
 assert.equal(airlockState(j.s).steps,0);
});

test('pulling the north rib before the final turn cannot leave stale advice on the closure; unrelated notices survive',()=>{
 const r=airlockInputs([0,1,0,3,0,0,1]);
 assert.match(r.cert.at(-2).advice,/北边有舱肋/);
 assert.equal(r.cert.at(-1).advice,undefined);
 assert.equal(r.rest.panel.title,'长息');
 const j=airlockStart('inlay'),notice={msg:'船坞还留着信。',left:2,total:3};
 j.s.toast=notice;j.press('interact');
 assert.deepEqual(j.s.toast,notice);
});

test('the two clasps close before the reply, remain engaged after a reload and lift again on the old unsolved save',()=>{
 const {get,draw,box,ropes}=rig();
 const j=airlockStart('inlay'),start=checkpoint(j.s);
 draw(j);j.press('interact');draw(j);
 const mid=checkpoint(j.s);assert.ok(validCheckpoint(mid));
 advance(j,33);draw(j);
 assert.ok(get('Clasp1').rotation.z>0&&get('Clasp1').rotation.z<1.302);
 advance(j,15);draw(j);
 assert.equal(j.s.panel,null);
 assert.equal(get('SealPlate81').visible,true);
 for(const side of [-1,1])assert.equal(get('Clasp'+side).rotation.z,0);
 assert.ok(!get('Recovery').visible&&!ropes().length);
 assert.equal(box.position.x,airCell(airGoal).x);
 advance(j,25);draw(j);
 assert.equal(j.s.panel?.title,'长息');
 j.press('accept');draw(j);
 const reopened=new Crossing(mid.state.seed,mid,{},{});
 reopened.resume();draw(reopened,true);
 assert.equal(get('SealPlate81').visible,true);
 assert.equal(box.position.x,airCell(airGoal).x);
 const old=new Crossing(start.state.seed,start,{},{});
 old.resume();draw(old);
 assert.equal(get('SealPlate81').visible,false);
 assert.equal(box.position.x,airCell(5).x);
 assert.equal(get('Clasp1').rotation.z,1.302);
});

test('the swinging jaws and the bed clear the actual hull on every stroke, including both walked seals and through traffic',()=>{
 const {draw,get}=rig(),source=airlockStart().s,point=new T.Vector3();
 const bodies=['FloatShell81','FloatSpool81','Hoops'].map(get);
 function bounds(m,first=0,last=m.geometry.attributes.position.count){
  const attr=m.geometry.attributes.position,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=first;i<last;i++){
   point.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld);
   lo[0]=Math.min(lo[0],point.x);lo[1]=Math.min(lo[1],point.y);lo[2]=Math.min(lo[2],point.z);
   hi[0]=Math.max(hi[0],point.x);hi[1]=Math.max(hi[1],point.y);hi[2]=Math.max(hi[2],point.z);
  }
  return {lo,hi};
 }
 // Test each beam separately. The empty space under a closed claw
 // intentionally contains the hull, so its whole bounding box is misleading.
 const parts=[[get('SealSeat81')]];
 for(const m of ['Clasp-1','Clasp1','Mouth'].map(get)){
  const n=m.geometry.attributes.position.count;
  assert.ok(n>0&&n%24===0);
  for(let i=0;i<n;i+=24)parts.push([m,i,i+24]);
 }
 const finishes=[];
 for(let i=0;i<16;i++)if(!airStops.includes(i)&&i!==airGoal)for(let k=0;k<4;k++){
  const s=structuredClone(source),start=s.now;
  s.tide.arc.inlays={Airlock:i};
  const result=practice(s,k);
  if(result.done)finishes.push([i,k]);
  for(let tick=0;tick<=46;tick++){
   s.now=start+tick/120;draw({s});
   const body=bodies.map(m=>bounds(m));
   for(const part of parts){
    const q=bounds(...part);
    for(const p of body){
     const separate=[0,1,2].some(a=>p.lo[a]>=q.hi[a]||q.lo[a]>=p.hi[a]);
     if(!separate)assert.fail([i,k,tick,part[0].name,part[1]].join('/'));
    }
   }
  }
 }
 assert.deepEqual(finishes,[[4,1],[5,1]]);
 for(const keys of [[1,0,3,0,3,1],[1,0,3,0,1]]){
  const r=airlockInputs(keys);
  assert.equal(r.cert.at(-1).before.slot,keys.length===6?4:5);
  assert.equal(r.cert.at(-1).after.sealed,true);
 }
});
