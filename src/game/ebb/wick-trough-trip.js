import {areas,inside} from '../land.js';
import {surveyFoot} from '../terrain.js';
import {gradeSupport} from '../tide/ground.js';
import {crossings,roadAllowed} from './delta.js';
import {rinseWay,rinseFeed,soakingLoft} from './wick-trough.js';
import {stagePath} from './stage-path.js';

const point=([x,y])=>({x,y});
const foot=rinseWay.slice(0,5).reverse();
const lower=rinseWay.slice(4).reverse();
const west=[[369.42,-19.39],[363.07,-19.34]];
const east=[[377.04,-21.731],[380.144,-19.07]];
const high=rinseWay.slice(4);
const branches={
 Wings:rinseWay.map(point),north:[...rinseFeed.slice(1).reverse(),...high].map(point),
 Wick:[...lower,...foot.slice(1),...west].map(point),
 Tint:[...lower,...foot.slice(1),...east].map(point),
};

export function rinseTrip(s,g){
 const {p,id}=s;
 if(!(p.openRoutes&soakingLoft.gate)||p.y> -16||p.y< -39||p.x<362||p.x>385||
    p.floor>.01||!roadAllowed(s,crossings.WingWashLane))return null;
 // A foot just on the dry sill may lose its old channel support one
 // step before the room changes. Continue through the end of the trough.
 const lane=crossings.WingWashLane,bed=gradeSupport(p,.02,p.floor);
 const on=bed?.way===lane;
 const lip=on&&id!=='Tint'&&p.floor===0&&inside(areas.Tint,p);
 // Arriving from the new loading steps, the old washing lane has three
 // possible banks. Its two-ended pilot cannot infer a side-stage entry.
 const third=on&&id==='Wick';
 const lot=surveyFoot(p,.035,p.floor);
 const apron=lot?.home==='Wick'&&(id==='Wings'&&p.y< -16.8||p.x>372.1&&p.y< -21.8);
 if(!lip&&!third&&!apron&&lot?.outline!==soakingLoft.outline)return null;
 if(!lip&&inside(areas[id],p,.394))return null;
 const direct=g.goal==='Judges'&&(g.to==='Wings'||p.y< -28)||g.goal==='Wings';
 const to=lip?'Tint':direct?'Wings':g.goal==='Tint'||g.goal==='Props'||g.goal==='Judges'?'Tint':
  g.goal==='Wick'?'Wick':g.to==='Wings'||g.to==='Tint'?g.to:'Wick';
 if(third){
  const points=lane.silk.points;
  const bank=to==='Tint'?points:to==='Wings'?points.slice().reverse():
   [...points.slice(5).reverse(),...rinseFeed.slice(1,-1).reverse(),...foot,...west];
  const line=bank.map(point);
  return stagePath(s,g,to,'soak/'+to,line.at(-1),line);
 }
 const channel=to==='Tint'&&(lip||p.x>374.27&&p.y< -30.35);
 const branch=channel?'dye':to==='Wings'&&p.x>374.27&&p.y< -30.35?'north':to;
 const line=channel?[...rinseFeed,...crossings.WingWashLane.silk.points.slice(6)].map(point):branches[branch];
 return stagePath(s,g,to,'rinse/'+branch,line.at(-1),line);
}
