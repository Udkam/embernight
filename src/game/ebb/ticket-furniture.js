// The old stamp and package prop are the only furniture in the ticket hall.
// A valid old import may be standing inside their former visual-only bodies.
import {counterEntry,counterStand,entryAt} from './foil-layout.js';

export const ticketFurniture=Object.freeze([
 Object.freeze({asset:'ReceiptCounter',x:counterStand.x,y:counterStand.y,scale:.81,yaw:.55,halfX:1.19,halfY:.641}),
 Object.freeze({asset:'NightTillParcels',x:counterStand.x-1.43,y:counterStand.y+1.73,scale:.68,yaw:.107,halfX:.865,halfY:.562}),
]);

const admitted=new WeakSet();
export function ticketFurnitureBlocked(q,r=0){
 return ticketFurniture.some(e=>{
  const c=Math.cos(e.yaw),s=Math.sin(e.yaw),dx=q.x-entryAt[0]-e.x,dy=q.y-entryAt[1]-e.y;
  const x=Math.abs(dx*c-dy*s)-e.halfX*e.scale,y=Math.abs(dx*s+dy*c)-e.halfY*e.scale;
  return x<=0&&y<=0||Math.hypot(Math.max(0,x),Math.max(0,y))<r;
 });
}
export const ticketFurnitureStops=(foot,q,r,room)=>
 room.id===counterEntry&&admitted.has(foot)&&ticketFurnitureBlocked(q,r);

export function applyTicketFurniture(s,support){
 const p=s.p;
 if(!s.run||s.id!==counterEntry||Math.abs(p.floor||0)>.049||s.fight||s.cut||s.death){
  admitted.delete(p);return;
 }
 if(admitted.has(p))return;
 admitted.add(p);
 const r=p.r||.377;
 if(!ticketFurnitureBlocked(p,r))return;
 for(let d=.04;d<=1.36;d+=.04)for(let i=0;i<48;i++){
  const a=i*Math.PI/24,q={x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)};
  if(!support(q,r,p)||Math.abs((p.floor||0)-q.floor)>.04)continue;
  Object.assign(p,{x:q.x,y:q.y,floor:q.floor,dodge:null,kx:0,ky:0});
  return;
 }
 admitted.delete(p); // never strand an imported actor in an unverified seat
}

// The planked working bend leaves the uncovered through-route unchanged.
// Both the front of the stamp and the exit can be approached on either side.
export function ticketWorkingFloor(b){
 const edges=[
  [-3.53,3.50,4.02,4.43],[-2.79,4.43,3.88,4.92],[-1.92,4.92,3.73,5.37],[-1.20,5.37,3.60,5.90],
 ];
 // Each row joins its neighbour at a real plank end. The hall's floor and
 // both drawbridges are still the original plane; no new step to trip over.
 for(const [i,[x,a,u,z]] of edges.entries()){
  b.cap([[x,a],[u,a],[u-.06,z-.023],[x+.38,z-.023]],.008,i%2?'5c4d4b':'66544a',0,.94);
 }
 for(let i=0;i<7;i++){
  const a=-2.67+i*.83,z=i===6?3.477:a+.803;
  const west=-2.71+Math.max(0,i-4)*.09,east=4.26-Math.max(0,i-3)*.09;
  b.cap([[west,a],[east,a],[east-.07,z],[west-.13,z]],.008,i%3===1?'5e514c':'69574d',0,.94);
 }
}
