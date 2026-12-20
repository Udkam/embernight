import {surveyFoot} from '../terrain.js';
import {areas,inside} from '../land.js';
import {gradeSupport} from '../tide/ground.js';
import {stagePath} from './stage-path.js';
import {steamGrade,steamWalk} from './prop-room-terrace.js';

// The player's remembered room can be Tint all the way to the low
// stage door. Select a reachable end of the physical loading court,
// then let the ordinary room guide take over as the player steps in.
const doors={
 east:{x:408.94,y:-12.74},north:{x:418.45,y:-17.03},
 west:{x:396.916,y:-15.22},high:{x:406.73,y:-42.721},low:{x:414.68,y:-41.282},
};
const course={
 high:[...steamWalk.slice(0,4),[398.927,-30.85],[401.716,-33.906]],
 low:[...steamWalk.slice(5).reverse(),...steamGrade.slice(1),[414.402,-31.214]],
 north:[...steamGrade,[415.36,-27.87],[416.08,-25.37],[417.04,-21.98]],
};
const tracks=Object.fromEntries(Object.entries(course).map(([id,v])=>
 [id,v.map(([x,y])=>({x,y})).concat(doors[id])]));

export function pressTrip(s,g){
 const p=s.p;
 if(p.x<395.7||p.x>419.6||p.y< -42.8||p.y> -6.14||
  !['Tint','Judges','Props'].includes(s.id)||inside(areas[s.id],p,.027))return null;
 const here=surveyFoot(p,.044,p.floor);
 if(here?.finish!=='press'){
  const low=gradeSupport(p,.035,p.floor)?.way?.slug==='JudgesToProps';
  const borrowed=s.id==='Tint'&&low||s.id==='Props'&&p.x<410&&p.y< -27;
  if(!borrowed)return null;
 }
 const to=['Judges','Tint','Props'].includes(g.goal)?g.goal:
  g.goal==='Apron'?(p.y< -23.4?'Judges':'Props'):
  ['Judges','Tint','Props'].includes(g.to)?g.to:'Tint';
 const chosen=to==='Judges'?(p.x>404&&(p.y> -30.92||p.x>=410)?'low':'high'):
  to==='Props'?(p.x>407&&p.y< -20?'north':'east'):'west';
 return stagePath(s,g,to,'fold/'+chosen,doors[chosen],tracks[chosen]);
}
