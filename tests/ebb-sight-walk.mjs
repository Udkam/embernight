import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {inkFirst} from './ebb-ink-run-replay.mjs';
import {inkPass} from './ebb-ink-outlet-replay.mjs';
import {letter} from '../src/game/ebb/passage.js';
import {skyEntry,skyMarker,oldMirror} from '../src/game/ebb/sky-survey.js';

const inputs={
 dry:'220-pilot-Sight-won',
 win:'283-sight-earned-naturally',
 wet:'283-sight-receiver-natural',
 high:'283-sight-open-natural'
};
let dust;
export function sightEntry(which='east'){
 if(which==='east'){
  if(!dust){
   const q=passage({seed:214,order:[5],slots:[0,1],collect:false,finish:false,
    snap:['Dust-done'],stop:'Dust-done'});
   dust=q.images.find(([k])=>k==='Dust-done')[1];
  }
  return structuredClone(dust);
 }
 if(which==='run'||which==='slow')return inkFirst();
 if(!Object.hasOwn(inputs,which))throw Error('unknown sight walk '+which);
 return JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+inputs[which]+'.json','utf8').replace(/^\uFEFF/,''));
}

export function sightWalk(which='east',visit=()=>{}){
 const fromCheckpoint=sightEntry(which);
 if(which==='run'||which==='slow')
  return inkPass('Sight',{cp:fromCheckpoint,cut:which==='run',visit:(k,j)=>visit(j.s,k)});
 return passage({fromCheckpoint,finish:false,collect:false,sideTrip({s,walk,mark,wait,command,battle}){
  const stop=k=>{mark(k);visit(s,k);};
  const w=(x,y,k)=>{walk({x,y},.26);if(k)stop(k);};
  const mirror=oldMirror();
  if(which==='east'){
   stop('dust');w(281.407,-17.63,'end');w(270.032,-14.135,'bend');w(265,-14.43,'lace');
   w(261.212,-14.75,'door');w(258.16,-14.951,'eye');
   const approach=Math.hypot(1,.107);wait(48,{x:-1/approach,y:.107/approach});stop('arena');
   wait(63);stop('cast');wait(63);stop('lead');wait(21);stop('lock');
   wait(42);stop('strokes');wait(42);stop('first');wait(21);stop('second');
   wait(21);stop('hit');wait(42);stop('alone');return;
  }
  if(which==='dry'){
   const note=letter('Sight');
   stop('west');w(note.x,note.y,'paper');command('interact');wait(43);stop('read');
   if(s.panel)command('accept');wait(32);stop('rolled');
   w(244.112,-8.595,'mirror');w(243.684,-15.581,'rail');w(mirror.x,mirror.y,'dry');
   w(239.12,-15.956,'westGate');w(244.268,-14.676);w(250.61,-14.081,'center');
   w(251.187,-7.873,'south');w(249.159,-1.433,'slope');w(250.6,-10);
   w(257.28,-11.457,'glass');w(255.247,-20.571,'rim');
   w(skyEntry.x,skyEntry.y,'neck');wait(207,{x:Math.cos(skyEntry.a),y:Math.sin(skyEntry.a)});
   stop('wall');w(skyEntry.x,skyEntry.y,'back');return;
  }
  if(which==='win'){
   stop('echo');battle('Sight');stop('won');w(250.61,-14.081,'center');
   w(244.33,-15.57,'shoe');w(mirror.x,mirror.y,'coin');command('interact');wait(26);stop('lit');
   if(s.panel)command('accept');wait(32);stop('claim');w(256.61,-11.39,'crown');
   w(255.011,-20.246,'mouth');w(skyEntry.x,skyEntry.y,'fork');w(244.356,-21.675,'blocked');return;
  }
  if(which==='wet'){
   stop('litPan');w(250.61,-14.081,'step');w(256.24,-15.597,'base');
   w(skyEntry.x,skyEntry.y,'inlet');w(245.83,-29.925,'straight');
   w(244.656,-35.069,'joint');w(skyEntry.x,skyEntry.y,'back');return;
  }
  stop('open');w(253.593,-15.298,'bearing');w(skyEntry.x,skyEntry.y,'mouth');
  w(241.676,-25.989,'left');w(237.637,-29.149,'rise');w(skyMarker.x,skyMarker.y,'tally');
  command('interact');if(s.panel)command('accept');wait(31);stop('after');
  w(239.779,-27.238,'return');w(skyEntry.x,skyEntry.y,'right');w(249.86,-14.28,'room');
 }});
}
