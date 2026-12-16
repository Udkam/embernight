// Riverbank finds. These are full-size blocks for the selection and
// inventory pages. The little inventory marks are carved separately.
import { die } from './woodcut.js';
import { ink, paper, gold, wake } from './printing.js';

const {sin,cos,PI}=Math;
const jade='#50cbb9',deep='#142747',ivory='#fff1ce',
  cobalt='#22518e',clay='#b96337',russet='#953724',sun='#fac363',copper='#a36139',
  cool='#9bfce3',pool='#186172',sea='#228e91',white='#eeffe9',
  red='#d93424',tarnish='#6d492a',saffron='#f79631',silver='#98bdd0';

function fracture(d,t) {
  const {path:p,set,spark}=die(d.c);
  const q=.5-.5*cos(t*2.59);
  d.glow(2,-4,103,'#fef6869c');
  // The gold seam opens along the shape of a river, between the matching
  // halves of a porcelain tile. Only loose shards follow the outward pulse.
  for (let i=0;i<13;i++){
    set(0,-13,.71+(i%3)*.167,i*PI*2/13+.055*sin(t),()=>{
      set(0,-61-29*q,1,.046*i,()=>{
        p('M-6 2L-5-18L8-32L5-4L-4 7Z',i%2?ivory:jade,ink,1.91);
        p('M-4 5L9-31L5-4Z',i%2?cobalt:sun);
        p('M-11 16L-32-1L-21 0Z',gold);
      });
    });
  }
  set(-7-11*q,-9+4*q,1,-.162*q,()=>{
    p('M-70-34L-35-61L22-69L3-31L14-19L-9 1L-8 19L-23 48L-39 34L-68 2Z',clay,ink,4);
    p('M-70-34L-35-66L22-74L3-36L14-24L-9-4L-8 14L-23 43L-39 29L-68-3Z',ivory,ink,2.73);
    p('M-69-32L-34-62L19-71L13-63L-31-54L-67-22Z',cobalt);
    p('M-58-10Q-20-5-27-41Q-4-22-21-13Q-7-18-1-5L-36-1L-30 15L-47-1Z',cobalt);
    p('M-49-19Q-52-47-31-44Q-43-34-36-22L-47-29Z',cobalt);
    p('M18-68L1-35L11-25L-12-4L-10 12L-23 40',null,saffron,3.61);
  });
  set(6+11*q,-6-4*q,1,.12*q,()=>{
    p('M30-68L65-32L71 11L36 48L-18 58L0 16L0-1L25-22L13-34Z',copper,ink,4);
    p('M30-73L65-37L71 6L36 43L-18 53L0 11L0-6L25-27L13-39Z',ivory,ink,3);
    p('M29-69L62-35L68 4L36 39L-14 50L-9 41L31 31L58 1L55-29L25-56Z',cobalt);
    p('M2-6C14-7 15-37 45-27L31-21L48-17Q35 7 19-4Q21 14-2 24L1 12L12 2Z',cobalt);
    p('M30-68L16-39L28-26L3-5L2 11L-14 51',null,gold,4);
  });
  p('M24-94L8-47L19-36L-2-9L2 7L-25 64L-10 8L-13-11L11-36L1-45Z',white);
  spark(-5,-12,1.51+q,.053);
}

function breaker(d,t) {
  const {path:p,set,spark}=die(d.c);
  set(-2,-3+sin(1.96*t)*4,1.06,.027*cos(t),()=>{
    p('M-104 21C-37 12-66-68 19-79Q77-85 84-28Q72-42 59-39L58-46Q9-46 21-8Q30 15 73 1Q47 66-45 43L-34 50L-74 42Z',deep,ink,4);
    p('M-90 23Q-41-8-31-43Q24-91 63-54Q-1-51 7-7C11 9 32 23 62 11Q33 48-37 33L-62 23L-49 34Z',sea);
    p('M-75 19C-19-8-45-53 26-61C-20-48-13-1 2 22L-12 17L-10 27L-34 11L-16-36L-39 2Z',jade);
    p('M-92 13C-40-2-55-70 12-81Q73-92 83-31L74-42L68-36L58-44Q27-42 25-27L25-39L13-31Q2-44 31-56Q13-53 3-41L-1-48Q-27-39-32-21L-39-26Q-46-1-67 7L-61 0Z',white);
    p('M-79 39Q-19 64 66 25L24 56L27 46Q-21 68-79 39Z',gold,ink,1.7);
    p('M-50 14L-11-47Q-25-33-50 14ZM-38 22L-8-24L-28 22Z',white);
  });
  set(sin(t)*6,7,1,-.189,()=>{
    p('M-156 33Q-41 33 157-70Q42 16-156 36Z',ivory,ink,1.28);
    p('M-81 40Q27 18 128-40Q40 27-81 40Z',cool);
    spark(59,-25,1.12,.326);
  });
}

function swallow(d,t) {
  const {path:p,set,spark}=die(d.c);
  const flight=(x,y,scale,r,body,wing,trim)=>{
    set(x,y,scale,r,()=>{
      p('M-83 30L-18 3L-89 9L-27-12Q-11-18-9-10L32-25Q37-40 52-35L61-30L80-29L63-22Q48-5 23 5L-7 8Z',body,ink,3);
      p('M-74 24L-7-2Q29-22 51-18L34-2L7 3L-16 3Z',trim);
      set(-4,-7,1,.101*sin(4*t),()=>{
        p('M0 0Q-44-6-55-56L-69-77Q-9-64 33-14L21-11L25-4Z',body,ink,2.5);
        p('M-55-69L10-23L-14-34L1-12Q-42-28-55-69Z',wing);
        p('M-52-59L-28-37L-40-42L-31-25Z',trim);
      });
      p('M-5-6Q13-19 37-12Q18 6 10 36L5 28L-22 62L-16 39L-37 50L-20 29L-37 37Z',body,ink,2.6);
      p('M-24 38L5-2L28-9L6 22L8 12L-17 48L-10 27Z',wing);
      p('M46-20L64-24L56-16L37-10Z',red);
      d.circle(54,-28,2.31,white);
    });
  };
  flight(-45,-24+5*sin(3*t-1.52),.803,-.221,pool,jade,cool);
  flight(23,1+5*sin(3*t),1.05,-.151,deep,silver,ivory);
  for(let i=0;i<3;i++)set(-70,22+i*12,1,-.29+i*.044,()=>{
    p('M-112 7Q-55 2 29-5Q-47 9-112 7Z',i===1?gold:paper);
  });
  spark(108,-44,1.2,.229);
}

function boot(d,t) {
  const {path:p,set,spark}=die(d.c);
  wake(d,0,40,349,114,jade,t,.71);
  set(9,-11+4*sin(2.051*t),1.02,.107*sin(t)-.058,()=>{
    p('M-67-68L-15-61L22-40L7 16L16 28L-14 48L-57 30L-50 12L-43-3L-57-38Z',pool,ink,4);
    p('M-65-68L-6-62L11-47L-56-46Z',tarnish,ink,3);
    p('M-62-60L-38-52L2-48L-17-59Z',ivory);
    p('M-44-37L-40-8L-50 12L-18 20L-17-16Z',jade);
    p('M-53 14L-13 15Q15 12 53 3Q67 0 68-17Q108 38 53 49L-1 57L-56 45Z',deep,ink,4);
    p('M-55 30Q11 48 66 15L76 6Q86 27 67 38L17 50H-33L-55 42Z',saffron,ink,2.3);
    p('M-52 15Q-14 24 11 11L44 7L18 15L64 0Q49 17 15 26L-11 31L-51 25Z',sea);
    p('M-52 31Q28 45 73 11Q59 39-38 41Z',ivory);
    for(let i=0;i<3;i++)set(-21+3*i,-33+14*i,1,-.121,()=>{
      p('M-22 1L21-3L19 4L-18 8Z',gold,ink,1.77);
    });
    set(-50,9,1,.094*sin(t*3.12),()=>{
      p('M0 5Q-49-3-74-72Q-47-53-30-57L-8-48L-16-44L5-32L-9-31L13-16Z',ivory,ink,3.16);
      p('M-65-62L-32-38L-43-43L-17-14L-30-20Z',cool);
      p('M-52-53L-14-38L-31-39L-5-18L-25-28Z',jade);
      d.circle(0,-2,14,copper,ink,3);
      d.circle(0,-2,10,cool,ivory,2);
      p('M-7-1L0-9L8-2L0 6Z',pool);
    });
    spark(66,-4,.881,-.158);
  });
}

function dew(d,t){
  const {path:p,set,spark}=die(d.c);
  for(let i=0;i<3;i++) {
    const k=(t*.38+i/3)%1;
    d.group(()=>d.circle(0,56,27+94*k,null,cool,3-1.8*k,.183),0,0,0,1-k);
  }
  for(let a of [1,-1])set(0,0,1,.09*sin(t+a),()=>{
    p('M0 59Q-24 0-104-10L-82 5Q-63 46 0 59Z',pool,ink,3);
    p('M0 56Q-31 16-91-6L-34 23L-42 20Z',jade);
    p('M0 59Q-48 12-117 26Q-77 60 0 59Z',jade,ink,2.7);
    p('M-109 27Q-37 31-1 56Q-23 28-109 27Z',cool);
    p('M-93 1Q-66-7-63-31L-93-17Z',sun);
  },a);
  set(0,-16+4*sin(2.18*t),1,0,()=>{
    d.glow(0,2,99,'#84fce389');
    p('M1-81C-6-43-47-25-47 7A47 46 0 1 0 47 7C47-24 14-36 1-81Z',sea,ink,4.1);
    p('M0-76Q-7-45-35-17C-66 34-1 74 30 28Q-48 29-6-30Z',cool);
    p('M-2-45Q42-6 27 17L14 7L23 29Q-24 5-2-45Z',jade);
    p('M0 33L-10 11L-32 8L-9 3L-2-21L6 1L28 5L7 11Z',white,ink,1.44);
    p('M-7 6L-1-8L4 5L-1 17Z',sun);
    spark(36,-19,1.073,.19,white);
  });
}

function speculum(d,t) {
  const {path:p,set,spark}=die(d.c);
  for(let i=0;i<4;i++){
    const a=i*1.571+.341*t;
    d.arc(0,-13,90,a,a+1.29,ivory,1.71);
    set(0,-13,1,a,()=>{
      p('M83 0L101-5L110-1L103 9L96 6L70 11Z',paper,ink,1.81);
      p('M104-4L125-15L117-5L133-7L115 0Z',cool);
    });
  }
  set(0,-10,1.025,-.118+.11*sin(t),()=>{
    d.circle(0,2,70,tarnish,ink,4);
    d.circle(0,-1,67,copper,ivory,3);
    d.circle(0,-1,61,deep,ink,2);
    for(let i=0;i<12;i++)set(0,0,1,i*PI/6,()=>{
      p('M-7-57L0-67L7-57L1-51Z',i%3?sun:cool,ink,1.44);
      if(i%3===0)p('M-13-63L0-81L13-62L0-54Z',gold,ink,2);
    });
    d.circle(0,0,52,pool,ivory,2.133);
    d.circle(-2,0,46,sea,jade,2.3);
    d.c.save();
    d.c.beginPath();d.c.arc(0,0,48,0,2*PI);d.c.clip();
    set(sin(t*1.713)*39,0,1,0,()=>{
      p('M-100 76L26-80H37L-89 75ZM-67 83L57-77L85-83L-40 82Z',cool);
      p('M-70 80L49-81H54L-64 80ZM-27 81L91-74L105-77L-17 85Z',white);
    });
    d.c.restore();
    spark(34,-31,1.513+.236*sin(3.2*t),-.021);
    spark(21,-12,.779,-.08);
  });
}

function thorns(d,t){
  const {path:p,set,spark}=die(d.c);
  d.glow(0,-4,118,'#ff6e3aa8');
  set(0,-12,1,.083*t,()=>{
    for(let i=0;i<7;i++)set(0,0,1,i*2*PI/7,()=>{
      p('M0 11Q-67-19-44-55L-71-81L-34-65L-23-85L-20-60L12-82Q-10-39 10-21Z',russet,ink,3.53);
      p('M-9-8L-35-44L-33-23L-40-61L-26-51L4-77Q-23-53-9-8Z',red);
      p('M-4-13L-31-54L-21-31L-18-54L-8-27L6-33Z',gold);
    });
    d.circle(0,0,26,deep,ink,3);
    p('M-20 0L0-27L21 0L0 26Z',red,ivory,2.3);
    spark(0,0,1.38,0,white);
  });
}

export const riverFinds={wake:breaker,braid:swallow,rim:speculum,rift:fracture,step:boot,sip:dew,briar:thorns};
