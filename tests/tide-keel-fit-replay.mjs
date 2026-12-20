import assert from 'node:assert/strict';
import {keelYardReplay} from './tide-keel-yard-replay.mjs';
import {keelLanes} from '../src/game/tide/keel-yard-way.js';
import {fitState} from '../src/game/tide/keel-fit.js';
import {signals} from '../src/game/tide/story.js';

// Return to the workshop from the original round trip. No pose injection
// or secret camera: the entire roll starts on the ordinary shore.
export function keelFitReplay(route='join',read){
 const run=keelYardReplay('raise',read),{tape,marks,j}=run,{s}=j;
 const mark=id=>{marks[id]=tape.length;read?.(id,s);};
 const press=k=>{tape.push(k);j.press(k);};
 function walk(n,x=0,y=0){
  tape.push([n,x,y,0]);
  while(n--){j.step({x,y});s.notes.length=0;}
 }
 function go([x,y]){
  const p=s.p;
  for(let k=0;k<160;k++){
   const r=Math.hypot(x-p.x,y-p.y);
   if(r<.11)return;
   walk(1,(x-p.x)/r,(y-p.y)/r);
  }
  throw Error('missed the bench at '+[p.x,p.y]);
 }
 const [lane,,loft]=keelLanes;
 for(const q of [lane[0],lane[1],loft[1],loft[0]])go(q);
 walk(24);mark('offer');
 assert.equal(signals(s)?.id,'keelFit');
 press('interact');walk(24);mark('grip');
 walk(8,0,1);mark('draw');
 const trial=fitState(s);
 assert.ok(trial?.draw>.35&&trial.draw<.88);
 if(route==='letgo'){
  press('interact');walk(6);mark('loose');
  assert.equal(fitState(s),null);
 }else{
  walk(9,0,1);mark('seat');
  assert.equal(fitState(s)?.seated,true);
  walk(16);mark('fall');
  walk(64);mark('answer');
 }
 walk(42,0,1);mark('aside');
 go(loft[1]);go(lane[1]);go(lane[0]);mark('out');
 assert.equal(fitState(s),null);
 return run;
}
