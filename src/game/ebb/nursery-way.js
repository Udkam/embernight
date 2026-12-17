import {surveyWay} from './graded-path.js';

export const seedReturn='PaperGoesHome',sunCopy='PaperInDawn';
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
 ]:null;
 return rise?surveyWay({kind:slug===seedReturn?'reed sill':'sun terrace',rise},points,width):null;
}