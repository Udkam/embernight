import {gradeProfile,surveyWay} from './graded-path.js';

// This belongs to the live actor, not to a save, preview or clone.
// Only an explicit walking probe inherits the visit from that actor.
const springFoot=Symbol('springFoot');
export function useSpringFoot(p){
 if(!isSpringFoot(p))Object.defineProperty(p,springFoot,{value:true});
 return p;
}
export function isSpringFoot(p){return p?.[springFoot]===true;}
export function copySpringFoot(from,to){return isSpringFoot(from)?useSpringFoot(to):to;}

const surveys=new WeakMap();
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

// The bend and both mouths stay on the original trace. Convert the two
// level landings from map coordinates to distances along that trace.
function approach(way,axis,start,end,height){
 const [a,b,c]=way.points,u=length(a,b),v=length(b,c);
 const rise=[[0,0,0],[u*(start-a[axis])/(b[axis]-a[axis]),0,0],[u,height,0],
   [u+v*(end-b[axis])/(c[axis]-b[axis]),0,0],[u+v,0,0]];
 return {...way,nursery:surveyWay({kind:'spring approach',rise},way.points,way.width)};
}

function treeRidge(high,east){
 const points=[high.points[1],[232.4,-111.3],[236.4,-110.5],[241.3,-109.7],
   [245.7,-110.6],east.points[1]];
 const shoulder=gradeProfile(high.nursery,...points[0]).floor;
 const width=2.6,heights=[shoulder,2.15,2.5,1.8,.4,0];
 let distance=0;
 const rise=points.map((p,i)=>{
   if(i)distance+=length(points[i-1],p);
   return [distance,heights[i],i===2?.5:0];
 });
 // Follow the full shoulder of the sloping causeway at the west fork.
 // The far end has already levelled out before it meets the diagonal.
 rise.splice(1,0,[2.9,heights[0],0]);
 rise.splice(-1,0,[distance-2.8,0,0]);
 const nursery=surveyWay({kind:'spring ridge',rise},points,width);
 nursery.seams=[high.nursery];
 return {slug:'SpringRidge',points,width,nursery};
}

// Borrow the caller's chart so building this local branch never mutates
// the shared crossings or adds a room-to-room edge to the main journey.
export function springPaths(crossings){
 let paths=surveys.get(crossings);
 if(!paths){
   const high=approach(crossings.MayflyToPetals,1,-102.6,-116.3,1.5);
   const low=approach(crossings.MayflyToDewfall,0,238.6,259,-.4);
   paths={high,low,ridge:treeRidge(high,crossings.DewfallToPetals)};
   surveys.set(crossings,paths);
 }
 return paths;
}
