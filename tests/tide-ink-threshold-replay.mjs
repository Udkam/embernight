import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {direction} from '../src/game/land.js';
import {voyage} from './tidal-pilot.mjs';

// Push against a real closed entrance using the same gamepad sequence
// which reaches the optional paper duel. Every prefix is replayable.
export function inkThresholdReplay(side='east',read){
 const start=voyage({journey:Crossing,seed:214,route:'turn',letter:true,chime:false,outings:['Ink','Haven'],
  rivals:true,stop:'paper',onMark:read});
 const {j,tape,marks}=start,{s}=j;
 const [x,y,n]={east:[-58.3,22,240],west:[-92.4,28.9,360],reed:[-86.9,42.6,298],cargo:[-59,38.9,216]}[side];
 for(let i=1;i<=n+14;i++){
  const a=direction(s.p,{x,y}),u=Math.cos(a),v=Math.sin(a);
  tape.push([1,u,v,0]);j.step({x:u,y:v});s.notes.length=0;
  if(i!==n-84&&i!==n&&i!==n+14)continue;
  const key=side+(i<n?'Reach':i===n?'Stop':'Hold');
  assert.equal(s.fight?.key,'paper');
  marks[key]=tape.length;read?.(key,s);
 }
 return {j,tape,marks,seed:214};
}
