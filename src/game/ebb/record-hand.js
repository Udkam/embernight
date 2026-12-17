import {clamp,mix} from '../land.js';

const ease=n=>{const p=clamp(n);return p*p*(3-2*p);};
const between=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k));
const lay=1.065;
// Local to the actual WakeDesk. Y is height, positive Z along its board.
// The mark stays deliberately anonymous; it is not a generated name.
export const bookStrokes=Object.freeze([
 {start:[.422,lay,-.199],end:[.704,lay,-.169],from:1.915,to:2.284},
 {start:[.535,lay,-.241],end:[.566,lay,-.134],from:2.44,to:2.693},
 {start:[.658,lay,-.235],end:[.636,lay,-.131],from:2.843,to:3.142},
]);
export const bookStand=Object.freeze([.639,0,.739]);
// Continuous bed under the observed clerk; the physical ink cue has a
// little silence in the accompaniment, not a sound embedded in a stem.
export function recordMusic(c){
 return c.index===0?'bookBefore':c.elapsed<bookStrokes.at(-1).to+.14?'bookPen':'bookNamed';
}
const standBrush=[.814,1.081,.161];
const slot=[.034,1.05,.016];

export function recordStroke(t,k,c){
 return c?ease((t-k.from)/(k.to-k.from)):1;
}
export function recordHand(c){
 const beat=c?.beat??1,t=c?.t??5,reduced=!!c?.reduced;
 const parked=!c||reduced&&beat===1;
 const move=parked?1:reduced?.96:ease((t-.215)/.97);
 const tab=between([.387,1.052,.241],slot,move);
 const passed=parked?bookStrokes.map(()=>1):reduced?bookStrokes.map(()=>0):
   bookStrokes.map(k=>recordStroke(t,k,true));
 let nib;
 if(parked)nib=standBrush;
 else if(beat===0){
    // Contact behind the edge of the unnumbered slip until it reaches the book.
    nib=[tab[0]+.157,tab[1]+.119,tab[2]-.051];
 }else{
   const i=bookStrokes.findIndex(k=>t<=k.to);
   if(i<0){
     nib=between(bookStrokes.at(-1).end,standBrush,ease((t-3.142)/.68));
     nib[1]+=.115*Math.sin(Math.PI*ease((t-3.142)/.68));
   }else{
     const k=bookStrokes[i];
     if(t<k.from){
       const prev=i?bookStrokes[i-1].end:[slot[0]+.157,1.169,slot[2]-.051];
       const then=i?bookStrokes[i-1].to:1.623,air=ease((t-then)/(k.from-then));
       nib=between(prev,k.start,air);nib[1]+=.087*Math.sin(air*Math.PI);
     }else nib=between(k.start,k.end,passed[i]);
   }
 }
 const work=reduced?0:c?ease((t-.114)/.65)*(1-ease((t-3.207)/.733)):0;
 return {beat,nib,tab,passed,work,still:reduced};
}
