import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {areas,clear,nearestSafe} from '../src/game/land.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {cinemaLetter,curtainPoint} from '../src/game/ebb/cinema.js';
import {creeks,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {reelExit} from '../src/game/ebb/reel-exit.js';
import {reelExitCases} from '../src/game/ebb/reel-exit-layout.js';
import {silverPlate} from '../src/game/ebb/silver-plate.js';
import {reelSounding} from '../src/game/ebb/reel-sounding.js';
import {mountReelSplice,buildSplice,spliceAt,spliceMode,spliceClock,spliceDuration} from '../src/game/ebb/reel-splice-set.js';

const where='LampCinema',real=areas[where];
test('the common station is a nonblocking inlay on real floor and neither original route',()=>{
 let total=0;
 const material={cap:(pts,h)=>{
   assert.ok(h<=.054);pts.forEach(([x,y])=>{total++;assert.ok(clear({x:x+spliceAt.x,y:y+spliceAt.y},.05,where));});
 },line(){}};
 buildSplice(material,{cap:(pts,h)=>assert.ok(h<.01&&pts.every(([x,y])=>Math.abs(x)<.35&&Math.abs(y)<.20))});
 assert.ok(total>25);
 assert.ok(clear(spliceAt,.61,where));
 assert.ok(Math.hypot(spliceAt.x-cinemaLetter({id:where}).x,spliceAt.y-cinemaLetter({id:where}).y)<1.5);
 for(const route of creeks[where])assert.ok(Math.hypot(spliceAt.x-route.path.points[0][0],spliceAt.y-route.path.points[0][1])>3.5);
});

const fixtures=process.env.EAVES_FIXTURE;
const from=f=>JSON.parse(readFileSync(resolve(fixtures,f)));
const needed=['19-Cinema-latch.json','53-restore-chose.json','53-stay-chose.json','175-actual-stay-low.json',
 '284-restore-actual-old-center.json','284-stay-actual-old-center.json','172-actual-silver-arm.json'];
const ok=fixtures&&needed.every(n=>existsSync(resolve(fixtures,n)));

function proofRenderer(){
 const node=name=>({
   name,visible:true,children:[],rotation:{},position:{set(x,y,z){Object.assign(this,{x,y,z});}},
   getObjectByName(name){return this.children.find(q=>q.name===name);},
   add(...add){this.children.push(...add);}
 });
 const stage=node('stage'),tiles=()=>({cap(){},line(){},bake(){return node('batch');}});
 const draw=mountReelSplice(real,(name,x,y,scale)=>{
   assert.equal(name,'ReelWaitingBench');const m=node(name),card=node('ReelFoldedPair');
   card.position.y=.567;
   m.add(node('ReelWaitingLacquer'),card);stage.add(m);return m;
 },tiles,{},stage);
 return (s,reduced=false)=>{
   const before=JSON.stringify(checkpoint(s).state);draw(s,{reduced});
   assert.equal(JSON.stringify(checkpoint(s).state),before,'the stage has no write effect');
   const parts=Object.fromEntries(stage.children.map(q=>[q.name,q]));
   const image=parts.ReelReturnedFilmCell,seat=parts.ReelSavedTicketAtSplice,board=parts.ReelSharedSplicingBoard;
   assert.equal(seat.children.find(q=>q.name==='ReelWaitingLacquer').visible,false);
   return {slots:[board.visible,image.visible,seat.visible],film:[image.position.x,image.position.y,image.position.z],ticket:[seat.position.x,seat.position.y,seat.position.z]};
 };
}

test('from the same real original latch, both victories reach the same empty board before the different choices and return', {skip:!ok},()=>{
 for(const side of ['restore','stay']){
   const current=from('19-Cinema-latch.json');
   const v=reelExitCases[side],clock=spliceClock(),render=proofRenderer(),music=new Set();
   passage({fromCheckpoint:current,collect:false,sideTrip({s,j,roam,walk,wait,command,menu,battle}){
     const step=j.step.bind(j);
     j.step=(...input)=>{const out=step(...input),q=reelSounding(s);if(q)music.add(q);return out;};
     const trip=(to,slug)=>{
       const road=creeks[s.id].find(q=>q.to===to&&q.path.slug===slug);assert.ok(road&&roadAllowed(s,road.path));
       for(const [i,[x,y]] of road.path.points.entries())
         walk(i===0||i===road.path.points.length-1?nearestSafe(i?to:s.id,{x,y},.56):{x,y},.411);
       assert.equal(s.id,to);
     };
     assert.equal(spliceMode(s),null);assert.deepEqual(render(s).slots,[false,false,false]);
     walk(curtainPoint(s),.52);command('interact');wait(28);
     roam(where,[creeks.ReelFoyer.find(q=>q.to===where)]);
     assert.equal(spliceMode(s),null);assert.equal(roadAllowed(s,crossings.LetterReturn),false);
     battle(where);
     walk(cinemaLetter(s),.64);assert.equal(spliceMode(s),'pending');assert.equal(s.cash,468);
     assert.deepEqual(clock(s),{mode:'pending',u:1});
     const pending=render(s);assert.deepEqual(pending.slots,[true,false,false]);assert.ok(validCheckpoint(checkpoint(s)));
     // Leaving the neutral state alone does not choose a branch.
     wait(25);assert.deepEqual(render(s).slots,pending.slots);assert.ok(!s.tide.arc.reelStory);
     if(side==='stay'){
       trip('ReelFoyer','UnrolledCinema');
       assert.deepEqual(render(s).slots,[false,false,false]);assert.equal(clock(s),null);
       trip(where,'UnrolledCinema');walk(cinemaLetter(s),.64);
       assert.deepEqual(render(s).slots,pending.slots);assert.deepEqual(clock(s),{mode:'pending',u:1});
       assert.ok(!s.tide.arc.reelStory&&!roadAllowed(s,crossings.LetterReturn));assert.equal(s.cash,468);
     }
     command('interact');menu('reel/'+side);
     const start=clock(s),early=render(s),part=side==='restore'?'film':'ticket';
     const on=side==='restore'?[true,true,false]:[true,false,true];
     assert.deepEqual(start,{mode:side,u:0});assert.deepEqual(early.slots,on);
     assert.equal(roadAllowed(s,crossings.LetterReturn),side==='restore');
     wait(Math.ceil(spliceDuration*60*.5));
     assert.ok(clock(s).u>.1&&clock(s).u<.94);
     const middle=render(s);
     for(let k=0;k<4&&clock(s).u<1;k++)wait(40);
     assert.equal(clock(s).u,1);
     assert.deepEqual(render(s).slots,on);
     assert.ok(early[part][2]<middle[part][2]&&middle[part][2]<render(s)[part][2]);
     assert.equal(reelExit(s).read,false);
     trip(v.room,v.edge);walk(v.post,1.01);command('interact');menu('resume');wait(15);
     assert.equal(reelExit(s).read,true);
     walk({x:v.post.x+1.68,y:s.p.y},.23);
     const p=creeks[s.id].find(q=>q.to===where).path.points[0];walk({x:v.post.x+1.68,y:p[1]},.34);
     trip(where,v.edge);assert.deepEqual(render(s).slots,on);
     assert.equal(s.cash,468);assert.equal(s.p.hp,110);assert.ok(validCheckpoint(checkpoint(s)));
   }});
   assert.deepEqual([...music],[side==='restore'?'filmLetterLift':'filmSeatReturn']);
 }
});
test('old finished branch / old return docks preserve the original choice without reanimating, unlocking or reading for players', {skip:!ok},()=>{
 for(const side of ['restore','stay']){
   const cp=from('53-'+side+'-chose.json');
   passage({fromCheckpoint:cp,collect:false,sideTrip({s}){
     const clock=spliceClock(),render=proofRenderer();
     assert.deepEqual(clock(s),{mode:side,u:1});
     assert.deepEqual(render(s,true).slots,side==='restore'?[true,true,false]:[true,false,true]);
     assert.equal(reelExit(s).read,false);
   }});
   passage({fromCheckpoint:from('284-'+side+'-actual-old-center.json'),collect:false,sideTrip({s}){
     assert.equal(spliceMode(s),null);assert.equal(reelExit(s).read,false);
     assert.equal(roadAllowed(s,crossings.LetterReturn),side==='restore');
   }});
 }
 assert.equal(reelSounding(from('175-actual-stay-low.json').state),'filmSeatReturn');
 passage({fromCheckpoint:from('172-actual-silver-arm.json'),collect:false,sideTrip({s}){
   assert.ok(s.fight?.strokes?.some(q=>q.shape===silverPlate));
   assert.equal(spliceMode(s),null);assert.deepEqual(proofRenderer()(s).slots,[false,false,false]);
 }});
});
