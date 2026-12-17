// One service line from the low work yard to the kiln crown, in world metres.
export const kilnDraftGate=16384;
export const kilnDraftSeconds=.82;
export const kilnReturn=[
 {x:399.44,y:44.33,h:-.90},
 {x:403.61,y:46.52,h:-.82},
 {x:408.21,y:50.21,h:-.55},
 {x:413.71,y:52.78,h:-.11},
 {x:418.59,y:54.14,h:.92},
 {x:424.08,y:55.05,h:1.478},
 {x:429.723,y:54.688,h:1.61},
];
export const kilnLoadYard=[
 {x:386.509,y:44.646,h:0},
 {x:386.88,y:47.96,h:-.21},
 {x:389.58,y:49.32,h:-.44},
 {x:392.13,y:47.68,h:-.75},
 {x:394.71,y:46.22,h:-.94},
];
export const draftHalf=2.18,yardHalf=2.45;
export const draftDoor=Object.freeze({...kilnReturn[1],yaw:Math.atan2(50.21-44.33,408.21-399.44)});
export const draftLever=Object.freeze({x:418.96,y:55.07,floor:.966});
export const kilnTower=Object.freeze({x:409.25,y:54.02,h:.84,yaw:.17});
export function kilnLookout(p){
 const low=max(0,1-hypot(p.x-397.36,p.y-46.91)/5.0),
   high=max(0,1-hypot(p.x-419.3,p.y-54.76)/5.4);
 return {low,high};
}
export const allowDraft=s=>s.tide.arc?.kilnDraftAt!=null&&s.now-s.tide.arc.kilnDraftAt>=kilnDraftSeconds*.81;
const {abs,hypot,sin,cos,min,max}=Math;
export const draftPhase=s=>s.tide.arc?.kilnDraftAt==null?0:
 min(1,max(0,(s.now-s.tide.arc.kilnDraftAt)/kilnDraftSeconds));
export function draftObstruction(p,r,h,mask=0){
 if(mask&kilnDraftGate||abs(h-draftDoor.h)>.45)return false;
 const x=p.x-draftDoor.x,y=p.y-draftDoor.y,a=draftDoor.yaw,u=cos(a),v=sin(a);
 // Include the door frame and space for the courier's chest/guard pose.
 return abs(x*u+y*v)<.39+r&&abs(y*u-x*v)<draftHalf+.28+r;
}
export function draftSignal(s,finished,far=false){
 const a=s.tide.arc,p=s.p;
 if(!a||a.kilnDraftAt!=null||!finished||s.fight||s.cut||s.death||
  abs(p.floor-draftLever.floor)>.41||hypot(p.x-draftLever.x,p.y-draftLever.y)>(far?3.3:1.59))return null;
 return {id:'kilnDraft',name:'窑尾泄压轮',action:'转轮松开冷窑闸',pos:draftLever};
}
