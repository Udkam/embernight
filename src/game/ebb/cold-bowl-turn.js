import {coldBench,coldNote,kilnReadRoom} from './kiln-way.js';
import {clamp,dist} from '../land.js';

const turns=new WeakMap(),reveal=.583,settle=.347,face=-2.34;
const smooth=n=>{const q=clamp(n);return q*q*(3-2*q);};
const beside=s=>kilnReadRoom(s)&&dist(s.p,coldBench)<1.74;
const reading=s=>s.panel?.title===coldNote.title;
export function startColdTurn(s,first){
 if(!beside(s)||turns.get(s)?.phase==='lift')return false;
 turns.set(s,{phase:'lift',at:s.now,first,from:coldTurnAngle(s),away:0,last:s.now});
 return true;
}
export function stepColdTurn(s,input,before){
 const q=turns.get(s);if(!q)return null;
 if(!beside(s)||s.countdown||s.retry||s.panel&&!reading(s)){turns.delete(s);return null;}
 const lower=()=>{
   q.from=coldTurnAngle(s);q.phase='back';q.at=s.now;
 };
 if(q.phase==='lift'){
   const dx=s.p.x-coldBench.x,dy=s.p.y-coldBench.y;
   const direction=dx*(input?.x||0)+dy*(input?.y||0)>.24;
   const leaving=direction&&before&&dx*(s.p.x-before.x)+dy*(s.p.y-before.y)>.004;
   q.away=leaving?q.away+Math.max(0,s.now-q.last):0;q.last=s.now;
   // A late departure must not be frozen by the scheduled page. A brief
   // tap can end without cancelling; sustained retreat lowers the vessel.
   if(q.away>=.058){lower();return null;}
   if(s.now-q.at>=reveal&&!leaving){q.phase='read';return {first:q.first};}
 }
 if(q.phase==='read'&&!reading(s))lower();
 if(q.phase==='back'&&s.now-q.at>=settle)turns.delete(s);
 return null;
}
export function coldTurnAngle(s,reduced=false){
 const q=turns.get(s);if(!q||!beside(s))return 0;
 if(reduced)return q.phase==='read'?face:0;
 if(q.phase==='read')return face;
 if(q.phase==='back')return q.from*(1-smooth((s.now-q.at)/settle));
 return q.from+(face-q.from)*smooth((s.now-q.at)/reveal);
}
