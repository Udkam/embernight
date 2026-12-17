// The celluloid gate describes only the two collidable pieces cast earlier.
// Drawing and QA never create fields, grant immunity or steer a movement.
import {ahead,clear,lineFree,nearestSafe,dist,direction,PI} from '../land.js';
export const filmFrameSize=Object.freeze({width:1.01,half:11.63,hole:2.13,lip:1.64});

export function framePlan(s,p,basis,flank){
 const {lip}=filmFrameSize,m=.71*flank;
 const centres=[p,...[.89,1.72,2.81].flatMap(d=>[1,-1].flatMap(sign=>
   [ahead(p,basis,d*sign),ahead(p,basis+PI*.5,d*sign)])),s.p];
 // Keep the director's old target and axis unless its actual covered gap
 // would be backed by the rim, a prop or an inaccessible outside margin.
 for(const a of [basis,basis+PI*.5,basis+.593,basis-.593]){
  for(const raw of centres){
   const c=nearestSafe(s.id,raw,.641),gap=ahead(c,a,m);
   const near=ahead(gap,a+PI*.5,lip),far=ahead(gap,a-PI*.5,lip);
   if(!clear(gap,.63,s.id)||!clear(near,.52,s.id)||!clear(far,.52,s.id)||!lineFree(s.id,near,far,.38))continue;
   if(!lineFree(s.id,s.p,near,.31)&&!lineFree(s.id,s.p,far,.31))continue;
   return {c,a,gap,near,far};
  }
 }
 return null;
}
export function filmAperture(s){
 const b=s.fight,t=b?.cutReel;
 if(s.id!=='LampCinema'||!t||s.cut||s.death||s.panel||s.countdown||b.waiting)return null;
 const marks=b.strokes?.filter(z=>!z.cut&&z.t<z.life&&z.filmFrame===t.shots&&!z.shadowPrint)||[];
 if(marks.length!==2)return null;
 const [a,z]=marks;
 const left=ahead(a,a.a,a.reach),right={x:z.x,y:z.y};
 const p={x:(left.x+right.x)*.5,y:(left.y+right.y)*.5};
 const angle=direction(left,right);
 const near=ahead(p,angle+PI*.5,filmFrameSize.lip),far=ahead(p,angle-PI*.5,filmFrameSize.lip);
 const span=dist(left,right);
 if(Math.abs(span-filmFrameSize.hole*2)>.04)return null;
 const wire=b.strokes.find(w=>w.filmWire===t.shots&&!w.cut&&w.t<w.life);
 return {left,right,p,angle,span,near,far,wind:a.wind,t:a.t,wire:wire??null,
   shadow:b.strokes.find(w=>w.filmFrame===t.shots&&w.shadowPrint&&!w.cut&&w.t<w.life)??null};
}
