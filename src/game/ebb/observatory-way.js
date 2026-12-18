import {surveyWay} from './graded-path.js';

export const lanternWay='UnlitConstellation',moonCrest='MoonpoolToArcade';
export function observatoryWay(slug,points,width){
 if(slug===moonCrest)return surveyWay({kind:'moon meridian',rise:[
  [0,0,0],[5.2,0,0],[6.9,.14,.30],[9.6,.78,.94],[11.7,1.04,1.65],
  [13.1,1.04,1.70],[15.4,.67,1.15],[17.1,.17,.58],[19,0,0],[24,0,0],
 ]},points,width);
 if(slug!==lanternWay)return null;
 return surveyWay({kind:'observatory',rise:[
  [0,0,0],[7.82,0,.10],[9.91,.36,.35],[12.91,1.17,.81],[15.34,1.56,1.11],
  [18.34,1.56,1.04],[20.51,1.21,.78],[23.77,.38,.42],[26.23,0,.21],[34,0,0],
 ]},points,width);
}
