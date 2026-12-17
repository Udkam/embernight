import {surveyWay} from './graded-path.js';
export const reedReturn='ReedHeadgate',reedHeadGate=2097152;
export const reedGateReady=s=>s.tide?.arc?.workshops?.includes('Airlock')===true&&s.tide?.ledger?.undertowReedWeir==='won';
export const reedReturnWay=(slug,points,width)=>slug===reedReturn?surveyWay({kind:'reeded headgate',rise:[
 [0,0,0],[6.5,0,.19],[9.1,.318,.87],[12.8,.911,1.94],[16.42,1.139,2.62],
 [20.13,1.156,2.72],[23.84,1.01,2.28],[26.98,.73,1.22],[30.29,.414,.61],
 [34.15,0,-.23],[39.65,0,-.31],[49,0,0]
]},points,width):null;
