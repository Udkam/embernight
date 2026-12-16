// Each image is an impression on a 300 × 210 block. Static paths are
// carved once by die(). Motion only changes the transforms of those paths.
import { die } from './woodcut.js';
import { penline, gold, paper, pale, ink } from './printing.js';

const { sin,cos,PI }=Math;
const red='#e64423',cochineal='#9a241f',dark='#481825',burnt='#943e27',
  sun='#ffb847',sunlit='#fff2aa',tarnish='#766550',metal='#344550',steel='#5a7b83',
  mint='#5dedcf',blue='#10506a',sea='#228990',sky='#7dcceb',white='#f5fff2',
  ice='#b1fffd',indigo='#182f56',denim='#385b8b',plum='#753756';

// Three shipyard keepsakes. The teeth in the winch return as furnace bars.
function furnace(d,t) {
  const {path:p,set,spark}=die(d.c);
  for(const k of [-1,1]) {
    set(k*59,18,1,.184*k,()=>{
      for(let i=0;i<7;i++) {
        set(0,-i*20,1,0,()=>{
          d.circle(0,-7,i%2?5:9,ink,ink,5,i%2?2.4:1.54);
          d.circle(0,-7,i%2?4:8,null,i%2?tarnish:gold,3,i%2?2.9:1.6);
        });
      }
    });
    set(94*k,39,.9,-.49,()=>{
      p('M-33 30Q-87 3-62-54L-58-21Q-49-38-36-27Q-32-48-48-72C8-52 2-21 8-18L22-63Q47-20 27-6Q51-19 56-35Q72-11 23 29Z',red);
      p('M-33 24Q-55 4-41-24Q-28-4-21-14Q-14-28-26-44Q-1-36-7-13L16-35Q21-6 18-2L38-11L23 24Z',sun);
    },k);
  }
  d.glow(0,-31,113,'#ff72108d');
  set(0,-14,1,-.041*sin(t*2.153),()=>{
    for(let i=0;i<5;i++) {
      const u=t*3.956+i*2.65;
      set((i-2)*13,-26, .91+cos(u)*.107,(i-2)*.147+sin(u)*.179,()=>{
        p('M-9 16C-34-9-2-26-16-49Q-7-42-5-34C-2-52 16-54 8-74Q24-60 16-33L26-40Q21 4-9 16Z',i%2?red:cochineal);
        p('M-11 6C-17-14 11-27 6-46Q24-17 8 2Z',sun);
      });
    }
    p('M-62-28L-46-42L-50-54H47L44-43L64-30L58 22L44 45L57 65L33 69L18 51H-16L-33 69L-59 64L-45 43L-59 20Z',metal,ink,4);
    p('M-51-57H52L47-44L-46-43ZM-59 20L-48 23L-37 43L-47 55L-42 44L-53 35Z',gold,ink,2);
    p('M-49-55H48L-45-50L-45-45Z',sunlit);
    p('M-41-41L-31-38L-50-22L-53 2L-58-28ZM-41 59L-32 48L-36 61Z',steel);
    d.circle(0,6,46,burnt,ink,4);
    d.circle(0,6,41,d.linear(-35,-34,20,41,[[0,pale],[.43,gold],[.47,burnt],[1,dark]]),sun,1.23);
    d.circle(0,6,34,red,ink,4.73);
    d.glow(0,11,34,'#fffeb9');
    for(let i=0;i<8;i++)set(0,6,1,PI*.25*i,()=>d.diamond(0,-40,3.386,pale,ink,1.46));
    for(let i=-2;i<=2;i++)set(i*12,5,1,i*.024,()=>{
      const h=(1-Math.abs(i)*.086)*(1+.138*sin(t*5+i));
      d.group(()=>p('M-8 22Q-10 0 2-21L1-5L7-11Q4 9 7 19Z',sunlit),0,2,0,.962,h);
      p('M-8-30L-4-37L-2-7L-6 2L-7 36L-11 29Z',ink);
    });
    for(const side of [-1,1])set(0,0,1,0,()=>{
      p('M40-30L76-43L63-28L62-6L53 5L44-10L32-15Z',gold,ink,2);
      p('M42-27L67-38L47-13Z',paper);
      d.diamond(54,-23,5,red,ink,2,1.23);
    },side);
    spark(-32,-24,.91,-.18);
    spark(39,27,.562,.23);
  });
}

// A river dragon turns back through its own wake. Staggered scales hold
// their places on the spine as the head lifts.
function whirl(d,t) {
  const {path:p,set,spark}=die(d.c);
  for(let j=0;j<3;j++)set(0,11+j*22,1-.155*j,-.16+.036*sin(t+j),()=>{
    p('M-87-25Q35 37 87-15Q101-37 52-42Q129-46 126-18Q120 25-18 21L15 27Q-64 23-92 5L-127-27Q-106-15-78-9Z',blue,ink,2);
    p('M126-19Q101 39-77 9Q94 24 126-19ZM-91-6L-65 7L-108-4ZM-39 25L9 29L-18 32Z',ice);
  });
  set(4,-3,.943,-.091+.064*sin(t*1.941),()=>{
    p('M52-31C99 11 59 57-20 55C-124 52-99-30-51-50Q-32-61-18-56C-88-11-54 23-5 25Q46 25 14-5Z',sea,ink,5);
    p('M-57-41Q-98-12-71 26L-89 21L-74 36L-96 31L-85 49L-109 43L-90 58L-42 62L-57 57L-6 60Q35 57 56 42Q-44 69-57 35Q-84 5-57-41Z',mint,blue,1.5);
    p('M-26-50Q-90 2-14 29L-21 23Q8 31 35 12L24-7Q49 4 44 22Q18 49-23 37Q-103 10-26-50Z',pale);
    for(let i=0;i<14;i++){
      const a=.439+i*.197;
      set(-5+68*cos(a),1+44*sin(a),.811,a-.468,()=>{
        p('M-8-6Q-6 5 4 7L-2 1L9-4Q7 5 3 12Q-7 8-8-6Z',blue);
        p('M-5-1L2 1L6-6L-3-5Z',ice);
      });
    }
    set(18,-30+sin(t*1.423)*3,.918,-.091,()=>{
      p('M38 16L61 3L54-18L63-29L49-27Q66-45 48-63L39-48L23-64Q-13-69-45-51L-80-40L-52-32L-84-26L-47-13L-67 1L-21-1L-21 17L4 1L18 28Z',sea,ink,3.272);
      p('M5-33L-26-48L-59-67L-45-68L-19-61L-27-73L-2-56L40-43ZM33-34L57-52L95-66L75-45L63-46L56-31Z',gold,ink,2.821);
      p('M-14-54L-45-65L-32-64L13-48ZM53-43L82-59L70-49Z',white);
      p('M28-43L8-42L-24-25L-37-29L-59-17L-58 3L-39 9Q-19 23-1 21L3 10L16 21L31 17L21 7L43 13L38-10L49-14Z',mint,ink,3.5);
      p('M-46-12L-36-25L-24-17L-7-29L29-35L15-22L-1-13L-14 3L-34-7Z',ice);
      p('M-41-10L-60-13L-53 0L-47-1ZM-32-2Q-17 6 11-10L-12 15L-14 8L-22 12L-21 6L-39 1ZM-16-27L14-28L8-16L-4-17Z',ink);
      p('M-5-24L9-25L4-20L-3-21Z',sun);
      p('M-35 1C-106-57-100 68-148-8C-108 72-88-46-35 5ZM-30 4C-48-3-36 54-98 41C-28 60-43 0-30 8Z',sunlit);
      spark(-4,-23,.736,.1);
    });
  });
}

function chrysalis(d,t) {
  const {path:p,set,spark}=die(d.c);
  d.glow(0,-6,111,'#ffd151a6');
  d.segment(0,-125,0,-57,pale,1.713);
  set(0,-13+2*sin(t*1.61),1,-.05*sin(t*1.6),()=>{
    d.circle(0,-57,15,null,ink,6);
    d.circle(0,-57,15,null,pale,3);
    p('M0-51C47-49 47 31 0 71C-40 40-52-45 0-51Z',blue,ink,4);
    p('M-6-45Q-24-7 2 56Q27 15 10-45Z',mint);
    d.diamond(0,7,14,paper,ink,3,1.83);
    for(const k of [-1,1])set(0,0,1,.076*sin(t*1.6)*k,()=>{
      p('M7-40Q13-66 85-88Q84-65 93-60L77-47Q86-5 53 18Q56 52 17 79L-1 70Q23 32 7-40Z',gold,ink,4);
      p('M7-43L56-73L77-76L75-62L52-29L25-19L14 22Z',paper);
      p('M9-34L64-68L26-34L9-9ZM78-72L84-59L71-48L70-13L55-5L68-38L43-23ZM10 61L40 24L49 25Q43 47 10 61Z',burnt);
      p('M5 8Q38-8 41-30Q79-45 83-64L91-58L81-43L75-18Q56 9 34 14L9 43ZM6 51L39 35L30 49L8 61Z',ink);
      p('M17 13Q34 22 56-1L44 5L23 7Z',red);
      d.circle(53,-18,17,cochineal,ink,3,.845);
      d.circle(53,-19,11,paper,gold,1.6,.821);
      d.circle(54,-19,7,blue,ink,2,.8);
      spark(58,-20,.546);
      p('M7 8Q39-1 55-47L47-30Q42 3 12 32Z',pale,ink,2);
    },k);
    for(let k=0;k<6;k++)set(0,5+k*8,1-k*.073,(k%2?1:-1)*.5,()=>{
      p('M-32-3Q-1 8 33-6L32-2Q-8 17-32 0Z',white,ink,1.47);
    });
    spark(2,-16,.96,-.217);
  });
}

// The drummer's left and right strokes drive the red silk tied to the rim.
function heartbeat(d,t) {
  const {path:p,set,spark}=die(d.c);
  const beat=Math.max(0,cos(t*5.481))**6;
  for(const k of [-1,1])set(0,0,1,.088*sin(t*3),()=>{
    p('M14 36Q64-65 97-35Q129-3 170-84L163-27Q133 10 104-2L131 19Q100 15 85-8L21 69Z',red,ink,3);
    p('M57 0Q82-39 97-30Q125-13 141-31L126-16Q101-11 88-22Z',gold);
  },k);
  set(-5,-13,1+beat*.048,-.338,()=>{
    for(let i=0;i<3;i++) {
      const r=(t*.866+i/3)%1;
      d.circle(-9,-9,63+r*88,null,'#ffcca750',4*(1-r));
    }
    d.circle(23,17,61,burnt,ink,4);
    p('M-41-60L44-39L72-18L68 33L35 59L12 67L-41 40Z',cochineal,ink,3);
    for(let k=0;k<5;k++)set(43,14,1,(k-2)*.644,()=>{
      p('M3-6L30-5L28 3L1 6Z',gold,ink,2);
    });
    d.circle(-9,-8,65,red,ink,4);
    d.circle(-9,-8,54,paper,ink,2.865);
    for(let k=0;k<14;k++)set(-9,-8,1,k*PI/7,()=>d.circle(60,0,3.67,sunlit,ink,1.74));
    for(let i=0;i<3;i++)set(-9,-8,1,i*PI*2/3+t*.274,()=>{
      p('M-23-38C-54-20-38 15-18 9Q-1 5-7-14Q-12-24-22-18Q-14-29 4-29Q14-29 20-24Q7-43-23-38Z',cochineal);
      d.circle(-23,-5,5,red);
    });
    d.circle(-9,-8,5.29,sun);
  });
  for(const k of [-1,1])set(14*k,-4,1,k*(.04+beat*.127),()=>{
    p('M0-35L97-80L104-72L3-23Z',gold,ink,3);
    p('M22-42L93-74L53-53Z',paper);
    d.circle(4,-29,9,sun,ink,2);
    spark(-2,-28,.811+beat,.11);
  },k);
}

function taper(d,t) {
  const {path:p,set,spark}=die(d.c);
  d.glow(0,-46,83,'#9eeefa92');
  for(let i=0;i<6;i++)set(0,-20,.908,i*PI/3+.091*t,()=>{
    p('M0-17L-4-44L-19-54L-20-62L-3-54L-7-69L0-89L6-69L3-54L21-62L19-55L4-44Z',sky,indigo,2.1);
    p('M0-23L-2-47L-17-58L0-51L0-81L3-71L1-49L16-58L1-46Z',white);
  });
  for(const k of [-1,1])set(0,16,1,0,()=>{
    p('M21 40L26-28L42-46L57-13L64 0L99-39L110-18L98 12L137-7L112 26L81 19L76 34Z',denim,ink,3);
    p('M35 13L43-41L48-13L59 4L46 14L76-3L98-34L95-5L67 20L113 14L71 27Z',sky);
    p('M39-29L43-38L44-11L33 8ZM71 19L103-18L92 4Z',ice);
  },k);
  p('M-62 28L-36 25L-29-23L-20-30L23-29L31-23L32 24L63 30L49 48L16 53L24 64L-23 65L-14 54L-46 49Z',steel,ink,5);
  p('M-30 27L-27-23L23-23L27 25L11 34L-3 29L-17 36Z',sky);
  p('M-28-24Q-4-34 26-24L28 12L21 3L12 10L10-10L6-13L1 20L-5 23L-9 6L-17 8L-23-7L-24 15L-30 19Z',white);
  p('M-58 30L-24 37L16 32L49 31L58 29L45 44L19 43L0 51L-43 42Z',gold,ink,2.7);
  d.diamond(0,38,9.778,ice,ink,2.63,1.6);
  d.segment(1,-27,-1,-39,indigo,3.6);
  set(0,-34,.862,-.118+.147*sin(3.7*t),()=>{
    p('M-1 0C-51-12-10-50 2-70Q1-51 16-40L24-51Q38-12-1 0Z',mint,indigo,2.668);
    p('M-4-1Q-24-11-2-45L1-27L8-28Q14-8-4-1Z',white);
  });
  spark(-67,-43,.962,-.21);spark(79,16,1.27,-.228);
}

function eaves(d,t) {
  const {path:p,set,spark}=die(d.c);
  for(let i=0;i<3;i++)set(-75+i*76,67-i*26,1.43-i*.295,-.204,()=>{
    p('M-65 2Q-21-1 0-34Q25 6 82-17L69-4L54 1L51 32L36 39L30 7L-27 11L-35 38L-46 31L-45 8Z',blue,ink,3);
    p('M-71-2L-55 4Q-6-1 2-30Q-5-1-49 9L-64 8ZM12-17Q44-4 76-14Q39 3 20-7Z',gold);
    p('M-56 6L-44 5L-42 9L-32 6L-31 10L-17 4L-18 8L23 1L29-1L33 3L57-3L47 6L44 13L-12 20L-45 13Z',ink);
    for(let j=-3;j<4;j++)d.rect(j*9,15-j,5,9,sun);
  });
  set(0,-25+5*sin(1.31*t),1,-.331+.061*sin(t*1.271),()=>{
    p('M-17-11Q-84-72-130-59Q-109-56-101-38L-117-38L-91-26L-99-20L-64-10L-68 2L-32 0L-21 13Q-4 29 37-7L17-4Q60-26 85-68Q36-54 10-26L-3-23Z',mint,ink,3.47);
    p('M-13-1Q-62-56-118-58L-87-47L-69-29L-72-36L-33-18L-53-23L-45-13ZM6-10L25-32L19-32L76-63L48-37L51-45L30-18L32-25Z',paper);
    p('M-77 2L-24-17L-7-31L6-29L17-34L16-19Q37 5 103-14L85 2Q119-3 143-31Q123 18 52 22L26 17L38 32Q-11 27-32 3Z',cochineal,ink,3.28);
    p('M-49-2L-15-19L-8-13Q14 9 65 2L53 7L77 5L69 13Q107 12 131-15Q114 23 40 15Q-3 8-36-2Z',red);
    p('M-41 2L-63 15L-75 6L-23-7L3-3L-6 3L7 9L-28 4Z',white,ink,2.5);
    d.diamond(-9,-22,5.059,paper,ink,1.6);
    spark(21,-17,.87,-.17);
  });
}

function well(d,t){
  const {path:p,set,spark}=die(d.c);
  set(6,1,1,.081*sin(t),()=>{
    p('M-57 53C-167 5-93-99 11-89L-31-79Q-102-63-95-4C-66-68-13-56 35-89C-33-31-66-38-60-6C-26 49 51-51 99-31L86-29L108-27Q39-26-13 18Q48-3 92 12Q45 7 29 28Z',ink);
    p('M-45-58Q-112-13-78 23L-48 37L-79 31Q-105 11-90-26L-97-23ZM-61-7Q-40-31-27-26L-46-13ZM-51-43Q-9-42 11-72L-4-55Z',sky);
    for(let i=0;i<36;i++){
      const a=i*3.636;
      d.circle(cos(a)*(68+14*cos(i)+i),sin(a)*(62+cos(i)*15),1.76+(i*12)%5,ink);
    }
    p('M-88 20L-60-3L27-9L76 12L68 34L8 65L-52 55L-88 36Z',steel,ink,4);
    p('M-87 19L-53-7L23-10L76 10L4 48L-48 41Z',blue,ink,3.45);
    d.circle(-14,16,48,ink,mint,1.683,.393);
    for(let k=0;k<3;k++) {
      const r=7+(k*14+t*8)%40;
      d.circle(-14,16,r,null,k?white:sky,1.371,.333);
    }
  });
  set(-15,14,1,.769+.024*sin(2.931*t),()=>{
    p('M0 0Q-20-12-19-48H19Q20-27 8-17Z',paper,ink,3.761);
    p('M-15-40L-9-25L-3-29L1-19L10-30L16-32Q4-18 0 1Q-24-19-15-40Z',ink);
    p('M-16-48L-12-66L-8-155L7-155L12-67L18-48Z',burnt,ink,4);
    p('M-15-48V-68H14L16-48ZM-11-87L-11-93L11-92L11-85Z',gold,ink,2.73);
    p('M-9-46L-8-153L-3-151L-3-47Z',sunlit);
    d.diamond(3,-59,4,mint,ink,1.23);
    spark(13,-70,.924,-.138);
  });
}

function mending(d,t) {
  const {path:p,set,spark}=die(d.c);
  for(let j=0;j<4;j++){
    d.circle(0,51,68+(t*8+23*j)%93,null,'#fff6cb7c',1.97,.179);
  }
  set(-5,4,1,.048*sin(t)-.117,()=>{
    p('M-94-38Q-83 15-37 34L-32 50Q-11 60 31 52L37 36Q83 13 92-39Z',denim,ink,4);
    p('M-89-35L69-27Q67 10 20 31L-31 29Q-75 15-89-35Z',pale);
    p('M-84-33L38-28Q38 11-6 24Q-43 26-63 4Z',white);
    d.circle(0,-37,93,blue,ink,4,.218);
    d.circle(0,-38,92,denim,sun,3.33,.204);
    d.circle(0,-31,75,ink,sky,1.23,.133);
    p('M-78-15Q-52 1-40-14Q-12 5 4-12Q34 4 52-14L69-8L63-4L51-9L31 1L4-6L-14 0L-39-6L-51 0L-75-7ZM-31 40L34 41L30 48L-29 46Z',blue);
    for(let k=-1;k<=1;k++)set(k*31,12-k*k*5,.74,k*-.423,()=>{
      for(let j=0;j<5;j++)set(0,0,1,j*PI*.4,()=>p('M0 1Q-10-9 0-13Q9-10 0 1Z',denim));
      d.circle(0,0,2.14,sun);
    });
    const crack='M36-59L30-34L42-18L23-3L24 9L42 1L54 6L41 6L22 15L24 28L13 43L19 29L15 7L-12-10L17 2L18-8L35-19L24-33L27-55Z';
    p(crack,sun,burnt,1.45);
    p('M-63-24L-51-8L-57 4L-58-7L-70-24ZM20 22L19-6L36-20L27-31L29-49L30-32L39-19L22-4Z',sunlit,burnt,.94);
    d.glow(35,-17,53,'#ff9c4086');
    spark(38,-18,1.538+.322*sin(t*3),.153);
    spark(-55,-9,.821,.114);
    for(let i=0;i<3;i++)set(-92+i*79,-54-9*cos(i+1.42*t),.816,i*.34,()=>{
      p('M-15-13L-8-21L13-20L10-2L2 6Z',paper,ink,2.2);
      p('M-14-14L0-9L12-17L7-2L1 4Z',blue);
    });
  });
}

function meteor(d,t) {
  const {path:p,set,spark}=die(d.c);
  for(let j=0;j<8;j++)penline(d,112-j*31,58-j*2,91+53*sin(t+j),j%2?sunlit:red,1.191+j*.247);
  set(34,9+sin(t*1.47)*4,1,-.462,()=>{
    p('M-7 0Q-55-5-114-73L-86-10Q-115-24-172-91Q-158-23-107 6Q-146 11-171-8Q-174 39-94 58L-114 44L-76 47Q-10 51 43 20Z',cochineal,ink,3);
    p('M17-3L-75-38L-49-16L-77-19L-110-47L-93-13L-148-46L-126-15L-102-6L-131-9Q-92 19-58 17L-72 8L-6 23Q-96 46-138 7Q-138 34-52 39L-31 30L18 33Z',red);
    p('M-7 18L-66 8L-50 2L-96-4L-119-23L-75-9L-90-27L-41-7L-48-19L-12-7Z',sun);
    const tail=.083*sin(4.02*t);
    set(-4,-14,1,tail,()=>{
      p('M-57-18Q-18-35-32-71Q4-56-2-39Q15-52 7-86Q59-59 40-27Q78-33 76-68Q109-23 57-6L8 19Z',red,cochineal,3);
      p('M-33-16Q-4-23-17-45L9-29Q29-41 22-62Q50-46 32-15Q61-20 78-46Q79-20 48-7Z',sun);
    });
    p('M-9-26L31-18L51 0L34 31L-5 32L-30 11L-32-13Z',dark,ink,3.88);
    p('M-24-14L6-18L19-10L0 3L-14-3L-6 16L-22 7ZM18 28L43 1L30-8L21-3L27 7L3 26Z',burnt);
    p('M-12-23L-4-11L-8 1L11 13L8 25L21 30L13 19L15 6L-1-2L1-21Z',sunlit);
    p('M-85 29Q18 71 72 3L60 1L78-9L66-30Q115 17 43 34L64 33Q-4 58-85 29Z',sunlit,red,2);
    spark(51,10,1.313,-.238);
  });
}

export const engravings={
  flare:furnace, whirl, shell:chrysalis, haste:heartbeat, frost:taper, lift:eaves,
  ink:well, gild:mending, plunge:meteor,
};
