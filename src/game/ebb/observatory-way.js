import {surveyWay} from './graded-path.js';

export const lanternWay='UnlitConstellation';
export function observatoryWay(slug,points,width){
 if(slug!==lanternWay)return null;
 return surveyWay({kind:'observatory',rise:[
  [0,0,0],[7.82,0,.10],[9.91,.36,.35],[12.91,1.17,.81],[15.34,1.56,1.11],
  [18.34,1.56,1.04],[20.51,1.21,.78],[23.77,.38,.42],[26.23,0,.21],[34,0,0],
 ]},points,width);
}
