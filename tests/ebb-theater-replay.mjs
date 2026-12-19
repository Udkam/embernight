import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {crossings} from '../src/game/ebb/delta.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {direction} from '../src/game/land.js';
import {shadowHandle} from '../src/game/ebb/theater-yard.js';

export const lowerWalk=[[414.54,-30.15],[418.92,-30.23],[420.67,-29.71],[424.42,-29.74],
 [427.11,-30.42],[428.78,-32.85],[429.88,-37.17],[430.86,-38.01],[435.95,-35.46],
 [440.99,-33.34],[442.34,-34.07],[443.84,-35.26],[446.74,-39.08],[447.85,-43.77],[447.85,-47.52]];
export const stageEntry=[[420.82,-32.52],[421.99,-33.38],[423.58,-34.01],[424.59,-37.073]];
export const juryExit=crossings.JudgesToProps.silk.points.slice(0,6);

export function replayTheater(cp){
 if(!cp)cp=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/223-judges-first-win.json','utf8').replace(/^\uFEFF/,''));
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,structuredClone(cp));j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
export function walkTheater(j,path,check){
 for(const [x,y] of path){
  const p=j.s.p;
  for(let i=0;i<950;i++){
   const d=Math.hypot(x-p.x,y-p.y);
   if(d<.118)break;
   const h=p.floor;
   j.step({x:(x-p.x)/d,y:(y-p.y)/d});
   check?.(j.s,h);
  }
  assert.ok(Math.hypot(x-p.x,y-p.y)<.118,JSON.stringify({x,y,at:[p.x,p.y,p.floor]}));
 }
 return j;
}
export function approachShadow(){
 return walkTheater(replayTheater(),[...juryExit,[418.92,-30.23],[420.86,-30.87],[420.86,-31.91]]);
}
export function raiseShadow(j,key='heavy',angle=0){
 j.press(key,direction(j.s.p,shadowHandle)+angle,'look');
 for(let n=0;n<87&&!j.s.fx.some(f=>f.shadowRaise);n++)j.step({});
 return j;
}
