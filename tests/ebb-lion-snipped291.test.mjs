import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {areas,clear,dist} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {court} from '../src/game/ebb/rimscore.js';
import {creeks} from '../src/game/ebb/delta.js';
import {paintSnippedFuses,snippedFuses} from '../src/game/ebb/lion-fuse-sight.js';
import {passage} from './ebb-pilot.mjs';

const name='LongWatch',mid=areas[name];
const actor={id:19,model:'YearLion',boss:true,book:4,x:mid.x+7.25,y:mid.y,hp:800};
function state(earned,phase=1,p={x:mid.x,y:mid.y,r:.377}){
 const s={id:name,p,serial:0,tide:{arc:{workshops:earned?['HourDrum']:[],secrets:[]}},fight:{strokes:[]}};
 court(s,{...actor,phase},0);
 return s;
}
const strip=z=>{const {id,snipped,...fields}=z;return fields;};
function before(s,t=.34){for(const z of s.fight.strokes)z.t=t;return s.fight.strokes;}
test('both Year Lion phases retain the exact neighbouring hazards and use the exact omitted source for the paper only',()=>{
 for(const phase of [1,2]){
   const plain=state(false,phase),spare=state(true,phase),all=before(plain),some=before(spare);
   const omitted=all.find(q=>q.kind==='fuse'&&q.beat===3);
   const keeper=some.find(q=>q.beat===4);
   assert.ok(omitted.power>0&&omitted.r>0);
   assert.deepEqual(some.map(strip),all.filter(q=>q!==omitted).map(strip));
   assert.deepEqual(keeper.snipped,{x:omitted.x,y:omitted.y});
   assert.ok(some.every(q=>q.kind!=='fuse'||q.beat!==3));
   assert.deepEqual(snippedFuses(plain,all),[]);
 }
});
test('the loose paper yields to the original source, overlapping danger, a player, an unsupported edge, missing neighbour and cropped canvas',()=>{
 const s=state(true),q=before(s),p=q.find(z=>z.snipped).snipped;
 assert.ok(clear(p,.86,name));assert.deepEqual(snippedFuses(s,q),[p]);
 const bare=structuredClone(q);delete bare.find(z=>z.snipped).snipped;
 const add=(point,more={})=>[...q,{...q[0],...point,...more}];
 assert.deepEqual(snippedFuses(s,bare),[],'legacy battle has no newly invented paper');
 for(const stage of ['wind','live']){
   const lion={model:'YearLion',hp:900,attack:{id:'shakeLion',stage}};
   assert.deepEqual(snippedFuses({...s,enemies:[lion]},q),[]);
   assert.deepEqual(snippedFuses({...s,enemies:[{...lion,attack:{stage:'recover'}}]},q),[p]);
 }
 assert.deepEqual(snippedFuses({...s,enemies:[{model:'YearLion',hp:900,phaseTime:.5}]},q),[]);
 assert.deepEqual(snippedFuses(s,q.filter(z=>z.beat!==2)),[]);
 assert.deepEqual(snippedFuses(s,add(p,{beat:3})),[]);
 assert.deepEqual(snippedFuses(s,add(p,{beat:9})),[]);
 assert.deepEqual(snippedFuses(s,add({x:p.x+2.9,y:p.y},{shape:'ring',r:2,reach:.58,beat:9})),[]);
 assert.deepEqual(snippedFuses({...s,p:{...s.p,...p}},q),[]);
 const bad=structuredClone(q);bad.find(z=>z.snipped).snipped={x:mid.x+65,y:mid.y};
 assert.deepEqual(snippedFuses(s,bad),[]);
 const calls=[],d={shape:(...args)=>calls.push(['shape',args]),segment:(...args)=>calls.push(['segment',args])};
 paintSnippedFuses(d,s,q,()=>[19,400],390,844);assert.equal(calls.length,0);
 paintSnippedFuses(d,s,q,v=>[195+(v.x-p.x)*26,422+(v.y-p.y)*20],390,844);
 assert.deepEqual(calls.map(x=>x[0]),['shape','segment','segment']);
 assert.ok(calls[0][1][0].every(([x,y])=>Math.hypot(x-195,y-422)<14));
});
const fixture=process.env.EAVES_FIXTURE&&resolve(process.env.EAVES_FIXTURE,'243-lion-original-door.json');
test('same old locked-in entrance wins and returns with or without completing all four lights', {skip:!fixture||!existsSync(fixture)},()=>{
 const initial=JSON.parse(readFileSync(fixture)), endings=[];
 for(const earned of [false,true]){
   const shown=new Set(), seen=new Map();
   passage({fromCheckpoint:structuredClone(initial),collect:false,inspect(s){
     const batch=(s.fight.strokes||[]).filter(z=>z.kind==='fuse'&&z.t<.11);
     const first=batch.find(z=>z.beat===1);
     if(first&&!seen.has(first.id))seen.set(first.id,batch.map(z=>z.beat));
     for(const p of snippedFuses(s,s.fight.strokes||[])){
       shown.add(p);assert.ok(validCheckpoint(checkpoint(s)));
       assert.ok(dist(p,s.p)>s.p.r+.92&&clear(p,.86,name));
     }
   },sideTrip({s,battle,roam,walk,wait}){
     const go=to=>roam(to,[creeks[s.id].find(q=>q.to===to)]);
     go('HourDrum');if(earned)battle('HourDrum');else{walk({x:172,y:1},1.1);wait(62);}
     assert.equal(s.tide.arc.workshops.includes('HourDrum'),earned);
     go(name);battle(name);assert.equal(s.tide.ledger.undertowLongWatch,'won');
     go('HourDrum');assert.ok(validCheckpoint(checkpoint(s)));
     endings.push([s.p.hp,s.cash]);
   }});
   assert.ok(seen.size>=3);
   for(const batch of seen.values())assert.ok(batch.includes(2)&&batch.includes(4)&&batch.includes(3)!==earned);
   assert.equal(shown.size>0,earned);
 }
 assert.deepEqual(endings[0],endings[1]);
});
