import {passage} from './ebb-pilot.mjs';
import {dustCheckpoint} from './ebb-fallen-beach-replay.mjs';
import {soupSteps} from '../src/game/ebb/porcelain-crossing.js';
import {bankCache} from '../src/game/ebb/bank-cues.js';

export function potterWalk(observe=()=>{},cp=dustCheckpoint('hub')){
 const {tape,marks}=passage({seed:214,fromCheckpoint:cp,counterplay:true,finish:false,collect:false,
  sideTrip({s,roam,battle,walk,mark,wait,command}){
   function go(x,y,m){walk({x,y},.109);wait(48);take(m);}
   function take(m){mark(m);observe(s,m);}
   const [[x,,y],[u,,v]]=soupSteps();
   go(327.58,3.8,'stone');go(330,5,'step');
   walk({x,y},.15);take('blue');wait(92);take('steam');
   walk({x:336.45,y:9.217});wait(586);take('cold');
   walk({x,y},.11);wait(91);take('heat');command('dash');
   wait(54,{x:.48,y:.86});take('dry');
   walk({x,y},.109);wait(89);take('full');
   walk({x:336.4,y:9.37});take('walk');
   walk({x:u,y:v},.142);take('give');wait(73);take('done');
   go(341.4,13.1,'doors');roam('Silt');battle('Silt');
   go(344.11,11.36,'screen');go(347.7,9.414,'fall');go(353.121,7.927,'back');
   go(362.715,9.16,'sluice');go(364.78,9.69,'behind');go(366.41,6.92,'flume');
   go(372.31,5.15,'high');go(378.33,6.48,'rim');go(380.57,9.68,'edge');
   go(380.17,15.04,'shed');roam('Spin');battle('Spin');
   go(387.521,15.91,'wall');go(391.191,8.75,'room');go(392.988,17.313,'center');
  }});
 return {tape,marks};
}

let entry;
export function potterCheckpoint(){
 if(!entry){
   const run=passage({seed:214,fromCheckpoint:dustCheckpoint('hub'),counterplay:true,
    finish:false,collect:false,snap:['Spin-start'],stop:'Spin-start',
    sideTrip({roam,battle}){
     roam('Silt');battle('Silt');roam('Spin');battle('Spin');
    }});
   entry=run.images.find(([k])=>k==='Spin-start')[1];
 }
 return structuredClone(entry);
}

// Clip the outside of the trace on the second step. Pull west while
// charging so the cart can take the inside elbow without hitting us.
export function potterClash(observe=()=>{}){
 const {tape,marks}=passage({seed:214,fromCheckpoint:potterCheckpoint(),counterplay:true,
  finish:false,collect:false,sideTrip({s,command,wait,mark,walk,battle}){
   function stamp(name){mark(name);observe(s,name);}
   function step(t,name,input){wait(t,input);stamp(name);}
   while(s.countdown)wait(1);
   const cut={x:.39,y:-.92},brake={x:-1,heavy:true};
   step(31,'approach');step(47,'trace',cut);step(28,'cut',{...cut,light:true});
   step(13,'pause');command('heavy');
   step(65,'hold',brake);step(1,'ready',brake);step(2,'release',brake);
   step(11,'strike');step(11,'redirect');step(61,'bend');
   step(55,'near');step(1,'open');step(22,'wake');
   battle('Spin');stamp('clean');
   const stash=bankCache(s);
   if(!stash)throw Error('lost the cart on the turn');
   walk(stash.pos,1.652);stamp('approachDoor');
   walk(stash.pos,.954);stamp('drawer');
   command('interact');stamp('found');
   command('accept');step(29,'empty');
   walk({x:392.98,y:17.313});stamp('middle');
  }});
 return {tape,marks};
}
