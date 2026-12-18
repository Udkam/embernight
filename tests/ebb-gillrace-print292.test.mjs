import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {roomPlate} from '../src/game/ebb/murals.js';
import {gillraceMat,gillraceUV,gillraceWork} from '../src/game/ebb/gillrace-print.js';
import {gillWheel,wheelAt} from '../src/game/ebb/gillwheel-set.js';
import {clear,areas,dist} from '../src/game/land.js';
import {creeks,islands,roadAllowed} from '../src/game/ebb/delta.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

test('the Gillrace alone inherits the shipwright base with a distinct print tied to the working side',()=>{
 assert.equal(roomPlate('Gills'),20);
 for(const id of ['Bronchus','Airlock','Keelbone','Vitrify'])assert.equal(roomPlate(id),null);
 const q=islands.Gills,carrier=creeks.Gills.find(x=>x.to==='Bronchus').path;
 const [x,y]=gillraceUV(q.x,q.y);
 assert.deepEqual([x,y],[512,512]);
 assert.ok(gillraceWork.x<carrier.points[0][0]&&gillraceWork.y<carrier.points[0][1]);
 assert.ok(gillWheel.x<carrier.points[0][0]&&gillWheel.y>gillraceWork.y);
 assert.ok(clear(gillraceWork,.43,'Gills')&&dist(areas.Gills,gillraceWork)>5);
 assert.deepEqual(creeks.Gills.map(q=>q.to).sort(),['Airlock','Bronchus','Keelbone','Turret']);
 const methods=['rect','fill','line','oval','round','strokes'];const calls=[], groups=[];
 const scale=(...x)=>({end:x}),b={...Object.fromEntries(methods.map(k=>[k,(...q)=>calls.push([groups.length,k,q])])),spot:scale,
   group(x,y,a,k,f){groups.push([x,y]);calls.push([groups.length,'group',[x,y,a,k]]);f();groups.pop();},alpha(x,f){f();}};
 gillraceMat(b);
 const marks=calls.filter(([level,k])=>level===1&&k==='group').map(q=>q[2].slice(0,2));
 assert.deepEqual(marks,[[302,255],[741,747],gillraceUV(gillraceWork.x,gillraceWork.y)]);
 assert.ok(calls.length<460);
});
const p=process.env.EAVES_FIXTURE;
const fixtures=['230-BrassWhale-completed-native','155-legacy-sealed-airlock','263-real-old-flat-Counter'];
test('three original landings still admit both south directions without touching the wheel permit or rewarding a revisit',{skip:!p||fixtures.some(n=>!existsSync(resolve(p,n+'.json')))},()=>{
 const result=[];
 for(const n of fixtures){
  const cp=JSON.parse(readFileSync(resolve(p,n+'.json')));
  assert.ok(validCheckpoint(cp));const path=[];
  passage({fromCheckpoint:cp,collect:false,sideTrip({s,roam}){
   const state=()=>[s.id,s.p.hp,s.cash,wheelAt(s,s.now,true).live];
   const go=to=>{const leg=creeks[s.id].find(x=>x.to===to&&roadAllowed(s,x.path));assert.ok(leg);roam(to,[leg]);assert.equal(s.id,to);};
   path.push(state());assert.equal(path.at(-1)[3],true);
   if(s.id==='Airlock')go('Bronchus');
   if(s.id==='Bronchus'){go('Gills');path.push(state());}
   const price=s.cash, hp=s.p.hp;
   go('Bronchus');path.push(state());go('Gills');path.push(state());
   assert.equal(s.cash,price);assert.equal(s.p.hp,hp);assert.ok(validCheckpoint(checkpoint(s)));
  }});
  assert.ok(path.every(q=>q[3]===true));
  result.push(path.at(-1));
 }
 assert.deepEqual(result,[['Gills',102,443,true],['Gills',101,443,true],['Gills',102,443,true]]);
});
