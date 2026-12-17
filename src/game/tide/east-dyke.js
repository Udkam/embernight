import {clamp,mix} from '../land.js';
import {crank} from './script.js';
import {quays} from './paths.js';

const path=quays.Dyke.points;
export const eastDikeCrank=crank;
const mark=(a,b,u,offset)=>{
 const dx=b[0]-a[0],dy=b[1]-a[1],size=Math.hypot(dx,dy);
 return {x:mix(a[0],b[0],u)-dy*offset/size,y:mix(a[1],b[1],u)+dx*offset/size,
  angle:Math.atan2(dx,dy)};
};
// Follow the navigable dyke rather than the direct line through the two roofs.
export const eastDikeMarks=Object.freeze([
 mark(path[0],path[1],.356,-.75),mark(path[2],path[3],.227,-.68)
]);
const eased=k=>clamp(k)**2*(3-2*clamp(k));
export const eastDikeCoda=s=>!!s.p.sluice&&s.tide?.ledger?.hunt==='won';
export function eastDikePose(s,reduced=false){
 const t=s.tide;
 if(!s.run||!t?.history||!t.ledger.hunt)return null;
 if(s.fight?.key==='hunt')return null;
 const dry=!!s.p.sluice,act=t.chronicle?.act;
 // No new save clock. A witnessed win persists its old timestamp; already
 // finished routes and legacy manual releases use their true final state.
 const opened=act?.outcome==='opened'&&t.relayResult==='won';
 const age=dry&&opened?Math.max(0,s.now-act.at):Infinity;
 const f=dry?(reduced?1:eased((age-.16)/2.92)):0;
 return {dry,age,f,tally:dry&&(reduced||age>=.48)};
}
export const atEastDyke=s=>s.id==='Hunt'&&dist(s.p,eastDikeCrank)<26;
