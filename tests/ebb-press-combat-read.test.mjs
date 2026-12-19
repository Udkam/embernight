import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {mountLedger} from '../src/game/ebb/foil-stage.js';
import {counterPositions} from '../src/game/ebb/foil.js';
import {ledgerReading,pressAt,ledgerBadge} from '../src/game/ebb/foil-gesture.js';
import {foilPointer} from '../src/game/ebb/foil-sight.js';
import {receiptKnots} from '../src/game/ebb/foil-layout.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {local,clear} from '../src/game/land.js';
import {lowerMoves} from '../src/game/ebb/cast.js';
import {stageBossVerb,releaseBossVerb} from '../src/game/ebb/boss-verb-stages.js';
import {passage} from './ebb-pilot.mjs';
import {walkPresses} from './ebb-press-replay.mjs';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const model=id=>glb.scene.getObjectByName(id).clone(true);
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b);
const market=Object.fromEntries(passage({seed:214,slots:[0,1,2,3,4,5],collect:false,finish:false,
 order:[4],rim:false,market:true,prepareReturn:true,counterplay:true,stop:'DebtStall-won',
 snap:['DebtStall-start','DebtStall-change','DebtStall-world']}).images);

function presses(){
 const group=new T.Group(),benches=[];
 const put=(id,x,z,size,yaw,h)=>{
  const q=model(id);q.position.set(x,h,z);q.rotation.y=yaw;q.scale.setScalar(size);
  group.add(q);benches.push(q);return q;
 };
 const batch=()=>({cap(){},line(){},side(){},bake:()=>new T.Group()});
 const draw=mountLedger({id:'DebtStall'},put,batch,group,null);
 const prop=(n,i=0)=>benches[i].getObjectByName('ReceiptCounter'+n);
 return {prop,group,shuttle:group.getObjectByName('ReceiptShuttle'),
  frame(s,reduced=false){draw(s,{reduced});group.updateMatrixWorld(true);}};
}
function heights(mesh,select=()=>true){
 const pts=mesh.geometry.attributes.position,v=new T.Vector3();
 let low=Infinity,high=-Infinity;
 for(let i=0;i<pts.count;i++){
  v.fromBufferAttribute(pts,i);
  if(!select(v))continue;
  v.applyMatrix4(mesh.matrixWorld);low=Math.min(low,v.y);high=Math.max(high,v.y);
 }
 return [low,high];
}
test('both stall walks reach all three presses, but hitting a neighbouring handle leaves the original attack',()=>{
 const cp=market['DebtStall-change'];
 for(const rear of [false,true]){
  for(let n=-48;n<=48;n++)assert.ok(clear(local('DebtStall',[n*.11,rear?-.94:3.2]),cp.state.p.r,'DebtStall'));
  const {frame,shuttle}=presses(),traces=new Map();
  const track=s=>{
   frame(s);
   const o=s.fight.counterfoil?.order;
   if(!o||o.cut<0){assert.equal(shuttle.visible,false);return;}
   assert.ok(shuttle.visible&&o.idx!==o.cut);
   if(!traces.has(o.turn))traces.set(o.turn,[]);
   traces.get(o.turn).push(shuttle.position.x);
  };
  const ok=walkPresses(cp,{rear,inspect:track}).turns;
  const miss=walkPresses(cp,{rear,wrong:true,inspect:track}).turns;
  const stamps=ok[0].order.state.fight.counterfoil.order.list;
  // The advancing boss can catch the third swing. The first two stamps
  // and the common starting ledger still determine this rewrite.
  assert.deepEqual(stamps.slice(0,2),['empty','brace']);
  assert.deepEqual(miss[0].order.state.fight.counterfoil.order.list,stamps);
  assert.equal(ok[0].cast,'empty');assert.equal(miss[0].cast,'brace');
  assert.deepEqual(ok.map(q=>q.index),[1,2,0]);
  assert.deepEqual(miss.map(q=>q.index),[1,2,0]);
  assert.ok(miss.every(q=>q.aim!=null&&q.cut==null&&q.cast===q.key));
  assert.ok(ok[1].hp>miss[1].hp);
  for(const turn of ok){
   assert.ok(validCheckpoint(turn.order)&&validCheckpoint(turn.torn));
   assert.ok(turn.cut>0&&turn.cut<120&&turn.key!==turn.cast);
   const from=receiptKnots[turn.index].x,to=receiptKnots[turn.next].x,path=traces.get(turn.turn);
   close(path[0],from);close(path.at(-1),to);
   assert.ok(path.some(x=>Math.abs(x-from)>.1&&Math.abs(x-to)>.1));
   assert.ok(path.slice(1).every((x,i)=>(x-path[i])*(to-from)>=0));
   frame(turn.torn.state);close(shuttle.position.x,to);
   frame({...turn.torn.state,id:'HourDrum'});assert.equal(shuttle.visible,false);
   frame(turn.torn.state,true);close(shuttle.position.x,to);
  }
 }
});

test('three settled guards burn the selected sheet in place, without a transfer or a replacement attack',()=>{
 const {frame,shuttle}=presses();
 for(const rear of [true,false]){
  const [turn]=walkPresses(market['DebtStall-change'],{rear,repeated:true,inspect(s){
   frame(s);assert.equal(shuttle.visible,false);
  }}).turns;
  assert.ok(validCheckpoint(turn.order)&&validCheckpoint(turn.torn));
  assert.deepEqual(turn.order.state.fight.counterfoil.order.list,['brace','brace','brace']);
  const o=turn.torn.state.fight.counterfoil.order;
  assert.equal(o.idx,o.cut);assert.equal(o.list[o.cut],'blank');
  assert.equal(turn.cast,'blank');
  frame(turn.torn.state);assert.equal(shuttle.visible,false);
 }
});

test('both original paper meshes clear the real desk; feet lower only the occupied press and the pointer follows',()=>{
 const deck=presses(),{frame,prop,group,shuttle}=deck;
 const s=structuredClone(market['DebtStall-start'].state);
 Object.assign(s.p,local(s.id,[0,4.2]));
 const q=s.fight.counterfoil={actions:['brace','quick','charged']};
 for(const cut of [-1,0]){
  q.last={cut,at:s.fight.timer};
  frame(s);
  const top=heights(prop('Bench'),v=>Math.abs(v.x)<.63)[1];
  for(const side of ['L','R'])assert.ok(heights(prop('Leaf'+side))[0]>top);
 }
 s.enemies[0].phase=2;
 q.order={idx:0,at:s.fight.timer,cut:-1,list:q.actions.slice()};
 const at=counterPositions()[0],view={viewport:{scaleX:49},project:(x,y,z)=>({x:49*x,y:32*y-z*37})};
 const point=()=>{const v=ledgerBadge(at,pressAt(s,0,true));return view.project(v.x,v.y,v.z);};
 const previous=point();
 Object.assign(s.p,at);
 frame(s,true);
 assert.ok(prop('Bench').scale.y<.2&&prop('Bench',1).scale.y===1);
 close(prop('Ticket').getWorldPosition(new T.Vector3()).y,pressAt(s,0,true).h);
 assert.deepEqual(foilPointer(s,view,point(),true),at);
 assert.equal(foilPointer(s,view,previous,true),null);
 for(let i=0;i<3;i++)assert.equal(group.getObjectByName('PressKey'+i).parent,prop('Clamp',i));
 q.order.list[0]='blank';q.order.cut=0;frame(s);
 assert.equal(shuttle.visible,false);
 frame({...s,id:'LongWatch'});
 assert.equal(prop('Bench').scale.y,1);assert.equal(prop('Ticket').visible,false);
});

function actor(){
 const root=model('DebtGuest'),parts={};root.traverse(q=>parts[q.name]=q);
 const joint=id=>parts['DebtGuest'+id];
 return (e,b,reduced=false)=>{
  const current={...e,accounts:ledgerReading(b)};
  root.position.y=0;
  assert.ok(poseLow(current,{root,parts},.43,gesture(current),0,0,0,reduced));
  root.updateMatrixWorld(true);
  return {plate:joint('Plate').rotation.toArray(),front:joint('Plate').position.z,
   pin:joint('Spool').rotation.toArray(),head:joint('Head').rotation.y,
   left:joint('ArmL').rotation.x,right:joint('ArmR').rotation.x};
 };
}
test('the first pan drops, the opposite pan answers, and a restored cast cannot accumulate hat rotation',()=>{
 const draw=actor(),s=structuredClone(market['DebtStall-world'].state);
 const e=s.enemies[0],b=s.fight;
 Object.assign(s.p,local(s.id,[0,-4]));
 Object.assign(e,local(s.id,[0,1]));
 b.strokes=[];
 const a=e.attack={...lowerMoves.tallySeal,id:'tallySeal',stage:'wind',left:.31,live:0};
 assert.ok(stageBossVerb(s,e,a));
 const [first,second]=b.strokes,sign=first.verbSide;
 first.t=second.t=first.wind-.24;
 const held=draw(e,b);
 assert.ok(held.front>.6&&held.plate[2]*sign>.3);
 assert.deepEqual(draw(e,b),held);
 releaseBossVerb(s,e,a);
 Object.assign(a,{stage:'live',live:.075});
 first.t=second.t=first.wind+.075;
 assert.ok(draw(e,b).plate[2]*sign<-.38);
 Object.assign(a,{stage:'recover',left:.735});
 first.t=second.t=second.wind-.06;
 assert.ok(draw(e,b,true).plate[2]*sign<-.19);
 first.t=second.t=second.wind+.075;
 assert.ok(draw(e,b,true).plate[2]*sign>.29);
 second.cut=true;
 close(draw(e,b).plate[2],0);
});

test('the palm, two-handed rush and old fan have separate holds and a continuous hand-off into contact',()=>{
 // Both the borrowed beads and the unconverted fan are named tallySeal.
 // Search live windups on the two walks rather than taking the first name.
 let cp;
 for(const rear of [false,true]){
  walkPresses(market['DebtStall-change'],{rear,inspect(s){
   const a=s.enemies[0].attack;
   if(!cp&&a?.id==='tallySeal'&&a.stage==='wind'&&!a.verbBeat)cp=checkpoint(s);
  }});
  if(cp)break;
 }
 assert.ok(cp&&validCheckpoint(cp));
 const draw=actor(),s=cp.state,e=s.enemies[0];
 assert.ok(!e.attack.verbBeat&&!s.fight.strokes?.some(z=>z.kind==='ledgerBead'));
 const sample=(id,stage='wind',left=.4)=>draw({...e,attack:{...lowerMoves[id],id,stage,left,live:0}},s.fight,true);
 const palm=sample('redSeal'),rush=sample('rushTill'),fan=sample('tallySeal');
 assert.ok(palm.right<palm.left-.85);
 close(rush.left,rush.right);
 assert.ok(rush.right>fan.right+.62&&fan.plate[0]<-.23);
 for(const id of ['redSeal','rushTill','tallySeal']){
  const end=sample(id,'wind',0),start=sample(id,'live',0);
  close(end.plate[2],start.plate[2]);
  close(end.right,start.right);
  assert.ok(end.front>.4);
 }
});
