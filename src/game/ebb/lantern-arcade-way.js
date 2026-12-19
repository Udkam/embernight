import {surveyWay} from './graded-path.js';
export const fireAwning='FiretrailToHourDrum',gongWagon='ClappersToLongWatch',processionWay='HourDrumToLongWatch',ticketQuay='EarlyMarket';

// Two separate waterfronts. Join neither their endpoints nor their height
// samples across open water. Both mouths reach inside their own court.
export const unloadFork={points:[
  [188.22,21.48,0,1.8],[188.67,18.42,0,1.74],
  [188.91,16.84,-.16,1.55],[188.74,14.1,-.58,1.57],
  [188.16,11.77,-.63,2.15],[187.64,9.62,-.63,1.83],
  // Finish the rise before the planks enter the corner of the level quay.
  [186.34,7.41,-.34,1.46],[184.52,5.73,0,1.53],
  [182.48,4.91,0,1.76],[179.09,4.41,0,1.98]
 ]};
function unloadBank(main){
 const {points}=unloadFork;
 const edge=(axis,fn,sign)=>fn(...points.map(p=>p[axis]+sign*p[3]));
 const bounds=[edge(0,Math.min,-1),edge(0,Math.max,1),edge(1,Math.min,-1),edge(1,Math.max,1)];
 return {...main,unload:{points,bounds},bounds:bounds.map((n,k)=>k%2?Math.max(n,main.bounds[k]):Math.min(n,main.bounds[k]))};
}
export function arcadeWay(slug,points,width){
 const rise=slug===fireAwning?[
  [0,0,0],[4.12,0,.1],[6.21,.345,.76],[8.68,.95,1.42],[10.26,1.085,2.24],
  [11.89,.985,2.14],[13.93,.371,1.25],[15.63,0,.31],[19,0,0]
 ]:slug===gongWagon?[
  [0,0,0],[5.11,0,.22],[8.13,-.47,.80],[11.44,-.68,1.51],[14.67,-.749,2.46],
  [16.95,-.677,2.52],[19.5,-.276,1.07],[21.34,0,.37],[29,0,0]
 ]:slug===ticketQuay?[
  // The old paid return lane meets this causeway around y=60. Keep the
  // last part level and at its original width, including that junction.
  [0,0,0],[3.8,0,0],[5.18,.08,.20],[7.72,.52,.90],[9.46,.84,1.53],
  [11.21,.86,1.53],[12.78,.47,.90],[14.91,0,0],[45,0,0]
 ]:slug===processionWay?[
  [0,0,0],[1.25,0,.19],[2.64,0,.79],[4.10,0,1.35],[5.86,0,1.55],[7.71,0,1.51],[9.26,0,1.10],[11.03,0,.38],[12.64,0,0]
 ]:null;
 if(!rise)return null;
 const bed=surveyWay({kind:slug===fireAwning?'fire awning':slug===processionWay?'procession threshold':slug===ticketQuay?'ticket quay':'gong wagon',rise},points,width);
 return slug===fireAwning?unloadBank(bed):bed;
}
