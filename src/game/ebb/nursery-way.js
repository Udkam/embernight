import {gradeProfile,surveyWay} from './graded-path.js';

export const seedReturn='PaperGoesHome',sunCopy='PaperInDawn',seedTerrace='PetalsToAurora',rainTerrace='DewfallToAurora',starSeedCourse='EpicycleToPetals';
// The first clear persists during an encore, a retreat and a retry. The
// workshop, paper delivery and the quiet reflection are all independent.
export const rootGate=1<<26;
export const rootReady=s=>s?.tide?.ledger?.undertowAurora==='won'&&
 s.tide.arc?.cleared?.includes('undertowAurora')===true;

// Both ends are part-way down existing roads. A second Petals–Dewfall
// creek would incorrectly route the two room centres over open water.
export function rootSpan(high,low){
 const points=[[245.95,-128.38],[247.17,-126.04],[249.28,-124.03],
   [252.17,-122.84],[255.04,-122.02],[257.48,-120.58],[260.13,-119.04],[263.43,-118.35]];
 const width=2.78;
 const nursery=surveyWay({kind:'nursery root',rise:[
   [0,1.19,.38],[3,1.17,.17],[5.85,1.06,0],[8.81,.73,.12],
   [11.16,.41,.04],[14.04,.02,.18],[16.76,-.48,.06],[19.13,-.716,.21],[22,-.713,.35]
 ]},points,width);
 nursery.seams=[high.nursery,low.nursery];
 // The atlas draws thin lines. Extend them to both existing centrelines
 // across each already walkable shoulder, without widening the root.
 const turn=way=>{
  const [x,y]=way.points[1];
  return [x,y,gradeProfile(way.nursery,x,y).floor,width*.5];
 };
 const branch=[turn(high),...nursery.points,turn(low)];
 return {slug:'NurseryRoot',street:high.street,end:low.street,gate:rootGate,points,width,nursery,branch};
}
// Record options do not change. The original centre and endpoint coordinates
// stay, so a pre-height footmark remains on the lane that earned it. Broad
// turn-ins make room to pause beside either built sill off the main line.
export function nurseryWay(slug,points,width){
 const rise=slug===seedReturn?[
  [0,0,0],[3.4,0,0],[5.8,-.335,.48],[8.2,-.74,.86],
  [10.24,-.736,1.39],[12.94,-.68,1.10],[14.24,-.25,1.09],[16.32,0,.88],[18.23,0,.52],[22,0,0]
 ]:slug===sunCopy?[
  [0,0,0],[4.0,0,0],[4.91,.23,.49],[5.72,.455,.65],
  [6.28,.218,.64],[6.89,0,.44],[8.73,0,0],[13,0,0]
 ]:slug===seedTerrace?[
  [0,0,0],[3.65,0,.27],[5.8,.32,.59],[9.25,.89,1.04],[12.28,1.17,2.16],
  [15.40,1.20,3.31],[17.58,1.11,3.29],[20.92,.365,1.56],[23.18,0,.48],[29,0,0]
 ]:slug===starSeedCourse?[
  [0,0,0],[11.3,0,.39],[14.2,0,.52],[18.0,-.26,.91],[22.1,-.70,1.47],
  [26.4,-.77,1.53],[30.4,-.78,1.66],[35.3,-.74,1.58],[38.5,-.57,1.18],
  [42.3,-.09,.89],[46.9,.56,1.16],[50.7,.61,1.38],[54.1,.45,1.2],
  [57.9,.16,.74],[61.5,0,.57],[66.8,0,.2],[70,0,0],
 ]:slug===rainTerrace?[
  [0,0,0],[4.57,0,.22],[7.96,-.482,.73],[11.79,-.69,1.82],[14.47,-.735,2.78],
  [16.49,-.719,2.63],[19.73,-.288,1.53],[22.52,0,.48],[27,0,0]
 ]:null;
 return rise?surveyWay({kind:slug===seedReturn?'reed sill':slug===seedTerrace?'seed terrace':slug===rainTerrace?'rain terrace':slug===starSeedCourse?'star seed course':'sun terrace',rise},points,width):null;
}
