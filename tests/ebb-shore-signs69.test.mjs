import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {canFerry,ferrySlip,insideSlip,shorePosts,dockPrompt} from '../src/game/ebb/ferry.js';
import {underPath} from '../src/game/ebb/under-ledger.js';
import {routeStatus} from '../src/game/ebb/spurs.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {creeks,heart,islands,routeTo} from '../src/game/ebb/delta.js';
import {dist,clear} from '../src/game/land.js';

test('six distinct shore marks stand next to the surveyed bridge and do not create their own transport',()=>{
 const names=shorePosts.map(q=>q.id);
 assert.deepEqual(names,creeks[heart].map(q=>q.to));
 assert.equal(new Set(names).size,6);
 for(const k of shorePosts){
  const r=routeTo(heart,k.id,null)[0];
  assert.equal(r.to,k.id);
  assert.ok(clear(k.pos,.326,heart)&&dist(k.pos,islands[heart])>6.4);
  const ferry=ferrySlip(k.goal);
  assert.equal(ferry.bridge,k.id);
  assert.ok(insideSlip(dist(islands[heart],ferry.berth))&&!insideSlip(dist(islands[heart],k.pos)));
  assert.ok(dist(ferry.berth,ferry.plaque)>1.92);
 }
 assert.equal(ferrySlip('SpellingError'),null);
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const parts=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const n of ['Wash','Wick','Silt','Crust','Catch','Dust'])for(const mark of ['', 'Glow'])
   assert.equal(parts.filter(q=>q.name==='ShoreSign'+n+'69'+mark).length,1);
 assert.equal(parts.filter(q=>q.name==='ShoreFoldSlip69').length,1);
});

test('actual clock charter points to the real boarding range while feet and free travel are still allowed',()=>{
 const points=['hub','route-picked','bridge4-end','ferry4-land','69-return',
  '69-bridge-entrance','69-real-departure','69-boarded-again','69-foot-option'];
 const seals=passage({seed:214,route:'turn',routeChoice:'seals',order:[],collect:false,finish:false,snap:['hub','route-picked']});
 const route=Object.fromEntries(seals.images);
 assert.equal(underPath(route.hub.state),null);
 const ink=underPath(route['route-picked'].state);
 assert.equal(ink.via,'foot');assert.equal(ink.id,'Washbank');

 const letters=passage({seed:214,route:'reply',routeChoice:'letters',firstFerry:4,order:[],collect:false,finish:false,snap:points,
  sideTrip({s,walk,roam,command,mark,wait,warp,menu}){
   assert.equal(s.id,heart);mark('69-return');
   const board=ferrySlip('Pendula'),hint=underPath(s);
   assert.equal(hint.id,'Catch');assert.equal(hint.goal,'Pendula');assert.equal(hint.via,'fold');
   assert.deepEqual(hint.aim,board.berth);
   assert.match(routeStatus(s).clue,/桥中段/);
   const entry=creeks[heart].find(q=>q.to==='Catch').path.points[0];
   walk({x:entry[0],y:entry[1]},.44);
   mark('69-bridge-entrance');
   assert.equal(dockPrompt(s),null,'the area label cannot warp the player');
   command('interact');assert.equal(s.id,heart);
   walk(board.berth,.438);mark('69-real-departure');
   assert.equal(deepSignal(s).id,'ferry');assert.equal(dockPrompt(s).target,'Pendula');
   command('interact');wait(36);mark('69-boarded-again');
   assert.equal(s.id,'Pendula');assert.match(routeStatus(s).clue,/三盏灯/);
   warp(heart);roam('Catch');mark('69-foot-option');
   assert.equal(s.id,'Catch');assert.ok(canFerry(s,'Pendula'));
   roam(heart);walk(islands[heart],1.19);command('interact');menu('chart');menu('course/free');
   assert.equal(underPath(s),null);assert.ok(canFerry(s,'Pendula'));
  }});
 const saves=Object.fromEntries(letters.images),initial=underPath(saves['route-picked'].state);
 assert.equal(initial.id,'Catch');assert.equal(initial.via,'foot');
 assert.equal(routeStatus(saves['bridge4-end'].state).via,'fold');
 assert.equal(routeStatus(saves['ferry4-land'].state).via,undefined,'no suggestion to re-board while already at destination');
 assert.ok(Object.values(saves).every(validCheckpoint));
 const restored=new Crossing(214,saves['69-real-departure'],{},{});restored.resume();
 assert.ok(canFerry(restored.s,'Pendula'));
 if(process.env.SHORE69_PROOF){
   const out=(k,obj)=>writeFileSync(resolve(process.env.SHORE69_PROOF,k+'.json'),JSON.stringify(obj));
   out('69-branch-seal-signed',route['route-picked']);
   for(const [k,data] of letters.images)out('69-verified-'+k,data);
   out('69-confirmed-route',{cmds:letters.tape,marks:letters.marks});
 }
});
