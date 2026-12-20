import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {keelLanes} from '../src/game/tide/keel-yard-way.js';
import {direction,dist} from '../src/game/land.js';
import {voyage} from './tidal-pilot.mjs';

// Ordinary controls, including choosing the relic and withdrawing after
// the fight. Keep all of the incoming Ink and the two duel marks intact.
export function keelYardReplay(route='raise',read){
 const fall=route==='retreat';
 const run=voyage({journey:Crossing,seed:214,route:'turn',letter:true,chime:false,
  outings:['Ink','Keel','Haven'],rivals:true,loss:fall?['ark']:[],stop:'ark-result',onMark:read});
 assert.ifError(run.error);
 const {tape,marks,j}=run,{s}=j;
 function mark(id){marks[id]=tape.length;read?.(id,s);}
 function command(key){tape.push(key);j.press(key);}
 function step(x=0,y=0){
  const prev=tape.at(-1);
  if(Array.isArray(prev)&&prev[1]===x&&prev[2]===y&&!prev[3]&&!Object.values(marks).includes(tape.length))prev[0]++;
  else tape.push([1,x,y,0]);
  j.step({x,y});s.notes.length=0;
 }
 function visit(id,[x,y],idle=0){
  const q={x,y};
  for(let i=0;i<550&&dist(s.p,q)>.114;i++){
   const a=direction(s.p,q);step(Math.cos(a),Math.sin(a));
  }
  assert.ok(dist(s.p,q)<.13,[id,s.p.x,s.p.y,s.p.floor,s.panel?.type].join(' '));
  for(let i=0;i<idle;i++)step();
  mark(id);
 }
 if(fall){
  assert.equal(s.panel?.type,'retry');assert.equal(s.panel.items[1].key,'settle');command('#1');
  for(let i=0;i<72;i++)step();
  assert.ok(!s.fight&&!s.panel);
  mark('rescue');
  visit('oldPier',[-30.42,50.62]);
  visit('oldReed',[-22.86,50.62]);visit('oldTurn',[-22.86,44.38]);
  visit('oldReedBack',[-22.86,50.62]);visit('oldPierBack',[-30.42,50.62]);
  visit('retry',[-41.03,51.59]);
  return run;
 }
 assert.equal(s.panel?.type,'spoils');command('accept');
 for(let i=0;i<106;i++)step();
 mark('unladen');
 const [road,branch,loft]=keelLanes;
 visit('cradle',[-37.84,43.85]);visit('sill',road[0]);
 visit('hill',road[1]);visit('door',loft[1]);visit('stove',loft[0],62);
 visit('eaves',loft[1]);visit('fork',branch[0]);
 visit('slip',branch[1]);visit('basin',branch[2]);
 visit('reed',[-22.86,50.62]);visit('west',road[3]);
 visit('cross',road[2]);visit('homeHill',road[1]);visit('homeSill',road[0]);
 visit('back',[-37.84,43.85]);
 return run;
}
