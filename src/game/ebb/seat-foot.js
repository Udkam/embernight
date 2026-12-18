// Table pivot and shaped bowls are the original WakeTable assets.
export const seatTable=Object.freeze({yaw:.321,scale:.997,h:.027,x:-3.67,z:-3.01});
// Walkers and the table use the same transform and authored top silhouette.
const tableTop=[[-1.899,.475],[-1.589,.852],[.356,.809],[1.578,.661],[1.947,.328],
 [1.866,-.389],[1.442,-.682],[-1.438,-.71],[-1.793,-.482]].map(([x,y])=>({x,y}));
const liveTable=new WeakSet();
export function seatBlocked(q,r,centre){
 const c=Math.cos(seatTable.yaw),s=Math.sin(seatTable.yaw);
 const dx=q.x-centre.x,dy=q.y-centre.y;
 const p={x:(dx*c-dy*s)/seatTable.scale,y:(dx*s+dy*c)/seatTable.scale};
 if(Math.abs(p.x)>2+r||Math.abs(p.y)>.9+r)return false;
 let inside=true;
 for(let i=0;i<tableTop.length;i++){
   const a=tableTop[i],b=tableTop[(i+1)%tableTop.length];
   const dx=b.x-a.x,dy=b.y-a.y;
   const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
   if(Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t)<r/seatTable.scale)return true;
   if((b.y-a.y)*(p.x-a.x)-(b.x-a.x)*(p.y-a.y)<0)inside=false;
 }
 return inside;
}
export const seatStops=(foot,q,r,room)=>liveTable.has(foot)&&room.id==='Sounding'&&
 seatBlocked(q,r,seatCentre(room));
const seatCentre=o=>({x:o.x+seatTable.x,y:o.y+seatTable.z});
export function applySeatFoot(s,room,support){
 const p=s.p;
 if(!s.run||s.id!==room.id||s.fight||s.cut||!s.tide?.chronicle?.modern||s.tide.arc?.epilogue!=='home'){
   liveTable.delete(p);return;
 }
 if(liveTable.has(p))return;
 liveTable.add(p);
 const r=p.r||.393,centre=seatCentre(room);
 if(!seatBlocked(p,r,centre))return;
 // An older legitimate save may stand inside the previously non-solid table.
 // Move only that walker to the closest real, same-floor standing point.
 for(let d=.09;d<2.6;d+=.09)for(let i=0;i<24;i++){
   const a=i*Math.PI/12,q={x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)};
   if(!support(q,r,p))continue;
   Object.assign(p,{x:q.x,y:q.y,floor:q.floor});return;
 }
}
