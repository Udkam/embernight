import {kilnDraftGate,kilnLoadYard} from './kiln-spine.js';

// Absolute metres. The paired vats are cut out of the high yard first.
// The tread between them then slopes down to the wet clay and back up.
// Its two ends overlap the dry bank, but the sides are both real water.
const rooms=['Silt','Spin','Biscuit','Flue','Shardgate','Vitrify'];
const lanes=['SiltToSpin','SiltToBiscuit','SpinToBiscuit','SpinToFlue',
 'BiscuitToShardgate','ShardgateToVitrify'];
const left=[[369.9,22.38],[368.27,22.38],[366.92,23.98],[364.8,26.72],
 [364.26,28.56],[364.76,30.98],[366.54,33.8],[369.53,33.8]];
const right=[[376.25,21.66],[378.89,21.66],[380.49,23.32],[381.63,25.85],
 [381.63,29.53],[380.09,32.98],[378,33.64],[375.02,33.64]];
const westToe=[[370.6,23.39],[371.75,25.06],[371.43,27.47],[369.77,29.95],[369.38,32.14]];
const eastToe=[[376.25,23.31],[375.34,25],[375.5,27.7],[374.36,29.2],[374.02,31.9]];
const cut=[[369.9,19.96],[376.25,19.96],...right,[375.02,35.6],[369.53,35.6],...left.toReversed()];
export const settlingVats=[[...left,...westToe.toReversed()],[...right,...eastToe.toReversed()]];
export const slipDepth=y=>-Math.max(0,Math.min(.718,(y-20.09)*.178,(35.45-y)*.173));
export const clayTread=[[369.9,18.31],[376.25,18.31],right[0],...eastToe,right.at(-1),
 [375.02,37.26],[369.53,37.26],left.at(-1),...westToe.toReversed(),left[0]];
// The mouth of the mixer faces the low toe prints. There is room to
// walk behind its turned ear and back to either dry pressing lane.
export const clayMixer=[[366.31,9.21],[368.73,7.14],[372.95,6.78],[376.67,7.49],
 [378.39,9.18],[378.39,11.35],[377.12,12.42],[374.92,12.42],[374.12,10.89],
 [370.58,10.89],[369.84,12.42],[367.74,12.42],[366.31,11.07]];
// The throat of the ascending kiln lies behind the ox. The battle court
// still owns all three furnace mouths, including the northernmost seam.
export const kilnBack=[[407.08,17.08],[411.64,13.71],[418.66,11.99],[425.8,13.46],
 [430.36,16.8],[430.36,20.06],[427.43,22.15],[424.2,22.15],[422.83,20.09],
 [419.44,20.09],[417.89,22.18],[411.04,22.18],[407.08,20.43]];
// The press and the firing house share a single continuous patch of
// earth. Their notches face south. Use the same side of the wall for
// both the local name and the route drawn on top of the clay.
export const underPress=p=>p.y>10.88&&p.x>=366.31&&p.x<=378.39;
export const atFire=p=>p.y>20.08&&p.x>=407.08&&p.x<=430.36;
function slipSign(x,y){
 if(x>404.84&&y<24.86)return atFire({x,y})?'牛尾炉口':'窑背';
 if(x>362&&x<382&&y<13.73)return underPress({x,y})?'磨盘下':'磨盘后巷';
 if(x>363&&x<382.8&&y>21.35&&y<34.38)return '沉浆池';
 return '淘泥大院';
}
const slip={
 name:'淘泥大院',sign:slipSign,home:'Silt',finish:'terracotta',floor:0,
 outline:[[346.76,15.54],[353.1,10.07],[358.57,6.13],[364.15,5.26],[370.46,3.77],
  [376.91,3.77],[381.18,5.15],[383.57,8.59],[386.34,12.49],[398.66,12.49],
  [400.47,8.03],[404.93,9.01],[410.34,11.21],[418.83,10.52],[427,11.49],
  [432.49,15.64],[434.42,20.12],[434.42,29.15],[428.08,31.51],[411.49,34.84],
  [404.84,35.37],[396.59,34.35],[392.08,34.35],[390.59,35.48],[388.12,37.21],
  [384.06,42.19],[378.87,47.02],[362.5,50.82],[356.12,46.44],[354.72,42.74],
  [354.72,39.27],[352.09,37.7],[350.9,34.92],[347.97,32.36],[346.76,28.99]],
 holes:[cut],blocks:[clayMixer,kilnBack],
};
const tread={name:'捏泥脊',home:'Biscuit',finish:'terracotta',floor:0,
 outline:clayTread,slope:slipDepth,holes:[],blocks:[]};

// A single curved unloading shore sweeps around the cold branch.
// Leave the whole vaulted road, pressure gate, high kiln crown and
// the two grades to the tea moorings outside the expanded footing.
// The brick rake continues from the last two known rail levels. At
// the seam the old surveyed kiln still owns the contact. The narrow
// apron matches that crossfall to within the existing save tolerance.
const [a,b]=kilnLoadYard.slice(-2),u=b.x-a.x,v=b.y-a.y;
const rake=(x,y)=>a.h+(b.h-a.h)*Math.min(1,((x-a.x)*u+(y-a.y)*v)/(u*u+v*v));
export function coolingRise(y,x){
 if(y<=49.2)return rake(x,y);
 const t=Math.min(1,(y-49.2)/2.58);
 return ((1-t)*rake(x,49.2)-t*.658)*Math.min(1,Math.max(0,(60.81-y)/5.28));
}
export const coolingCut=[[394.43,47.05],[396.14,47.05],[396.14,49.28],[397.36,53.55],
 [399.07,56.94],[401.41,57.78],[402.1,59.35],[401.08,61.12],
 [397.32,61.12],[394.47,60.13],[393.38,56.96],[393.38,53.53],[394.43,49.28]];
const rakeOut={name:'退火坡',home:'Shardgate',gate:kilnDraftGate,finish:'terracotta',floor:0,
 slope:coolingRise,holes:[],blocks:[],
 outline:[...coolingCut.slice(0,8),[401.08,62.84],[397.32,62.84],...coolingCut.slice(8)]};
export const joinersRecess=[[413.94,66.38],[417.66,64.34],[423.28,64.34],
 [423.28,66.82],[421.89,68.56],[417.97,68.56],[413.94,67.92]];
const apron={
 name:'出窑汀',home:'Shardgate',finish:'terracotta',floor:0,
 outline:[[370.36,50.05],[380.28,49.42],[384.39,52.48],[390.14,53.61],
  ...coolingCut.slice(3,12).toReversed(),[403.53,54.96],[409.09,58.38],[414.48,60.65],[418.28,60.65],
  [423.97,61.14],[427.96,63.44],[435.84,68.23],[442.22,76.12],[439.1,82.98],
  [431.48,82.98],[428.89,81.68],[426.53,81.94],[423.03,84.51],[418.09,85.61],
  [410.84,85.61],[401.01,83.92],[392.36,84.22],[386.31,79.32],[381.45,74.05],
  [378.65,68.66],[375.37,65.96],[370.36,62.22]],
 holes:[],blocks:[joinersRecess],
};
const lots=[slip,tread,apron,rakeOut];
export const porcelainYard={id:'porcelain',rooms,retired:rooms,lanes,lots,cuts:lots.map(q=>q.outline)};
