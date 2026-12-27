import {layFold} from './wick-pave.js';

// The fly bridge keeps its old profile. A separate apron descends round
// the end of the moon backdrop, then splits around the developing bath.
// The dry deck swallows the old circular floor, but stops short of the
// off-floor projector (469.39, -91.62) and of the shuttered north cut.
export const washCut=[
 [456.72,-79.61],[457.34,-80.56],[461.29,-82.891],[462.683,-83.244],
 [463.214,-82.911],[463.158,-81.946],[462.335,-81.13],[458.538,-78.8],
 [457.157,-78.813]
];
export const storeBank=[
 [458.19,-70.67],[458.16,-73.176],[456.632,-74.353],[454.33,-75.181],
 [453.113,-76.643],[452.747,-78.651],[452.975,-80.276],[454.027,-81.775],
 [457.19,-84.454],[461.34,-86.921],[463.188,-87.516],[465.74,-87.977],
 [467.696,-88.858],[468.876,-90.223],[470.126,-92.477],[472.539,-93.898],
 [474.275,-94.662],[477.691,-94.721],[479.83,-94.738],[480.519,-95.851],[482.437,-96.241],
 [485.735,-94.939],[487.384,-93.649],[488.467,-91.863],[489.392,-89.575],
 [490.607,-88.93],[491.769,-86.504],[491.479,-83.43],[490.214,-80.29],
 [486.955,-75.748],[483.593,-73.693],[479.477,-72.045],[475.775,-72.297],
 [472.923,-73.439],[470.807,-74.932],[469.82,-76.03],[468.102,-78.843],
 [465.559,-79.095],[463.322,-77.991],[461.298,-76.658],[460.426,-75.716],
 [459.863,-74.628],[459.934,-73.614],[461.353,-71.703],[461.571,-70.519]
];
const bottom=-.756;
const ramp=(x,y)=>(y+74.167)*.209;
const returnRamp=(x,y)=>(x-467.315)*.227;
export const washDepth=(y,x)=>Math.min(0,Math.max(bottom,ramp(x,y),returnRamp(x,y)));
const creases=[ramp,returnRamp,(x,y)=>ramp(x,y)-bottom,(x,y)=>returnRamp(x,y)-bottom,
 (x,y)=>ramp(x,y)-returnRamp(x,y)];
function pave(b,rows,faceBank){
 layFold(b,rows,faceBank,this,creases,'775446',.018);
}

export const warehouseYard={
 id:'film',rooms:['ReelFoyer'],retired:['ReelFoyer'],cuts:[storeBank],
 lots:[{home:'ReelFoyer',name:'回片廊',finish:'film',outline:storeBank,holes:[washCut],
  slope:washDepth,pave,sign:(x,y)=>x<461.7&&y> -72.103?'百偶戏楼':x<467.9?'显片池':'回片廊'}]
};
export const washEntry=[[457.545,-68.733],[459.163,-71.39],[458.937,-73.331],[458.219,-74.665]];
export const bathFront=[[458.793,-76.467],[460.744,-78.907],[463.414,-80.27]];
export const bathRear=[[455.869,-77.179],[455.029,-79.417],[456.664,-82.234],
 [460.314,-84.654],[462.877,-85.624],[464.747,-83.914]];
export const washExit=[[465.443,-81.987],[467.44,-82.479],[470.255,-83.104],[474.638,-84.183]];
