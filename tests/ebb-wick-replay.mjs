import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {deepSignal} from '../src/game/ebb/passage.js';
import {audienceSeat} from '../src/game/ebb/backstage.js';
import {local} from '../src/game/land.js';
import {creeks,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {canvasSlip} from '../src/game/ebb/canvas-yard.js';
import {curtainPoint} from '../src/game/ebb/cinema.js';
import {washReturn} from '../src/game/ebb/wick-yard.js';

let hub;
export function wickStart(){
 if(!hub)hub=passage({seed:214,stop:'hub',snap:['hub']}).images[0][1];
 return structuredClone(hub);
}
export function wickReplay({fromCheckpoint=wickStart(),lose,lower=false,snap=[]}={}){
 const {j,tape,marks,images}=passage({fromCheckpoint,lose,snap,sideTrip({s,walk,battle,roam,command,mark,wait}){
  const stop=(tag,x,y)=>{walk({x,y},.11);wait(15);mark(tag);};
  const pin=id=>{command('map');command('loc/'+id);command('accept');command('map');};
  const read=(id,point,key,tag)=>{
   const p=local(id,point);stop(tag,p.x,p.y);
   assert.equal(deepSignal(s)?.id,key);
   command('interact');mark(tag+'-read');command('accept');wait(27);mark(tag+'-after');
  };
  assert.equal(s.id,'Sounding');
  pin('Wick');
  stop('turn',331.71,-6.18);
  stop('gate',336.59,-9);
  stop('lip',342.79,-12.58);
  battle('Wick');
  if(lower){
   stop('offstage',362.1,-18.3);
   const tags=['send','corner','incline','well','spout','bend','back','ledge','seat'];
   for(const [i,[x,y]] of washReturn.entries())stop(tags[i],x,y);
   assert.equal(deepSignal(s)?.id,'wickRoster');
   command('interact');command('accept');wait(18);mark('seat-after');
   for(const [i,[x,y]] of [...washReturn.entries()].reverse())stop('return-'+tags[i],x,y);
   roam('Wick');roam('Sounding');wait(18);mark('home');
   return;
  }
  stop('aisle',353.22,-10.76);
  read('Wick',audienceSeat,'wickRoster','seat');
  assert.ok(!roadAllowed(s,creeks.Wings.find(q=>q.path.slug==='WingWashLane').path));
  pin('Wings');
  stop('boards',352,-17.94);
  stop('fork',357.65,-26.01);
  stop('step',362.31,-31.01);
  stop('ridge',364.51,-34.1);
  assert.ok(s.p.floor>1.1);
  stop('hem',366.56,-39.07);
  battle('Wings');
  read('Wings',canvasSlip,'canvasMemo','bench');
  roam('Wick');
  pin('Tint');
  stop('splay',361.88,-18.21);
  stop('flat',367.24,-19.23);
  stop('sluice',373.81,-18.42);
  battle('Tint');
  stop('blush',382.76,-24.32);
  roam('Wick');
  roam('Sounding');
  wait(21);mark('home');
 }});
 return {seed:j.s.seed,tape,marks,...(snap.length?{images}:{})};
}
export function washReplay({fromCheckpoint=wickStart(),snap=[]}={}){
 const {j,tape,marks,images}=passage({fromCheckpoint,snap,sideTrip({s,battle,roam,walk,command,mark,wait}){
  const stop=(tag,x,y)=>{walk({x,y},.157);wait(15);mark(tag);};
  for(const id of ['Wick','Wings','Tint'])battle(id);
  const lane=crossings.WingWashLane;
  assert.ok(!roadAllowed(s,lane));
  stop('shut',382.55,-27.68);stop('hand',389.64,-27.24);
  stop('dye',397.28,-29.5);stop('jury',402.42,-35.69);
  battle('Judges');battle('Props');battle('Apron');
  assert.ok(!roadAllowed(s,lane));
  roam('ReelFoyer');walk(curtainPoint(s),.523);command('interact');
  assert.ok(roadAllowed(s,lane));roam('Wings');
  const at=['pull','edge','spill','low','middle','return','ink','heel','dawn','vat'];
  for(const [i,[x,y]] of lane.silk.points.entries())stop(at[i],x,y);
  assert.equal(s.id,'Tint');assert.equal(s.p.floor,0);
  for(const [i,[x,y]] of [...lane.silk.points.entries()].reverse())stop('back-'+at[i],x,y);
  assert.equal(s.id,'Wings');assert.equal(s.p.floor,0);
  roam('Tint');stop('backhand',389.64,-27.24);
  stop('tread',398.41,-15.28);stop('side',404.49,-14.73);roam('Props');
  roam('Tint');roam('Wick');roam('Sounding');mark('home');
 }});
 return {seed:j.s.seed,tape,marks,...(snap.length?{images}:{})};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const result=process.argv[2]==='wash'?washReplay():wickReplay({lower:process.argv[2]==='lower'});
 process.stdout.write(JSON.stringify(result),'utf8');
}
