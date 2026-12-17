import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {puzzle,deepSignal,deepTask,deepMarker} from '../src/game/ebb/passage.js';
import {cache,finished} from '../src/game/ebb/delta.js';
import {reverseFrame,reversePoint,reverseOrder,reverseMarks,reverseMount,reverseSignal} from '../src/game/ebb/pendula-rite.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {tollAnswer} from '../src/game/contact.js';
import {clear,dist} from '../src/game/land.js';

test('three real lamp contacts use matching Sculta props and a reachable optional reverse wheel',()=>{
 const data=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const parts=JSON.parse(data.subarray(20,20+data.readUInt32LE(12))).nodes;
 for(const q of ['PendulaReverseWheel71','PendulaReverseRotor71','PendulaReverseCore71',
  ...[1,2,3].flatMap(i=>['PendulaToothLamp'+i+'71','PendulaToothLamp'+i+'71Pulse','PendulaTeethPlaque'+i+'71'])]){
   assert.equal(parts.filter(z=>z.name===q).length,1,q);
 }
 assert.ok(clear(reverseMount,.741,'Pendula'));
 assert.ok(clear(reversePoint,.773,'Pendula'));
 assert.equal(reverseMarks.length,3);
 assert.ok(reverseMarks.every(q=>clear(q,.711,'Pendula')&&dist(reversePoint,q)>3.14));
});

test('same ordinary charter / old checkpoint earns the wheel only by the true lamp inputs, including errors and reload',()=>{
 const points=['Pendula-done','71-before','71-one','71-two','71-three','71-traces','71-wrong',
  '71-partial','71-awarded','71-kept'];
 const scene=passage({seed:214,route:'reply',routeChoice:'letters',firstFerry:4,order:[],collect:false,finish:false,snap:points,
  sideTrip({s,warp,walk,command,menu,mark,wait}){
   warp('Pendula');assert.ok(finished(s,s.id));assert.equal(cache(s,4),false);
   assert.deepEqual(puzzle(s).order,[1,0,2]);assert.deepEqual(reverseOrder,[1,0,2]);
   walk(reversePoint,1.06);mark('71-before');
   assert.equal(deepSignal(s)?.id,'reverseWheel');
   assert.equal(deepMarker(s,s.id).name,'倒转轮');assert.match(deepTask(s),/倒转轮/);
   command('interact');wait(51);mark('71-one');
   assert.equal(reverseFrame(s).active,1);assert.equal(reverseFrame(s).exposure,1);
   command('interact');wait(87);mark('71-two');
   assert.equal(reverseFrame(s).active,0);assert.equal(reverseFrame(s).exposure,2);
   wait(90);mark('71-three');
   assert.equal(reverseFrame(s).active,2);assert.equal(reverseFrame(s).exposure,3);
   wait(128);mark('71-traces');
   assert.equal(reverseFrame(s).active,-1);assert.equal(reverseFrame(s).exposure,3);
   assert.equal(cache(s,4),false);assert.equal(puzzle(s).step,0);
   const tap=i=>{walk(reverseMarks[i],.679);assert.equal(deepSignal(s).id,'rune');command('interact');wait(16);};
   tap(2);mark('71-wrong');assert.equal(puzzle(s).step,0);
   tap(1);mark('71-partial');assert.equal(puzzle(s).step,1);
   tap(0);tap(2);mark('71-awarded');
   assert.equal(s.panel.title,'逆轮');assert.match(s.panel.text,/重击命中.*回钟/);
   assert.deepEqual(s.tide.arc.secrets.filter(k=>k==='cog'),['cog']);assert.equal(s.tide.arc.pledges[4],3);
   assert.ok(cache(s,4));menu('resume');walk(reversePoint,.614);mark('71-kept');
   assert.equal(reverseSignal(s),null);
   assert.equal(reverseFrame(s).owned,true);
  }});
 assert.ok(Object.fromEntries(scene.images)['71-kept'].state.tide.arc.ferries.includes('cog'));
 const a=Object.fromEntries(scene.images);
 assert.ok(Object.values(a).every(validCheckpoint));
 const j=new Crossing(214,a['71-partial'],{},{});j.resume();
 assert.equal(puzzle(j.s).step,1);assert.deepEqual(reverseFrame(j.s).lit,[1]);
 assert.equal(reverseFrame(j.s).exposure,0,'the demonstration alone is not campaign progress');
 const onward=passage({fromCheckpoint:a['71-partial'],snap:['71-reloaded-core'],
  sideTrip({s,walk,command,mark,wait}){
   for(const k of [0,2]){walk(reverseMarks[k],.688);command('interact');wait(16);}
   mark('71-reloaded-core');assert.ok(cache(s,4));
  }});
 const got=Object.fromEntries(onward.images)['71-reloaded-core'];
 // Exercise the existing effect in isolation on the same valid earned archive,
 // not a claim of a new improvement to the full boss fight.
 const old=structuredClone(got.state),next=structuredClone(got.state);
 for(const s of [old,next]){
  s.tide.arc.ring=2;s.fight={strokes:[{kind:'rail'},{kind:'cog'},{kind:'brass'},{kind:'ink'}]};
  s.notes=[];s.enemies=[];s.effects=[];s.words=[];
 }
 old.tide.arc.secrets=old.tide.arc.secrets.filter(k=>k!=='cog');
 tollAnswer(old,old.p);tollAnswer(next,next.p);
 assert.deepEqual(old.fight.strokes.map(k=>k.kind),['rail','cog','brass','ink']);
 assert.deepEqual(next.fight.strokes.map(k=>k.kind),['ink']);
 if(process.env.PENDULA71_PROOF){
   const emit=(name,obj)=>writeFileSync(resolve(process.env.PENDULA71_PROOF,name+'.json'),JSON.stringify(obj));
   for(const [key,c] of scene.images)emit('71-'+key.replace(/^71-/,''),c);
   emit('71-reloaded-core',got);
   emit('71-real-rite-tape',{cmds:scene.tape,marks:scene.marks});
   emit('71-resume-rite-tape',{cmds:onward.tape,marks:onward.marks});
 }
});
