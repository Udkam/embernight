import {washReturn} from './wick-yard.js';
import {streetRoute} from '../street-route.js';
import {surveyFoot} from '../terrain.js';
import {dist} from '../land.js';
import {crossings} from './delta.js';

const path=washReturn.map(([x,y])=>({x,y}));
const quay=[{x:365.72,y:-19.23},{x:361.83,y:-19.52}];
const hall=[{x:361.83,y:-5.27},{x:355.44,y:-9.87},{x:353.24,y:-15.43}];
const dye=[{x:374.76,y:-18.14},{x:379,y:-17.4}];

// The remote target, any unclaimed letter and the selected hand pin still
// belong to the original errand. Only its unsupported first leg is replaced.
// A party returning from the vat may retain the room's id right to the well.
export function wickTrip(s,g){
 const {p}=s;
 // From the east the corner of the old room is nearer to the high
 // landing than to its foot. Passing through that corner cuts across
 // water. Join the old low sill before following the raised gallery.
 if(s.id==='Wick'&&g.to==='Wings'&&p.x>358.1&&p.x<365.97&&p.y< -21.73&&p.y> -28.74){
  const spine=crossings.WickToWings.silk.points.slice(1).map(([x,y])=>({x,y}));
  const line=streetRoute(s,spine.at(-1),'fromAisle',spine);
  return line?{...g,line,pos:line[0],surveyed:true}:null;
 }
 if(p.x<362.72||p.x>373.58||p.y< -24.33||surveyFoot(p,.02,p.floor)?.zone.id!=='wick')return null;
 const east=g.to==='Tint'||s.id==='Tint'&&g.to!=='Wick'&&g.to!=='Sounding'&&g.to!=='Wings';
 const west=p.x<366.59&&p.y< -6.87;
 const dry=p.y<= -15.98;
 const north=dry||west||east&&p.x>366.31||p.y< -7.37&&p.x>365.82;
 let i=0;
 for(let k=1;k<path.length;k++)if(dist(p,path[k])<dist(p,path[i]))i=k;
 const via=north?path.slice(0,i+1).reverse():path.slice(i,7);
 if(west)via.splice(0,via.length,{x:365.39,y:-15.15});
 if(dry)via.length=0;
 if(via.length>1&&dist(p,via[0])<.61)via.shift();
 const out=north?east?dye:quay:hall;
 const spine=[...via,...out],goal=out.at(-1);
 const line=streetRoute(s,goal,'wash/'+g.to,spine);
 if(!line)return null;
 return {...g,line,pos:line[0],surveyed:true};
}
