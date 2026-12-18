import {surveyWay} from './graded-path.js';
export const fireAwning='FiretrailToHourDrum',gongWagon='ClappersToLongWatch',processionWay='HourDrumToLongWatch',ticketQuay='EarlyMarket';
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
 return rise?surveyWay({kind:slug===fireAwning?'fire awning':slug===processionWay?'procession threshold':slug===ticketQuay?'ticket quay':'gong wagon',rise},points,width):null;
}