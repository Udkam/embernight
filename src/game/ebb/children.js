// Six small actors cut from the same wood as the title print. Constant path
// strings are intentional: the woodcut die caches by contour, not animation.
import {die} from '../tide/woodcut.js';
const ink='#121e2a',hair='#101827',shine='#37404c',skin='#e8ad71',edge='#ffdda6',
  russet='#b35839',paper='#fee7bb',gold='#e8b55d',verm='#cf3c2b',jade='#73bea9';
const {PI,sin,cos}=Math;
const coats=[['#255256','#193339','#508985'],['#942c35','#50192c','#ed6954'],['#47678d','#1b324c','#95bfc9'],
  ['#617c8b','#304054','#b6e4e8'],['#a26a35','#46333a','#e8ad54'],['#523258','#291d39','#ac6ca5']];
function prop(d,k,t){
  const {set,dot,path:p,spark}=die(d.c);
  if(k===0){
    p('M-43-4Q-29 30 0 24Q29 30 43-4Z',paper,ink,3);
    p('M-39-1Q-8 9 41-3M-29 9Q-9 17 33 8',null,'#295470',3);
    p('M-43-4Q0-20 43-4Q10 11-43-4Z',gold,ink,2);
    p('M-36-3Q-12-13 27-4Q-6 1-36-3','#793a25');
    for(let i=0;i<3;i++)set(-15+i*16,-12+4*sin(2*t+i),1,0,()=>p('M0 3Q-16-13 2-24Q9-31 0-46Q17-36 6-20Q-6-5 0 3','#f4e2b3ba'));
  }else if(k===1){
    set(1,8,.92,.133*sin(t*2),()=>{
      p('M-4 8L-54-29Q0-92 56-31L3 7Z',paper,ink,2.46);
      p('M-50-27Q0-80 52-29L46-23Q0-65-44-21Z',verm);
      for(let i=0;i<10;i++){
        const a=-.913+i*.202;
        d.segment(0,7,sin(a)*64,6-cos(a)*64,i%2?russet:gold,2.371);
      }
      dot(0,-31,9,verm);dot(0,4,4,ink);
    });
  }else if(k===2){
    p('M-15-44H15L13-32Q12-29 29-17Q38-6 22 22H-21Q-39-8-25-19Q-10-27-13-33Z',paper,ink,2.67);
    p('M-25-16Q0-10 26-16M-30-4Q0 3 30-5M-23 14Q0 18 23 14M-12-37H15',null,'#244c80',3.41);
    p('M-6-27L6-10L3-4L15 9L12 18',null,'#b76f28',3);
    dot(-7,4,4,russet);
  }else if(k===3){
    p('M-26 5L-31-21Q-34-43-11-42Q3-41 1-19Q20-23 11-8L-2 6Z',verm,ink,3.53);
    p('M-26 8Q24 33 34 5Q41-12 20-11Q1-4 22 14',null,paper,4.65);
    p('M-29-6L0-4L-5 8L-30 5Z',paper,ink,2.91);
    for(let j=0;j<4;j++)d.segment(-19,-31,-19+9*cos(j*PI/4),-31+9*sin(j*PI/4),paper,1.6);
  }else if(k===4){
    set(0,-19,.966,t*.42,()=>{
      for(let j=0;j<11;j++)set(0,0,1,j*PI*2/11,()=>p('M-5-23L-5-33H5V-23Z',gold,ink,2));
      dot(0,0,27,ink);dot(0,0,24,gold);dot(0,0,17,'#704326');
      for(let j=0;j<3;j++)d.segment(19*cos(j*PI/3),19*sin(j*PI/3),-19*cos(j*PI/3),-19*sin(j*PI/3),gold,3.8);
      dot(0,0,7,ink);dot(0,0,3.85,jade);
    });
    p('M-4-17V15H4V-17Z',gold,ink,2.7);
  }else{
    set(1,-24,.91,.4*sin(.73*t),()=>{
      p('M0-43L11-15L39-10L16 5L21 33L-4 19L-31 31L-21 2L-39-21L-12-19Z',gold,ink,2.36);
      p('M0-31L5-6L27-9L8 2L15 23L0 8L-21 20L-6 1L-26-15L-5-10Z',paper);
      spark(0,0,.925,t*.416,'#fffceb');
    });
  }
}
function face(d,k,t,light,main){
  const {set,dot,path:p}=die(d.c);
  const eye=sin(t*3.11+k*1.1)<-.988||light;
  if(k===3||k===1)set(-36,0,1,-.16+.06*sin(t*2),()=>{
    p('M0-21Q-21 6-16 24Q-10 43-18 63Q-14 75-5 84Q-23 80-36 62Q-18 59-32 30Q-43 4-23-22Z',hair);
    p('M-16 36L-31 32L-34 44L-19 45Z',k===1?verm:jade);
  });
  dot(-2,-8,k===2?51:47,hair,1.05);
  p('M-34-22Q-9-56 25-29L37-16L34-5L42 6L37 10L38 23Q32 40 17 41L16 57L-12 57L-11 32L-32 13Z',skin,ink,2.9);
  p('M-29-16Q18-44 29-21L30-12L18-16L10-9L-3-10L-4 5L-16 9L-11 28L7 37L2 45L-16 38Z',russet);
  p('M7-15Q25-27 32-12L31-6L37 5L29 5L26-2L12-2Z',edge);
  dot(-21,8,10.4,skin,1.214);p('M-25 8Q-19-2-16 11Q-22 9-20 13',null,russet,2.16);
  p('M-40-25Q-21-67 27-46Q44-38 46-17Q25-15 13-30Q16-18 28-17Q1-12-4-24Q-2-8-13 0L-14 16L-22-3L-35 3L-46-11Z',hair);
  p('M-29-30Q-8-55 21-38Q-3-42-14-29ZM-25-19L-7-30L-13-17Z',shine);
  p('M12-5Q18-11 29-6',null,ink,2.8);
  if(eye)p('M15 4Q21-1 28 3',null,ink,2.6);
  else{dot(23,2,3.711,hair,1.524);dot(24,.5,1.063,paper);}
  dot(13,12,8,'#d06c49',.479);
  p(eye?'M22 20Q29 27 34 19':'M25 22L33 21',null,'#813c27',2.15);
  if(k===0){
    p('M-54-15Q-51-36-23-39Q3-45 35-32L45-21Q3-35-53-8Z',verm,ink,2);
    p('M-49-22Q-28-29 22-34L4-28L-43-15Z',gold);
    set(-43,-15,1,.16*sin(1.732*t),()=>p('M0 0L-39-23L-32-3L-55 14L-26 12L-5 4Z','#a72c2b',ink,2.2));
  }else if(k===1){
    dot(-29,-41,23,hair);dot(-24,-45,16,shine);dot(-18,-45,14,hair);
    for(let i=0;i<6;i++)dot(-35+13*cos(i*PI/3),-32+13*sin(i*PI/3),9,main);
    dot(-35,-32,8,paper);p('M-39-21L-33 5M-45-20L-42 0',null,gold,2.3);
    dot(-42,3,4.271,verm);dot(-33,7,3,paper);
  }else if(k===2){
    p('M-52-6Q-60-44-21-55Q19-65 47-28Q-10-37-52-6Z',main,ink,3);
    p('M-49-21Q-6-45 41-34L48-23Q-3-30-48-8Z',paper,ink,2.3);
    dot(-6,-53,6.47,verm);
  }else if(k===3){
    p('M-51 0Q-63-46-33-58Q-8-69 23-54Q51-44 54-16Q-7-29-21-5L-27 30L-42 35Z','#a5c7cb',ink,2.41);
    p('M-46-12Q-17-43 47-27M-47-29Q-24-50 28-43',null,paper,5.92);
    dot(-17,-59,14,paper);dot(-32,19,14,paper);
  }else if(k===4){
    p('M-50 0L-58-32L-16-63L14-56L41-34L-4-37L-45-16Z','#824423',ink,2.3);
    p('M-48-12L32-32',null,gold,5);
    for(let i=-1;i<2;i++){
      dot(-4+23*i,-21-5*i,12,ink);dot(-4+23*i,-21-5*i,8.69,i?jade:gold);dot(-7+23*i,-24-5*i,2.713,paper);
    }
  }else{
    p('M-53-5L-42-79L-8-59L18-76L42-28Q-6-38-53-5Z','#342849',ink,3);
    p('M-52-10Q-12-38 42-29M-36-60L-17-43L2-57L21-48',null,gold,3);
    for(const [x,y] of [[-36,-60],[-17,-43],[2,-57],[21,-48]])dot(x,y,3.8,paper);
  }
}
export function child(d,k,x,y,scale,t,light=false,flip=1,carry=null){
  const {set,dot,path:p}=die(d.c),[main,shade,lite]=coats[k],phase=sin(t*1.976+k);
  set(x,y,scale,0,()=>{
    // Cloth and sleeve trail the breathing cycle by a quarter turn.
    set(-15,41,1,-.091+.13*sin(t*1.974+k-1),()=>{
      p('M4-11Q-45-4-75 45L-131 61L-99 68L-115 87L-49 67Z',k%2?lite:verm,ink,3.341);
      p('M-18 19L-53 51L-98 65L-57 48Z',gold);
    });
    set(0,4+3.1*phase,1,.017*sin(k+t),()=>{
      p('M-16 33L16 32L39 53Q64 71 69 117L50 138L-74 138L-86 115L-71 89Q-61 43-16 33Z',main,ink,4);
      p('M24 39L-25 88L-16 137H-72L-83 115L-53 84L-32 79L-9 56Z',shade);
      p('M-43 44L-2 75L31 42L47 53L3 90L-59 62Z',lite,ink,2.22);
      p('M-15 32L7 43L31 32L36 46L5 59L-21 44Z',k%2?paper:verm,ink,2.77);
      for(let a=0;a<4;a++)dot(-31-4*a,81+11*a,2.15,gold);
      set(0,-3,1,.049*phase-.083+.041*cos(t*.75),()=>face(d,k,t,light,main));
      set(20,87,1,.057*sin(t*1.94+k-.41),()=>{
        p('M10-17L80-8L86 15L24 36Z',shade,ink,2.714);
        dot(80,-7,11,skin);
        set(74,-19,.934,-.043*phase,()=>carry?carry(d,t):prop(d,k,t));
        p('M-69-11Q-30-25 4-5L36-13L52 19L-7 46L-54 30Z',main,ink,3.491);
        p('M-43-11L-20 14L14 7L-21 23Z',shade);
        p('M29-11L45-20L58 16L44 21Z',lite,ink,2.31);
        p('M45-15L62-22Q81-25 74-17L65-16Q92-20 85-7L75 5L54 8Z',skin,ink,2.38);
        p('M64-9L79-12M67-3L79-6',null,russet,1.4);
      });
    });
  },flip);
}

