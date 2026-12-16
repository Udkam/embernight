import { actions, demonstration } from './techniques.js';
import { riverFinds } from './heirlooms.js';
import { souvenirs } from './souvenirs.js';
import { engravings } from './engravings.js';
import { die, mark } from './woodcut.js';
import { grain, penline, ink, pale, paper, gold } from './printing.js';
import { emblem } from '../emblems.js';

const { PI,cos,sin }=Math;
const coal='#0c1521',crane='#ffedc2',ash='#91aea2',blaze='#ed4c20',copper='#b15a32',brass='#dda259',
  celadon='#6ff1d4',teal='#1c727e',sea='#13425c',foam='#d1fff2',mercury='#abc8e8',sun='#ffc971';
const palettes=[
  ['#0c2332','#217f88','#66efd4'], // river
  ['#311625','#b34b30','#ffb660'], // forge
  ['#301f1b','#b67838','#ffe097'], // firelight
  ['#14213c','#475595','#90cbe6'], // sky
  ['#281635','#8e3b58','#ffa7a0'], // shadow
  ['#152332','#408178','#e4e9a3'], // stone
];
const colors={
  current:0,whirl:0,step:0,veil:0,sip:0,'borrow-flurry':3,'borrow-tide':1,'borrow-veil':4,
  rivet:1,flare:1,briar:1,plunge:1,sever:1,haste:1,
  mantle:2,gild:2,lift:2,strike:2,shell:2,ink:5,tide:2,
  wake:3,rim:3,flurry:3,frost:3,
  braid:4,whisper:4,rift:5, receipt:2,letter:2,north:1,south:3,west:5,east:4,concord:2,hound:1,undertow:0,
};
export const tones=id=>palettes[colors[id]??0];

// The scene fits a 320 × 252 print with the origin at the centre of the die.
// Scene layers may move a few pixels, the text baseline and hit area never do.
function hills(d,tone,angle=0) {
  const {path:p}=die(d.c);
  d.group(()=>{
    p('M-186 72V-10L-161-42L-123-15L-88-54L-40 6L-5 18L63-29L72-21L93-42L107-35L136-77L169-33L201-42V93Z',tone);
    p('M-133-8L-88-54L-102-25L-91-30L-102-2L-79-19L-83-7L-53 20ZM86-7L134-77L124-43L134-53L114-15L127-23L109-3Z','#ffe4b82a');
    p('M-188 50L-158-8L-141 8L-118-2L-115 11L-74 7L-43 31L-56 33L66 49L74 18L99 25L124-7L172-41L193 94L39 85L22 93L-177 87Z','#081421bd');
    for(let n=0;n<14;n++){
      const x=(n%2?-1:1)*(81+(n*41)%89),y=44-(n*15)%24;
      const h=(n*31)%34+17;
      d.shape([[x-1,y],[x+1,y-h],[x+4,y-h*.59],[x+1,y-h*.62],[x+10,y-h*.37],[x+6,y-h*.37],[x+13,y-4],
        [x+1,y],[x,y+21],[x-2,y],[x-11,y-2],[x-5,y-h*.321],[x-9,y-h*.32],[x-3,y-h*.63],[x-4,y-h*.61],[x,y-h]],'#081623');
    }
  },0,1,angle);
}

function surge(d,t,front) {
  const {path:p,set}=die(d.c);
  if(!front){
    set(-49+sin(t)*4,16,1.23,.076,()=>{
      p('M-133 50Q-99-22-78-38Q-43-79 5-47Q-29-50-19-30L-3-27Q-13-13-51 2Q-2-3 58 36L92 70L-133 79Z',sea,coal,2.7);
      p('M-133 53Q-95-24-74-35Q-41-73 5-47Q-27-48-37-28L-49-31L-42-20L-61-23L-92 9L-74-19L-101 4Z','#4da7b9');
      p('M-114 8Q-71-72-22-60L-9-58Q21-43 13-39Q4-46-9-45L-5-39L-14-40Q-27-39-22-28Q-43-31-32-43Q-53-28-56-17L-51-37Q-64-39-71-16Q-75-29-83-20L-94-5L-89-20L-101-8L-100-14Z',foam);
      p('M-98 24Q-65-9-36-7Q-7-6 21 22Q-21-2-53 5Q-21 5-10 16Q-50 9-98 37Z',teal);
    });
    return;
  }
  set(sin(t*1.4)*6,0,1,0,()=>{
    p('M-179 15L-141 31Q-51 88 40 29Q92 4 92-36Q99-27 97-20Q121-47 151-45Q170-39 176-29Q130-39 128-11L141-7Q122 33 96 41L121 36L93 59Q61 84 34 84L-84 116L-173 94Z',sea,coal,2.1);
    p('M-157 40Q-62 100 43 33L33 46Q105-2 108-39L111-29Q134-60 168-34Q141-35 137-19L122-19Q92 34 66 36Q80 34 85 34Q-19 97-157 49Z','#2795a1');
    p('M-154 47Q-49 90 60 20L54 30Q100-6 100-43Q106-49 106-32Q118-61 153-51Q179-43 180-24Q165-45 141-36L136-24L126-27Q117-9 126-14Q104 18 91 17Q111-1 108-11Q93 12 74 22Q94 1 92-1Q59 42 5 55L20 46Q-49 81-154 47Z',foam);
    p('M-90 65Q13 78 77 38Q41 78-28 81Q12 81 53 69Q-49 107-90 65ZM91 64L153 18Q132 57 91 64Z',teal);
    p('M-52 60Q49 68 103-8Q58 69-52 60ZM116-28L136-43L134-38L128-37L123-30Z',celadon);
  });
  for(let i=0;i<20;i++){
    const a=5*i,b=7*i;
    d.circle(98+cos(a)*39, -49+sin(b)*21+sin(t+a)*6, .68+i%3*.88,i%4?foam:celadon);
  }
}

function hoop(d,t) {
  const {path:p,set,spark}=die(d.c);
  d.glow(-8,-6,97,'#52dfca8a');
  set(-9,-9+2.6*sin(1.77*t),1,-.469+sin(t*.74)*.071,()=>{
    d.c.scale(.895,1);
    const band=(y,r,n,col)=>d.circle(0,y,r,null,col,n);
    band(5,56,23,ink);
    band(6,55,18,'#7a3825');
    band(-1,55,19,ink);
    band(-1,55,15.1,d.linear(0,-71,13,47,[[0,'#fff1ac'],[.266,brass],[.478,'#df8441'],[.581,crane],[1,copper]]));
    band(-1,61,1.6,pale);
    band(-1,49,1.45,'#984432');
    for(let i=0;i<8;i++) set(0,-1,1,PI*.25*i,()=>{
      p('M-8-64L9-64L8-58L6-47L-6-47Z',brass,coal,1.45);
      p('M-5-64L-4-48L-2-48L-1-63L6-62L6-64Z',paper);
      p('M-5-56L0-61L5-55L0-50Z',teal,coal,1.12);
      p('M0-59L3-56L0-55Z',foam);
    });
    p('M-35-23Q-66 19-9 14L-15 8Q39 11 82-32L67-26Q77-39 90-41Q56-41 46-32Q27-31 17-29L28-22Q-31-1-35-23Z','#127184',coal,2);
    p('M-32-21Q-35 2 23-23L18-30Q44-28 74-40L61-30L44-24L55-24Q6 7-32 1L-24 0Z',celadon);
    p('M-34-16Q-22 12 60-35Q-7 11-34-3Z',foam);
  });
  spark(-59,-45,1.09+.22*sin(t*2.4),.352,crane);
  spark(52,-36,.61,-.39,foam);
}

function smith(d,t) {
  const {path:p,set,spark}=die(d.c);
  const beat=(t*.514+.272)%1;
  const drop=Math.min(.65,beat);
  const bounce=(1-drop/.65)**2;
  d.circle(-32,44,28,'#ff8638bb');
  d.glow(-23,31,112,'#ffbe46a8');
  for(let i=0;i<4;i++) {
    const u=(beat+i*.248)%1;
    d.group(()=>{
      d.circle(-35,40,19+u*133,null,i%2?'#ffad56':'#ffe4aa',1.29+1.6*(1-u),.285);
      d.circle(-35,42,24+u*133,null,'#ffae6a',.991,.285);
    },0,0,0,.927-u*.72);
  }
  for(let i=0;i<23;i++){
    const a=-.21-i*2.774/23;
    const length=42+i*37%97;
    const tail=(.719+.21*sin(t*4+i))*(i%3?.627:.182);
    const x=length*cos(a),y=length*sin(a);
    d.shape([[-35+x*tail,39+y*tail],[-35+x-3,36+y],[-35+x,39+y],[-35+x*.891,40+y*.932]],i%3?'#ffce69':'#ff6a3a');
  }
  set(0,-2-bounce*12,.93,-.842+.054*sin(t*2.6),()=>{
    p('M-62-1L-32-14L52-15L59-2L49 16L-11 13Z',brass,ink,3.48);
    p('M-59 0L-11 0L49 2L49 15L-7 13Z','#914121');
    p('M-48-4L-24-12L48-14L48-8L-18-10Z',paper);
    p('M-58 0L-14-4L50-2L27 2Z',pale);
    p('M-11-11L-2 5L8 13L3 3L-2 0ZM7-14L12-7L7-3L18 14L15 1L23-3L18-14',coal);
    p('M39-21L44-42L67-43L77-36L76 34L65 43L44 42L39 21L26 18L26-19Z',brass,ink,3.2);
    p('M42-36L48-42L68-42L62-36L61 32L47 35L44-5ZM27-15L36-14L34 2L27 4Z',sun);
    p('M68-42L76-36L75 33L64 41L64-36Z','#90442b',ink,1.4);
    p('M52-31V31L57-23L56-35L66-40L49-38Z',paper);
    p('M41-21L40 22L32 18L32-18Z','#922b22',ink,1.95);
    p('M31-16L27-48Q28-76 62-82Q41-68 53-46L44-54L67-62L68-76L73-66Q85-85 79-107Q102-88 76-57Q34-17 48-8L41-1Z','#bd2f21',ink,2.8);
    p('M39-19Q27-72 63-81Q44-74 42-55L36-44Q82-53 83-75L82-66Z','#ff6427');
  });
  spark(-36,39-bounce*12,1.65+.33*bounce,.03,crane);
  spark(-66,-7,.612,.38);
}
function lantern(d,t) {
  const {path:p,set,spark}=die(d.c);
  const f=sin(t*3.46)+.46*sin(t*5.9);
  d.glow(1,5,141,'#ffa32369');
  for(let k=0;k<8;k++){
    const a=k*222.757;
    set(sin(a)*123,(k%3)*34-49+sin(t+a)*4,.34,.04*sin(a*.65),()=>{
      p('M-17-20Q0-33 17-20L21 16L14 25L-17 21L-21-18Z',k%3?'#e57d2e':'#ffd37d',ink,3);
      p('M-11-18L-9 12L4-6L0-18ZM-17 22L13 19L14 23L-11 28Z',pale);
    });
  }
  set(0,1,1,.027*sin(t*1.71),()=>{
    d.circle(0,-76,14,null,ink,8.8,.97);
    d.circle(0,-76,14,null,brass,4.42,.97);
    p('M-47 49L-51-13L-6-52L43-23L56-2L44 46L18 58L-16 59Z',coal,ink,4);
    p('M-40-17L0-6L40-17L35 35L1 51L-35 35Z','#a93918','#ffca65',1.48);
    d.glow(1,11,68+f*4,'#ffb535da');
    set(-1,17,1+f*.054,-.05,()=>{
      p('M-11 26C-38 15-18-11-22-22L-13-13Q-19-30 3-51C-6-20 20-29 17 0Q28-2 24-21Q36 10 14 26Z','#ffca4d');
      p('M-4 23Q-24 15-3-17Q-6-4 4-1L13-10Q23 13 7 23Z','#fffada');
    });
    p('M-53 38L-40 21L-34 31L0 46L36 31L42 22L54 38L14 60V67L-13 66L-17 58Z',brass,ink,3.47);
    p('M-43 41L0 56L44 41L12 58L-14 57Z','#723d2d');
    p('M-43 35L0 47L36 33L39 36L1 51Z',paper);
    for(let side of [-1,1])set(0,0,1,0,()=>{
      p('M36 30L44-18L57-25L50 32L43 40L40 36Z',brass,ink,3);
      p('M42 22L48-17L52-18L44 28Z',paper);
      p('M20-11L18 14L38 27L35 35L13 14L16-15Z','#bf732b',ink,2);
      p('M38-9L34 9L26 2Z',crane);
    },side);
    p('M-71-14Q-52-25-36-49L-15-56L-11-68L10-70L17-56L41-48Q45-33 70-14L58-11L42-13L19-2L0-18L-20-4L-39-12Z',brass,ink,3.46);
    p('M-62-19L-43-36L-35-42L-19-50L-43-19ZM-40-18L-18-46L-6-51L-9-35L-23-12Z',pale);
    p('M-14-48L16-54L37-42L26-44L44-22L-2-41L-17-27Z','#7e321d');
    p('M17-48L23-49L48-27L34-32Z',paper);
    p('M-68-14L-40-18L-21-12L0-34L22-13L43-16L69-14L57-6L37-4L21 3L0-14L-21 3L-38-5L-56-6Z','#246070',ink,2.91);
    p('M-62-12L-39-11L-25-6L0-27L27-6L55-12L21-6L0-20L-24-5Z',celadon);
    d.diamond(0,-19,10,celadon,ink,2.91,1.19);
    d.diamond(1,-21,4,paper);
    spark(51,-15,1.16+f*.089,.154);
    spark(-43,30,.62,-.3);
  });
}

function relief(d,id,t,color) {
  const {path:p,set,spark}=die(d.c);
  const {arc,glow}=d;
  if(id==='veil') {
    d.group(()=>{
      for(let i=0;i<2;i++){
        const x=-23-i*16+sin(t*2)*6;
        p('M-89-8L-147-67Q-131-41-68-56L-77-42L-61-39L-26-47L-42-32L-3-43Q11-45 33-69L29-49Q52-54 80-64L59-46L115-63Q98-48 64-27L100-34Q51-15-20-25L-54-8L-72-12L-140 24L-70-22Z',i?'#e4fdff':color);
        d.c.translate(x,28);
      }
    },50,-9,-.137,.449);
    for(let j=0;j<7;j++) {
      const x=113-j*36;
      set(x,52-18*sin(j+t*.28),.68,-.207-j*.072,()=>p('M-27 4L-9-1L-18-5Q-8-4 0-15Q3-7 19-11L7-4L19-6L4 4L-16 12L-9 5Z',color));
    }
  } else if(id==='tide'||id==='sever') {
    for(let i=0;i<8;i++)set(0,0,i%2?.736:1,PI*i/4+.04*sin(t),()=>{
      p('M0-26L-12-46L-4-59L-18-83L-19-104L-13-85L9-62L-6-43Z',color);
      p('M-3-59L17-77L39-86L19-74Z',crane);
      p('M-6-44L-2-62L-14-80L4-62ZM16-62L39-75L23-50Z',sun);
    });
  } else if(id==='flurry') {
    for(let i=0;i<3;i++){
      const a=3.107+i*.673+t*.242;
      arc(0,0,81+i*11,a,a+2.893,i===1?paper:color,1.711);
      spark((81+i*11)*cos(a),(81+i*11)*sin(a),.862,a);
    }
    d.group(()=>{
      p('M-123 58Q-17 21 112-84L59-29L88-47Q-2 21-123 58Z','#fff1d499');
      p('M-101 68Q26 14 96-52L63-14L115-53Q50 6-101 68Z',color);
    },0,sin(t*2)*6);
  } else {
    for(let i=0;i<14;i++){
      const v=sin(i+t*1.323);
      set(-143+23*i,34-v*11,.669+(i%3)*.28,v*.17,()=>{
        p('M0 30Q-27 6-8-29L-8-19L15-81Q6-29 22-13L31-22Q39-4 18 22Z',i%2?blaze:brass);
        p('M3 16Q-8-2 13-41Q4-9 16-1Z',sun);
      });
    }
  }
  const arts=['flurry','tide','veil'].includes(id);
  d.group(()=>{
    glow(0,0,92,ink+'dd');
    if(arts)mark(d,id,0,0,76.3);
    else emblem(d,id,0,0,66,true);
  },0,-7+sin(t*1.722)*4,-.055+.071*sin(t));
  spark(41,6,1.08,-.061);
}

const rag='M-149-102L-102-100L-131-103L-17-114L-49-109L105-117L88-112L151-113L145-100L151-101L147-52L152-56L146 52L151 67L145 65L142 79L151 82L77 87L89 92L-49 99L-16 95L-155 98L-137 86L-151 84L-142 38L-148 48L-147-72L-151-65Z';
const contour=()=>outline??=new Path2D(rag);
let outline;
export function printScene(d,id,t,live) {
  const {path:p,set}=die(d.c), [low,mid,high]=tones(id);
  d.group(()=>{
    p(rag,
      d.linear(0,-155,0,88,[[0,low],[.56,mid],[1,low]]));
    d.c.clip(contour());
    d.circle(23,-15,74,high+'55',pale+'9a',1.1);
    d.circle(23,-15,70,'#fff1b118',high+'66',.93);
    d.glow(18,-33,121,high+'6d');
    for(let i=0;i<29;i++) {
      const x=cos(i*31.2)*149,y=sin(i*6.806)*103;
      d.shape([[x-19,y],[x+49,y-3],[x-6,y+1]],i%2?'#fff6d847':'#14182a38');
    }
    hills(d,low+'91');
    if(id==='current'){surge(d,t,false);hoop(d,t);surge(d,t,true);}
    else if(id==='rivet')smith(d,t);
    else if(id==='mantle')lantern(d,t);
    else if(riverFinds[id]){
      if(id==='wake')surge(d,t,false);
      riverFinds[id](d,t);
      if(id==='wake')surge(d,t,true);
    }
    else if(engravings[id])engravings[id](d,t);
    else if(souvenirs[id])souvenirs[id](d,t);
    else if(actions[id]){
      const pose=demonstration(id,live?t:0);
      d.group(()=>relief(d,id,t,high),0,0,0,1-pose.alpha*.953);
      d.group(()=>actions[id](d,pose),0,0,0,pose.alpha);
    } else relief(d,id,t,high);
    for(let i=0;i<23;i++){
      const x=sin(i*13.7+id.length+id.charCodeAt(1))*139,y=-97+((i*41.744+id.charCodeAt(0)+1503-t*(7+i%4))%157+157)%157;
      if(i%3===2)d.circle(x,y,1+i%2,crane);
      else set(x,y,1,i*.347+t*.183,()=>p('M-4-2L3-1L4 1L-7 2Z',i%2?high:paper));
    }
    d.rect(-160,29,320,85,d.linear(0,29,0,91,[[0,ink+'00'],[1,ink+'f8']]));
    grain(d,-160,-125,320,249,.795);
  },0,0,0,live?1:.893);
  penline(d,5,-113,280,live?crane:high+'89',1.67);
  d.group(()=>{
    p('M-154-108L-40-106L-107-104L-148-99ZM83-115L158-122L151-119L85-114Z',high);
    p('M-140-109L-87-110L-108-108L-139-105ZM-34-107L42-112L-10-107Z',low);
  });
}
