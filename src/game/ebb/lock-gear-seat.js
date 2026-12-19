// The fixed winding gear belongs to anchored service brackets, not the
// player deck. The transient field dial and drop weight remain the only
// machinery with combat affordances.
import {lockCourt} from './lock-layout.js';

const heads=Object.freeze([[0,.76],[13,.76]].map(Object.freeze));
export const lockSeatScale=.813;
export const lockSeatTop=-.51;
export const lockSeatFront=2.84;
const soleGap=.007*lockSeatScale;
export function lockGearSeats(o){
 if(o.id!==lockCourt)return [];
 return heads.map(([i,t])=>{
   const [x,z]=o.edge[i],[u,v]=o.edge[(i+1)%o.edge.length];
   const dx=u-x,dz=v-z,l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l;
   const wall=[x+dx*t,z+dz*t],at=(x,z)=>[wall[0]+tx*x+tz*z,wall[1]+tz*x-tx*z];
   return {i,l,t,wall,at,head:at(0,1.96),yaw:Math.atan2(-tz,tx),root:lockSeatTop-soleGap};
 });
}

export function buildLockBrackets(b,seats){
 for(const s of seats){
   const cut=(a,c,d,e)=>[s.at(a,d),s.at(c,d),s.at(c,e),s.at(a,e)];
   // Set the base below the old coping. It ends on the two supports, not
   // in the air or at the height of a plausible second player route.
   const seat=cut(-1.35,1.35,-.16,lockSeatFront);
   b.cap(seat,lockSeatTop,'4c5a60');
   for(let k=0;k<seat.length;k++)b.side(seat[k],seat[(k+1)%seat.length],-.783,lockSeatTop,k%2?'3d4b54':'54656a',.95,0);
   for(const k of [-.87,.87]){
     const root=k=>{const [x,z]=s.at(k,-.152);return [x,-1.968,z];};
     const heel=k=>{const [x,z]=s.at(k,-.152);return [x,-.781,z];};
     const toe=k=>{const [x,z]=s.at(k,2.75);return [x,-.781,z];};
     const l=k-.139,r=k+.139;
     b.facet([root(l),heel(l),toe(l)],'405360',false,0,.92);
     b.facet([root(r),toe(r),heel(r)],'526069',false,0,.96);
     b.facet([root(l),toe(l),toe(r),root(r)],'374953',false,0,.96);
     const plate=cut(k-.202,k+.202,-.183,.026);
     for(let j=0;j<plate.length;j++)b.side(plate[j],plate[(j+1)%plate.length],-2.014,-.748,'535e62',1,0);
     const track=cut(k-.168,k+.168,.15,2.58);
     b.cap(track,lockSeatTop+.003,'6c746e');
   }
 }
}
export function mountLockGear(o,put,batch,mat,group){
 const seats=lockGearSeats(o);
 if(!seats.length)return ()=>{};
 const b=batch();buildLockBrackets(b,seats);
 const g=b.bake(mat);g.name='NightLockFixedWinchBrackets';group.add(g);
 const models=seats.map(({head,yaw,root})=>{
   const model=put('NightSluiceWorks',head[0],head[1],lockSeatScale,yaw,root);
   return model.getObjectByName('NightSluiceSpool');
 });
 return (q,shot)=>{
   for(const [i,hinge] of models.entries()){
     if(hinge)hinge.rotation.x=q?(q.row===1?1:-1)*(q.stage*.716+(q.counter==='divert'?.614:0)):
       shot?(i?-.81*shot.gauge:.991*shot.lever):0;
   }
 };
}
