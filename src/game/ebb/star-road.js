import {creeks,roadAllowed} from './delta.js';
import {areas,dist} from '../land.js';

export const starRoadRoom='Arcade';
// Flush brass work map close to the real northern fork, away from the
// obelisks and away from the old tactical centre. It is a surface, not a wall.
export const starMapPoint=Object.freeze([1.79,-6.02]);
const enters=(q,o)=>Math.hypot(q[0]-o.x,q[1]-o.y);
const outward=(p,o)=>enters(p[0],o)<=enters(p.at(-1),o)?p:p.toReversed();
const scale=.046;
const coast=q=>[starMapPoint[0]+q[0]*scale,starMapPoint[1]+q[1]*scale];
export function starRoadPlan(s){
 const o=areas[starRoadRoom];
 return creeks[starRoadRoom].filter(q=>!s||roadAllowed(s,q.path))
   .map(({path,to})=>{
    const net=outward(path.points,o);
    return {to,slug:path.slug,gate:!!path.gate,points:[[...starMapPoint],...net.map(([x,y])=>coast([x-o.x,y-o.y]))]};
   });
}
export function lookAtStarRoad(s){
 if(s.id!==starRoadRoom||!s.done[starRoadRoom]||s.panel||s.fight||s.death||s.cut)return false;
 return dist(s.p,{x:areas[starRoadRoom].x+starMapPoint[0],y:areas[starRoadRoom].y+starMapPoint[1]})<6.48;
}

// Match the same four-dot print on the actual playable northern approach.
export function mayflyStars(){
 const o=areas[starRoadRoom],edge=creeks[starRoadRoom].find(q=>q.to==='Mayfly').path;
 const [a,b]=outward(edge.points,o),dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
 return [1.25,2.03].map(d=>[a[0]-o.x-dx*d/length,a[1]-o.y-dy*d/length]);
}
