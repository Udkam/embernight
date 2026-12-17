import {ahead,areas,direction,dist,inside,local,PI} from '../land.js';
import {creeks,roadAllowed} from './delta.js';
import {juryRoom,juryLights} from './jury-director.js';
import {juryPass} from './backstage.js';

// After a genuine verdict, the work lamp leads to the old Wings entrance.
// The laundry gate is not owned by this phase: it stays as set in Reel Foyer.
let approach=null;
export function jurySwitchoff(s){
 if(s.id!==juryRoom||!s.done[juryRoom]||s.fight||s.cut||s.death)return null;
 const edge=creeks[juryRoom].find(q=>q.to==='Wings'&&q.path.slug===juryPass);
 if(!edge||!roadAllowed(s,edge.path))return null;
 if(approach)return approach;
 const site=areas[juryRoom],first=edge.path.points[0],next=edge.path.points[1];
 const start={x:first[0],y:first[1]},way=direction(start,{x:next[0],y:next[1]});
 let near=start;
 for(let i=.23;i<20;i+=.23){
  const q=ahead(start,way,i);if(!inside(site,q,.51))break;near=q;
 }
 const lamps=juryLights.map(q=>local(juryRoom,q)),index=dist(lamps[0],near)<dist(lamps[1],near)?0:1;
 const half=1.68;
 return approach={index,angle:way,near,left:ahead(near,way+PI*.5,half),right:ahead(near,way+PI*.5,-half)};
}
