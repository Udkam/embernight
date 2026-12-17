import {surveyWay} from './graded-path.js';

export const netWalk='ThreadedLanterns',netGate=262144;
export const netBends=[[240.42,-66.20],[241.52,-72.23],[237.91,-77.43]];
export const netOpen=s=>s.tide?.ledger?.undertowArcade==='won'&&s.tide.ledger.undertowMayfly==='won'&&
 !!s.tide?.arc?.readings?.includes('Mayfly');
export function netRise(slug,points,width){
 if(slug!==netWalk)return null;
 return surveyWay({kind:'lanternNet',rise:[
  [0,0,0],[4.65,0,.28],[7.18,.27,.71],[10.83,.83,1.09],[13.89,.87,1.33],
  [17.38,.60,1.04],[20.42,.22,.51],[23.21,0,.16],[40,0,0],
 ]},points,width);
}
