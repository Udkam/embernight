import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {direction,dist} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {timings} from '../src/game/tide/pressure.js';
import {voyage} from './tidal-pilot.mjs';

const options={seed:214,journey:Crossing,letter:true,style:'arc',bell:true};
export const fromPier=stop=>voyage({...options,stop});

export function walkTo(j,x,y,tape=[],sample=()=>{}){
 const {p}=j.s;
 let count=0;
 while(count<390&&dist(p,{x,y})>.12){
  const a=direction(p,{x,y}),n=Math.min(6,Math.max(1,Math.floor(dist(p,{x,y})*12)));
  const input={x:Math.cos(a),y:Math.sin(a)};
  tape.push([n,input.x,input.y,0]);
  for(let k=0;k<n;k++){
   j.step(input);count++;sample(j.s);
  }
 }
 assert.ok(dist(p,{x,y})<=.12,'blocked at '+JSON.stringify([p.x,p.y,p.floor,x,y]));
 return count;
}

export function medicineSkiffReplay(){
 const {j,marks,tape}=fromPier('brake'),s=j.s;
 const waitTo=tick=>{
  const n=tick-s.tide.pressure.tick;
  tape.push([n,0,0,0]);
  for(let k=0;k<n;k++)j.step({});
 };
 assert.equal(s.tide.pressure.tick,219);
 j.press('guard');tape.push('guard');
 waitTo(timings.land);marks.land=tape.length;
 assert.equal(s.tide.drop,'return');
 waitTo(318);marks.mid=tape.length;
 waitTo(timings.rest);marks.open=tape.length;
 assert.equal(s.p.skiff,true);
 const view={};
 for(const [key,x,y] of [['west',-5.44,47.17],['lip',-5.95,44.55],['basket',-5.04,42.2],
   ['north',-4.52,39.62],['stair',-7.66,39.29],['back',-4.52,39.62],
   ['low',-4.91,41.89],['unload',-5.3,44.35],['return',-5.42,49.14]]){
  const ticks=walkTo(j,x,y,tape);
  marks[key]=tape.length;
  assert.ok(validCheckpoint(checkpoint(s)),key);
  view[key]={where:s.id,x:s.p.x,y:s.p.y,h:s.p.floor,ticks};
 }
 assert.equal(view.stair.where,'Steps');assert.equal(view.return.where,'Docks');
 return {seed:options.seed,tape,marks,view};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const data=medicineSkiffReplay();
 writeFileSync(process.argv[2],JSON.stringify(data),'utf8');
 console.log(JSON.stringify(data.marks));
}
