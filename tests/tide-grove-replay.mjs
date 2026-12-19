import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {groveBank} from '../src/game/tide/grove-bank.js';
import {dist,direction} from '../src/game/land.js';
import {groveBeam} from '../src/game/tide/grove-read.js';
import {voyage} from './tidal-pilot.mjs';

// All marks are prefixes of a fresh play, with ordinary 120 Hz stick input.
// The diverging samples share both spawn positions and health.
export function groveReplay(part='well',read){
 const bank=['bank','cross','dye','saddle'].includes(part),tow=part==='snag',seed=214;
 const {j,tape,marks}=voyage({journey:Crossing,seed,route:bank?'turn':'rush',letter:bank,chime:false,
  stop:bank?'orchard':tow?'tow':'shoal',onMark:read});
 const {s}=j;
 function mark(name){marks[name]=tape.length;read?.(name,s);}
 function step(goal,tolerance=.15){
  const d=goal&&dist(s.p,goal)>tolerance?direction(s.p,goal):null;
  const x=d==null?0:Math.cos(d),y=d==null?0:Math.sin(d);
  const last=tape.at(-1);
  if(Array.isArray(last)&&last[1]===x&&last[2]===y&&!last[3]&&!Object.values(marks).includes(tape.length))last[0]++;
  else tape.push([1,x,y,0]);
  j.step({x,y});s.notes.length=0;
 }
 if(bank){
  function walk(x,y,tol=.36){
   const q={x,y};
   for(let i=0;i<1240&&dist(s.p,q)>tol;i++){
    const before=s.p.floor;
    step(q,tol);
    assert.ok(Math.abs(s.p.floor-before)<.102,'step at '+[s.p.x,s.p.y,before,s.p.floor]);
   }
   assert.ok(dist(s.p,q)<=tol,'cannot reach '+[x,y,s.id,s.p.x,s.p.y]);
  }
  if(part==='cross'||part==='saddle'){
   const path=part==='saddle'?
    [[-46.24,19.42,'wood'],[-51.57,17.81,'foot'],[-54.26,17.54,'low'],[-55.47,17.47,'wet'],
     [-56.16,17.37,'root'],[-59.04,17.24,'high']]:
    [[-43.2,20.63,'east'],[-53.6,21.52,'in'],[-56,22.29,'rise'],[-57.74,22.88,'meet'],
    [-59.03,23.2,'down'],[-60.31,23.64,'ink'],[-68,26.2,'turn']];
   for(const [x,y,k] of path){walk(x,y,.12);mark(k);}
   for(const [x,y,k] of path.toReversed().slice(1)){walk(x,y,.12);mark('back'+k);}
   return {seed,tape,marks,j};
  }
  if(part==='dye'){
   walk(-44.72,23.08,.12);walk(-44.25,22.294,.12);
   const jar=s.jars.find(o=>o.key==='Grove2');
   assert.ok(jar&&!jar.cracked);mark('full');
   const north={x:s.p.x,y:18};
   for(let n=0;n<3;n++)step(north);
   j.press('light');tape.push('light');
   for(let n=0;n<32&&!jar.cracked;n++)step(north);
   assert.ok(jar.cracked);mark('split');
   for(let n=0;n<68;n++)step();
   walk(-46.42,24.11);mark('stain');
   return {seed,tape,marks,j};
  }
  walk(-44.72,23.08);walk(-46.72,23.05);
  for(const [i,[x,y]] of groveBank.points.entries()){
   walk(x,y);mark('bank'+i);
  }
  for(const [x,y] of groveBank.points.toReversed())walk(x,y);
  walk(-46.42,24.11);mark('bell');
  j.press('interact');tape.push('interact');
  for(let n=0;n<56;n++)step();
  mark('rung');
 }else{
  const aim=tow?{x:-25,y:19}:part==='post'?{x:-32,y:20}:{x:-32,y:10};
  const frames=tow?{152:'snare',189:'caught',232:'open'}:
   part==='post'?{164:'stump',247:'stop',518:'light'}:
   {159:'lead',219:'lip',248:'wake',298:'second',338:'bark',578:'beam',835:'lit'};
  let pressed=false;
  for(let n=0;n<=Math.max(...Object.keys(frames));n++){
   if(frames[n])mark(frames[n]);
   const link=groveBeam(s);
   if((part==='dash'||part==='light')&&n>=578){
    if(!link){mark('cut');break;}
    if(!pressed&&(part==='dash'||link.cut)){
     mark('reach');j.press(part);tape.push(part);pressed=true;
    }
    step(link.foot,.01);
   }else step(aim);
  }
 }
 return {seed,tape,marks,j};
}
