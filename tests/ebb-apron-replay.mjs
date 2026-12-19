import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {areas,direction,dist} from '../src/game/land.js';
import {apronBrake} from '../src/game/ebb/apron-brake.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

export function resumeApron(cp){
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,structuredClone(cp));j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}

// All walks begin at the actual arrival or a witnessed combat tick.
// The operator can see the raised handle and has to face it after the walk.
export function walkBrake(cp,beat,{key='heavy',offset=0,delay=0,inspect}={}){
 const j=resumeApron(cp),s=j.s,p=s.p;
 const {at,side}=apronBrake(areas.Apron,beat);
 const approach={x:at.x-side*1.68,y:at.y};
 let began,pressed,before,angle;
 for(let n=0;n<900&&!s.death;n++){
  const d=dist(p,approach);
  const mark=s.fight?.strokes?.find(z=>z.curtain&&z.beat===beat&&!z.cut&&!z.hit&&z.t<z.wind);
  inspect?.(s,n);
  if(s.fx.some(f=>f.apronBrake===beat)||pressed!=null&&n>=pressed+67)break;
  if((mark||!s.fight)&&began==null&&d<=.22)began=n;
  if(began!=null&&pressed==null&&n>=began+delay){
   pressed=n;angle=direction(p,at)+offset;
   before=checkpoint(s);j.press(key,angle,'look');continue;
  }
  if(pressed==null&&d>.22)j.step({x:(approach.x-p.x)/d,y:(approach.y-p.y)/d});
  else j.step({});
 }
 assert.ok(before&&validCheckpoint(before));
 const after=checkpoint(s);assert.ok(validCheckpoint(after));
 return {before,after,j,angle,pressed};
}
