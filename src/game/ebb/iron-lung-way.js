// An inspection channel connects the repaired float to the lung. The north
// service walk reaches the wheel from above; it is an exposed working slope,
// not a second copy of the channel. Old planar routes are reference axes.
import {surveyWay} from './graded-path.js';
export const lungTrench='AirlockToBronchus',gillService='GillsToBronchus',ribHaul='MuzzleToKeelbone';
export const axleRim='AxleLanding';
export const axleBends=[[348.95,178.85],[358.3,176.7],[367.2,171.75],[371.7,164.05],[373.88,155.52]];
export const formerAxle=Object.freeze([[342.251,182.505],[355.237,162.382],[374.749,148.495]]);
export const lungRooms=Object.freeze(['Airlock','Bronchus','Gills','Muzzle','Keelbone','DriftDeck','Simmer']);
const map={
 [axleRim]:{kind:'axle tidal rim',rise:[[0,0,0],[6.7,0,0],[10.08,-.67,.36],[15.7,-.67,.49],
   [22.8,-.67,.49],[31.8,-.39,.28],[37.4,.59,.53],[38.5,.59,.42],[42.1,0,.10],[45,0,0],[56,0,0]]},
 [ribHaul]:{kind:'rib hauling sill',rise:[
  [0,0,0],[6.76,0,0],[7.62,0,.32],[8.62,.17,.80],[10.42,.66,1.58],
  [11.94,.68,1.63],[13.40,.36,1.26],[14.95,.06,.38],[16.09,0,0],[22.6,0,0]]},
 [lungTrench]:{kind:'iron air duct',rise:[
  [0,0,0],[6.26,0,0],[9.23,-.42,.52],[12.33,-.64,1.98],
  [15.69,-.64,2.1],[17.02,-.43,1.41],[18.61,0,.08],[25.5,0,0]]},
 [gillService]:{kind:'gill wheel carrier',rise:[
  [0,0,0],[4.8,0,0],[7.38,.64,.51],[9.21,1.22,1.46],
  [11.61,1.22,1.57],[13.62,.66,1.03],[15.83,0,.07],[16.1,0,0],[21,0,0]]}
};
export const lungWay=(slug,points,width)=>map[slug]?surveyWay(map[slug],points,width):null;
export const lungRimHeight=floor=>.72*Math.min(1,Math.abs(floor)*2.67);
