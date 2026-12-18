import {reelExitCases} from './reel-exit-layout.js';

// The two original reception props share placement between the model and feet.
// Half-extents are the scaled functional desk/seat, rather than its paper.
export const receiptStand=Object.freeze({scale:.72,yaw:-.241});
const footprint={restore:[.474,.304],stay:[.394,.263]};
const occupied=new WeakMap();
const c=Math.cos(receiptStand.yaw),s=Math.sin(receiptStand.yaw);
export function receiptBlocked(side,q,r=0){
 const v=reelExitCases[side];if(!v)return false;
 const [a,b]=footprint[side],dx=q.x-v.post.x,dy=q.y-v.post.y;
 const x=Math.abs(dx*c-dy*s)-a,y=Math.abs(dx*s+dy*c)-b;
 return x<=0&&y<=0||Math.hypot(Math.max(0,x),Math.max(0,y))<r;
}
export function receiptStops(foot,q,r,place){
 const side=occupied.get(foot);
 return !!side&&place.id===reelExitCases[side].room&&receiptBlocked(side,q,r);
}
export function applyReceiptFoot(state,support){
 const p=state.p,side=state.tide?.arc?.reelStory;
 if(!state.run||!Object.hasOwn(reelExitCases,side)||state.id!==reelExitCases[side].room||
    state.fight||state.cut||state.death){
   occupied.delete(p);return;
 }
 if(occupied.get(p)===side)return;
 occupied.set(p,side);
 const r=p.r||.377;
 if(!receiptBlocked(side,p,r))return;
 // A genuine old save may be inside the prop. Recover on the same deck,
 // and do not read the letter or change a saved decision on its behalf.
 for(let d=.06;d<1.7;d+=.06)for(let i=0;i<32;i++){
   const a=i*Math.PI/16,q={x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)};
   if(!support(q,r,p)||Math.abs((p.floor||0)-q.floor)>.05)continue;
   Object.assign(p,{x:q.x,y:q.y,floor:q.floor});return;
 }
}
