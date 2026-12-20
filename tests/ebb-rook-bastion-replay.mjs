import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

// Stay on the street, including the old neck at the west of the drum.
// Do not respawn in the next room or fabricate a cleared encounter.
export const drainWalk=[[209.88,75.04],[209.88,81.6],[209.88,86.19],[213.56,89.63],
 [219.98,89.63],[223.27,90.18],[227.48,94.79],[229.77,95.16],[232.01,95.16]];
export const rookApproach=[[233.52,90.49],[234.61,82.62],[235.73,78.38]];
const stops=new Map(),landings=['inlet','drum','ramp','bend','sump','toe','rise','lip','join'];
function keep(tag,s){
 const saved=checkpoint(s);
 assert.ok(validCheckpoint(saved),tag);
 stops.set(tag,saved);
}
function locked(){
 const v=passage({seed:214,charter:4,finish:false,collect:false});
 passage({fromCheckpoint:checkpoint(v.j.s),collect:false,sideTrip({s,walk,roam}){
  const visit=([x,y],name)=>{walk({x,y},.099);keep(name,s);};
  roam('Bells');
  drainWalk.forEach((p,i)=>visit(p,landings[i]));
  rookApproach.forEach((p,i)=>visit(p,['race','bay','court'][i]));
  visit([221.37,82.62],'heel');
  visit([220.88,70.34],'throat');
  visit([215.01,65.65],'wheel');
  visit([212.11,59.19],'journal');
 }});
}
function challenge(){
 const marks=['arrive','start','won'];
 const v=passage({seed:214,order:[4],finish:false,collect:false,stop:'Turret-won',
  snap:marks.map(tag=>'Turret-'+tag),
  inspect(s){
   if(s.id!=='Turret')return;
   for(const z of s.fight.strokes||[]){
    if(z.hit||z.cut||z.t>=z.wind||z.wind-z.t>.31)continue;
    const tag=z.kind==='rookRack'?'rack'+z.verbStep:z.kind==='rail'?'rail':null;
    if(tag&&!stops.has(tag))keep(tag,s);
   }
  }});
 for(const [mark,cp] of v.images)stops.set(mark.slice(7),cp);
}
function march(){
 const j=replayTheater(rookBastionCheckpoint('start'));
 for(let i=0;i<810;i++){
  j.step(i<168?{x:-1,y:0}:{});
  const a=j.s.enemies[0]?.attack;
  if(a?.id!=='turretMarch')continue;
  if(a.stage==='wind'&&a.left<.26&&!stops.has('wind'))keep('wind',j.s);
  if(a.stage==='live'&&!stops.has('roll'))keep('roll',j.s);
  if(a.stage==='recover'){keep('brake',j.s);return;}
 }
 assert.fail('no outward march');
}
export function rookBastionCheckpoint(tag){
 if(!stops.has(tag)){
  // A pre-walked stop avoids mixing a key repeat delay from an input
  // device with the number of ordinary simulation steps under test.
  if(['arch','firstPad','lastPad'].includes(tag)){
   const over=tag==='arch',n=over?83:tag==='firstPad'?38:94;
   const j=rookBastionReplay(over?'throat':'bend');
   for(let k=0;k<n;k++)j.step({x:over?-1:1,y:0});
   keep(tag,j.s);
  }
  else if(['wind','roll','brake'].includes(tag))march();
  else if(['start','arrive','won','rail','rack1','rack2'].includes(tag))challenge();
  else locked();
 }
 const cp=stops.get(tag);
 assert.ok(cp&&validCheckpoint(cp),tag);
 return structuredClone(cp);
}
export function rookBastionReplay(tag){
 return replayTheater(rookBastionCheckpoint(tag));
}
