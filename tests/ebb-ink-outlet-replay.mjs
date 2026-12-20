import assert from 'node:assert/strict';
import {dist} from '../src/game/land.js';
import {islands} from '../src/game/ebb/delta.js';
import {inkRun,watercourse} from '../src/game/ebb/ink-run.js';
import {outlet,offeredSeal} from '../src/game/ebb/ink-outlet.js';
import {inkFirst,inkAnswers} from './ebb-ink-run-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

// One unbroken run from the charter victory, with no synthetic route,
// placement or inventory changes. Inputs are also the browser replay.
export function inkPass(to,{cut=true,fight=true,visit=()=>{},cp=inkFirst()}={}){
 const j=replayTheater(cp),s=j.s,p=s.p,seal=outlet(to),pts=watercourse(to);
 const tape=[],marks={};
 const mark=name=>{marks[name]=tape.length;visit(name,j);};
 const step=op=>{tape.push(op);playArcade(j,[op]);};
 const wait=n=>step([n,0,0,0]);
 const head=(x,y,guide)=>{
  for(let n=0;n<585&&!s.fight;n++){
   const d=dist(p,{x,y});if(d<.118)return;
   assert.ok(!s.panel&&!s.cut&&!s.death);
   const dx=(x-p.x)/d,dy=(y-p.y)/d;
   if(guide){
    const q=inkRun(s);
    if(q?.gain>.131&&marks.run==null)mark('run');
    if(p.floor>.97&&marks.high==null)mark('high');
    if(s.id===to&&marks.land==null)mark('land');
   }
   step([1,dx,dy,0]);
  }
  assert.ok(s.fight,to+' cannot reach '+x+','+y);
 };
 const [[a,b],elbow,tip]=pts;
 mark('table');
 head(a,b);mark('lip');
 head(seal.x-seal.dx*2.166,seal.y-seal.dy*2.166);mark('offer');
 assert.equal(offeredSeal(s)?.to,to);
 if(cut)step('light');
 wait(7);mark('raised');wait(2);mark('break');wait(15);mark('splash');wait(22);mark('open');
 if(cut)assert.equal(s.tide.arc.inkOutlet,to);
 if(fight){
  head(...elbow,true);mark('elbow');head(...tip,true);mark('shore');
  head(islands[to].x,islands[to].y,true);mark('battle');
  assert.equal(s.fight?.key,'undertow'+to);
  const [rest,foot,...end]=inkAnswers[to];
  step(rest);mark('cue');
  const stride=foot[0]>>1;
  step([stride,...foot.slice(1)]);mark('stride');
  step([foot[0]-stride,...foot.slice(1)]);mark('across');
  for(const op of end)step(op);mark('result');
 }
 return {j,tape,marks};
}
