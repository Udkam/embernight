import {die} from '../tide/woodcut.js';

const {sin,min,max}=Math;
function ease(t){
 const k=max(0,min(1,t));
 return k*k*(3-2*k);
}
// Hold the letter against the lamp. Most of it is a blank water survey.
// An eastbound street only appears in transmitted light. Use the broken
// diagonal, little bridge and gold corner also cut into the copper plate.
export function missingStreet(d,t){
 const {c}=d;
 const {set,path:p,dot}=die(c);
 const night='#202537',clay='#996138',paper='#fbe7b1';
 const shine=ease((t-.17)/.87);
 const held=.057*sin(t*.69)+.174*(1-shine);
 set(21,-24+.964*sin(t*1.86),.694,-.116+held,()=>{
  p('M-100-46L-52-42L-15-49L31-44L84-58L109 39L52 51L-4 47L-47 60L-95 53Z',clay,night,5);
  p('M-101-50L-54-46L-17-54L29-48L52-55L87-27L105 35L52 47L-6 43L-48 55L-96 49Z',paper,night,2.96);
  p('M-52-46L-17-53L-6 42L-48 54ZM29-48L52-54L85-26L99 34L52 46Z','#e9c187');
  p('M-42-47L-52-45L-46 52ZM50 45L41 40L30-48ZM-97 42L-78 41L-88 43Z','#ffefbd');
  p('M-91-24Q-61-28-31-9T35 14Q61 20 91 28L96 31Q42 29 19 19Q-15 17-33 3Q-63-20-90-15Z','#759089');
  p('M-92-21Q-54-24-22-3M32 19L52 24M63 24L78 28M-82-12Q-49-9-20 14T60 40',null,'#476267',1.435);
  p('M-93-40L-62-38L-60-34L-93-35ZM-93-31L-75-30M-85 42L-66 43L-74 45',null,clay,1.57);
  p('M-8-40L13-37L9-29L-8-32M-7-25L9-21L9-18L-7-21M70 6L82 4L83 11L74 10M50 5L63 1L64 7L53 7','#9e7f5e');
  c.save();
  c.globalAlpha*=.125+.875*shine;
  p('M-84 20L-65 20L-33-5L-27 2L-60 24L-85 25ZM-10-7L0-18L11-15L27-25L55-27L52-18L27-20L12-10L2-12L-7-4Z','#353744');
  p('M-65 9L-53-1L-53-11L-66 1ZM-43 16L-33 11L-28 21L-37 23ZM-23-25L-35-15L-33-20L-27-28','#80563e');
  p('M-36 7L-20-9L-11-11L-4-5L-28 13Z','#57423a',night,2.84);
  p('M-33 7L-12-9M-27 10L-7-5',null,paper,1.78);
  for(let i=0;i<5;i++)set(-29+i*4,7-3*i,1,-.63,()=>p('M0-5L0 5',null,'#bd783f',1.65));
  c.restore();
  p('M54-54L54-17L84-25L73-7L44-12Z','#ac754d');
  p('M52-55L50-26L86-27Z','#fff5ca',clay,2.1);
  dot(52,-19,8.741,night);dot(52,-19,5.93,'#b15124');
  if(shine>0){
   c.save();c.globalAlpha*=shine;
   d.glow(52,-19,29,'#ffa228a4');
   dot(52,-19,4.556,'#fffad6');
   p('M49-20L51-27L52-22L58-20L53-19L52-13L51-18L44-19Z','#fffcee');
   c.restore();
  }
 });
}
