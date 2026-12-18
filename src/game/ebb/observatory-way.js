import {ebbEstuarySurface} from './depth.js';
import {surveyWay} from './graded-path.js';

export const lanternWay='UnlitConstellation',moonCrest='MoonpoolToArcade',umbraCut='UmbraToArcade',turnQuay='UmbraToEpicycle';
export const eclipseSill='SightToUmbra';
export const umbraCutFloor=ebbEstuarySurface+.101;
export function observatoryWay(slug,points,width){
 if(slug===eclipseSill)return surveyWay({kind:'eclipse sill',rise:[
  [0,0,0],[3.31,0,.02],[4.84,0,.65],[5.74,0,1.18],[6.42,0,1.63],
  [7.17,0,1.58],[8.27,0,1.10],[9.69,0,.39],[11.28,0,0],[16,0,0],
 ]},points,width);
 if(slug===turnQuay)return surveyWay({kind:'orrery quay',rise:[
  [0,0,0],[6.15,0,.73],[7.7,0,1.0],[8.7,.17,1.16],[10.8,.57,1.41],[12.75,.95,1.57],
  [14.75,.97,1.59],[16.63,.62,1.37],[18.62,.19,1.02],[19.75,0,.85],[21.30,0,.66],[23.7,0,.38],[28.5,0,0],
 ]},points,width);
 if(slug===umbraCut)return surveyWay({kind:'eclipse cut',rise:[
  [0,0,0],[5.9,0,0],[8.5,-.38,.16],[11.7,-.93,.60],[13.45,umbraCutFloor,.83],
  [14.60,-.96,.72],[17.15,-.29,.48],[18.25,0,.12],[22.3,0,0],[26,0,0],
 ]},points,width);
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
