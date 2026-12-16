// The large woodcut shows a slowed, non-interactive demonstration. Read
// the hit instants from the move definitions rather than timing by frames.
import { die } from './woodcut.js';
import { moves } from '../catalog.js';
import { ease, ink, gold, paper } from './printing.js';
import { clamp } from '../land.js';

const {sin,PI}=Math;
const mint='#8fffe7',pool='#16928d',ice='#edfff2',steel='#205875',blue='#213351',
  scarlet='#df3723',ruby='#8c2018',orange='#ff9a3c',flash='#fff4ad';

export function demonstration(id,t){
  const period=t%4.068;
  const alpha=ease((period-.673)/.281)*ease((3.664-period)/.319);
  const local=(period-1.113)*.411;
  const move=id==='veil'?moves.cut:moves[id];
  const beats=move.beats;
  let hit=0;
  while(hit+1<beats.length && local>beats[hit+1]-.075)hit++;
  return {alpha,local,hit,age:local-beats[hit]};
}

function mask(d,x,y,k,tilt) {
  const {path:p,set}=die(d.c);
  set(x,y,k,tilt,()=>{
    p('M-22 6L-24-8L-16-19L0-25L17-20L26-8L23 12L9 20L3 32L-6 32L-13 20Z',blue,ink,3);
    p('M-19-9L-10-17L6-19L19-11L11-5L17 2L5 10L-17 4Z',gold);
    p('M-14-13L8-17L16-11L-11-5Z',paper);
    p('M-21-3L8-3L1 8L-10 12Z',ink);
    d.circle(-11,2,4,orange);
    p('M-21 15L-35 6L-23 2M22 6L36 2L19 16',gold,ink,2);
  });
}

function traveller(d,x,y,k,lean,hand,t,shadow=false){
  const {path:p,set}=die(d.c);
  const red=shadow?pool:scarlet, dark=shadow?steel:ruby, trim=shadow?ice:gold, china=shadow?mint:paper;
  set(x,y,k,lean,()=>{
    // Two coat tails and a scarf lead the same weight shift as the feet.
    set(-8,-14,1,.065*sin(5*t),()=>{
      p('M12 3Q-18-5-44-36L-78-35L-68-28L-83-18Q-53-34-26-7L-36-10L-59-8L-54-3L-79 9Q-61 7-48 6L-58 14L5 8Z',dark,ink,2);
      p('M-18-13L-40-30L-65-30L-56-24L-48-26L-33-19Z',red);
    });
    p('M-13 17L-42 43L-55 41L-50 51L-37 49L-2 29L18 48L36 44L18 39L12 17Z',blue,ink,5);
    p('M-33 46L-26 37L-41 37ZM15 30L17 42L24 38Z',trim);
    p('M-12-19L10-16L24 18L8 34L-9 26L-36 35L-63 14L-43 15L-57 3Z',red,ink,3.1);
    p('M-12-11L-47 18L-26 29L-6 13L-9 26L12 20L2 14Z',dark);
    p('M-53 19L-35 29L-12 23L-33 34ZM5 27L19 16L12 26Z',trim);
    set(2,-32,1,-.145,()=>{
      d.circle(-5,-31,9,ink,trim,4.6,.77);
      p('M-16-24L6-24L7-18L-15-18Z',trim,ink,1.5);
      p('M-29 3C-32-34 20-31 29-5Q35 11 25 19L-12 21Q-24 18-29 3Z',china,ink,3.4);
      p('M-26-8L-20 1L-7 7L24 6L16 19L-17 17L-28 7Z',shadow?pool:'#d6af74');
      p('M-15 0Q-3 2 29-6L29 8L14 16L-6 14Z',ink);
      d.circle(18,5,4.05,ice,null,0,1.436);
      d.circle(18,5,2.416,mint);
      p('M-21-10L-17-5L-21 2M-5-19L0-14L-4-7L3-2',null,shadow?steel:'#945234',1.7);
    });
    p('M-24-17L8-11L24-15L22-7L1 1L-24-9Z',red,ink,2.3);
    set(4,1,1,hand,()=>{
      p('M-6-3L28-6L28 4L2 7Z',blue,ink,3);
      d.circle(21,-2,7,trim,ink,2.4);
      p('M27-9Q72-8 97-36Q94-8 72-4Q61 4 29 3Z',mint,ink,3);
      p('M38 0Q83-9 95-31Q87-4 38 0Z',ice);
      p('M27-13L33-13L34 8L27 10Z',trim,ink,1.6);
    });
  });
}

function arc(d,x,y,a,k,tint,age){
  const {path:p,set,spark}=die(d.c);
  const q=clamp((age+.039)/.247);
  const v=sin(PI*Math.sqrt(q));
  d.group(()=>{
    set(0,0,.76+.411*q,a+.23*q,()=>{
      p('M-96 14Q-19 43 46 10L31 12L63-2Q98-21 119-68L117-50L129-62Q102 27 21 36L33 31Q-33 44-96 14Z',tint,ink,1.28);
      p('M-86 19Q48 53 117-45Q66 55-86 19Z',ice);
      p('M-22 44Q75 42 101 5Q46 59-22 44Z',tint);
      spark(87,-12,1.52,.29,ice);
    });
  },x,y,0,v,k);
}
function moon(d,{local,age,hit}){
  const q=ease(local/moves.flurry.dur), lift=ease((local-.472)*6);
  const x=-54+q*67;
  const y=6-sin(q*PI)*13-lift*13;
  const swing=ease((age+.071)/.175);
  mask(d,78+lift*27,24-lift*75,.981,-.214+lift*.902);
  for(let i=0;i<3;i++) {
    const elapsed=local-moves.flurry.beats[i];
    const m=clamp(1-elapsed/.328);
    if(elapsed>=0)d.group(()=>traveller(d,-69+i*17,4,1,-.189,.033,local,true),0,0,0,.342*m);
  }
  traveller(d,x,y,1.099,.176-.148*swing,hit===1?-1.201+swing*1.556:.631-1.44*swing,local*4);
  moves.flurry.beats.forEach((beat,i)=>arc(d,7,[-13,-20,-19][i],[-.119,2.96,-.533][i],.941,i===1?paper:mint,local-beat));
}

function crash(d,{local,age}) {
  const {path:p,set,spark}=die(d.c);
  const arcTime=clamp(local/moves.tide.beats[0]);
  const jump=sin(arcTime*PI);
  const shock=ease(age*3);
  const radius=116-60*ease(arcTime)+54*shock;
  for (let side of [-1,1]){
    mask(d,side*radius,23-29*sin(PI*shock),.81,side*(.11+shock));
    set(radius*side,41,.991,0,()=>{
      p('M-39 0L-64-4L-24-7L35-4L60-6L54-10L91-1L65 7L86 2L15 1L21 4Z',flash);
    },side);
  }
  traveller(d,-5,11-64*jump,.873,.037-.21*jump,-1.098+1.586*ease((age+.183)/.264),local*5);
  if(age<0)return;
  d.group(()=>{
    d.glow(20,32,113,'#ffbd428c');
    d.circle(3,43,82+shock*67,null,flash,7-shock*3,.17);
    for(let side of [-1,1])for(let i=0;i<5;i++)set(16+side*(9+17*i),37,.54+((4-i)%3)*.194+shock*.265,side*(.112+i*.23),()=>{
      p('M-13 3L-39-42L-19-34L-6-107L1-82L9-91L6-41L15-56L22-7Z',scarlet,ink,1.52);
      p('M-12 0L-21-26L-10-18L-4-87L1-19L11-30L13 4Z',orange);
      p('M-6 2L-8-19L-2-11L-4-55L3-6L9-17L5 2Z',flash);
    });
    spark(34,23,2.216,.138);
  },0,0,0,1-ease((age-.091)/.371));
}
function echo(d,{local}) {
  const dt=local-.193;
  mask(d,96+ease(dt*2)*7,14,1,.228*sin(13*dt));
  for(let i=1;i>=0;i--){
    const age=dt-.333*i;
    const q=ease((age+.062)/.186);
    const x=-34+35*q-65*i;
    d.group(()=>{
      traveller(d,x,-7-7*i,1.058,.24-.19*q,.59-1.32*q,dt*4,!!i);
      arc(d,4-i*14,0,-.241,.955,i?mint:paper,age);
    },0,0,0,i?.815:1);
  }
}

export const actions={flurry:moon,tide:crash,veil:echo};
