import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {displayedNotice} from '../src/game/hud.js';
import {front} from '../src/game/contact.js';
import {tideLand,ahead,wrap,direction} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {finished,islands,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {deepGuide,deepTask,letter} from '../src/game/ebb/passage.js';
import {squadWitness,interruptInk} from '../src/game/ebb/squad.js';
import {fanCue} from '../src/game/ebb/ink-formation.js';
import {inkResidue} from '../src/game/ebb/ink-borrow.js';
import {drawInkWitness} from '../src/game/ebb/ink-sight.js';
import {strokePadding} from '../src/game/ebb/strokes.js';
import {touched} from '../src/game/ebb/paint.js';
import {stoneGuard,drawStoneGuard,residualWing,quayHint} from '../src/game/ebb/ink-quay-read.js';
import {inkQuayRoad,haulingSpan} from '../src/game/ebb/ink-quay-lanes.js';
import {mountInkQuay} from '../src/game/ebb/ink-quay.js';
import {quayWalk,imprintWalk} from './ebb-ink-quay-walk.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

function resume(cp,tape){
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 playArcade(j,tape);
 return j.s;
}
function replay({cp,tape,j}){
 for(const op of tape)if(typeof op!=='string'){
   const [n,x,y,bits]=op;
   assert.ok(op.length===4&&Number.isInteger(n)&&n>0&&n<=3600&&Math.hypot(x,y)<=1.0001);
   assert.ok(Number.isInteger(bits)&&bits>=0&&bits<=7);
 }
 const s=resume(cp,tape);
 assert.deepEqual(checkpoint(s).state,checkpoint(j.s).state);
 assert.ok(validCheckpoint(checkpoint(s)));
 return s;
}
const flat=p=>[p.x,p.y];
function checkGuard(s,half){
 const {guard}=stoneGuard(s),arcs=[];
 drawStoneGuard(s,{shape:v=>arcs.push(v),segment(){}},flat);
 for(const sign of [-1,1]){
   const [x,y]=arcs[0].at(sign<0?0:-1);
   assert.ok(Math.abs(wrap(direction(guard,{x,y})-guard.a)-half*sign)<1e-6);
 }
}
function checkNotice(s){
 assert.equal(displayedNotice({...s,toast:{msg:islands[s.id].rule}}),null);
 const event={msg:'拓印完成'};
 assert.equal(displayedNotice({...s,toast:event}),event);
}
test('Blotter distinguishes the covering arc from the shell, names both suppliers and reports a genuine broken refill',()=>{
 const q=quayWalk('Blotter',(s,m)=>{
   if(m==='screen'){
     assert.ok(stoneGuard(s).screen);checkGuard(s,1.199);checkNotice(s);
     assert.match(deepTask(s),/绕侧翼/);
   }
   if(m==='feed'||m==='feedTwo'){
     const {source,target}=squadWitness(s);
     assert.equal(source.model,m==='feed'?'Tadpole':'Stamp');
     assert.match(deepTask(s),m==='feed'?/重击游墨/:/重击朱印童/);
     assert.equal(interruptInk(s,target,{melee:true,heavy:true}),false);
     assert.equal(interruptInk(s,source,{melee:true}),false);
   }
   if(m==='braced'){
     const {guard,braced}=stoneGuard(s);
     assert.ok(braced&&guard.stagger>0);assert.match(deepTask(s),/已续墨.*处决/);checkGuard(s,1.132);
     assert.ok(front(guard,ahead(guard,guard.a+1.131,2)));
     assert.ok(!front(guard,ahead(guard,guard.a+1.133,2)));
   }
   if(m==='Blotter-hazard')assert.match(deepTask(s),/已续墨.*绕背/);
   if(m==='release'){
     assert.equal(s.fight.inkCounts.cut,1);
     assert.equal(squadWitness(s),null);assert.doesNotMatch(deepTask(s),/朱印童/);
   }
 });
 const s=replay(q);
 assert.equal(s.id,'Washbank');assert.equal(s.p.hp,110);
 assert.ok(s.tide.arc.readings.includes('Blotter'));
});

function corners(s,r){
 const f=fanCue(s);
 assert.equal(f.r,r);assert.ok(f.locked);
 const records=[];
 for(const reduced of [true,false]){
   const drawn=[];
   drawInkWitness({shape:v=>drawn.push(v),segment(){},circle(){},diamond(){}},s,flat,26,{reduced});
   const edges=drawn.filter(a=>a.length===4);
   assert.equal(edges.length,2);
   assert.equal(drawn.filter(a=>a.length===3).length,4);
   records.push(edges[0]);
 }
 assert.deepEqual(records[0],records[1]);
 return records[0];
}
function impact(s,edge){
 const q=s.fight.strokes.find(z=>z.fanPrint),pad=strokePadding(s.p);
 for(const [x,y] of edge){
   const inside={x:x+(q.x-x)*.0004,y:y+(q.y-y)*.0004};
   const outside={x:x-(q.x-x)*.0004,y:y-(q.y-y)*.0004};
   assert.ok(touched(q,inside,pad));assert.ok(!touched(q,outside,pad));
 }
}
test('a single active kite contracts the actual square, with no stale heavy invitation after dodging',()=>{
 let edge;
 const q=quayWalk('Album',(s,m)=>{
   if(m==='spread'){
     assert.ok(!fanCue(s).locked);assert.match(deepTask(s),/一翼/);
   }
   if(m==='locked'){
     edge=corners(s,1.58);checkNotice(s);
     assert.match(deepTask(s),/窄印已定/);
     const f=fanCue(s);
     for(const e of [f.stamp,...f.wings]){
       const stunned={...s,enemies:s.enemies.map(v=>v===e?{...e,stun:.5}:v)};
       assert.equal(fanCue(stunned),null);
     }
   }
   if(m==='print'){
     impact(s,edge);assert.match(deepTask(s),/印还未退/);
   }
   if(m==='stain'){
     assert.equal(inkResidue(s)?.kind,'stamp');
     assert.ok(!residualWing(s)?.bird);assert.doesNotMatch(quayHint(s),/蓄满/);
   }
 });
 const s=replay(q);
 assert.equal(s.id,'Washbank');assert.ok(s.tide.arc.readings.includes('Album'));
 assert.ok(!s.tide.arc.fanImprint);assert.ok(!roadAllowed(s,crossings.PaperBackWalk));
});
test('a double lock remains dangerous for a stationary player and an unanswered refill still connects',()=>{
 for(const [id,marker,loss] of [['Album','still',27],['Blotter','turn',26]]){
   let hp;
   const q=quayWalk(id,(s,m)=>{
     if(m==='arrival')hp=s.p.hp;
     if(id==='Album'&&m==='locked'){
       assert.equal(fanCue(s).r,2.3);assert.match(deepTask(s),/双翼印/);
     }
     if(m===marker)assert.equal(hp-s.p.hp,loss);
   },'idle');
   replay(q);
 }
});
test('the imprint requires a charged blow through both targets and the passage also needs Proof',()=>{
 let edge,saved;
 const route=crossings.PaperBackWalk;
 const q=imprintWalk((s,k)=>{
   if(k==='lock')edge=corners(s,2.3);
   if(k==='miss')impact(s,edge);
   if(k==='returning'){
     assert.equal(residualWing(s).bird.model,'Kite');assert.match(deepTask(s),/蓄满重击/);
   }
   if(k==='charged'){
     saved=checkpoint(s);
     assert.ok(residualWing(s).release);assert.match(deepTask(s),/松开重击/);
     const ink=inkResidue(s);
     const almostGone={...s,fight:{...s.fight,timer:ink.ends-.12}};
     assert.ok(!residualWing(almostGone)?.bird);
   }
   if(k==='folded'){
     assert.ok(s.fight.inkArt.imprint);assert.match(deepTask(s),/落地追击/);
     assert.equal(s.p.hp,110);
   }
   if(k==='pending'||k==='unlocked'){
     if(k==='pending')assert.match(s.toast.msg,/先过白页渡/);
     assert.ok(s.tide.arc.fanImprint);assert.ok(finished(s,'Album'));
     assert.equal(!!roadAllowed(s,route),k==='unlocked');
     const p={x:354.37,y:-73.34,openRoutes:s.p.openRoutes,floor:0};
     assert.equal(!!tideLand.support(p,s.p.r,p),k==='unlocked');
   }
   if(k==='path')assert.ok(s.p.x>354);
 });
 const s=replay(q);
 assert.equal(s.id,'Album');assert.ok(s.p.x<346&&s.p.openRoutes&1);
 const miss=resume(q.cp,[...q.tape.slice(0,q.marks.returning),'heavy',[31,0,-1,2],[68,0,-1,0]]);
 assert.ok(!miss.fight.inkArt.imprint);
 assert.ok(validCheckpoint(saved));
 const loaded=new Crossing(saved.state.seed,saved,{},{});loaded.resume();
 assert.equal(loaded.s.panel.type,'wake');playArcade(loaded,['accept']);
 assert.ok(loaded.s.countdown>0);
 playArcade(loaded,[[loaded.s.countdown,0,0,0]]);
 assert.equal(loaded.s.fight.timer,saved.state.fight.timer);
 assert.match(quayHint(loaded.s),/松开重击/);
 playArcade(loaded,q.tape.slice(q.marks.charged,q.marks.folded));
 assert.ok(loaded.s.fight.inkArt.imprint);
});

function batch(){
 const points=[];
 return {
   facet(v){for(let i=2;i<v.length;i++)points.push(...v[0],...v[i-1],...v[i]);},
   cap(v,h){this.facet(v.map(([x,z])=>[x,h,z]));},
   bake(mat){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
     return new T.Mesh(g,mat);
   }
 };
}
function inspect(world,openRoutes){
 world.updateMatrixWorld(true);
 const v=new T.Vector3();
 world.traverseVisible(m=>{
   if(!m.geometry)return;
   const a=m.geometry.getAttribute('position');
   for(let i=0;i<a.count;i++){
     const {x,y,z}=v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);
     assert.ok(Number.isFinite(x+y+z));
     if(y<.077||y>2.07)continue;
     const p={x,y:z,floor:null,openRoutes};
     if(tideLand.support(p,.115,p))assert.ok(y<p.floor+.077||y>p.floor+2.05,JSON.stringify([m.name,x,y,z]));
   }
 });
}
function bank(id,light){
 return mountInkQuay(islands[id],batch,light,letter(id));
}
test('all four turning sections follow the surveyed lips and keep the channel clear',()=>{
 const light=lighting({info:{}}),world=new T.Group();
 assert.equal(inkQuayRoad(crossings.WashbankToAlbum,batch,light),undefined);
 for(const name of ['BlotterToRegistry','AlbumToProof','BlotterToAlbum','PaperBackWalk']){
   const link=crossings[name],span=haulingSpan(link);
   world.add(inkQuayRoad(link,batch,light));
   for(const u of [-span.span+.216,0,span.span-.216]){
     const left=span.at(-1e-8,u),right=span.at(1e-8,u);
     assert.ok(Math.hypot(...left.map((q,i)=>q-right[i]))<1e-6);
     for(let i=-54;i<=54;i++){
       const [x,h,y]=span.at(i*(i<0?span.from:span.to)/54,u);
       const p={x,y,floor:null,openRoutes:0x7fffffff};
       assert.ok(tideLand.support(p,.115,p));assert.ok(Math.abs(h-p.floor)<.04);
     }
   }
 }
 const west=bank('Blotter',light),fan=bank('Album',light);
 world.add(west.group,fan.group);
 const way=world.getObjectByName('UnrolledPaperWay');
 imprintWalk((s,k)=>{
   if(!['pending','unlocked'].includes(k))return;
   for(const room of [west,fan])room.draw(s,s.now,{reduced:false});
   way.visible=!!roadAllowed(s,crossings.PaperBackWalk);
   assert.equal(world.getObjectByName('DryingTrays').visible,!way.visible);
   assert.equal(world.getObjectByName('BackwalkImpression').visible,!way.visible);
   inspect(world,s.p.openRoutes);
 });
});
test('the easel unfolds on the seal clock and folds the second figure only with the read letter',()=>{
 const light=lighting({info:{}}),room=bank('Album',light);
 const part=name=>room.group.getObjectByName(name),fan=part('PleatedBridge');
 const read=()=>Array.from(fan.geometry.getAttribute('position').array);
 const poses={};
 let snapshot;
 const q=quayWalk('Album',(s,k)=>{
   room.draw(s,s.now,{reduced:false});
   if(['locked','stain','paper'].includes(k)){
     poses[k]=read();room.draw(s,s.now,{reduced:false});assert.deepEqual(read(),poses[k]);
   }
   if(k==='paper'){
     assert.ok(part('LostFigure').visible&&part('UnfoldedLetter').visible);
     snapshot=checkpoint(s);
   }
   if(k==='taken')assert.ok(!part('UnfoldedLetter').visible);
   if(k==='north'){
     assert.ok(!part('LostFigure').visible);
     assert.notDeepEqual(read(),poses.paper);
   }
 });
 assert.notDeepEqual(poses.locked,poses.stain);
 const loaded=resume(snapshot,[]);
 room.draw(loaded,loaded.now,{reduced:true});
 assert.deepEqual(read(),poses.paper);assert.ok(part('LostFigure').visible);
 const frozen=[];
 for(const k of ['locked','print','stain']){
   const state=resume(q.cp,q.tape.slice(0,q.marks[k]));
   room.draw(state,state.now,{reduced:true});frozen.push(read());
 }
 assert.deepEqual(frozen[0],frozen[1]);assert.deepEqual(frozen[1],frozen[2]);
});
test('the return compass rounds the paper-back elbow instead of pointing across water. A pinned crossing keeps going north',()=>{
 const q=imprintWalk((s,k)=>{
   if(!['path','drapes','eaves','again','home'].includes(k))return;
   for(const pin of [null,'Album','Eaves','Proof']){
     const g=deepGuide({...s,pin});
     if(k==='drapes'||k==='eaves'){
       const i=pin==='Eaves'?2:1;
       assert.deepEqual([g.pos.x,g.pos.y],crossings.PaperBackWalk.points[i]);
     }
     if(!pin)assert.equal(g.signal,'letter');
     let a=s.p;
     for(const b of g.line){
       for(let i=1;i<=80;i++){
         const p={x:a.x+(b.x-a.x)*i/80,y:a.y+(b.y-a.y)*i/80,floor:0,openRoutes:s.p.openRoutes};
         assert.ok(tideLand.support(p,s.p.r,p),JSON.stringify([pin,k,p]));
       }
       a=b;
     }
   }
 },true);
 const s=replay(q);
 assert.equal(s.id,'Album');assert.equal(s.p.hp,102);
});
