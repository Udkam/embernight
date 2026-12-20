import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {direction,dist} from '../src/game/land.js';
import {bankReceiver,bankCache,sightOfBank,bankPreview} from '../src/game/ebb/bank-cues.js';
import {inkResidue} from '../src/game/ebb/ink-borrow.js';

export function dewEntry(which='inlet'){
 if(which==='inlet'||which==='home'){
  const old=which==='home'?'46-read-return':'145-DewfallToAurora--1-mid';
  return JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+old+'.json','utf8').replace(/^\uFEFF/,''));
 }
 const house=JSON.parse(readFileSync(new URL('./ebb-dew89-fixture.json',import.meta.url),'utf8'));
 return which==='ink'?house.ready:house.arena;
}
export function dewWalk(which='inlet',visit=()=>{}){
 return passage({fromCheckpoint:dewEntry(which),collect:false,finish:false,sideTrip({s,walk,mark,command,wait,menu,battle}){
  const stop=k=>{mark(k);visit(s,k);};
  const w=(x,y,k)=>{walk({x,y},.26);if(k)stop(k);};
  if(which==='inlet'){
   stop('trench');w(267.93,-113.27,'ditch');w(268.85,-109.79,'toe');w(269.9,-105.52,'arrival');
   w(271,-98,'center');w(271,-89.17,'south');w(265.25,-95.37,'grille');
   w(261.39,-96.73,'west');w(253.03,-96.41,'ferry');w(261.39,-96.73);
   w(264.495,-101.93,'fork');w(255.222,-109.08,'seed');w(264.495,-101.93);
   w(271,-98);w(277.22,-100.38,'desk');w(275.07,-104.4,'rail');
   w(281.285,-99.24,'east');w(288.1,-99.78,'press');
   w(277.22,-100.38);w(271,-98);wait(26);stop('start');
   command('interact');menu('encore');wait(93);stop('ready');return;
  }
  if(which==='ink'){
   w(275.3,-102.3,'ledge');w(277.22,-100.38,'page');
   command('interact');stop('touch');wait(20);stop('align');wait(43);stop('unfold');wait(42);stop('double');
   wait(29);stop('read');command('accept');w(271,-98,'leave');return;
  }
  if(which==='home'){
   stop('return');w(275.066,-104.421,'threshold');w(278.08,-107.6,'plinth');
   w(282.238,-111.899,'sill');w(278.08,-107.6,'onward');w(275.066,-104.421,'back');
   w(271,-98,'floor');return;
  }
  wait(253);stop('arena');wait(28);stop('buds');
  if(which==='break'){
   command('light');wait(11);stop('nick');wait(33);stop('lend');return;
  }
  if(which==='borrow'||which==='miss'){
   command('light');wait(49);stop('residue');
   const aim=direction(inkResidue(s),bankReceiver(s))+(which==='miss'?.77:0);
   const pad={x:Math.cos(aim)*.57,y:Math.sin(aim)*.57};
   command('heavy');wait(74,{...pad,heavy:true});stop('aim');wait(34,pad);stop('cast');
   const q=sightOfBank(s),dest={x:s.p.x+3,y:s.p.y+2};
   let locked=false;
   for(let i=0;i<870&&!q.finished;i++){
    if(!locked&&bankPreview(s)){locked=true;stop('aimed');}
    const a=direction(s.p,dest);
    wait(1,dist(s.p,dest)>.28?{x:Math.cos(a),y:Math.sin(a)}:{});
   }
   stop(q.opening?'open':'shut');wait(73);stop('pour');
   if(which==='miss')return;
   battle('Dewfall');stop('won');
   walk(bankCache(s).pos,.47);stop('claim');command('interact');wait(14);stop('paper');
   if(s.panel?.type==='talk')command('accept');
   wait(34);stop('paid');return;
  }
  if(which!=='duet')throw Error('unknown Dewfall trial '+which);
  wait(83);stop('stem');wait(75);stop('budsUp');wait(43);stop('early');
  wait(60);stop('late');wait(98);stop('spent');
 }});
}
