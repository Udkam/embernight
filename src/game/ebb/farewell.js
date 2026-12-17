import {answerPose,answerBell} from './answer-score.js';
// Choices come from the existing verdict ledger. This score never grants a seal.
import {areas,clamp,mix,direction,local} from '../land.js';
import {heart,last,finished} from './delta.js';
import {departure,wakeSkiff} from './dawn-mooring.js';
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
export const wakeHome=Object.freeze(local(heart,[-3.67,-3.01]));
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
 let f;
 if(k==='letgo'){
   const q=wakeSkiff(depart);
   f=first?frame(room.x+4.381,room.y+19.64,.366,10.58*long,reduced?0:.174,.591,true):
     frame(room.x+q.x-.695,room.y+q.z-.93,.172,(13.31+2.86*u)*long,reduced?0:.17,.591,true);
 }else if(k==='home'){
   f=first?frame(centre.x,centre.y+.741,.508,8.714*long,reduced?0:.169,.558,true):
     frame(centre.x+.397+u*.593,centre.y+.78, .67,10.93*long,reduced?0:.063-.11*u,.694,false);
 }else if(k==='remember'){
   // The first frame includes the reader and the blank folio. The second
   // crops in to the physical nib instead of cutting before the name exists.
   const scale=portrait?.787:1;
   f=first?frame(centre.x+.361,centre.y+.39,.932,(6.02-u*.38)*scale,reduced?0:.195,.693,true):
     frame(centre.x+.473,centre.y+.122-u*.04,1.019,(5.18+u*.46)*scale,reduced?0:.143,.823,true);
 }else if(k==='answer'){
   const scale=portrait?.89:1;
   f=first?frame(centre.x-.018,centre.y+.461,.983,(5.34-u*.26)*scale,reduced?0:-.159,.708,true):
     frame(centre.x+.169,centre.y-.164-u*.09,.931,(4.86+.70*u)*scale,reduced?0:.113,.818,true);
 }else{
   f=first?frame(centre.x-.061,centre.y+.372,.844,(7.191+u*.4)*long,reduced?0:(k==='answer'?-.268:.287),.638,true):
     frame(centre.x+.414,centre.y+u*.76,.916,(9.43+1.88*u)*long,reduced?0:.166,.693,false);
 }
 f.wake={kind:k,beat:first?0:1,t,reduced,depart,dock,answer:k==='answer'?answerPose(t,reduced):null};
 return f;
}
