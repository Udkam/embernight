import {PI,TAU,cos,sin,clamp,mix,dist} from '../land.js';

export const petalRoom='Petals',petalStart=36,petalGoal=127,petalSeat=.86;
export const petalAngle=k=>k*TAU/7-PI/2;
export const petalDocks=Object.freeze(Array.from({length:7},(_,k)=>Object.freeze({
 x:5.22*cos(petalAngle(k)),y:5.22*sin(petalAngle(k)),name:'转第'+(k+1)+'瓣',
})));
export const petalsAt=k=>(1<<k)|(1<<((k+6)%7))|(1<<((k+1)%7));
export const petalBright=(bits,i)=>!!(bits&(1<<i));

export function petalState(s){
 const a=s.tide?.arc;
 if(!a)return null;
 const done=a.workshops?.includes(petalRoom)===true;
 return {bits:done?petalGoal:a.inlays?.[petalRoom]??petalStart,tries:a.tries?.[petalRoom]||0,done};
}
const rest=(state,i)=>petalBright(state.bits,i)?0:PI;
const ease=x=>{const p=clamp(x);return p*p*(3-2*p);};

// Infer *only* the visible movement from the real, immediately persisted
// bits. No new puzzle, action clock, quest flag or award lives in the renderer.
export function petalMove(from,to,at,prev){
 if(!from||!to||from.bits===to.bits&&from.done===to.done&&from.tries===to.tries)return prev||null;
 const mask=from.bits^to.bits;
 const reset=!to.done&&to.tries<from.tries;
 const key=reset?-1:petalDocks.findIndex((_,i)=>petalsAt(i)===mask);
 if(!mask)return null;
 const values=petalPose(from,prev,at,false);
 const motions=petalDocks.map((_,i)=>{
  if(!(mask&(1<<i))&&Math.abs(values[i].angle-rest(to,i))<.001)return null;
  const delay=key<0?0:i===key?0:(i===(key+1)%7?.086:.121);
  return {start:values[i].angle,end:rest(to,i),delay,duration:key<0?.287:.342};
 });
 return {at,key,mask,motions,duration:key<0?.287:.463};
}
export function petalPose(state,move,time,reduced){
 return petalDocks.map((_,i)=>{
  const q=move?.motions[i],t=time-(move?.at??time);
  if(!q||reduced||t>=q.duration+q.delay)return {angle:rest(state,i),moving:false,pulse:0};
  const u=ease((t-q.delay)/q.duration);
  return {angle:mix(q.start,q.end,u),moving:t>=q.delay,pulse:sin(PI*u)};
 });
}
export function petalReadySignal(s,site){
 if(!s||s.id!==site.id||s.fight||s.panel||s.cut)return null;
 const near=petalDocks.map((p,k)=>({k,x:site.x+p.x,y:site.y+p.y})).filter(p=>dist(p,s.p)<=1.481)
  .sort((a,b)=>dist(a,s.p)-dist(b,s.p))[0];
 return near?.k??null;
}

const dewDelay=(slot,last)=>slot===last?.102:.016+((slot-last+7)%7)*.017;
export const petalDewTime=.788;

// The commitment precedes the landing. Keep the final lever and water
// clock out of the save, but let the route and the basin share both.
const landings=new WeakMap();
export function catchPetalDew(s,key){
 landings.set(s,{at:s.now,key});
}
export function petalLanding(s){
 const q=landings.get(s);
 if(!q)return null;
 const age=s.now-q.at;
 if(s.id!==petalRoom||age<0||age>=petalSeat||s.fight||s.death||s.cut){
  landings.delete(s);return null;
 }
 return q;
}

// Water crosses the real leaf spokes before joining seats in the old basin.
// This is presentation only: authority is the original, already saved
// workshop flag, never the visibility of a drop or a renderer clock.
export function petalDews(t,last=6,reduced=false){
 return petalDocks.map((_,k)=>{
  const began=dewDelay(k,last),lifetime=k===last?.679:.601;
  const u=clamp((t-began)/lifetime);
  return {...petalFlow(k,u),u,visible:!reduced&&t>=began&&t<began+lifetime};
 });
}
export function petalFlow(k,u){
 const a=petalAngle(k)+.091*sin(u*PI)*(k%2?1:-1);
 const r=mix(4.45,.223,u*u*(2-u));
 // The paired leaves are still rotating as the first beads cross the
 // inside edge. Lift them over the hinge before settling into the groove.
 const y=mix(.342,.108,u)+.106*sin(u*PI);
 return {x:r*cos(a),y,z:r*sin(a)};
}
