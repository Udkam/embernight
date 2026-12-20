import {netOpen} from './mayfly-net.js';
import {mayflyRoom} from './mayfly-plan.js';
const {sin,cos,max,min,PI}=Math;
const clamp=u=>max(0,min(1,u));
const smooth=t=>t*t*(3-2*t);
export const caught=(s)=>!!s.tide?.arc?.readings?.includes(mayflyRoom);

// Only a live change in this room sets the departure in motion. A save
// already holding the slip, a retry and a rewind show the settled bank.
export function readLanterns(){
 let run=null,stamp=-1,start=-1,had=false;
 return (s,reduced=false)=>{
  const read=caught(s),open=netOpen(s),here=s.id===mayflyRoom&&!s.fight&&!s.cut&&!s.death;
  if(!here||s!==run||s.now<stamp||!read||reduced)start=-1;
  else if(!had)start=s.now;
  run=here?s:null;had=read;stamp=s.now;
  const elapsed=start<0?2:max(0,s.now-start);
  const flip=read?smooth(clamp(elapsed/.294)):0;
  const lights=Array.from({length:6},(_,i)=>{
   const t=read?clamp((elapsed-.088*i)/.687):0;
   const run=i===5?0:smooth(t);
   return {flow:run,pulse:t===1?0:sin(PI*t)**2,anchor:i===5};
  });
  return {open,read,flip,lights,awake:open?smooth(clamp((elapsed-.311)/.747)):0};
 };
}

// The last light stays at the landing. Only reflected light reaches the
// raised return bank and only if both fights and the receipt are real.
export const channel={left:-5.43,length:12.54,z:6.219,lift:.673,angle:PI*1.973,grade:1.031};
export const washLine=t=>[channel.left+t*channel.length,channel.z+channel.lift*sin(channel.angle*t)+channel.grade*t];
export function flightOnWater(i,light,open){
 if(light.anchor)return [-4.801,5.932];
 const t=.022*i+(open?(.943-.157*i):.038)*light.flow;
 const [x,z]=washLine(t);
 return [x,z+.103*cos(i*3.04)];
}
