import {die} from '../tide/woodcut.js';

const ink='#1b1c2a',gold='#dfab65',linen='#ffe6ab',shade='#713531';
const {sin,cos,min}=Math;
// The shoe in the child's hands has the same lift at the toe, the
// short mast through its tongue and the two off-white sails on the keel.
// The folded letter itself is the small sail with a blue imprint.
export function lastShoe(d,t){
 const {set,path:p,dot,spark}=die(d.c);
 const take=1-min(1,t/.48);
 const rise=take*take*(3-2*take);
 set(9+7*rise,-13+rise*3+1.1*sin(1.8*t),.67-.038*rise,-.047+.057*rise+.018*sin(t*1.37),()=>{
  p('M-103 31Q-53 45-7 43L24 42L8 45L71 44Q29 53-20 50L-46 48L-32 47Q-88 43-103 31M52 37Q84 35 99 24L78 35L86 35Q69 39 52 37','#5f8883');
  p('M-37 10L-13-118L-9-119L-30 13Z',gold,ink,3.3);
  // Sail diminished toward the prow and a short frayed pennant.
  set(-12,-114,1,.092*sin(2.67*t),()=>{
   p('M0 0Q17-10 38-6L71-12L54-5L63-5L33 2L49 1Q36 6 23 4L0 9Z','#d76d45',ink,2.28);
   p('M4 3L9 1L6 5M13 1L25-3L19 1Z',linen);
  });
  p('M-15-104L-36-17L-89-19Q-65-42-15-104Z',gold,ink,3.484);
  p('M-22-85L-44-27L-81-23L-34-75Z',linen);
  p('M-38-71L-28-69M-56-49L-31-47M-72-35L-35-33',null,shade,1.72);
  p('M-13-102Q-3-66-24-14L65-11C32-32 27-60-13-102Z',linen,ink,3.56);
  p('M-19-18L-2-61L54-16L18-21L11-19L-11-19L-5-24Z',gold);
  p('M-10-100L-5-73L29-37L2-49L-9-65Z','#fff4d2');
  p('M-11-86L-1-51L15-65M0-51L-17-33M21-54L7-40L45-26',null,'#bb7a3e',1.57);
  dot(1,-50,7.19,'#924329');dot(1,-51,5.97,'#356860');
  p('M-2-53H3V-48H-2ZM1-53V-48',null,linen,1.062);
  p('M-108-22C-65-11-63-4-29-5L28-8L70-22L87-17L95 11L70 20L71 31L35 39L-43 37Q-94 33-108-22Z',shade,ink,4.81);
  p('M-104-18Q-60 4-15 1L20-2L73-18L83-14L45 9L-42 20Q-95 11-104-18','#c5683a');
  p('M-94-10Q-47 7-12 3L8 5L-29 8L-20 10Q-77 10-94-10','#f9b867');
  p('M-29-7Q-5-20 26-15L51-19L67-22L58-13L21-3L-29-5Z','#35585b',ink,2.47);
  p('M-101-20L-54-6L-17-6L-12-17L5-17L-5-2L23-3L67-18M-93 8Q-40 38 61 24L88 12',null,linen,2.95);
  p('M-75 22Q-33 38 51 29L37 34Q-36 42-75 22M51 28L68 23L66 29L53 31Z',gold);
  p('M-93-5Q-60 28-4 15L-28 21Q-12 23 13 19M63 0L80-9L84 7L59 17',null,ink,1.347);
  for(let i=0;i<7;i++)set(-42+12*i,27-2.4*cos(i*.91),1,.118-.047*i,()=>{
   p('M0-4L-2 4',null,gold,1.53);
  });
  spark(-84,-14,.325+.043*cos(3*t),.125,linen);
 });
}
