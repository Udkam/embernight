// Separate linocuts. Static path strings share the title renderer's
// Path2D cache; only the carrier, the joint and the glint move.
import { die } from '../tide/woodcut.js';

const black='#100f19', vellum='#fff2ce', gold='#f8bb54', red='#e9432c';
const {sin,cos,PI}=Math;

function swallow({p,s,star,accent,t}) {
  s(-3,3,1,-.09+.036*sin(t*2),()=>{
    p('M-42-23L-15-12L-2-4L4-26L31-39L20-12L7 0L-8 14L-42 32L-24 10Z',accent,black,4);
    p('M-42-23L-12-14L1 0L-21 5ZM-16 5L-33 23L10 5L30-35L-3-10Z',vellum);
    p('M-43 36L0-8L27-13L45-9L29-2L21 11L5 18L-1 27L-8 26L1 13L-19 21Z',vellum,black,4);
    p('M-41 34L8-3L27-7L12 0L10 7L-7 12Z',gold);
    p('M2 15L10 23L18 18L11 12L19 4L26 19L8 28Z',red,black,2.3);
    p('M19-9L29-9L23-5Z',black);
  });
  star(-30,-31,.49+.1*sin(4*t),0,gold);
}
function shutters({p,s,o,star,accent,t}) {
  o(0,-3,35,vellum);o(0,-3,30,black);o(0,-3,27,'#9f3421');
  for (const dir of [-1,1]) s(0,0,1,0,()=>{
    p('M-2-32L-16-24L-9-8L-25 0L-1 25ZM-18 3L-25 18L-2 26Z',dir<0?accent:gold,black,2);
    p('M-1-20L-6-12L-1-8L-8 7L-1 8Z',vellum);
    s(-24,0,1,-.05+.05*sin(t*1.6),()=>{
      p('M-19-33L2-20L3 23L-18 33L-22 11Z',gold,black,3);
      p('M-16-26L-2-18L-2-5L-16-10ZM-16-6L-2 0L-2 20L-14 25Z',black);
      p('M-14-21L-6-15L-13-12ZM-12 2L-7 3L-12 18Z',accent);
    });
  },dir);
  star(0,1,.64,.37);
  p('M-6 29L0 42L6 29Z',gold);
}
function tea({p,s,o,accent,t}) {
  s(0,4+.9*sin(t*2),1,.08,()=>{
    p('M-13-11C-9-55 28-54 26-11',null,black,10);
    p('M-13-11C-9-55 28-54 26-11',null,gold,4.8);
    p('M-23 1Q-33 1-37-17L-51-15Q-47-11-44-11Q-42 8-24 17Q-21 30 5 30Q33 30 35 9Q39-12 9-15Q-18-16-23 1Z',vellum,black,4);
    p('M-18-7Q-6-18 25-9L20-17Q9-22-15-16Z',gold,black,3);
    o(4,-20,5,red);
    p('M-20 13Q7 28 30 4Q22 24 5 25Q-15 24-20 13ZM-9 5Q-3-5 12-4Q11 10-9 5Z','#246257');
    p('M5-2L-13 11',null,gold,3);
    o(43,18,4,accent,1.48);
  });
}
function whale({p,s,o,accent,t}) {
  s(0,4,1,.15*sin(t*1.2),()=>{
    p('M-47 6C-42-19-24-24-7-10Q25 11 35-13L30-17Q21-22 23-33Q39-31 41-22L49-32Q57-11 41-10C38 7 20 28-12 27C-30 26-48 21-47 6Z',accent,black,4);
    p('M-45 6Q-19 13-4 3Q20 20 33-1Q15 29-20 23Q-42 17-45 6Z',vellum);
    p('M-10-6Q-4 12 9 14Q3 23-11 11Q-14 2-10-6Z',gold,black,2);
    o(-28,0,4.8,black);o(-29,-1,1.9,vellum);
    p('M-25-20Q-29-34-42-26Q-32-42-25-20ZM-22-21Q-23-42-6-41Q-16-38-22-21Z',vellum);
  });
}
function dance({p,s,o,star,accent,t}) {
  p('M-45-28Q-30-39-19-24L0-43L21-24Q37-39 45-27L37-8Q56 3 32 25L15 31L0 46L-17 29L-30 29Q-55 8-37-7Z',red,black,4);
  for (const dir of [-1,1]) s(0,0,1,0,()=>{
    o(-19,-4,18,black);
    o(-19,-5,14,vellum);
    o(-15,-5+sin(t*3),10,black);
    o(-12,-7+sin(t*3),4,gold);
    p('M-40-12Q-33-35-7-22L-5-13Q-28-23-40-12Z',accent,black,2);
    p('M-35 5L-20 17L-33 15L-18 25L-34 20Z',vellum);
  },dir);
  o(0,-29,9,gold);star(0,-29,.55,0,black);
  p('M-18 12Q0 23 18 12Q3 38-18 12Z',vellum,black,3);
  p('M-8 6Q0 1 8 6L0 11Z',gold,black,2);
}
function glory({p,s,o,star,accent,t}) {
  for(let i=0;i<5;i++)s(0,0,1,2*i*PI/5+.025*sin(t*1.36),()=>{
    p('M0 0L-27-24Q-7-46 0-51Q11-37 30-24L9-2Z',accent,black,2);
    p('M0 4L-11-12L-2-23L0-45L6-23L18-12Z',vellum);
    p('M-23-26L-6-39L-15-22L-3-13Z','#b14657');
  });
  o(0,0,14,red);o(0,0,9,gold);
  star(0,0,.74,.12);
}
function supper({p,s,o,accent,t}) {
  s(0,-21+2*sin(t*1.86),1,0,()=>{
    p('M-13 10Q-29 2-15-13Q-19-1-9 1L-13 10ZM-1 9C9-2-22-2 2-25Q-4-14 4-10Q11-3-1 9ZM13 11Q23 0 9-13Q31-7 13 11Z',vellum);
  });
  p('M-16 29L-18 41L18 41L16 29Z',gold,black,3);
  p('M-45 0Q-38 35 0 36Q36 34 45 0Z',vellum,black,4);
  o(0,0,45,black,.23);o(0,0,40,accent,.13);o(-5,1,27,red,.14);
  p('M-38 10Q-20 16-17 20L-9 17L0 25L11 17L17 19L37 10L20 25L10 23L0 31L-10 23L-18 26Z','#28567a');
  p('M10 7L20 13L17 21L21 26L20 33L13 19L16 13L8 8Z',gold);
}

function runnel({p,s,star,accent,t}) {
  p('M-41 44C-29 13 4 30 15 2C18-7 17-16 35-25L45-17C29-11 39 10 22 17C3 32-26 24-31 44Z','#195961',black,2.8);
  p('M-33 43C-19 21 4 28 20 10C31-2 22-13 41-22',null,accent,2.2);
  p('M-49 37C-31 18-16 26-9 22M22 26Q45 21 44-2M-44 47L-25 43',null,'#83c3b2',1.41);
  s(-1,-7,1,-.211+.061*sin(t*2),()=>{
    p('M-48-12L-25-32L-8-24L1-15L15-37L42-38L24-9L37 3L15 9L2 19L-20 7L-40 6Z',vellum,black,3.5);
    p('M-46-11L-17-14L1-15L-8 4L-37 4ZM1-15L17-34L41-37L17-8ZM-6 7L0 17L16 8L1 5Z',accent);
    p('M-23-27L-19-17M-16-25L-12-18M-9-24L-7-18M15-30L13-19M21-32L18-20M27-34L23-21M33-36L29-23',null,'#537b73',1.92);
    p('M11 12L16 21L23 17L25 24L17 27L9 21Z',red,black,1.6);
    p('M30-5L34-3L30 0Z',black);
  });
  star(-31,-30,.39+.074*sin(t*1.46),0,gold);
}
function sixQuay({p,s,o,accent,t}) {
  p('M-46 26Q-27 21-17 35T29 36L48 19M-47 40Q-36 34-23 41T23 43L40 39',null,'#76a5a3',2.4);
  o(0,-4,25,black,1);
  o(0,-4,21,'#5d7167');
  for(let i=0;i<6;i++)s(0,-4,1,i*PI/3-.129,()=>{
    p('M-7-46L7-46L10-18L-10-18Z',vellum,black,3);
    p('M-5-42L-4-23L5-23L4-41Z',i===2||i===5?gold:accent);
    o(0,-50,3.03,accent,.84+.13*sin(t+i));
  });
  p('M-9-2Q0 8 8-2L12-9L-12-9Z',vellum,black,2.2);
  p('M-6-8L7-7',null,gold,1.2);
}
function namelessFolio({p,s,accent}){
  p('M-49-25Q-25-34-1-14Q20-31 49-19L46 27Q22 20-1 34Q-26 21-48 28Z','#74524b',black,3);
  p('M-44-25Q-24-32-1-10Q20-27 46-19L43 21Q18 18-1 30Q-24 18-43 23Z',vellum,black,1.9);
  p('M-2-11L-1 30',null,'#77614a',2.4);
  p('M-38-15Q-24-20-8-8M-37-7Q-24-13-9-1M-36 2Q-24-2-8 10M4-6Q22-16 37-11M5 1Q22-9 37-4',null,'#66827a',1.6);
  p('M6 13Q23 4 34 8',null,'#a45d4f',2.2);
  s(18,-2,1,.33,()=>{
    p('M-1 12Q-2 1 .3-22L3-28L6-23L3 6L-2 15Z',accent,black,2);
    p('M-1 12L-3 17L-5 18Z','#a45d4f');
  });
}
const engravings={post:swallow,pane:shutters,tea,lung:whale,lion:dance,seed:glory,bowl:supper,runnel,sixQuay,namelessFolio};
export function sleeve(c,name,accent,t) {
  const {set:s,path:p,dot:o,spark:star}=die(c), draw=engravings[name];
  if (!draw) return false;
  s(0,0,.958,0,()=>{
    c.lineJoin='round';
    draw({s,p,o,star,accent,t});
  });
  return true;
}
