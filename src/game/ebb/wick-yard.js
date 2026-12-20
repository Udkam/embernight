import {laySeat,wickDepth} from './wick-pave.js';
import {steamingCourt} from './prop-room-terrace.js';
import {soakingLoft} from './wick-trough.js';
export {wickDepth};

// The front of the company is a single open boardwalk. Its crooked
// gallery keeps the short public journey to the dyers at street level.
// The lower work route runs around the open well to the last seat.
// It has a ramp at each end, but no flight of stairs from the bleachers.
export const washWell=[[366.48,-12.93],[368.06,-13.68],[369.46,-13.48],
 [370.14,-12.72],[370.39,-9.28],[369.92,-7.27],[368.83,-6.28],
 [366.87,-6.54],[366.34,-7.33],[366.23,-11.06]];
const stalls=[[356.47,-22.51],[361.39,-23.67],[364.17,-24.71],
 [368.48,-25.22],[371.22,-24.54],[373.11,-24.44],[374.89,-25.44],
 [377.28,-25.16],[381.28,-21.41],[381.04,-16.24],[377.24,-15.54],
 [373.16,-15.54],[373.09,-14.63],[372.83,-12.7],[372.98,-9.71],
 [372.71,-7.11],[372.08,-4.31],[370.22,-2.13],
 [367.43,-1.12],[361.71,-.35],[358.71,.47],[355.23,.25],[355.42,-3.47],
 [360.38,-6.26],[361.83,-13.39],[357.51,-16.46]];
function sign(x,y){
 if(y< -15.55)return '送幕廊';
 return x<365.97?'看棚末排':'沉席';
}
export const wickYard={
 id:'wick',rooms:['Wick','Tint','Wings'],retired:['Wick','Tint','Wings'],
 lanes:['WickToTint'],cuts:[stalls,steamingCourt.outline],
 lots:[{name:'退水看棚',sign,home:'Wick',finish:'wick',slope:wickDepth,pave:laySeat,
  outline:stalls,holes:[washWell]},steamingCourt,soakingLoft],
};
export const washReturn=[[369.34,-19.3],[371.54,-16.42],[371.98,-13.27],[372.11,-9.28],
 [371.43,-6.13],[369.14,-3.98],[365.14,-2.77],[360.92,-1.84],[356.86,-.57]];
