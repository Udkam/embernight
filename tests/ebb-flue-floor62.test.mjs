import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {areas,clear,direction,dist,lineFree,local} from '../src/game/land.js';
import {mouthPoint,flueMouths} from '../src/game/ebb/flue-floor.js';
import {chooseFlueMouth} from '../src/game/ebb/duet.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {passage} from './ebb-pilot.mjs';

const a=areas.Flue;
test('the three kiln inlets are real, separated and never placed on a blocked tile',()=>{
 const pts=flueMouths.map((_,i)=>mouthPoint(a,i));
 for(const [k,q] of pts.entries()){
   assert.ok(clear(q,1.49,'Flue'));
   for(const p of pts.slice(k+1))assert.ok(dist(p,q)>3.12);
 }
 const file=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const doc=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)));
 for(const k of ['FlueMouth62','FlueClosedBars62','FluePressureLight62','FlueShutterNear62','FlueShutterFar62'])
   assert.equal(doc.nodes.filter(n=>n.name===k).length,1,k);
});
test('normal play still wins, two grounded lures work, and a different approach can ignite the third',()=>{
 const records=[];
 for(const deliberate of [false,true]){
   const heads=new Map(),caught=new Set();
   const game=passage({seed:214,route:'turn',order:[2],slots:[0,1,2,3],finish:false,collect:false,prepareReturn:false,
     counterplay:deliberate,inspect(s){
       if(s.id!=='Flue'||!s.fight.furnace)return;
       const e=s.enemies[0],a=e.attack,q=s.fight.furnace;
       if(a?.id!=='oxrun')return;
       assert.deepEqual([q.x,q.y],[mouthPoint(areas.Flue,q.mouth).x,mouthPoint(areas.Flue,q.mouth).y]);
       if(heads.has(a))assert.equal(q,heads.get(a));else heads.set(a,q);
       if(a.caught)caught.add(q.mouth);
     },snap:['Flue-start','Flue-lined']});
   const bouts=game.bouts.filter(q=>q.id==='Flue');
   assert.ok(bouts[0]?.won);
   records.push({game,caught,result:bouts[0]});
 }
 // This specific normal tape took 48 before the new floor opened. The unchanged`n // attack values now permit the longer run to punish another late sidestep.`n assert.equal(records[0].result.hurt,74);assert.equal(records[0].caught.size,0);
 assert.equal(records[1].result.hurt,0);assert.deepEqual([...records[1].caught],[0,1]);
 const saved=records[1].game.images.find(([k])=>k==='Flue-lined')[1];
 const actual=saved.state.fight.furnace;assert.ok(actual.mouth!=null);assert.ok(validCheckpoint(saved));
 const old=structuredClone(saved.state);delete old.fight.furnace.mouth;
 assert.ok(validCheckpoint(checkpoint(old)));
 const restored=new Crossing(214,checkpoint(old),{},{});restored.resume();
 assert.equal(restored.s.fight?.furnace?.x,actual.x);
 const invalid=structuredClone(saved.state);invalid.fight.furnace.x+=.031;
 assert.equal(validCheckpoint(checkpoint(invalid)),false);

 const start=records[0].game.images.find(([k])=>k==='Flue-start')[1];
 const wanted=local('Flue',[5.06,-2.6]),used=[];
 let moved=false,casting=false;
 const alternate=passage({fromCheckpoint:start,finish:false,collect:false,retries:0,counterplay:true,
  sideTrip({battle}){battle('Flue');},
  skirmish({s,command}){
    if(s.id!=='Flue'||casting)return;
    const b=s.fight,e=s.enemies[0];if(b.furnace||e.attack?.id==='oxrun'||b.timer>2.1){casting=true;return;}
    const angle=direction(s.p,wanted);
    if(!moved&&!b.waiting&&b.timer>.205&&s.p.steps>0&&lineFree('Flue',s.p,wanted,.5)){moved=true;command('dash');}
    return dist(s.p,wanted)>.45?{x:Math.cos(angle),y:Math.sin(angle)}:{};
  },inspect(s){const q=s.fight.furnace;if(q&&s.enemies[0]?.attack?.caught&&!used.includes(q.mouth))used.push(q.mouth);}
 });
 assert.ok(alternate.bouts[0]?.won);
 assert.deepEqual(used,[2,1]);
 const arbitrary=chooseFlueMouth({...a,r:1.37},local('Flue',[4.22,-1.7]),a,-.29);
 if(arbitrary)assert.ok(arbitrary.mouth>=0&&arbitrary.mouth<flueMouths.length);
});
