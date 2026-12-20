import {airStart,airGoal,airStops,airPull,airCell,airDock,airSpacing,airlockRoom,airlockState,slideFloat,airMove,airPose} from './airlock-layout.js';

const {abs,min,max,sin,PI}=Math;
const socket=airCell(airGoal);
const cardinal=['北','东','南','西'];
const smooth=t=>{const f=min(1,max(0,t));return f*f*(3-2*f);};
export const guideLip=4.25;
// Trace one stroke only. A projecting fairlead on a rib turns the line
// over the rib that stops the box; the box itself cannot follow the rope.
export function haulLine(slot,k){
 const [dx,dz]=airPull[k],to=slideFloat(slot,k);
 const end=airCell(to),at=airCell(slot);
 const rib=airStops.indexOf(to+dx+4*dz);
 // A one-step east/west neighbour on the next row is not a stopper.
 const contact=rib>=0&&Math.abs(end.x+dx*airSpacing)<guideLip?airStops[rib]:null;
 const carriage=[dx?dx*guideLip:at.x,dz?dz*guideLip:at.y];
 return {from:slot,to,k,dx,dz,rib:contact,blocked:to===slot,seals:to===airGoal,
  socket:[end.x+dx*.957,end.y+dz*.957],
  carriage,bend:[dx*guideLip,dz*guideLip],handle:[dx*airDock,dz*airDock]};
}

export function haulAdvice(slot,k,steps,b){
 const q=haulLine(slot,k);
 if(!q.blocked&&(steps<6||steps%3!==0))return b.objective(q.to);
 return stopNotice(q,k,q.blocked);
}
function stopNotice(q,k,blocked){
 const end=q.rib!=null?cardinal[k]+'边有舱肋':('已抵'+cardinal[k]+'舱壁');
 const free=airPull.map((_,i)=>slideFloat(q.to,i)===q.to?null:cardinal[i]+'索').filter(Boolean);
 const next=free.length===1?'换'+free[0]+'。':'还可牵'+free.join('、')+'。';
 return (blocked?'没有变化。':'')+end+'，'+next;
}

// Clear only this workshop's own prompt on closure. A late failed tug
// can otherwise survive through the reply despite the sealed joint.
export function ownsHaulNotice(msg,slot,b){
 if(!msg)return false;
 if([b.objective(slot),b.advice,'没有变化。'+b.advice,'机关已复位。'+b.advice].includes(msg))return true;
 return airPull.some((_,k)=>{
  const q=haulLine(slot,k);
  return q.blocked&&(msg===stopNotice(q,k,true)||msg===stopNotice(q,k,false));
 });
}

// The saved integer is authoritative. Presentation keeps no pending
// decision. A second tug at the same stop can overlap the first stroke
// but cannot cut the moving float across its last few metres.
function haulMove(last,state,time,previous,near){
 let move=airMove(last,state,time,previous);
 if(move!==previous&&move?.type==='strain'){
  move.pull=near;
  if(previous?.type==='slide'&&time<previous.at+previous.duration)
   move={...previous,again:true};
 }
 if(move?.again&&time>=move.at+move.duration){
  move={type:'strain',pull:move.pull,from:state.slot,to:state.slot,at:move.at+move.duration,duration:.22};
 }
 return move;
}
function haulPose(state,move,time,near,reduced=false){
 const pose=airPose(state,move,time,reduced);
 const live=move&&!pose.settled?move:null;
 const pulling=live?.type==='slide',strain=live?.type==='strain',reset=live?.type==='reset';
 const k=state.sealed&&!live?-1:live?live.pull:near;
 const line=k>=0?haulLine(live?live.from:state.slot,k):null;
 const t=live?min(1,max(0,(time-live.at)/live.duration)):1;
 const strainBeat=strain?sin(t*PI):0;
 const strike=!!pulling&&t>.56?sin(PI*(t-.56)/.44):0;
 const push=live?max(strainBeat,Number(strike)):0;
 const y=reset?pose.lift*3.38:pose.lift;
 const length=pulling?abs(airCell(live.from).x-pose.x)+abs(airCell(live.from).y-pose.y):0;
 const tension=pulling?.818+.154*sin(t*PI):strain?.43+.566*strainBeat:line?.306:0;
 const clamp=state.sealed?pulling?smooth((t-.598)/.396):1:0;
 const sealed=state.sealed&&pose.settled;
 // The joint bed is pushed under the water by the hull. Only the
 // western approaches can stop here; a through stroke in the same
 // column must clear both the bed and its side catches.
 const xGap=abs(pose.x-socket.x),zGap=abs(pose.y-socket.y);
 const bed=smooth((airSpacing-max(xGap,zGap))/.184);
 const column=airGoal%4;
 const crossing=!state.sealed&&(state.slot%4===column||live?.from%4===column);
 const recess=crossing?smooth((3.12-zGap)/1.08)*smooth((1.68-xGap)/.69):0;
 return {...pose,lift:y,clamp,bed,recess,line,reset,push,strain:strainBeat,tension,sealed,dx:line?.dx||0,dz:line?.dz||0,
  showsReset:!state.sealed&&(reset||state.steps>0||state.slot!==airStart),
  direction:pulling?Math.sign(line.dx||line.dz):0,length};
}

// A render can miss many simulation ticks in a row. Keep the original
// event time outside the journal, and let the pool, hinges and ropes
// sample the same motion. A restored state has no stale visual history.
const motions=new WeakMap();
export function recordHaul(s,slot,steps,k){
 const to=k<0?airStart:slideFloat(slot,k);
 const next={slot:to,steps:k<0?0:steps+1,sealed:to===airGoal};
 const move=haulMove({slot,steps,sealed:false},next,s.now,motions.get(s),k);
 if(move)motions.set(s,move);
}
export function airTravel(s,reduced=false,near=-2){
 const state=airlockState(s);
 if(!state)return null;
 const recent=s.id===airlockRoom?motions.get(s):null;
 const move=recent?.to===state.slot&&s.now>=recent.at
   ?haulMove(state,state,s.now,recent,near):null;
 return haulPose(state,move,s.now,near,reduced);
}
