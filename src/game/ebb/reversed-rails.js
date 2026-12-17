// Purely a receipt on the hostile clock, not a second attack or save flag.
import {ahead,combatClear,lineFree,areas} from '../land.js';
import {penAngle} from './strokes.js';

const traces=new WeakMap(),period=.515,eligible=new Set(['rail','cog','brass']);
export const isReversedRail=z=>eligible.has(z.kind);
export const isLiveReversedRail=z=>isReversedRail(z)&&z.shape==='lane'&&!z.cut&&!z.hit&&z.t<z.life&&z.t>=(z.veiled||0);

// Visible fragments have the signed lane's true bearing and may end at a
// collision boundary. A decorative fade must never draw a substitute route.
function path(s,z){
 const a=penAngle(z),step=Math.max(1,Math.min(59,Math.ceil(z.reach/.455)));
 const out=[];let found=[];
 for(let k=0;k<=step;k++){
  const p=ahead(z,a,z.reach*k/step),last=found.at(-1);
  if(combatClear(s.id,s.p,p,.187)&&(!last||lineFree(s.id,last,p,.221))){
   found.push(p);continue;
  }
  if(found.length>1)out.push(found);
  found=[];
 }
 if(found.length>1)out.push(found);
 return out;
}
export function rememberRails(s,hazards){
 const f=s.fight;if(!Number.isFinite(f?.timer)||!areas[s.id])return false;
 const rails=hazards.filter(isLiveReversedRail).map(z=>({id:z.id,kind:z.kind,pieces:path(s,z)})).filter(z=>z.pieces.length);
 if(!rails.length)return false;
 const oldest=rails.sort((a,b)=>a.id-b.id).slice(0,6);
 traces.set(f,{at:f.timer,room:s.id,rails:oldest});
 return true;
}
export function reversedTrace(s){
 const q=traces.get(s.fight);
 if(!q||q.room!==s.id)return null;
 const n=(s.fight.timer-q.at)/period;
 return n>=0&&n<1?{n,rails:q.rails}:null;
}
