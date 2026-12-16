// Illustrated props for the locations where choices happen.
// The stage behind the ink remains the player's 3D view.
import { stroke, die } from './woodcut.js';
import { grain, penline, wake, ink, pale, paper, gold, blue, vermilion } from './printing.js';
const {sin,cos,PI}=Math;
const sun='#ffbe5b',crane='#ffe9b3',tea='#752e24',blueInk='#173c51',porcelain='#c8d6c5',rust='#b8562a',brass='#d68e4b',mint='#7cddcf';
function steam(d,t) {
  const {path:p,set}=die(d.c);
  for(let i=0;i<3;i++){
    const k=1-.162*i;
    set(-24+26*i,-26+sin(t+i)*9,k,.042*sin(t*1.408+i*8),()=>{
      p('M0 0C21-19-24-36 13-63C32-81 1-96 43-123C-7-80 54-96 23-59C3-29 32-21 0 0','#fffac674');
      p('M4-17Q-4-45 17-59Q27-25 4-17Z','#ffb46247');
    });
  }
}
function supper(d,t) {
  const {path:p,set}=die(d.c);
  const {circle,glow,segment,shape}=d;
  d.group(()=>{
    p('M-174 40L109 5L230 33L159 68L-142 109L-208 86Z','#6b3527',ink,3.4);
    p('M-173 53L125 17L158 26L-165 73ZM-118 76L165 44L111 65Z','#ae6337');
    for(let i=0;i<15;i++){
      const x=(i*67)%291-159,y=62-x*.114+17*sin(i*6.813);
      shape([[x-42,y-3],[x+31,y-10],[x+23,y-8],[x-21,y-4]],'#2c151dc1');
    }
  },2,19,.023);
  d.circle(5,96,138,'#080e15e8',null,1,.19);
  glow(-119,-28,111,'#fc963c97');
  set(-116,-42,.716,.088,()=>{
    p('M-43-52L-23-74L23-74L43-51L39 18L25 38L-21 39L-41 18Z','#da4d24',ink,5);
    p('M-12-69L7-70L27-46L22 22L9 34L-13 36L-27 16L-27-39Z','#ff9133');
    for(let j=-3;j<4;j++){
      d.circle(0,-14+j*12,41,null,tea,2,.148);
    }
    glow(0,-17,63,'#ffc74a9f');
    p('M-6 39L-5 81L-11 89L-12 124L-4 113L0 134L4 102L9 122L7 91L3 81L2 36Z','#e33c20');
    p('M-24-80H24L22-64H-24ZM-24 32H24L23 46H-21Z',brass,ink,4);
    segment(0,-78,0,-123,tea,5);
  });
  p('M75-20L190-128L185-133L45-12Z',brass,ink,3.61);
  p('M62-14L160-143L153-148L33-8Z',pale,ink,3.61);
  p('M-43 72L-39 91Q-2 115 53 91L55 71Z',porcelain,ink,5);
  p('M-45 77L-41 92L47 87L49 73Z',blueInk);
  p('M-125-12Q-109 77-23 84L33 82Q113 61 127-18Z',porcelain,ink,5);
  p('M-102 11Q-80 37-49 44Q-86 34-98 11ZM65 23Q107 12 122-12Q110 54 25 81L12 78Q76 64 65 23Z','#738c8b');
  p('M-117-7Q-110 8-106 22Q-23 69 95 27L113 7Q17 41-117-7Z',blueInk);
  p('M-108 8Q-10 56 115 4L111 10Q11 59-108 12Z',gold);
  for(let j=0;j<13;j++)set(-98+j*16,32-12*cos(j*PI/6),.76,(j-6)*.056,()=>{
    p('M-8-7L0 0L9-6L5 3L-1 7Z',paper);
  });
  for(let j=-2;j<=2;j++)set(j*29,64-j*j*2,.71,.24*j,()=>{
    p('M0-18Q11-10 4-6L20-10L14 1L22 4L4 6L0 14L-5 5L-21 7L-14 0L-19-11L-5-6Z',blueInk);
    circle(0,0,4,gold);
    p('M-8-2L0-1L-11 0ZM4-2L13-6L6-1Z',porcelain);
  });
  circle(1,-13,126,pale,ink,4,.347);
  circle(1,-12,117,'#913721',blueInk,4,.298);
  circle(-4,-8,108,'#ed933e',tea,1.51,.244);
  glow(24,-6,95,'#ffcd609a');
  for(let i=0;i<12;i++){
    const x=sin(7.1*i)*82,y=-7+cos(10.56*i)*13;
    set(x,y,1,i*.61,()=>p(i%3?'M-4-4H5V0H-4Z':'M-13 0Q-5-9 16-3Q4 6-13 0',i%3?'#742219':'#3a6241'));
  }
  set(28,-9,1,-.207,()=>{
    circle(0,0,36,porcelain,tea,1.48,.48);
    circle(9,0,18,'#ee7025',rust,1.58,.72);
    circle(13,-5,7,'#ffd569',null,1,.4);
  });
  p('M-79-5Q-56-17-23-12L-47-11L-53-6ZM-60 5L-29 1L-42 5ZM7 8L51 6L41 8Z','#fff7cb');
  for(let j=0;j<3;j++){
    const u=(j*.333+t*.364)%1;
    d.group(()=>circle(-31,-6,u*64,null,paper,2.8-u,.287),0,0,0,1-u);
  }
  // The missing chip also appears in the tally seal.
  p('M-86 13L-61 19L-66 32L-72 26L-80 31L-81 20Z',blueInk);
  p('M-82 12L-77 17L-72 14L-68 23L-67 19L-63 18L-63 14Z',brass);
  steam(d,t);
}
function writ(d,t,s) {
  const {path:p,set}=die(d.c);
  const left=s.tide?.letter;
  const right=s.tide?.receipt;
  const {segment,text}=d;
  const sheet=(x,y,angle,reverse,opacity)=>d.group(()=>{
    p('M-65-114L55-120L62-43L52-36L64-32L58-10L65 3L61 17L68 24L56 34L59 56L51 64L61 75L53 92L63 109L-62 121L-58 92L-70 65L-61 20L-66 14L-59-44Z',d.linear(0,-106,45,104,[[0,pale],[1,'#d29b61']]),ink,4);
    p('M-66-46L37-49L58-53L24-45ZM-60 52L54 46L33 53L-34 59Z','#bd8756');
    p('M-58 45H52L34 50L-61 52Z',crane);
    for(let j=0;j<7;j++)segment(-48+j*14,-104,-44+j*14,96,'#92432f73',1.03);
    for(let j=0;j<4;j++)penline(d,0,-102+j*59,91,'#a35234b5');
    const school=s.tide?.mark;
    const label=reverse?'无眠集 · 药钱':'沉舟埠 · 货签';
    const copy=reverse ? [school?(s.tide.route==='turn'?'药已收讫':'学堂退回'):'已付讫',!school&&s.tide.route==='turn'?'押灯一盏':'经手阿釜']
      : [school?'水上学堂':'阿釜收', '药箱一只'];
    if(reverse)d.c.scale(-1,1);
    text(label,0,-75,16.64,ink,'center','kai',750,91);
    for(let n=0;n<2;n++) {
      const x=(reverse?11:-11)+(n===0?14:-14);
      for(let i=0;i<copy[n].length;i++)
        text(copy[n][i],x,-26+20*i,17.94,'#512922','center','kai',680,19);
      penline(d,x,74,13,'#6b342a',1.17);
    }
    if(reverse)d.c.scale(-1,1);
    d.arc(60,0,51,PI/2,PI*1.5,vermilion,6);
    d.arc(60,0,44,PI/2,PI*1.5,vermilion,1.72);
    p('M19-6H54V18H40Q24 14 19-6ZM35-33H40V-12H35ZM48-38H52V-14H48ZM41 24H55V30H42Z',vermilion);
    grain(d,-58,-111,112,218,.882);
  },x,y,angle,opacity);
  const paired=left&&right;
  const part=paired?63+36*Math.max(0,1-t*1.96)**2:0;
  if(left)sheet(paired?-part:-14,2,paired?.017:-.21,false,1);
  if(right||!left)d.group(()=>{
    d.c.scale(-1,1);
    sheet(paired?-part:-1,3,paired?.013:.121,true,1);
  });
}
function wheel(d,t,below) {
  const {path:p,set,spark}=die(d.c);
  const {circle,segment,group}=d;
  d.glow(37,-52,172,'#f1c0786b');
  circle(30,-23,83,'#ee9967','#f9ce93',2);
  for(let i=0;i<12;i++){
    const y=i*4-11;
    penline(d,51,y,187-i*6,blueInk+'ad',3.07);
  }
  p('M-236-1L-189-31L-169-27L-160-39L-143-38L-106-13L-79-23L7 13L42-14L53-8L117-38L149-31L218-67L222 83L-236 76Z','#173143');
  d.group(()=>{
    circle(-2,1,101,null,ink,23);
    circle(-2,1,104,null,brass,12);
    circle(-2,1,109,null,pale,2.47);
    circle(-2,1,88,null,rust,4.18);
    for(let j=0;j<8;j++)set(-2,1,1,j*PI*.25,()=>{
      p('M-15-24L-6-66L-15-96L-17-116L-5-124L7-118L11-102L5-66L8-24Z',brass,ink,3.46);
      p('M-9-37L-5-69L-13-102L-10-111L0-80L1-48Z',crane);
      circle(-4,-104,6,tea,ink,2);
    });
    circle(-1,2,32,tea,ink,3.8);
    circle(-1,1,26,brass,crane,1.8);
    circle(-1,1,16,blueInk,ink,3);
    circle(-1,1,8,mint);
  },-83,-31,below?-.22:.18*sin(t*.43),1,.778);
  p('M-233 77L-208 29L-81 12L-67 42L-42 39L-31 18L60 23Q144-16 236-19L223 87Z',ink);
  wake(d,0,65,481,129,'#328597',t*.887);
  set(11,49+sin(t*1.584)*4,1,-.087+sin(t)*.034,()=>{
    p('M-157-5L-103 1L31 3L117-6L171-27L142 2L99 30L-119 25Z',tea,ink,4.72);
    p('M-146-3L-79 2L69 1L162-24L110 0L-108 13Z',gold);
    for(let j=0;j<10;j++){
      const x=-92+j*19;
      segment(x+6,10,x,23,'#3e1a18',3.71);
    }
    p('M-54-3V-36Q-33-66 52-55L91-39L105-4Z','#997550',ink,3);
    p('M-50-5V-33L-34-42L38-41L70-26L84-8Z',blueInk,ink,2.56);
    p('M-60-30Q-44-75 24-64Q91-65 99-34L82-43L24-53L-33-49Z',pale,ink,3.3);
    for(let i=0;i<2;i++){
      const x=i*39-14;
      circle(x,-25,9.18,ink,blue,1.1);
      p(i?'M12-5L19-17H31L40-5Z':'M-28-4L-19-17L-8-18L1-3Z',ink);
    }
    segment(134,-9,134,-89,ink,4.68);
    segment(133,-86,79,-91,brass,4.68);
    segment(92,-89,92,-74,ink,2.51);
    circle(92,-64,11,below?mint:sun,ink,3,1.37);
    d.glow(91,-66,48,below?'#7df9f590':'#ffe05295');spark(93,-66,.819);
  });
  wake(d,2,103,382,62,'#2f8792',t,1);
  wake(d,14,95,325,39,'#abded3',t,.722);
}
function handBell(d,t) {
  const {path:p}=die(d.c);
  d.glow(7,29,121,'#ff923a94');
  for(let i=0;i<3;i++){
    const a=(i*.333+.33*t)%1;
    d.circle(0,82,54+149*a,null,gold+'a9',3-a*2,.154);
  }
  d.group(()=>{
    d.circle(0,-102,24,null,brass,11);
    p('M-131 54Q-102 15-88-49Q-80-87-33-95L21-98Q83-86 93-42Q105 16 130 54Z',porcelain,ink,5);
    p('M-121 47L-105 16Q-43-7 106 19L119 43Q30 10-121 47ZM-99-9L-91-31Q-44-49 96-26L99-8Q8-27-99-9Z',blueInk);
    p('M-33-94L5-66L-1-49L24-22L22-7L1-10L12 23L44 47L5 29L-12-18L3-14L-9-49L-3-65Z',brass,ink,2.18);
    d.circle(1,54,131,tea,ink,4,.233);
    d.circle(1,56,116,ink,brass,4,.202);
    d.segment(0,37,0,64,brass,6);
    d.circle(0,73,23,brass,ink,3);
    d.circle(-8,66,8,pale);
  },0,0,sin(t*2)*.033);
}

export function storyProp(d,s,L,role,x,y,k,t) {
  const {path:p}=die(d.c);
  d.group(()=>{
    const hot=role==='supper'||role==='note';
    d.glow(1,-29,262,hot?'#c3742d8a':'#338b987c');
    stroke(d,12,-48,411,176,hot?'#782f1f':'#12445b',-.203,.844);
    stroke(d,-2,-62,457,127,hot?'#a74c28':'#307f82',-.415,.482);
    for(let j=0;j<16;j++){
      const x=sin(13.1*j)*78,y=sin(4.599*j)*53;
      penline(d,x,y-83,226+77*sin(j),hot?'#ffb05155':'#9bdad547',1.643);
    }
    stroke(d,-6,49,482,124,'#08121d',-.086,.851);
    if(role==='supper')supper(d,t);
    else if(role==='note')writ(d,t,s);
    else if(role==='chime')handBell(d,t);
    else wheel(d,t,role==='rescue');
    d.group(()=>{
      d.c.beginPath();d.c.ellipse(0,-13,191,132,-.18,0,PI*2);d.c.clip();
      grain(d,-201,-160,414,338,.621);
    });
    for(let i=0;i<33;i++){
      const x=sin(i*67.279)*207,y=-136+((i*14.287-t*(13+13*sin(i))+1603)%259+259)%259;
      if(Math.abs(x)>92 || y< -68)d.shape([[x-2,y],[x+3,y-3],[x+1,y+2]],i%3?gold:mint);
    }
  },x,y,0,1,k);
}
