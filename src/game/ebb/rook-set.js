import {rookRoom} from './rook-yard.js';
import {clamp} from '../land.js';

// The original great dial and four posts remain. The low repair ways make
// the outboard court legible without a second set of permanent warning lines.
export function layRookFloor(o,b){
 if(o.id!==rookRoom)return;
 const metal='57676b';
 // Separate panels around the dial so triangulation cannot span the
 // concave elbow and paint a diagonal across the original clockface.
 const panels=[
  [[-15.93,-7.92],[-13.75,-9.05],[-13.59,10.72],[-15.85,12.28]],
  [[-15.85,12.28],[-13.59,10.72],[-10.83,13.15],[-11.59,15.58]],
  [[-11.59,15.58],[-10.83,13.15],[8.26,13.78],[8.86,15.24]],
 ];
 for(const slab of panels)b.cap(slab,.031,metal,0,.956);
 const rail=(p,q)=>{
  b.line(p,q,.159,.035,'384b50',0);
  b.line(p,q,.037,.039,'8b9a8b',.011);
 };
 rail([-15.27,-8.03],[-15.03,11.48]);
 rail([-14.11,-8.47],[-14.27,11.47]);
 rail([-11.31,14.07],[8.58,14.62]);
 rail([-11.28,14.91],[8.53,15.29]);
 for(const yaw of [-.21,0,.23]){
  const g=[[-13.29+3*yaw,13.16-yaw],[-11.27+3*yaw,12.12-yaw]],length=.69;
  rail(g[0],[g[0][0]+length,g[0][1]-.35]);rail(g[1],[g[1][0]+length,g[1][1]-.35]);
 }
}
export function mountRook(o,put){
 if(o.id!==rookRoom)return ()=>{};
 // Set the winch outside the walk edge. It only shifts the real attached
 // lantern when the boss has queued a rail; it does not fake another hit.
 const p=put('TurtleCounterweight',-18.61,9.42,1.14,-.68,-.47);
 const knob=p.getObjectByName('TurtleCounterweightLid');
 return s=>{
  const z=s.id===rookRoom&&s.fight?.strokes?.find(z=>z.kind==='rail'&&!z.hit&&!z.cut&&z.t<z.wind);
  if(knob)knob.rotation.x=z?.wind?clamp(z.t/z.wind)*.84:0;
 };
}
