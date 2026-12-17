import {surveyWay} from './graded-path.js';

export const clockBackchannel='ClockBackchannel',clockBackGate=4194304;
export const clockBackReady=s=>s.tide?.arc?.secrets?.includes('cog')===true&&
 s.tide.ledger?.undertowPendula==='won'&&s.tide.ledger?.undertowClappers==='won';

export const clockBackWay=(slug,points,width)=>slug===clockBackchannel?surveyWay({
 kind:'clock runner sluice',rise:[
  [0,0,0],[4.75,0,.04],[6.47,-.52,.36],[7.96,-.81,.69],
  [9.22,-.81,.83],[10.4,-.39,.41],[11.55,0,.04],[20,0,0]
 ]
},points,width):null;

// Screens sit on the water side of each old rim, so an old save on either court cannot load inside a new obstacle.
export const clockBanks=Object.freeze({
 Pendula:{x:219.24,y:26.90,heading:-.052,off:-.25},
 Clappers:{x:222.48,y:20.77,heading:-.126,off:.27},
});
