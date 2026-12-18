import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {passage} from './ebb-pilot.mjs';
import {coldBench,coldNote} from '../src/game/ebb/kiln-way.js';
import {coldTurnAngle,startColdTurn,stepColdTurn} from '../src/game/ebb/cold-bowl-turn.js';
import {mountColdBowlTurn} from '../src/game/ebb/cold-bowl-set.js';
import {crossings,keyhole} from '../src/game/ebb/delta.js';
import {nearestSafe} from '../src/game/land.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';

const real=process.env.EAVES_FIXTURE;
const load=()=>JSON.parse(readFileSync(real+'/288-real-cold-bowl-at.json','utf8'));
const open=cp=>{
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<480&&j.s.countdown;n++)j.step({});
 return j;
};
const turn=(j,n)=>{for(let i=0;i<n;i++)j.step({});};

test('the original matched ears roll without moving the stand or leaving its shelf',async()=>{
 const b=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const root=scene.getObjectByName('KilnColdBowl99').clone(true),f=mountColdBowlTurn(root);
 const s={id:'Flue',p:{...coldBench},tide:{arc:{}},now:5};
 assert.equal(f.plinth.geometry.index.count,108);
 assert.equal(f.shell.geometry.index.count,3636);
 const minHeight=m=>{
   const p=m.geometry.getAttribute('position'),ind=m.geometry.index,v=new T.Vector3();
   let min=Infinity;root.updateMatrixWorld();
   for(let k=0;k<ind.count;k++)min=Math.min(min,m.localToWorld(v.fromBufferAttribute(p,ind.getX(k))).y);
   return min;
 };
 const foot=minHeight(f.shell),board=f.plinth.matrixWorld.elements.slice(),quiet=[];
 function contacts(){
   const mesh=f.shell,p=mesh.geometry.getAttribute('position'),ind=mesh.geometry.index,low=minHeight(mesh);
   for(let k=0;k<ind.count;k++){
     const v=mesh.localToWorld(new T.Vector3().fromBufferAttribute(p,ind.getX(k)));
     // The top plate of the real kiln99 shelf (the asset flips local Z).
     const edge=[[-.43,.241],[.31,.347],[.437,-.25],[.13,-.35],[-.39,-.24]];
     const supported=edge.every(([x,z],i)=>{
       const [a,b]=edge[(i+1)%edge.length];return (a-x)*(v.z-z)-(b-z)*(v.x-x)<.009;
     });
     if(v.y<=low+.001)assert.ok(supported,JSON.stringify({angle:f.shell.rotation.x,contact:v.toArray()}));
   }
 }
 assert.ok(startColdTurn(s,false));
 for(let k=0;k<=67;k++){
   s.now=5+k/120;stepColdTurn(s);f.draw(s,false);
   assert.ok(minHeight(f.shell)>=foot-.00001&&minHeight(f.shell)<=.21201);
   contacts();
   assert.deepEqual(f.plinth.matrixWorld.elements,board);
   f.draw(s,true);quiet.push(f.shell.rotation.x);
 }
 assert.ok(quiet.every(a=>a===0));
 s.now=5.584;assert.ok(stepColdTurn(s));
 s.panel={title:coldNote.title};f.draw(s,true);assert.ok(f.shell.rotation.x<-2);
 assert.ok(Math.abs(minHeight(f.shell)-.212)<.00001);contacts();
 delete s.panel;stepColdTurn(s);s.now+=.4;stepColdTurn(s);f.draw(s,false);
 assert.deepEqual(f.shell.position.toArray(),[0,0,0]);
 assert.equal(f.shell.rotation.x,0);
});

test('the cold bowl moves before opening the original reading, repeatable without loot, and reloaded at the same actual low floor',{skip:!real},()=>{
 const cp=load();assert.ok(validCheckpoint(cp));
 const leave=open(cp),x=leave.s.p.x;leave.press('interact');
 for(let i=0;i<101;i++)leave.step(i<52?{x:-1,y:0}:{});
 assert.ok(leave.s.p.x<x-3.5&&!leave.s.panel&&coldTurnAngle(leave.s)===0);
 assert.ok(!leave.s.tide.arc.coldEarBowl&&leave.s.cash===cp.state.cash&&validCheckpoint(checkpoint(leave.s)));
 for(const delay of [55,58,61,69]){
   const late=open(cp),y=late.s.p.y;late.press('interact');turn(late,delay);
   for(let i=0;i<=85-delay;i++)late.step({x:0,y:-1});
   assert.ok(late.s.p.y<y-.5&&!late.s.panel,'walking away near reveal must not freeze');
   assert.equal(late.s.cash,cp.state.cash);assert.ok(!late.s.tide.arc.coldEarBowl);
   assert.ok(validCheckpoint(checkpoint(late.s)));
 }
 const j=open(cp),s=j.s,old=[s.cash,s.stats.coins],door=keyhole(s,'Vitrify');
 assert.ok(s.p.floor<-.92&&coldTurnAngle(s)===0&&!s.tide.arc.coldEarBowl);
 j.press('interact');
 assert.ok(!s.panel);
 turn(j,30);
 assert.ok(!s.panel&&coldTurnAngle(s)<-.2&&!s.tide.arc.coldEarBowl);
 const middle=checkpoint(s);assert.ok(validCheckpoint(middle));
 const fresh=open(middle);
 assert.equal(coldTurnAngle(fresh.s),0);assert.ok(!fresh.s.panel);
 assert.deepEqual([fresh.s.p.x,fresh.s.p.y,fresh.s.p.floor],[s.p.x,s.p.y,s.p.floor]);
 assert.equal(fresh.s.cash,old[0]);assert.ok(!fresh.s.tide.arc.coldEarBowl);
 turn(j,49);assert.equal(s.panel?.title,coldNote.title);
 assert.deepEqual([s.cash,s.stats.coins],old.map(x=>x+9));
 assert.equal(s.tide.arc.kilnTrace??null,null);
 fresh.press('interact');turn(fresh,79);assert.equal(fresh.s.panel?.title,coldNote.title);assert.equal(fresh.s.cash,old[0]+9);
 const stay=coldTurnAngle(s);turn(j,45);assert.equal(coldTurnAngle(s),stay);
 j.press('accept');turn(j,20);assert.ok(coldTurnAngle(s)>stay);
 turn(j,48);assert.ok(!s.panel&&coldTurnAngle(s)===0);
 for(let i=0;i<2;i++){
   j.press('interact');turn(j,78);assert.equal(s.panel?.title,coldNote.title);
   assert.deepEqual([s.cash,s.stats.coins],old.map(x=>x+9));
   j.press('accept');turn(j,48);
 }
 assert.equal(keyhole(s,'Vitrify'),door);
 assert.ok(validCheckpoint(checkpoint(s)));
});

test('this low side path remains optional and leaves via the original Biscuit door after inspection or no action',{skip:!real},()=>{
 const route=crossings.BiscuitToFlue.kiln;
 for(const take of [false,true])passage({fromCheckpoint:load(),sideTrip({s,walk,command,wait,menu}){
   const start=s.cash;
   if(take){command('interact');wait(78);assert.equal(s.panel?.title,coldNote.title);menu('resume');wait(49);}
   walk(route.cold[1],.24);walk(route.cold[0],.24);
   for(const q of route.deck.slice().reverse().filter(q=>q.d<12))walk(q,.31);
   walk(nearestSafe('Biscuit',route.deck[0],.56),.37);
   assert.equal(s.id,'Biscuit');assert.equal(s.p.floor,0);assert.equal(coldTurnAngle(s),0);
   assert.equal(s.cash,start+(take?9:0));
   assert.equal(!!s.tide.arc.coldEarBowl,take);
   assert.ok(!s.tide.arc.kilnTrace&&validCheckpoint(checkpoint(s)));
 }});
});

test('leaving range or another scene cancels the baking-shelf movement, not the room or new game state',()=>{
 const s={id:'Flue',p:{...coldBench},tide:{arc:{}},now:5};
 startColdTurn(s,true);s.p.x+=2;s.now+=.54;assert.equal(stepColdTurn(s),null);
 assert.equal(coldTurnAngle(s),0);
 s.p.x=coldBench.x;startColdTurn(s,true);s.death={};s.now+=1;
 assert.equal(stepColdTurn(s),null);assert.equal(coldTurnAngle(s),0);
});

test('a direction input with no actual displacement cannot cancel the cold-bowl reading',()=>{
 const p={...coldBench,x:coldBench.x-.93},s={id:'Flue',p,tide:{arc:{}},now:0};
 assert.ok(startColdTurn(s,true));
 let cue;
 for(let i=1;i<=75;i++){
   s.now=i/120;cue=stepColdTurn(s,i>=57?{x:-1}:null,{...p});
   if(cue)break;
 }
 assert.deepEqual(cue,{first:true});
});
