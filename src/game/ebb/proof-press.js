import {cache,finished} from './delta.js';
import {patterns,ritePosts} from './lantern-rite.js';

const pressure=new WeakMap(),order=patterns[0],clamp=t=>Math.max(0,Math.min(1,t));
export const proofPlates=()=>ritePosts('Proof');
export const proofTitle=k=>proofPlates()[k].name.slice(0,1);
// Keep only the most recent contact in memory. The tally belongs to the
// signed journal, so a reload settles the sheet without a second press.
export function pressProof(s,plate,ok,previous){
 pressure.set(s,{at:s.now,k:plate.k,ok,previous});
}
export function proofReply(ok,kept){
 return ok?(kept===1?'朱色已定，再压金片。':'金色已定，最后压青片。'):
   kept?'朱色还在，接着压金片。':'墨色洇开了，从朱片重来。';
}
export function isProofReply(message){
 return !!message&&[proofReply(true,1),proofReply(true,2),proofReply(false,1),proofReply(false,0)].includes(message);
}
export function proofPose(s,reduced=false){
 const done=cache(s,0),live=s.id==='Proof'&&!!s.fight;
 const step=done?3:s.tide.arc.pledges[0]||0;
 const show=finished(s,'Proof')&&!live;
 const q=pressure.get(s),elapsed=q?s.now-q.at:Infinity;
 const moving=!reduced&&show&&s.id==='Proof'&&elapsed>=0&&elapsed<.867&&
    step===(q.ok?q.previous+1:q.k===order[0]?1:0);
 const age=moving?elapsed:1;
 const dyes=[0,0,0];
 for(let i=0;i<3;i++){
   const k=order[i],on=i<step;
   if(moving&&i===q.previous&&q.ok)dyes[k]=clamp((age-.044)/.768);
   else if(moving&&!q.ok&&i<q.previous&&!on)dyes[k]=1-clamp(age/.52);
   else dyes[k]=on?1:0;
 }
 return {show,live,done,step,dyes,next:show&&!done?order[step]:-1,
   active:moving?q.k:-1,wrong:moving&&!q.ok,age,
   push:moving?Math.sin(Math.PI*clamp(age/.371)):0};
}
