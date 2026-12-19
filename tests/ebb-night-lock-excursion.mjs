import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {crossings,islands,roadAllowed,finished} from '../src/game/ebb/delta.js';
import {dist,direction,inside,areas} from '../src/game/land.js';
import {lockCourt,lockPads,lockLocal} from '../src/game/ebb/lock-layout.js';
import {shiftCard,watchState,lockCrank,lockExposed} from '../src/game/ebb/lock-watch.js';
import {lockSurfaceState} from '../src/game/ebb/lock-water.js';

const pair='249-native-original-duo-before-handoff';
const starts={shift:'238-WharfTrestle-before-rig-real',axle:'240-new-real-axle-Simmer-arrival',
 stuck:'239-Drift-still-after-note-native',backwash:'249-new-wet-plummet-before-native',
 flood:pair,divert:pair,brake:pair,stone:pair,retry:pair,retreat:pair};
const walkTo=(walk,[x,y])=>walk({x,y},.158);
function shift({s,walk,wait,command,menu,mark,battle,roam}){
 wait(54);mark('trestle');
 for(const [i,p] of crossings.WatchHandoffWalk.points.entries()){
  walkTo(walk,p);wait(41);mark(['west','haul','cross','door'][i]);
 }
 walk(islands[lockCourt],1.13);wait(65);mark('hall');
 command('interact');menu('contest');
 assert.equal(s.cut?.name,'lockShift');
 for(const [frames,key] of [[138,'sign'],[194,'gauge'],[259,'part']]){
  wait(frames);mark(key,false);
 }
 wait(167);assert.ok(s.fight);
 battle(lockCourt);assert.ok(finished(s,lockCourt));
 const before=s.cash;
 walk(shiftCard(s),.41);wait(45);mark('desk');
 const unsigned=s.toast?.msg;
 assert.match(unsigned,/还没签/);
 command('interact');if(s.panel)command('accept');
 wait(47);mark('signed');
 assert.ok(s.tide.arc.lockSigned);assert.equal(s.cash,before+31);
 assert.notEqual(s.toast?.msg,unsigned);
 for(const [x,y] of [[358.71,162.85],[363.61,163.13],[363.27,157.27],[355.94,158.33]]){
  walk({x,y},.225);wait(42);
  if(x===363.61)mark('east');
  if(x===363.27)mark('eastNorth');
 }
 roam('WharfTrestle');wait(53);mark('home');
 assert.equal(s.cash,before+31);
 assert.ok(!s.tide.arc.driftRig);
}
function axle({s,walk,wait,mark}){
 const way=crossings.AxleLanding;
 assert.ok(roadAllowed(s,way));
 const before=[s.p.hp,s.cash,s.tide.arc.driftResult];
 for(const [i,p] of way.points.toReversed().entries()){
  walkTo(walk,p);wait(44);
  if(i===1){mark('elbow');walkTo(walk,[372.23,161.88]);wait(61);mark('highShore');}
  else mark(['well','elbow','side','toe','drain','heel','float'][i]);
  assert.notEqual(s.id,lockCourt);
 }
 walkTo(walk,[340.2,183.76]);wait(53);mark('deck');
 for(const p of way.points)walkTo(walk,p);
 walkTo(walk,[376.31,147.27]);wait(52);mark('return');
 assert.equal(s.id,'Simmer');
 assert.deepEqual([s.p.hp,s.cash,s.tide.arc.driftResult],before);
}
function stuck({s,walk,wait,mark}){
 assert.ok(!roadAllowed(s,crossings.AxleLanding));
 walkTo(walk,[341.6,190.7]);walkTo(walk,[342.25,182.5]);
 const next={x:348.95,y:178.85};
 for(let i=0;i<208;i++){
  const a=direction(s.p,next);
  wait(1,{x:Math.cos(a),y:Math.sin(a)});
  assert.equal(s.id,'DriftDeck');
  assert.ok(inside(areas.DriftDeck,s.p,s.p.r-.01));
 }
 mark('sealed');
 assert.ok(dist(s.p,next)>.63);
}
function failedShift({s,wait,menu,mark,roam},again){
 for(let i=0;i<4320&&!s.panel;i++)wait(1);
 assert.equal(s.panel?.type,'retry');
 assert.ok(!s.done[lockCourt]&&!s.tide.arc.lockFirst&&!s.tide.arc.lockSigned);
 mark('failed');
 menu(again?'again':'settle');
 wait(120);
 if(again){
  assert.equal(s.fight?.key,'undertow'+lockCourt);
  assert.equal(watchState(s).seq,0);
  assert.equal(watchState(s).scene,null);
  assert.ok(s.p.hp>0);mark('renewed');
 }else{
  assert.ok(!s.fight);mark('retreat');
  for(const n of ['WharfTrestle',lockCourt]){
   roam(n);wait(43);
   assert.equal(s.id,n);
   assert.ok(!s.fight&&!s.done[lockCourt]&&!s.tide.arc.lockSigned);
   mark(n===lockCourt?'revisit':'home');
  }
 }
}
function respond({s,wait,command,mark},mode){
 if(s.countdown)wait(s.countdown);
 const shift=watchState(s);
 let used=false,settled=false,seen=false;
 for(let i=0;i<987&&s.fight&&!s.death;i++){
  const m=shift.scene;
  if(!m){
   if(seen){wait(12);mark('ebb');settled=true;break;}
   wait(1);continue;
  }
  seen=true;
  const age=s.fight.timer-m.since;
  if(age>.157)mark(mode==='backwash'?'reversed':'ready');
  if(age>1.394)mark('release');
  if(age>1.667)mark('drop');
  const water=lockSurfaceState(s);
  if(water)mark(water.force===1?'surge':'head');
  if(lockExposed(s))mark('jam');
  if(age>.156&&m.stage===0&&(mode==='divert'||mode==='brake')&&!m.counter){
   const turn=mode==='divert',goal=turn?m.wheel:m.p;
   const d=dist(s.p,goal),a=direction(s.p,goal);
   if(!used&&(turn?lockCrank(s):d<2.48)){
    used=true;mark('reach');command(turn?'interact':'heavy');
   }
   wait(1,d>(turn?1.05:1.85)?{x:Math.cos(a),y:Math.sin(a)}:{});
  }else if(mode==='stone'){
   const pad=lockPads.filter(p=>p[1]*m.row>0).map(lockLocal).sort((a,b)=>dist(s.p,a)-dist(s.p,b))[0];
   const a=direction(s.p,pad);
   wait(1,dist(s.p,pad)<.18?{}:{x:Math.cos(a),y:Math.sin(a)});
  }else wait(1);
 }
 assert.ok(settled);
 if(mode==='divert')assert.equal(shift.diverted,1);
 if(mode==='brake')assert.equal(shift.braked,1);
 if(mode==='stone')assert.equal(shift.pads,1);
}
export function nightLockReplay(mode='shift'){
 assert.ok(Object.hasOwn(starts,mode));
 const source=starts[mode]+'.json';
 const fromCheckpoint=JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs',source),'utf8'));
 const sideTrip=({shift,axle,stuck,retry:t=>failedShift(t,true),retreat:t=>failedShift(t,false)})[mode]||((tools)=>respond(tools,mode));
 const {tape,marks,j}=passage({fromCheckpoint,collect:false,counterplay:true,sideTrip});
 return {source,seed:j.s.seed,tape,marks};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.stdout.write(JSON.stringify(nightLockReplay(process.argv[2])),'utf8');
}
