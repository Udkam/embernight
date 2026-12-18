// The floating street is a single surveyed surface. Rotation and roof height
// come from this data, including for pointer input and danger projections.
export const mooringId='WharfTrestle',driftId='DriftDeck',turtleKey='undertow'+driftId;
export const mooringPos=[302,170],driftPos=[337,188];
export const crankLocal={x:3.19,y:-4.09};
// Below the house eave, still within reach of the original read spot.
export const driftNoteLocal={x:4.95,y:7.39};
export const driftGates={rig:32,lights:64,fast:128};
export const cables=[
  {x:-8.56,y:4.12,side:-1,name:'第一根 · 灯房'},
  {x:8.42,y:5.31,side:1,name:'第二根 · 米铺'},
  {x:-5.23,y:-7.57,side:-1,name:'第三根 · 纸窗'},
];
export const axle={x:6.84,y:-5.43};
export const roofs=[
  {x:-5.4,y:-.62,w:2.12,top:3.19,ramp:1.95,side:1.25,h:.873},
  {x:5.43,y:1.41,w:2.14,top:2.93,ramp:1.84,side:1.25,h:.873},
];
export const deckBoundary=[[-12.9,-5.5],[-10.6,-8.65],[-3.1,-11.25],[6.9,-10.55],[12.6,-5.86],
  [13.6,1.42],[10.78,8.77],[4.2,11.09],[-6.19,10.37],[-12.37,6.18]];
export const deckName='夜航浮坞';
const unit=x=>Math.max(0,Math.min(1,x));
export const roofSurvey=(r,x,y)=>r.h*Math.min(unit(1-Math.max(0,Math.abs(y-r.y)-r.top)/r.ramp),
  unit(1-Math.max(0,Math.abs(x-r.x)-r.w)/r.side));

export const roofLocal=(x,z)=>Math.max(...roofs.map(r=>roofSurvey(r,x,z)));
// Exact inverse of the visible Z-axis deck turn, up to convergence on the
// steepest authored eave. World X is not the local X of an inclined roof.
export function roofUnder(worldX,z,roll){
  const sec=Math.hypot(1,roll);
  let h=roofLocal(worldX*sec,z);
  for(let i=0;i<7;i++){
    const step=roofLocal(worldX*sec+roll*h,z);
    if(Math.abs(step-h)<1e-8)return step*sec;
    h=step;
  }
  return h*sec;
}
export const turtleLoad=x=>Math.tanh((x-driftPos[0])*.184)*.057;
export const unforcedRoll=(clock,weight=0)=>.069*Math.sin(clock*.94)+weight;
