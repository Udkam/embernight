// Entries in the travel book. The player keeps the broken bowl stamp on
// both halves of the consignment, even when the receipt was found first.
import { die, mark } from './woodcut.js';
import { ink, paper, gold, penline, seal, wake } from './printing.js';

const { sin,cos,PI }=Math;
const red='#cf3121', lac='#7e241e', deep='#173854', cool='#70ccb5', blue='#235687',
  smoke='#5d8491', milk='#fffcdf', brass='#b86e32', yellow='#ffd686', wheat='#e7c489';

function porcelain(d,t) {
  const {path:p,set,spark}=die(d.c);
  d.glow(5,9,92,'#6ebfd689');
  for(let i=0;i<4;i++)d.circle(0,55,54+(i*22+t*9)%89,null,'#bdfefa9d',1.829,.167);
  set(0,-5+2*sin(1.5*t),1,.179,()=>{
    p('M-25-78Q-43-63-27-41L-20-33L-25 6L-22 54Q-64 51-60 0Q-60-28-36-42Q-51-82-25-87ZM25-78Q43-63 27-41L20-33L25 6L22 54Q64 51 60 0Q60-28 36-42Q51-82 25-87Z',blue,ink,3);
    p('M-23-68L-18-51Q-64-22-51 26Q-43 50-24 54Q-19 67 19 66L24 55Q64 34 52-3Q39-34 18-51L25-69Z',smoke,ink,4.4);
    p('M-20-64Q-7-49-29-34Q-71 17-26 43Q21 66 34 6Q40-11 15-45L17-61Z',milk);
    p('M-31-69V-77L29-78L29-69L25-65H-26ZM-30 46L20 52L32 49L27 57L-27 56Z',brass,ink,2.9);
    p('M-23-76L16-75L8-69L-24-69Z',yellow);
    p('M-27-42L23-39L29-31L-33-35ZM-49 11Q-32 30-14 1Q5-15 21 11Q34 25 39 3L50-7Q56 34 17 30L12 23Q-7 9-21 26Q-42 33-49 11Z',blue);
    p('M-47 9Q-24 11-23-4Q-3-24 15 1Q-4-12-17 8Q-36 20-47 9ZM12 9Q31 24 42 7Q31 34 12 9ZM-32-30L-19-33L-9-32L-18-12Z',deep);
    p('M-7-47L0-30L15-20L4-11L9-5L17-6L21 3L16 11L6 13L2 7L6 3L12 5L15-1L10 3L4-4L2-18L-3-15L-10-29Z',red,ink,1.92);
    spark(-28,-18,1.353,.215);
  });
}

function medicine(d,t){
  const {path:p,set,spark}=die(d.c);
  // A cut-paper flower and two stalks of the herb behind its sachet.
  for(const k of [-1,1])set(0,26,.913,k*(.11+.047*sin(t)),()=>{
    p('M41 17Q99 8 119-82L112-41Q95-17 95-15L146-57Q112 9 41 17Z',cool,ink,2);
    p('M87-9Q92-55 72-62Q65-33 87-9ZM101-34Q122-66 102-99Q88-70 101-34ZM56 4Q54-39 27-42Q29-19 56 4Z',deep,cool,1.467);
  },k);
  set(2,0,1,-.212,()=>{
    p('M-63-38L-28-58L-16-76L13-72L30-60L63-49L71 41L9 60L-57 38Z',wheat,ink,5);
    p('M-59-34L0-9L58-41L62 21L6 51L-54 35Z',paper);
    p('M-56-37L-21-56L53-47L-8-17ZM-49 30L-26 13L-38 29L5 47L-20 44Z',brass);
    p('M-5-66L3-67L8 46L-1 51ZM-60-15Q-19-1 64-21L64-10Q-14 11-60-7Z',red,ink,1.25);
    d.circle(1,-12,28,red,ink,3);
    for(let i=0;i<6;i++)set(1,-12,1,i*PI/3,()=>p('M0 0Q-13-9 0-22Q13-8 0 0Z',paper));
    d.circle(1,-12,6,lac,gold,2);
    spark(-33,10,.921);
  });
}

function paperBird(d,t) {
  const {path:p,set}=die(d.c);
  for(let j=0;j<4;j++) {
    const offset=(t*14+j*78)%300-150;
    penline(d,offset,10+j*11,91-j*11,'#fff8cba3',2);
  }
  set(-7,-8+sin(t*1.4)*5,1,-.126,()=>{
    p('M-82-71L5-9L32-97L51 14L12 41Z',cool,ink,3);
    p('M-78-66L1-8L-2 15ZM30-84L27-10L9 27Z',milk);
    p('M-107 4L4-11L69-49L87-36L120-19L86-23L27 21L-8 45Z',wheat,ink,4);
    p('M-96 4L-5-4L27-22L-27 13ZM17 20L66-40L83-29L67-33Z',paper);
    p('M-8 37L61-39L1 2L-35 11ZM93-29L111-20L86-25Z',brass);
    p('M-21 15L-62-4L-111-55L-33-14L9 6Z',milk,ink,2.8);
    p('M-105-51L-22 8L5 6L-33-11Z',cool);
    p('M64-43L73-42L83-32L70-37Z',red);
    set(-19,35,.777,.331,()=>{
      p('M-38-17L34-16L38 23L-36 24Z',wheat,ink,3);
      p('M-35-14L0 9L31-14Z',paper,ink,2.1);
      d.circle(0,6,9,red,ink,1);
    });
  });
}

function ride(d,t) {
  const {path:p,set,spark}=die(d.c);
  const pink='#ff65a1';
  for(const q of [-21,-31,39])d.segment(-177,q+11,166,q-38,pink,1.272);
  set(6,-11,1,-.312+.059*sin(t*1.2),()=>{
    p('M-104-49H102V-14Q83-2 102 11V51H-104V13Q-82-1-104-12Z',deep,ink,5);
    p('M-96-42H94V-20Q77-2 94 16V43H-96V16Q-76-2-96-19Z',null,cool,3);
    d.circle(-51,-3,28,pink);
    p('M-14-34L6-13L17-27L36-1L20-10L23 1L5-9L-2-4L-4-16L-21-10Z',cool);
    p('M-84 14L-72 12L-71-6L-63-9L-53-8L-52 2H-41V-25H-29L-27 5H-19L-17-7L-11-5L-9 10L-2 3L17-4L34 16L50 17V24H-84Z',ink);
    for(let j=0;j<9;j++)d.circle(-66+9*j,9,2.096,j%2?cool:yellow);
    for(let j=0;j<8;j++)d.rect(52,-36+9*j,2.24,4.26,paper);
    set(28,-2,1,.046*sin(t*3),()=>{
      p('M-20-19H20L23 14H-19Z',red,ink,2);
      d.rect(-14,-13,29,14,paper);
      d.rect(-1,-17,2,19,ink);
      d.segment(1,-18,1,-37,gold,3);
    });
    seal(d,'雨线',73,1,13.5);
    spark(-32,-27,1.04,.27);
  });
}

function consignment(d,t,slip){
  const {path:p,set}=die(d.c);
  d.glow(-6,5,93,'#ff99245b');
  set(-7,-3,1,.093*cos(t*1.57)+(slip?-.262:.183),()=>{
    p(slip?'M-56-66L61-73V43L49 47L52 53L13 56L22 59L-26 64L-32 58L-57 68Z':
      'M-61-47L-36-77H39L57-46L60 66L-59 70Z',wheat,ink,4);
    p('M-53-43L-27-67L51-50L45 38L-17 52L14 41L-51 54Z',paper);
    if(!slip){
      d.circle(0,-58,10,ink,gold,3);
      p('M0-55Q4-102 59-111Q4-93 6-54Z',red,ink,2);
    }
    for(let j=0;j<4;j++){
      const n=6+(j*3)%4;
      for(let i=0;i<n;i++)set(34-j*16,-36+i*9,.57,.042*i,()=>{
        p(i%2?'M-7-4H6L-8 7L3 3L-2 7L4 11L-9 10Z':'M-7-6L4-3L5 2L-5 0L3 4L-5 10L-1 6L-3 2Z',brass);
      });
    }
    set(-39,12,1,-.154,()=>{
      d.circle(0,0,34,red,lac,3.112);
      d.circle(0,0,30,null,wheat,1.563);
      p('M-25-10H7L13 0L17-10H24Q22 9 7 11L12 18H-12L-9 12Q-22 8-25-10Z',paper);
      p('M-17-14C-20-25-5-21-13-29Q-3-20-17-14ZM1-13Q-5-19 4-23Z',milk);
    });
  });
}

function concord(d,t) {
  const {path:p,set,spark}=die(d.c);
  for(let k of [-1,1])set(0,0,1,0,()=>{
    for(let i=0;i<3;i++)d.arc(3,0,73+(i+1)*14+sin(t*2)*7,-.71,.71,cool,3.16-i*.724);
  },k);
  set(0,-3,1,.159*sin(t*2.5),()=>{
    d.circle(0,-68,14,ink,gold,5);
    p('M-61 41Q-41 33-40-17Q-39-49-9-56H11Q39-52 41-16Q43 29 64 41L54 48H-50Z',brass,ink,5);
    p('M0-51Q-24-42-17-6L-24 28L-42 35Q-34 22-34-8Q-38-45 0-51Z',yellow);
    p('M-40-10H41L42 12L28 8L11 16L-3 10L-20 16L-42 11Z',deep,ink,2);
    p('M-38-9L39-9L25 2L0-4L-21 7Z',cool);
    d.circle(0,43,62,ink,gold,4,.235);
    d.circle(1,45,15,brass,ink,2);
    d.circle(3,41,7,yellow);
    spark(-48,41,1.392,.09);
  });
}

// The dodge follow-ups have the arc of the ordinary art, with its
// signature three blades, well, or pair of afterimages already visible.
function borrowing(d,t,id){
  const {path:p,set,spark}=die(d.c);
  const k=.11*sin(t*1.32);
  if(id==='veil'){
    for (const side of [-1,1]) {
      set(side*(63+21*k),-7,1,side*.176,()=>{
        mark(d,'veil',0,0,68,.823);
        spark(-15,-20,.91);
      },side);
    }
    wake(d,0,12,329,96,cool,t,.68);
  }else if(id==='flurry'){
    d.circle(6,-10,64,paper,ink,4);
    d.circle(24,-16,55,deep);
    for(let i=0;i<3;i++)set(4,-7,1,.381+PI*i*2/3+k,()=>{
      p('M-41-71Q71-109 96 10L84-3Q95 21 81 59Q76-42-41-71Z',cool,ink,3);
      p('M-29-70Q59-89 91-2L74-18L80-4Q54-49-29-70Z',milk);
      spark(62,-46,.911);
    });
  }else{
    for(let i=0;i<4;i++)set(2,-14,.91+.107*(i%2),PI*.5*i+.38*t,()=>{
      p('M-34-63Q83-115 87 15L76-6L75 12Q64-51-18-38L4-50Z',yellow,deep,3);
    });
    mark(d,id,0,-11,51);
  }
}

export const souvenirs={
  'borrow-flurry':(d,t)=>borrowing(d,t,'flurry'),
  'borrow-tide':(d,t)=>borrowing(d,t,'tide'),
  'borrow-veil':(d,t)=>borrowing(d,t,'veil'),
  south:porcelain, west:paperBird, east:ride, north:medicine,
  receipt:(d,t)=>consignment(d,t,true), letter:(d,t)=>consignment(d,t,false), concord,
  hound(d,t) {
    for(let k=0;k<2;k++)wake(d,-17,4+22*k,423,153,red,t+k,.871);
    mark(d,'hound',0,-7,91+sin(t*1.5)*2);
  },
  undertow(d,t) {
    wake(d,-11,22,389,149,cool,t,.73);
    mark(d,'undertow',0,-8,97+sin(t*1.5)*3);
  },
};
