import {answerPose,answerBell,answerWorld,answerLatch} from './answer-score.js';
import {seatScore,seatTable} from './seventh-seat.js';
// Choices come from the existing verdict ledger. This score never grants a seal.
import {areas,clamp,mix,direction,local} from '../land.js';
import {heart,last,finished} from './delta.js';
import {departure,departureFrame} from './dawn-mooring.js';
export {wakeSkiff} from './dawn-mooring.js';
export const wakeScenes={
 finalGo:[[last,1.456,'号子没响，第一艘船就已经松了缆。','晨渡'],[last,2.781,'旧簿还是旧簿。先让他们过去。','旅人']],
 finalBook:[[last,1.623,'他们问：那个一直没有号牌的人，也写进去吗？','抄簿人'],[last,2.943,'写在空下来的那一行。','旅人']],
 finalEcho:[[last,1.483,'六件东西都认得回来的路。','钟边'],[last,2.837,'还剩一道。那一声，我替空位应。','旅人']],
 finalSeat:[[heart,1.773,'前面六只都已经端过了。','第七只碗'],[heart,2.814,'别站在门口。还留着一只白碗，是你的。','阿釜']],
};
export const wakeCues={
 finalGo:[[.352,'keel',.532,.817],[1.19,'hatch',.537,.929],[2.31,'pipe',.457,.883]],
 finalBook:[[.485,'plume',.259,.882],[1.192,'crock',.291,.961],[1.946,'plume',.479,.753],[2.862,'plume',.307,.842]],
 finalEcho:[[.638,'plate',.499,.722],[1.337,'pipe',.528,1.14],[answerBell,'bell',.674,.871]],
 finalSeat:[[.432,'crock',.491,.894],[1.221,'crock',.361,1.189],[2.289,'pipe',.496,1.017]],
};
export const wakeChoices={letgo:'finalGo',remember:'finalBook',answer:'finalEcho',home:'finalSeat'};
export const wakeNames={letgo:'放行',remember:'刻名',answer:'代响',home:'第七只碗'};
export const wakeMusic={finalGo:'vowWay',finalBook:'vowQuiet',finalEcho:'vowCoda',finalSeat:'vowWay'};
export const wakeRoomFor=k=>k==='home'?heart:last;
const endOf=Object.fromEntries(Object.entries(wakeChoices).map(([k,v])=>[v,k]));
export const wakeChoice=s=>endOf[s.cut?.name]||null;
export const wakeMode=s=>s.tide?.chronicle?.modern&&s.tide.arc?.epilogue;
export const wakeHome=Object.freeze(local(heart,[seatTable.x,seatTable.z]));
export const wakeDesk=Object.freeze(local(last,[2.078,-1.68]));

export function canWake(s,k){
 return !!(s.tide?.chronicle?.modern&&wakeChoices[k]&&s.id===wakeRoomFor(k)&&
   s.tide.arc?.epilogue===k&&s.tide.arc.decisions.includes(k)&&finished(s,last)&&
   !s.cut&&!s.fight&&!s.death&&!s.heard[wakeChoices[k]]);
}
export function validWake(s){
 const k=wakeChoice(s);
 return !k||s.id===wakeRoomFor(k)&&wakeMode(s)===k&&s.tide.arc.decisions.includes(k)&&
  finished(s,last)&&s.heard[wakeChoices[k]]===true;
}
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
export function wakeFrame(s,frame,subject,actor,reduced,portrait){
 const c=s.cut,k=wakeChoice(s),t=c.elapsed,room=areas[s.id],p=s.p;
 const first=c.index===0,u=reduced?.451:smooth(c.t/c.rows[c.index][1]),long=portrait?1.112:1;
 const centre=k==='home'?wakeHome:wakeDesk;
 const dock=k==='letgo'?departure(t,c.index,reduced):null;
 const depart=dock?.depart??(reduced?(first?.12:.83):smooth((t-.702)/3.403));
 Object.assign(subject,{x:p.x,y:p.y,a:direction(p,centre),pose:'idle'});
 let f,meal=null,answer=null;
 if(k==='letgo'){
   const q=departureFrame(room,depart,u,portrait);
   f=first?frame(room.x+4.381,room.y+19.64,.366,10.58*long,reduced?0:.174,.591,true):
     frame(q.x,q.z,q.phi,q.w,reduced?0:.17,.591,true);
 }else if(k==='home'){
   meal=seatScore(centre,t,reduced);
   const host=meal.root,guest=meal.guest;
   if(!first)Object.assign(subject,{x:guest.x,y:guest.y,a:direction(guest,centre),pose:'idle',
     speed:reduced||t>=3.66?0:.92,walk:t*1.52,z:0,kx:0,ky:0});
   const x=mix(centre.x,host.x,.24),z=mix(centre.y,host.y,first?.31:.095);
   f=frame(x,z,.755,portrait?(first?6.9:7.45):(first?9.42:10.05),
     reduced?0:.13,first?.802:.76,first);
   f.keeper=host;
 }else if(k==='remember'){
   // The first frame includes the reader and the blank folio. The second
   // crosses to the open side of the folio so the cuff never covers the ink.
   const scale=portrait?.787:1;
   f=first?frame(centre.x+.361,centre.y+.39,.932,(6.02-u*.38)*scale,reduced?0:.195,.693,true):
     frame(centre.x+.35,centre.y+.08,1.10,(4.75+u*.31)*scale,-.738,.899,true);
 }else if(k==='answer'){
   const scale=portrait?.89:1;
   answer=answerPose(t,reduced);
   if(first)f=frame(centre.x-.018,centre.y+.461,.983,(5.34-u*.26)*scale,reduced?0:-.159,.708,true);
   else{
     const g=answer.gesture, latch=answerWorld(centre,answerLatch.x+.145*g.release,answerLatch.z);
     const stand=answerWorld(centre,-1.56-.41*(1-g.move)+.040*g.hand,.30-.083*g.hand);
     Object.assign(subject,{...stand,a:direction(stand,latch),pose:'idle',speed:reduced||g.move===1?0:.84,
       walk:1.6*g.move,z:0,kx:0,ky:0});
     f=frame(centre.x-.68,centre.y+.08,1.06,portrait?7.41:7.68,reduced?0:.085,.694,false);
   }
 }else{
   f=first?frame(centre.x-.061,centre.y+.372,.844,(7.191+u*.4)*long,reduced?0:(k==='answer'?-.268:.287),.638,true):
     frame(centre.x+.414,centre.y+u*.76,.916,(9.43+1.88*u)*long,reduced?0:.166,.693,false);
 }
 f.wake={kind:k,beat:first?0:1,t,reduced,depart,dock,meal,answer};
 return f;
}
