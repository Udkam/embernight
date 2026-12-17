import {mayflyRoom,lampRack,mayflyTurns} from './mayfly-plan.js';
import {turnToThree} from '../swordsman.js';

// Co-locate the story slip with the old reachable letter. None of the new
// elements move a landmark, reclaim floor from a bridge, or start a new quest.
export function mountMayfly(o,put,links,note,lamps){
  if(o.id!==mayflyRoom)return ()=>{};
  put('MayflyNetRack91',lampRack.x,lampRack.y,1,lampRack.yaw,-.087);
  const sills=mayflyTurns(links);
  for(const {p,a,art} of sills)put(art,p.x-o.x,p.y-o.y,1.32,turnToThree(a),.025);
  put('MayflyLampSlip91',note.x-o.x,note.y-o.y,.91,-.221,.029);
  // Lamps appear in their real stand. A small oscillation is the suspended
  // paper shell, not a warning, moving hazard or dynamic postprocess light.
  const wicks=Array.from({length:6},(_,i)=>lamps.getObjectByName('MayflyWick91_'+i));
  return (s,t,frame)=>{
    for(const [i,wick] of wicks.entries())wick.rotation.z=frame.reduced?0:
      Math.sin(t*(.868+i*.027)+i*.621)*(.061+(i%3)*.017);
  };
}
