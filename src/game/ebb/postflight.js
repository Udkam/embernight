import {ahead,areas,clear,direction,dist,lerp,lineDist,local,PI,point} from '../land.js';

export const postRoom='Posthouse',postBoss='Postmistress',postKey='undertow'+postRoom;
export const postEnds=Object.freeze([[-11.72,-1.21],[-5.32,8.41],[8.32,10.12],[11.62,-3.83],[3.61,-9.61]]);
export const postSeconds=.966;
const steps=32;
export const postAt=(f,t)=>lerp(lerp(f.o,f.c,t),lerp(f.c,f.z,t),t);
const isClear=(p,r)=>clear(p,r,postRoom);
export function postFlightPlan(e,p){
 const d=dist(e,p);
 if(d<4.98||d>11.29)return null;
 const from=point(e.x,e.y),options=[];
 for(let i=0;i<postEnds.length;i++){
  const z=local(postRoom,postEnds[i]),length=dist(from,z);
  if(length<8||length>19.47||!isClear(z,e.r+.16))continue;
  const c=point(2*p.x-(from.x+z.x)*.5,2*p.y-(from.y+z.y)*.5);
  const f={o:from,c,z,i},track=Array.from({length:steps+1},(_,k)=>postAt(f,k/steps));
  if(track.some(q=>!isClear(q,e.r+.24)))continue;
  const safe=[-1,1].some(k=>{
   const t=direction(track[steps/2-2],track[steps/2+2])+k*PI*.5;
   const route=[.44,.95,1.44,1.98,2.61].map(n=>ahead(p,t,n));
   return route.every(at=>isClear(at,.42))&&track.slice(1).every((q,j)=>lineDist(route.at(-1),track[j],q)>e.r+.60);
  });
  if(!safe)continue;
  const curve=track.slice(1).reduce((n,q,k)=>n+dist(q,track[k]),0);
  if(curve>22.11||curve<8.7)continue;
  options.push({...f,curve,score:Math.abs(curve-13.26)+Math.abs(c.x-p.x)*.084+(i%2)*.022});
 }
 options.sort((a,b)=>a.score-b.score);
 if(!options.length)return null;
 const {o,c,z,i}=options[0];return {o,c,z,i};
}
export function prepPostFlight(s,e,a){
 if(!s.fight?.postFlightRules||s.id!==postRoom||e.model!==postBoss||a.id!=='snowMail'||e.phase<2)return false;
 const f=postFlightPlan(e,s.p);if(!f)return false;
 a.postFlight=f;a.recovery=Math.max(a.recovery,1.48);
 a.locked=true;a.a=direction(f.o,postAt(f,.061));
 return true;
}
export function flyPost(e,a,u,prev){
 const f=a.postFlight,p=postAt(f,u),q=postAt(f,prev);
 if(!isClear(p,e.r+.13)||!isClear(lerp(q,p,.5),e.r+.13))return null;
 const travelled=dist(e,p);
 Object.assign(e,p);e.walk+=travelled;
 e.a=direction(q,p);e.z=.118+.921*Math.sin(PI*u);
 return {q,p};
}
export function validPostFlight(s){
 const b=s.fight,list=s.enemies.filter(q=>q.attack?.postFlight);
 if(b?.postFlightRules==null)return !list.length;
 if(b.postFlightRules!==1||s.id!==postRoom||![postKey,'encore'+postRoom].includes(b.key))return false;
 return list.every(e=>{
  const a=e.attack,f=a.postFlight;
  if(e.model!==postBoss||a.id!=='snowMail'||!a.locked||!Number.isSafeInteger(f.i)||!postEnds[f.i])return false;
  if(![f.o,f.c,f.z].every(q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)))return false;
  if(dist(f.z,local(postRoom,postEnds[f.i]))>.008)return false;
  return Array.from({length:steps+1},(_,i)=>postAt(f,i/steps)).every(q=>isClear(q,e.r+.21));
 });
}
