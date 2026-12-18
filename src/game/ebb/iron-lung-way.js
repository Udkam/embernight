// An inspection channel connects the repaired float to the lung. The north
// service walk reaches the wheel from above; it is an exposed working slope,
// not a second copy of the channel. Old planar routes are reference axes.
import {surveyWay} from './graded-path.js';
export const lungTrench='AirlockToBronchus',gillService='GillsToBronchus';
export const lungRooms=Object.freeze(['Airlock','Bronchus','Gills']);
const map={
 [lungTrench]:{kind:'iron air duct',rise:[
  [0,0,0],[6.26,0,0],[9.23,-.42,.52],[12.33,-.64,1.98],
  [15.69,-.64,2.1],[17.02,-.43,1.41],[18.61,0,.08],[25.5,0,0]]},
 [gillService]:{kind:'gill wheel carrier',rise:[
  [0,0,0],[4.8,0,0],[7.38,.64,.51],[9.21,1.22,1.46],
  [11.61,1.22,1.57],[13.62,.66,1.03],[15.83,0,.07],[16.1,0,0],[21,0,0]]}
};
export const lungWay=(slug,points,width)=>map[slug]?surveyWay(map[slug],points,width):null;
