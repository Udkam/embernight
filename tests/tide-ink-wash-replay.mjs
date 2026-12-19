import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {dist,direction} from '../src/game/land.js';
import {voyage} from './tidal-pilot.mjs';

// The printed image, mistaken stroke and two exits all come from the same
// series of button presses. No patch to the stag, the player or the ledger.
export function inkReplay(branch='return',read){
 const back=branch==='return',seed=214;
 const {j,tape,marks}=voyage({journey:Crossing,seed,route:'turn',letter:true,chime:false,
  outings:['Ink','Haven'],rivals:true,stop:back?'hart-result':'hart-reflection',onMark:read});
 const {s}=j;
 function mark(k){marks[k]=tape.length;read?.(k,s);}
 function press(k){j.press(k);tape.push(k);}
 function step(x=0,y=0){
  const last=tape.at(-1);
  if(Array.isArray(last)&&last[1]===x&&last[2]===y&&!last[3]&&!Object.values(marks).includes(tape.length))last[0]++;
  else tape.push([1,x,y,0]);
  j.step({x,y});s.notes.length=0;
 }
 const go=q=>{const a=direction(s.p,q);step(Math.cos(a),Math.sin(a));};
 if(back){
  assert.equal(s.panel?.type,'spoils');
  press('accept');
  for(let i=0;i<40;i++)step();
  mark('still');
  for(const [x,y,k] of [[-65.16,22.44,'stone'],[-60.31,23.64,'bed'],[-57.74,22.88,'fork'],
    [-53.6,21.52,'cover'],[-43.2,20.63,'grove']]){
   const q={x,y};
   for(let n=0;n<360&&!s.panel&&!s.fight&&dist(q,s.p)>.12;n++)go(q);
   assert.ok(dist(q,s.p)<=.12,'return blocked at '+[x,y]);mark(k);
  }
 }else{
  const image=s.enemies[0].image;
  assert.ok(image);
  for(let n=0;n<110&&!s.fight.falseHits;n++){
   if(n%12===0)press('light');
   go(image);
  }
  assert.equal(s.fight.falseHits,1);mark('spill');
  for(let n=0;n<139;n++){
   if(branch==='guard'&&n===79)press('guard');
   step(branch==='leave'?-1:0,0);
   if(n===65)mark('foot');
   if(n===95)mark('burst');
  }
  mark('dry');
 }
 return {seed,tape,marks,j};
}
