import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {nearestSafe} from '../src/game/land.js';
import {creeks,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {cinemaLetter,curtainPoint} from '../src/game/ebb/cinema.js';
import {reelExit} from '../src/game/ebb/reel-exit.js';
import {reelExitCases} from '../src/game/ebb/reel-exit-layout.js';
import {rehearsalGlass} from '../src/game/ebb/rehearsal-plate.js';
import {washEntry,bathFront,bathRear,washExit} from '../src/game/ebb/reel-warehouse-yard.js';

export const warehouseStart=(file='19-Cinema-latch.json')=>
 JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE,file),'utf8').replace(/^\uFEFF/,''));

// The original pre-release checkpoint contains neither a ticket nor a decision.
// Rehearse, take the old fight and walk back to the appropriate receipt.
export function warehouseReplay({side='stay',fromCheckpoint=warehouseStart(),snap=[]}={}){
 const stop=reelExitCases[side];assert.ok(stop);
 const {j,tape,marks,images}=passage({fromCheckpoint,snap,collect:false,sideTrip({s,walk,wait,command,menu,battle,mark}){
  const trip=(to,slug,tag)=>{
   const way=creeks[s.id].find(q=>q.to===to&&q.path.slug===slug)?.path;
   assert.ok(way&&roadAllowed(s,way));
   const from=s.id;
   for(const [i,[x,y]] of way.points.entries()){
    walk(i&&i!==way.points.length-1?{x,y}:nearestSafe(i?to:from,{x,y},.56),.411);
    mark(tag+i);
   }
   assert.equal(s.id,to);
  };
  const lane=crossings.UnrolledCinema;
  assert.equal(s.id,'ReelFoyer');
  assert.ok(!roadAllowed(s,lane)&&!roadAllowed(s,crossings.WingWashLane));
  const hp=s.p.hp;
  walk(curtainPoint(s),.52);wait(12);mark('closed');
  command('interact');mark('released');wait(17);mark('lifting');wait(34);mark('north');
  assert.ok(roadAllowed(s,lane)&&roadAllowed(s,crossings.WingWashLane));
  walk(rehearsalGlass,.18);wait(40);mark('plate');wait(45);mark('print');
  assert.equal(s.p.hp,hp);assert.ok(!s.fight);
  for(const i of [1,3,5,7]){
   const [x,y]=lane.silk.points[i];
   walk({x,y},.179);wait(14);mark('dip'+i);
  }
  const [x,y]=lane.silk.points.at(-1);
  walk(nearestSafe('LampCinema',{x,y},.59),.356);
  assert.equal(s.id,'LampCinema');mark('threshold');
  battle('LampCinema');
  walk(cinemaLetter(s),.64);mark('choice');
  assert.ok(!s.tide.arc.reelStory&&!roadAllowed(s,crossings.LetterReturn));
  command('interact');menu('reel/'+side);wait(85);mark('spliced');
  assert.equal(roadAllowed(s,crossings.LetterReturn),side==='restore');
  const cash=s.cash;
  trip(stop.room,stop.edge,'out');
  walk(stop.post,1.01);wait(20);mark('desk');
  assert.equal(reelExit(s).read,false);
  command('interact');mark('receipt');menu('resume');wait(15);mark('read');
  assert.equal(reelExit(s).read,true);
  walk({x:stop.post.x+1.68,y:s.p.y},.23);
  const p=creeks[s.id].find(q=>q.to==='LampCinema').path.points[0];
  walk({x:stop.post.x+1.68,y:p[1]},.34);
  trip('LampCinema',stop.edge,'back');
  assert.equal(s.cash,cash);assert.equal(s.p.hp,hp);
 }});
 return {seed:j.s.seed,tape,marks,...(snap.length?{images}:{})};
}
export function bathReplay({fromCheckpoint=warehouseStart(),snap=[],inspect}={}){
 const {j,tape,marks,images}=passage({fromCheckpoint,snap,sideTrip({s,walk,wait,command,mark}){
  const rounds=[['rear',bathRear],['near',bathFront]];
  for(const [name,bank] of rounds){
   const west=name==='rear',id=west?'Apron':'ReelFoyer';
   command('map');command('loc/'+id);command('accept');command('map');
   assert.equal(s.pin,id);
   const trace=[...washEntry,...bank,...washExit];
   if(west)trace.reverse();
   for(const [i,[x,y]] of trace.entries()){
    walk({x,y},.126);wait(17);mark(name+i);inspect?.(s,name+i,id);
   }
   assert.equal(s.id,id);assert.ok(!s.tide.arc.reelCurtain);
  }
  walk(curtainPoint(s),.52);command('interact');wait(76);mark('open');
  assert.ok(roadAllowed(s,crossings.UnrolledCinema));
 }});
 return {seed:j.s.seed,tape,marks,...(snap.length?{images}:{})};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const result=process.argv[2]==='bath'?bathReplay():warehouseReplay({side:process.argv[2]||'stay'});
 process.stdout.write(JSON.stringify(result),'utf8');
}
