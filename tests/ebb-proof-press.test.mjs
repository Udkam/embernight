import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {tideLand} from '../src/game/land.js';
import {lighting} from '../src/game/lacquer.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {displayedNotice} from '../src/game/hud.js';
import {islands,crossings,finished,roadAllowed,cache} from '../src/game/ebb/delta.js';
import {deepMarker,deepSignal,deepTask} from '../src/game/ebb/passage.js';
import {craftThread} from '../src/game/ebb/ally-craft.js';
import {proofPose,proofPlates} from '../src/game/ebb/proof-press.js';
import {proofCue} from '../src/game/ebb/proof-read.js';
import {puzzle} from '../src/game/ebb/lantern-rite.js';
import {pageMark,dryStroke,dryPadding,dryPosition,drySide,paperPractice,paperScore,crossedPaper} from '../src/game/ebb/paper-road.js';
import {profile} from '../src/game/ebb/quill.js';
import {paperSigns} from '../src/game/ebb/paper-sight.js';
import {mountProof,proofLanes} from '../src/game/ebb/proof-stage.js';
import {buildInkWaterway} from '../src/game/ebb/ink-waterway-set.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {haulingSpan} from '../src/game/ebb/ink-quay-lanes.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {passage} from './ebb-pilot.mjs';
import {proofWalk} from './ebb-proof-walk.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const saved=new Map(),poses=new Map(),titles=new Map();
const route=proofWalk((s,k)=>{
 if(['arrival','thread','Proof-bindBridge','Proof-inkGuard','clear','dry','wet','crossed','miss',
    'first','retained','two','signed','paid','name','out'].includes(k)){
   const cp=checkpoint(s);assert.ok(validCheckpoint(cp),k);saved.set(k,cp);
 }
 poses.set(k,[proofPose(s),proofPose(s,true)]);
 if(s.panel)titles.set(k,s.panel.title);
});
function start(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 return j;
}
const resume=k=>start(saved.get(k)).s;
const old=k=>{
 const before=structuredClone(saved.get(k).state);delete before.tide.chronicle;
 const cp=checkpoint(before);assert.ok(validCheckpoint(cp));return start(cp);
};
test('a fan print reaches Proof with an unchanged lock. The optional practice and all three stains can be skipped',()=>{
 assert.ok(route.cp.state.tide.arc.fanImprint);
 assert.ok(!roadAllowed(start(route.cp).s,crossings.PaperBackWalk));
 for(const op of route.tape)if(Array.isArray(op)){
   const [n,x,y,k]=op;
   assert.ok(Number.isInteger(n)&&n>0&&n<=3600&&Math.hypot(x,y)<=1.0001&&Number.isInteger(k)&&k>=0&&k<8);
 }
 const j=start(route.cp);
 playArcade(j,route.tape);
 assert.deepEqual(checkpoint(j.s).state,saved.get('out').state);
 const pass=proofWalk(undefined,{cp:route.cp,practice:false,stain:false});
 const s=pass.j.s;
 assert.ok(finished(s,'Proof')&&roadAllowed(s,crossings.PaperBackWalk));
 assert.equal(!!roadAllowed(s,crossings.DrownedReturn),false);
 assert.ok(!paperPractice(s)&&!cache(s,0));assert.equal(s.p.hp,102);
 assert.ok(s.p.y>-87);
});
test('Binder pursuit: one input tick decides if the kite recovers posture even though both blows land',()=>{
 const s=resume('thread');
 assert.equal(s.panel.type,'wake');
 assert.equal(craftThread(s).lead.model,'MountBinder');
 assert.match(deepTask(s),/追击装裱匠/);
 const ink=resume('Proof-bindBridge'),z=ink.fight.strokes.find(q=>q.kind==='ink');
 assert.ok(!z.aperture&&z.bridgeAt==null&&z.r===.637);assert.match(deepTask(ink),/墨线未断/);
 assert.equal(displayedNotice({...ink,toast:{msg:islands.Proof.rule}}),null);
 const event={msg:'拓印已成'};assert.equal(displayedNotice({...ink,toast:event}),event);
 assert.match(deepTask(resume('Proof-inkGuard')),/翻砚/);
 const go=t=>[t,Math.cos(-.73),Math.sin(-.73),0];
 function follow(t,key){
   const j=start(route.cp);
   playArcade(j,route.tape.slice(0,route.marks.thread));
   playArcade(j,[go(t),key,go(92-t)]);
   assert.equal(craftThread(j.s),null);assert.equal(j.s.p.hp,110);
   const [binder,kite]=j.s.enemies;
   return [binder.hp,kite.poise];
 }
 assert.deepEqual(follow(55,'heavy'),[164,0]);
 assert.deepEqual(follow(56,'heavy'),[164,25]);
 // While airFollow is active either key can start the same diving move.
 assert.deepEqual(follow(55,'light'),[164,0]);
});
test('the exercise is available before the fight. The two ink lips exactly bracket the effective opening on both sides',()=>{
 passage({fromCheckpoint:saved.get('arrival'),finish:false,collect:false,sideTrip({s,walk,command,wait}){
   assert.ok(!finished(s,'Proof'));walk(pageMark,.233);
   assert.equal(deepSignal(s)?.id,'drySheet');command('interact');wait(19);
   assert.ok(paperPractice(s)?.opened&&!s.fight);
 }});
 const wet=resume('wet'),crossed=resume('crossed');
 assert.equal(paperPractice(wet).crossed,false);assert.equal(paperPractice(crossed).crossed,true);
 assert.equal(wet.p.hp,crossed.p.hp);assert.equal(wet.cash,crossed.cash);
 assert.match(proofCue(wet),/留白/);assert.equal(proofCue(crossed),'');
 const marks=[],d={shape:pts=>{if(pts.length===3)marks.push(pts);},segment(){},diamond(){},circle(){}};
 paperSigns(d,wet,{project:(x,y)=>drySide({x,y})},{u:1});
 const w=dryStroke.aperture-dryPadding,m=dryStroke.margin;
 assert.equal(marks.length,2);
 for(const tri of marks){
   assert.ok(Math.abs(tri[0][0]-m+w)<1e-8&&Math.abs(tri[2][0]-m-w)<1e-8);
 }
 for(const side of [-1,1])for(const offset of [-.001,.001])for(const way of [-1,1]){
   const s=resume('wet'),x=m+side*(w+offset),c=profile(dryStroke,x).c;
   const prev={...dryPosition(x,c-.198*way),id:s.id};
   Object.assign(s.p,dryPosition(x,c+.198*way));
   assert.equal(crossedPaper(s,prev),offset<0);
 }
 assert.ok(!paperScore(old('dry').s));assert.equal(deepSignal(old('dry').s)?.id,undefined);
});
test('a misprint clears, a repeated first colour stays, and only the last die gives the gift on a normal or older journal',()=>{
 const order=['miss','first','retained','two','signed'];
 assert.deepEqual(order.map(k=>proofPose(resume(k)).step),[0,1,1,2,3]);
 const mark=resume('first');
 assert.match(mark.toast.msg,/压金片/);
 assert.deepEqual(deepMarker(mark,mark.id).pos,proofPlates()[2]);
 assert.match(resume('retained').toast.msg,/朱色还在/);
 assert.ok(poses.get('missPress')[0].wrong);
 assert.equal(poses.get('firstPress')[0].active,1);
 assert.ok(poses.get('firstPress')[0].push>0);
 assert.ok(poses.get('twoPress')[0].dyes[2]<1);
 assert.deepEqual(poses.get('twoPress')[1].dyes,[0,1,1]);
 assert.equal(poses.get('twoPress')[1].push,0);
 assert.deepEqual(proofPose(resume('two')).dyes,[0,1,1]);
 assert.equal(titles.get('signed'),'淡墨');assert.equal(resume('signed').panel,null);
 const complete=resume('name');assert.equal(puzzle(complete),null);
 assert.ok(cache(complete,0));assert.deepEqual(proofPose(complete).dyes,[1,1,1]);
 assert.equal(complete.tide.arc.secrets.filter(k=>k==='reed').length,1);
 for(const j of [start(saved.get('two')),old('two')]){
   assert.equal(proofPose(j.s).step,2);
   playArcade(j,route.tape.slice(route.marks.two,route.marks.paid));
   assert.ok(cache(j.s,0));assert.equal(j.s.tide.arc.secrets.filter(k=>k==='reed').length,1);
   j.press('interact');assert.equal(j.s.tide.arc.secrets.filter(k=>k==='reed').length,1);
 }
});

test('a repeated second colour rinses both impressions. The reversal settles once, with reduced motion and on reload',()=>{
 const j=start(saved.get('two')),s=j.s;
 assert.equal(deepSignal(s).action,'压金片');
 j.press('interact');playArcade(j,[[19,0,0,0]]);
 const p=proofPose(s);
 assert.equal(p.step,0);assert.equal(p.wrong,true);assert.equal(p.active,2);
 assert.ok(p.dyes[1]>0&&p.dyes[1]<1&&p.dyes[1]===p.dyes[2]);
 assert.deepEqual(proofPose(s,true).dyes,[0,0,0]);
 const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
 assert.deepEqual(proofPose(start(cp).s).dyes,[0,0,0]);
 playArcade(j,[[104,0,0,0]]);
 assert.equal(proofPose(s).active,-1);assert.deepEqual(proofPose(s).dyes,[0,0,0]);
 assert.equal(proofPose(s).next,1);assert.ok(!cache(s,0));
});

function batch(){
 const points=[];
 return {
   facet(v){for(let i=2;i<v.length;i++)points.push(...v[0],...v[i-1],...v[i]);},
   cap(v,h){this.facet(v.map(([x,z])=>[x,h,z]));},
   bake(mat){
     const geometry=new T.BufferGeometry();
     geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
     return new T.Mesh(geometry,mat);
   }
 };
}
function model(){
 const light=lighting({info:{}}),lesson=new T.Group(),hinge=new T.Group();
 lesson.name='RiverFoldLesson';hinge.name='RiverLessonLeaf';lesson.add(hinge);
 const obj=mountProof(islands.Proof,batch,light,{RiverFoldLesson:lesson});
 const world=new T.Group();world.add(obj.group);
 for(const k of ['ProofToEaves','RegistryToProof','ProofToLandscape'])world.add(proofLanes(crossings[k],batch,light));
 return {obj,world};
}
test('the newly unfolded sheet, cleared sheet and signed page survive loading or an earlier checkpoint without phantom plates',()=>{
 const {obj,world}=model(),get=k=>world.getObjectByName(k);
 const show=s=>obj.draw(s,s.now,{reduced:false});
 show(resume('arrival'));assert.ok(get('RiverFoldLesson').visible);
 show(resume('thread'));assert.ok(!get('RiverFoldLesson').visible);
 assert.ok(!get('Impression1').visible&&!get('PartialName1').visible);
 show(resume('dry'));assert.ok(get('RiverLessonLeaf').rotation.x<0);
 show(resume('wet'));assert.equal(get('RiverLessonLeaf').rotation.x,0);
 show(resume('two'));assert.ok(get('PartialName1').visible&&get('PartialName2').visible);
 assert.ok(!get('PartialName0').visible);
 show(resume('name'));assert.ok(get('PartialName0').visible);
 show(old('dry').s);assert.equal(get('RiverFoldLesson').visible,false);
 assert.ok(get('Impression0').visible&&!get('PartialName0').visible);
});
test('both ends of all three public walks stop at their own shores. The gated drain does not paint over the dry paper',()=>{
 const {obj,world}=model(),deck=clearanceMesh(),drain=clearanceMesh();
 obj.draw(resume('clear'),0,{reduced:true});
 world.updateMatrixWorld(true);
 world.traverseVisible(m=>{
   if(!m.geometry)return;
   const pos=m.geometry.attributes.position,v=new T.Vector3();
   for(let i=0;i<pos.count;i+=3){
     const face=[];
     for(let j=0;j<3;j++){
       v.fromBufferAttribute(pos,i+j).applyMatrix4(m.matrixWorld);
       assert.ok(Number.isFinite(v.x+v.y+v.z));face.push(v.toArray());
       if(v.y<.077||v.y>2.1||m.parent.name.startsWith('Impression'))continue;
       const p={x:v.x,y:v.z,floor:null,openRoutes:0x7fffffff};
       if(tideLand.support(p,.115,p))assert.ok(v.y<p.floor+.077||v.y>p.floor+2.05,m.name+JSON.stringify(face));
     }
     deck.add(face);
   }
 });
 for(const k of ['ProofToEaves','RegistryToProof','ProofToLandscape']){
   const link=crossings[k],s=haulingSpan(link),far=link.end==='Proof'?-1:1;
   for(const d of [far,-far])for(let i=0;i<40;i++){
     const u=-s.span+.04+(2*s.span-.08)*i/39,l=s.lip(d,u);
     for(let j=0;j<20;j++){
       const [x,,z]=s.at(d*(l+.061+.064*j),u);
       assert.ok(Math.max(...deck.heights(x,z))<=(d===far?.001:.02),k);
     }
     for(let j=0;j<22;j++){
       const [x,,z]=s.at(d*l*j/22,u);
       assert.ok(deck.heights(x,z).some(v=>Math.abs(v)<.04),k);
     }
   }
 }
 const way=crossings.DrownedReturn;buildInkWaterway(drain,way);
 assert.equal(proofLanes(way,batch),undefined);
 for(const x of [335.31,337.06,338.79]){
   const rim=-114.714+(x<336.563?(336.563-x)*.0928:(x-336.563)*.02631);
   for(const d of [-.42,-.18,-.04,0,.081,.20,.27,.36]){
     const z=rim+d,a=Math.max(...drain.heights(x,z)),b=Math.max(...deck.heights(x,z));
     assert.ok(Math.abs(a-gradeProfile(way.ink,x,z).floor)<.038);
     if(d>.27)assert.ok(a<b-.009);
   }
 }
});
