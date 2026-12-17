import {surveyWay} from './graded-path.js';

export const silverRoad='DoubledSilver',silverGate=524288;
export const silverReady=s=>s.tide?.arc?.workshops?.includes('Lightwell')===true&&s.tide?.ledger?.undertowManyfaces==='won';
export const silverCrossing=Object.freeze({x:472.56,y:-2.08});
export function silverWay(slug,points,width){
 if(slug!==silverRoad)return null;
 return surveyWay({kind:'doubled silver',rise:[
  [0,0,0],[4.66,0,.083],[8.52,.581,.397],[14.33,1.83,.613],
  [18.97,2.611,.741],[21.72,2.624,.978],[23.34,2.664,.823],
  [27.49,.613,.468],[28.78,0,.104],[36,0,0]
 ]},points,width);
}