import {voice} from '../contact.js';
import {scrollSize} from './spring-scroll-terrain.js';
import {ternFlight} from './spring-scroll-flight.js';

// Use the same bank and mixer as the actual steps. Trim the second knock
// off the hatch take so that the only reply comes from the other shore.
function tap(s,sample,at,level,rate,tail,delay=0,rise=0){
 // The mixer de-duplicates by clip. A real step can land on the very
 // frame of the companion's reply. Keep both voices on the same sample.
 voice(s,'heron-'+sample,level,rate,at,delay);
 const note=s.notes.at(-1);
 note.sample=sample;
 note.tail=tail;
 note.release=tail*.38;
 if(rise)note.rise=rise;
 return note;
}

// The turn cue stays at the first paw. The much later answer to the
// stone and the last step belongs to the outer shoulders, across the cut.
// Use the unbroken ridge in metres, independent of zoom and page origin.
function breadth(pass){
 const span=Math.hypot((pass.length||0)+2*pass.r+4.5,2*pass.r+7.2);
 return Math.max(0,Math.min(1,(span-12)/16));
}

export function soundPass(s,pass,event){
 const a=s.tide?.arc?.scroll;
 if(!pass||!s.spring||!a?.inside||s.id!=='Landscape'||s.fight||s.death||s.panel||s.cut||
    (a.i===0&&a.j===-1))return;
 // A page change moves the engine origin, never the location of a sound.
 const here=s.p,offset=319-a.i*scrollSize;
 const ridge={x:offset+pass.x};
 const shore=side=>({x:ridge.x+(side===1?1:-1)*(pass.r+1.65)*pass.nx});
 switch(event){
  case 'offer':{
   // A step on the ridge and a braking paw may both have struck wood.
   // Only the ceramic fitting of the bail answers the change of grip.
   const loop=tap(s,'crock',here,.293,1.24,.423,.096,.016);
   loop.filter='lowpass';loop.hz=3680;
   loop.release=.266;
   break;
  }
  case 'feather':{
   // The feather slips out of the folded wing. The fall can be met
   // early, and may never touch water, so don't queue a landing sound.
   const start=pass.perch?{x:offset+pass.perch.x}:ridge;
   const silk=tap(s,'breach',start,.526,1.372,.495,0,.082);
   silk.filter='highpass';silk.hz=1860;
   silk.release=.308;
   break;
  }
  case 'catch':{
   const tip=pass.offer?{x:offset+pass.offer.tx}:here;
   const wet=tap(s,'pad',tip,.253,1.44,.173,0,.032);
   wet.filter='lowpass';wet.hz=1920;
   const draw=tap(s,'breach',ridge,.344,.89,.516,.062,.173);
   draw.release=.252;
   draw.filter='lowpass';draw.hz=2250;
   break;
  }
  case 'appear':
   tap(s,'breach',ridge,.29,1.31,.45,0,.074);
   break;
  case 'mark':
   // One swish already belongs to the dodge. Don't fit four taps in it.
   if(!here.dodge&&pass.progress<1)tap(s,'stave',here,.15,1.04+.36*pass.progress,.104);
   break;
  case 'turn':{
   const start=pass.tracks?.[0];
   tap(s,'foot1',here,.28,.94,.253);
   tap(s,'foot3',start?{x:offset+start.x}:shore(pass.side),.33,1.38,.192,.242);
   break;
  }
  case 'back':
   if(!here.dodge&&pass.back<1)tap(s,'stave',here,.254,1.03-.31*pass.back,.155);
   break;
  case 'half':{
   const opposite=shore((pass.halfSide||pass.side)===1?2:1);
   tap(s,'hatch',here,.58,1.29,.211);
   tap(s,'breach',opposite,.49,1.09,.636,.087,.115);
   tap(s,'foot2',opposite,.32,1.25,.165,.284);
   break;
  }
  case 'open':{
   const size=breadth(pass);
   const strike=tap(s,'hatch',here,.765,.728-.115*size,.374+.053*size,0,.004);
   strike.filter='lowpass';strike.hz=2480-620*size;
   const wall=shore((pass.halfSide||pass.side)===1?2:1);
   strike.cliff={at:s.now,x:wall.x-offset,size,wait:.211+.068*size};
   // Keep the ledge separate from the answering wall. The flight sampler
   // resolves its own perch even in a replay with no render frames.
   if(pass.sides===3&&pass.openAt>=0){
    const {i,j,x,z,h,ux,uz,openAt}=pass;
    strike.cliff.flight={i,j,x,z,h,ux,uz,openAt,sides:3,halfAt:openAt,progress:0,back:0};
   }
   const wash=tap(s,'swell',ridge,.208,.961,1.04,0,.25);
   wash.filter='lowpass';wash.hz=1430;
   break;
  }
  case 'cross':{
   const size=breadth(pass);
   const paw=tap(s,'foot3',shore(pass.crossSide===1?2:1),.432,pass.borrowed?1.39:1.22,.212);
   // The next planted paw can still be in the water. On the longer
   // crossing let its splash break before the reply from the entry wall.
   paw.cliff={at:s.now,x:shore(pass.crossSide).x-offset,size,wait:.149+.102*size};
   break;
  }
 }
}

// Ting3, ticks from the opening. The wrists come down together at 88
// and 284 but straddle 185 on the bank. The tips of the ten primaries
// follow at 93 and 190. Leave the distant third stroke and glide clean.
const flightCues=[
 {peak:88,sample:'dash',pitch:.495,vol:.293,rise:.126,tail:.406,release:.231,hz:1840},
 {peak:93,sample:'breach',pitch:.655,vol:.222,rise:.067,tail:.301,release:.213,hz:720},
 {peak:185,sample:'air2',pitch:.474,vol:.401,rise:.105,tail:.369,release:.218,hz:1430},
 {peak:190,sample:'breach',pitch:.761,vol:.19,rise:.083,tail:.286,release:.19,hz:1025},
 {peak:284,sample:'air0',pitch:.547,vol:.351,rise:.095,tail:.325,release:.204,hz:890}
];
function wingbeat(s,sheet,h,q){
 const {peak,sample,pitch,vol,rise,tail,release,hz}=flightCues[q.stroke];
 const until=peak/120-(s.now-q.at),late=rise-until;
 if(late< -1e-8)return;
 q.stroke++;
 // At low frame rates keep the main beat, but don't stack a delayed
 // feather rustle onto it if the mixer wakes twice in the same frame.
 if(late>.066&&flightCues[q.stroke]?.sample==='breach')q.stroke++;
 if(q.stroke===flightCues.length||late>.14)h.reflection=null;
 if(late>.14)return;
 const b=ternFlight(q.flight,sheet,s.now);
 if(!b.visible)return;
 const dx=b.x-sheet.i*scrollSize+319-s.p.x,dz=b.z-sheet.j*scrollSize-137-s.p.y;
 const distance=Math.hypot(dx,dz,b.y-(s.p.floor||0)-1);
 const gain=Math.min(1,14/(distance+5));
 const pan=Math.max(-.65,Math.min(.65,dx/(7+.54*distance)));
 const air=sample==='breach';
 // A mixer frame may land partway into the attack. Keep the peak on
 // the joint, with a short ramp even when a frame was missed.
 return {clip:air?'heronPrimaries':'heronDownstroke',sample,pitch,pan,delay:0,vol:vol*gain,
   filter:air?'highpass':'lowpass',hz,rise:Math.max(.028,until),tail,release};
}

// Do not queue a delayed Web Audio source. A fold, pause or question
// between the two walls must leave no answering knock on the next page.
export function passReflection(s,sheet,h,events,silent){
 // Don't superimpose the idle lamp accent or repeat a half-fold answer
 // after the player has already lifted the lamp for this exchange.
 if(events.some(n=>n.clip==='heron-crock')){
   h.occupied=s.now+1.56;
   h.reflection=null;
 }
 if(events.some(n=>n.clip==='heron-pad'))h.occupied=s.now+.72;
 const first=events.find(n=>n.cliff);
 if(first){
   const gate=first.sample==='hatch';
   h.occupied=s.now+(gate?1.28:.69);
   h.reflection={...first.cliff,gate,sheet,pitch:first.pitch};
 }
 if(!h.reflection)return;
 const q=h.reflection,age=s.now-q.at-q.wait;
 if(silent||s.panel||s.fight||!sheet||sheet!==q.sheet||s.now<q.at||
    events.some(n=>n.clip==='plume'&&n.pitch===1.16)){
   h.reflection=null;
   return;
 }
 if(q.stroke!==undefined)return wingbeat(s,sheet,h,q);
 if(age<0)return;
 if(q.flight&&age<=.14)q.stroke=0;
 else h.reflection=null;
 if(age>.085)return;
 const dx=319+(q.x-sheet.i*scrollSize)-s.p.x;
 const pan=Math.max(-.67,Math.min(.67,dx/8));
 const tail=q.gate?Math.min(.213,.469-q.wait-age):.172;
 return {clip:'cliffReturn',sample:q.gate?'hatch':'foot3',pan,delay:0,pitch:q.pitch*(.91-.053*q.size),
   vol:q.gate?.164:.092,tail,filter:'lowpass',hz:(q.gate?1560:1170)-310*q.size,
   rise:q.gate?.009:.026,release:Math.min(.119,tail-.014)};
}
