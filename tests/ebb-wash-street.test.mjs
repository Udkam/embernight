import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {chargeReady,moves} from '../src/game/catalog.js';
import {ahead,direction,local,tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {displayedNotice} from '../src/game/hud.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {finished,islands,crossings} from '../src/game/ebb/delta.js';
import {deepSignal,deepTask,letter} from '../src/game/ebb/passage.js';
import {dockPrompt,canFerry,whiteMargin,brief} from '../src/game/ebb/ferry.js';
import {inkResidue,inkLiftTarget} from '../src/game/ebb/ink-borrow.js';
import {squadWitness} from '../src/game/ebb/squad.js';
import {washFoot} from '../src/game/ebb/wash-reading.js';
import {mountWashShelf} from '../src/game/ebb/wash-terrace.js';
import {mountWhiteTrace,whiteLeaves} from '../src/game/ebb/wash-landing.js';
import {dryFork,washFork} from '../src/game/ebb/wash-fork.js';
import {stain} from '../src/game/ebb/festival-joinery.js';
import {washWalk,washEntry} from './ebb-wash-walk.mjs';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

function walk(key,visit=()=>{}){
 const q=washWalk(key,visit),cp=washEntry(key);
 assert.ok(validCheckpoint(cp));
 for(const op of q.tape)if(typeof op!=='string'){
   const [n,x,y,bits]=op;
   assert.ok(op.length===4&&Number.isInteger(n)&&n>0&&n<=3600&&Math.hypot(x,y)<=1.0001);
   assert.ok(Number.isInteger(bits)&&bits>=0&&bits<=7);
 }
 const j=new Crossing(cp.state.seed,cp,{},{});
 j.resume();playArcade(j,q.tape);
 assert.deepEqual(checkpoint(j.s).state,checkpoint(q.j.s).state);
 assert.ok(validCheckpoint(checkpoint(j.s)));
 return j.s;
}

test('first dry tip uses the actual interpolated crossing, including the 3.5 cm near-miss pair',()=>{
 const boundary=321+brief[0][0][0]-whiteMargin;
 const feet=[];
 for(const key of ['outside','inside']){
   const s=walk(key,(s,m)=>{
     if(m!=='one')return;
     feet.push(s.p.x);
     assert.equal(s.p.x>boundary,key==='inside');
     assert.match(deepTask(s),key==='inside'?/第二笔.*左/:/退到第一笔/);
   });
   assert.equal(canFerry(s,'Proof'),key==='inside');
   assert.equal(s.id,key==='inside'?'Proof':'Washbank');
 }
 assert.ok(feet[1]-feet[0]>.031&&feet[1]-feet[0]<.04);
});

test('retreat only behind the first stroke, pick up the next side, board from the same slip',()=>{
 for(const key of ['retry','charter']){
   const s=walk(key,(s,m)=>{
     if(m==='miss')assert.match(deepTask(s),/可直接过桥/);
     if(m==='reverse')assert.ok(-s.p.y>12.422&&-s.p.y<brief[0][0][1]);
     if(m==='one')assert.match(deepTask(s),/第二笔.*左/);
     if(m==='two')assert.match(deepTask(s),/第三笔.*右/);
     if(m==='slip'){
       assert.equal(dockPrompt(s)?.target,'Proof');
       assert.match(deepTask(s),/白页渡.*步行/);
     }
   });
   assert.equal(s.id,'Proof');assert.deepEqual(s.tide.arc.ferries,['reed']);
 }
});

test('walking past the failed lesson still starts the charge at the original footprint and costs 21 HP',()=>{
 let point,base;
 const s=walk('street',(s,m)=>{
   if(m==='arena')base=s.p.hp;
   if(m==='line'||m==='lock'){
     const pair=squadWitness(s);
     assert.ok(pair?.draft);assert.match(deepTask(s),/轻击横切/);
     const arcs=[];
     washFoot({segment(){},arc(x,y){arcs.push({x,y});}},s,pair,p=>[p.x,p.y]);
     point??=s.fight.squad.foot;
     assert.deepEqual(arcs,[point,point,point,point]);
   }
   if(m==='charge'){
     assert.equal(squadWitness(s),null);assert.match(deepTask(s),/横移/);
     assert.equal(displayedNotice({...s,toast:{msg:islands.Washbank.rule}}),null);
     const event={msg:'捡起寄笺'};
     assert.equal(displayedNotice({...s,toast:event}),event);
   }
 });
 assert.equal(s.p.hp,base-21);assert.ok(point);assert.equal(s.fight.squad.joined,1);
});

test('a real light cut leaves a stain. A grounded or dead kite never asks for a charged attack',()=>{
 const s=walk('win',(s,m)=>{
   if(m==='cut'){
     assert.equal(inkResidue(s)?.kind,'wet');assert.equal(s.fight.inkCounts.cut,1);
     assert.equal(squadWitness(s),null);assert.match(deepTask(s),/下一阵/);
   }
   if(m==='kneel')assert.match(deepTask(s),/落地/);
   if(m==='spent'){
     assert.ok(inkResidue(s));assert.equal(s.enemies.some(e=>e.hp&&e.model==='Kite'),false);
     assert.doesNotMatch(deepTask(s),/重击|纸鸢/);
   }
 });
 assert.ok(finished(s,'Washbank'));assert.equal(s.p.hp,110);
});

test('controlled stain check shares hit-facing, height, visibility and the remaining charge window',()=>{
 washWalk('win',(s,m)=>{
   if(m!=='wing')return;
   const point=local('Washbank',[0,0]),time=s.fight.timer;
   const wet={...point,kind:'wet',at:time-.56,ends:time+1.48};
   const p={...s.p,...ahead(point,Math.PI,.73),charge:0,swing:null,stun:0,lag:0,dodge:null};
   const bird={...s.enemies.find(e=>e.model==='Kite'),...ahead(point,0,2.14),z:1.14,paperGrounded:0};
   const own={...s,p,enemies:[bird],fight:{...s.fight,inkArt:{...s.fight.inkArt,mark:wet}}};
   assert.equal(inkLiftTarget(own,wet,direction(point,bird)),bird);
   assert.equal(inkLiftTarget(own,wet,Math.PI),undefined);
   assert.match(deepTask(own),/纸鸢蓄满重击/);
   wet.ends=time+chargeReady+moves.quake.beats[0];
   assert.doesNotMatch(deepTask(own),/重击/);
   p.charge=chargeReady;assert.match(deepTask(own),/松开重击/);
   for(const changes of [{gather:.14},{z:.55},{hp:0},{x:point.x+6},{model:'Tadpole'}]){
     own.enemies=[{...bird,...changes}];assert.doesNotMatch(deepTask(own),/重击/);
   }
 });
});

test('the separate note and account survive both northern branches and the walk home',()=>{
 const s=walk('banks',(s,m)=>{
   if(m==='ledger')assert.equal(deepSignal(s)?.id,'washAccount');
   if(m==='account')assert.equal(s.panel?.title,'筛纸石上的水账');
   if(m==='home')assert.equal(dockPrompt(s),null);
 });
 assert.equal(s.id,'Sounding');assert.equal(s.tide.arc.washAccount,true);
 assert.ok(s.tide.arc.readings.includes('Washbank'));assert.equal(canFerry(s,'Proof'),false);
});

const legacy=process.env.EAVES_FIXTURE+'/245-home-old-live-table.json';
test('old live homecoming can still earn the ferry and leave via Proof',{skip:!existsSync(legacy)},()=>{
 const fromCheckpoint=JSON.parse(readFileSync(legacy,'utf8').replace(/^\uFEFF/,''));
 assert.ok(validCheckpoint(fromCheckpoint));
 const q=passage({fromCheckpoint,finish:false,collect:false,sideTrip({walk,wait,command,s}){
   for(const [x,z] of brief[0]){
     walk({x:321+x,y:.47-z},.068);walk({x:321+x,y:-.47-z},.068);
   }
   wait(4);assert.equal(dockPrompt(s)?.target,'Proof');command('interact');wait(31);
 }});
 assert.equal(q.j.s.id,'Proof');assert.ok(validCheckpoint(checkpoint(q.j.s)));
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
test('the two tips of every loaded brush stop at the legal margins on the real causeway',()=>{
 const marks=[];
 whiteLeaves({facet(v,tint){if(tint===stain('ffe7a7'))marks.push(v[0]);}},crossings.SoundingToWashbank.width/2);
 assert.deepEqual(marks.map(([x,h,z])=>[x,-z]),brief[0].flatMap(([x,z])=>[[x-whiteMargin,z],[x+whiteMargin,z]]));
});
test('binding, trestle and loose pages clear the surveyed footpath and meet both stone lips',()=>{
 const light=lighting({info:{}}),world=new T.Group();
 const room=mountWashShelf(islands.Washbank,batch,light,letter('Washbank'));
 world.add(room.group,mountWhiteTrace(crossings.SoundingToWashbank,batch,light));
 assert.equal(washFork(crossings.BlotterToAlbum,batch,light),undefined);
 for(const id of ['Blotter','Album']){
   const link=crossings['WashbankTo'+id],span=dryFork(link);
   world.add(washFork(link,batch,light));
   for(const u of [-2,0,2])for(let i=-50;i<=50;i++){
     const [x,h,y]=span(i/50,u),p={x,y,floor:null,openRoutes:0x7fffffff};
     assert.ok(tideLand.support(p,.115,p));assert.ok(Math.abs(h-p.floor)<.04);
   }
 }
 world.updateMatrixWorld(true);
 const v=new T.Vector3();
 world.traverse(q=>{
   if(!q.geometry)return;
   const a=q.geometry.getAttribute('position');
   for(let i=0;i<a.count;i++){
     const {x,y,z}=v.fromBufferAttribute(a,i).applyMatrix4(q.matrixWorld);
     assert.ok(Number.isFinite(x+y+z));
     if(y<.077||y>2.07)continue;
     const p={x,y:z,floor:null,openRoutes:0x7fffffff};
     if(tideLand.support(p,.115,p))assert.ok(y<p.floor+.077||y>p.floor+2.05,JSON.stringify([q.name,x,y,z]));
   }
 });
 const visit=(s,m)=>{
   room.draw(s,s.now,{reduced:true});
   const shown=name=>room.group.getObjectByName(name).visible;
   if(m==='line')assert.ok(!shown('WaterAccount')&&!shown('DriedLetter'));
   if(m==='note')assert.ok(shown('WaterAccount')&&shown('DriedLetter'));
   if(m==='washed')assert.ok(shown('WaterAccount')&&!shown('DriedLetter'));
 };
 washWalk('banks',visit);washWalk('street',visit);
});
