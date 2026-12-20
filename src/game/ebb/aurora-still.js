import {finished} from './delta.js';
import {orchardRoom} from './aurora-bloom.js';

const ease=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};

// The seven seeds belong to a moment of still water, not to the save.
// Re-entering, rewinding or opening a book can never mature an offscreen
// reflection. The existing victory is the only lasting permission.
export function pondStillness(){
 let owner,then,x,z,here,won,battle,paused,last,quiet=0,ripple=1,scattered=0,clock=0;
 return (s,reduced=false)=>{
  const place=s.id===orchardRoom&&!s.cut&&!s.death&&!s.ending,live=place&&!s.panel;
  const victor=finished(s,orchardRoom),fighting=place&&!!s.fight;
  const reset=s!==owner||s.now<then||!here||!place;
  const change=won!==victor||battle!==fighting;
  if(place&&s.panel&&!reset&&!change&&last.reduced===reduced){
   paused=true;then=s.now;return last;
  }
  const dt=reset||paused||!live?0:Math.max(0,s.now-then);
  const moving=live&&(!reset&&Math.hypot(s.p.x-x,s.p.y-z)>.003||s.p.speed>.26);
  const calm=live&&victor&&!fighting&&!moving;
  quiet=calm&&!reset&&!change?quiet+dt:0;
  if(reset){ripple=1;clock=0;scattered=fighting?1:0;}
  if(moving&&ripple>=1)ripple=0;
  else ripple=Math.min(1,ripple+dt/.83);
  const target=fighting?1:0;
  if(reduced)scattered=target;
  else scattered+=(target-scattered)*(1-Math.exp(-dt*(fighting?12.1:2.3)));
  if(!reduced&&live)clock+=dt;
  const gold=calm?(reduced?1:ease((quiet-6.91)/1.463)):0;
  const waking=live&&victor&&!fighting;
  const awake=waking?(reduced?1:.522+.478*ease(quiet/6.894)):0;
  owner=s;then=s.now;x=s.p.x;z=s.p.y;here=place;paused=!!s.panel;won=victor;battle=fighting;
  return last={gold,awake,quiet,fighting,scattered,reduced,clock:reduced?0:clock,
   wave:reduced?1:ripple,wet:live&&!reduced?1:0,won:victor};
 };
}
