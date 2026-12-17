import {surveyWay} from './graded-path.js';
export const measureReturn='ProofCounterReturn',measureGate=1048576;
export const measureReady=s=>s.tide?.ledger?.undertowDebtStall==='won'&&s.tide?.ledger?.undertowMeasureHall==='won';
export const measurePass=(slug,points,width)=>slug===measureReturn?surveyWay({kind:'covered proof return',rise:[
 [0,0,0],[8.53,0,.19],[10.85,-.398,.83],[12.64,-.668,1.36],
 [14.53,-.687,1.73],[17.35,-.573,1.35],[20.61,-.278,.89],[23.52,0,.37],[29,0,0]
]},points,width):null;
