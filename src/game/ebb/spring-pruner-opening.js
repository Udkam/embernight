import {bodySpacing,bossPushShare,clamp,combatClear,lineDist,lineFree,move} from '../land.js';

// Only an empty return sweep plants the hook. A block or a dodge that
// grazed the blade already has a contact response. Keep this entirely on
// the attack clock so pause, restore and reduced motion agree.
export const sweepHold=.29;
export function emptySweepAge(s,e){
 const a=e.attack;
 if(!s.spring||s.id!=='Aurora'||e.model!=='Orchardist'||!e.hp||e.phaseTime||e.transform||e.stagger||
    a?.id!=='bough'||a.stage!=='recover'||a.contact)return -1;
 return a.recovery-a.left;
}

// Recover turns at >= 6.25 rad/s. Even after the hold and the short
// acceleration the original .892 s leaves room for a full about-face.
export function sweepTurn(s,e){
 const t=emptySweepAge(s,e);
 return t<0?1:clamp((t-sweepHold)/.09);
}

// The orchardist alone enters at full size even while she cannot be
// targeted. A free pursuit can reach the far side before she finishes
// greeting us. Round her shoulder instead of sliding through the robe.
const passes=new WeakMap();
function footAt(q,t){
 const a=t*Math.PI;
 const along=.5*(1-Math.cos(a))*q.reach;
 const side=q.width*Math.sin(a)**1.27;
 return {x:q.x+q.c*along-q.s*side,y:q.y+q.s*along+q.c*side};
}
function clearArc(s,e,q){
 let prev=s.p;
 const r=s.p.r+.04;
 for(let i=1;i<=16;i++){
   const point=footAt(q,i/16);
   if(!combatClear(s.id,s.p,point,r)||!lineFree(s.id,prev,point,r)||
      lineDist(e,prev,point)<e.r+r)return false;
   prev=point;
 }
 return true;
}

export function passKeeper(s,g,reach,t,step){
 const p=s.p;
 const e=s.enemies.find(actor=>actor.model==='Orchardist'&&actor.hp>0&&actor.gather>0);
 if(!e||g.target)return step;
 const c=Math.cos(g.a),sn=Math.sin(g.a),dx=e.x-p.x,dy=e.y-p.y;
 const forward=c*dx+sn*dy,across=c*dy-sn*dx,span=e.r+p.r;
 let arc=passes.get(g);
 if(!g.spent&&forward>span&&forward<reach-span+bodySpacing&&Math.abs(across)<span&&
    e.gather>.18+g.beats[0]/g.scale){
   const width=(across<-.01?1:-1)*(span+.50-.7*Math.abs(across));
   // A glancing landing can end just inside the far edge of the body.
   // Ease in the player's share of the normal separation during the arc,
   // before the keeper becomes solid. Never snap through from the near side.
   const far=reach-forward,dist=Math.hypot(far,across);
   const push=Math.max(0,span+bodySpacing-dist)*bossPushShare*far/dist;
   arc={x:p.x,y:p.y,c,s:sn,reach:reach+push,width,angle:g.a,t:0};
   if(clearArc(s,e,arc))passes.set(g,arc);
   else arc=null;
 }
 if(arc){
   const from=footAt(arc,arc.t),to=footAt(arc,t);
   // A redirected strike, knock or obstruction relinquishes the arc.
   // Never snap the actor back onto an abandoned world-space route.
   if(Math.abs(arc.angle-g.a)<1e-6&&Math.hypot(from.x-p.x,from.y-p.y)<1e-5&&lineDist(e,p,to)>span){
     arc.t=t;
     if(move(p,to.x-p.x,to.y-p.y,s.id,true)>0){
       // Count only the original strike budget towards the stride.
       p.walk+=step;
       p.drift=g.a;
     }
     return 0;
   }
   passes.delete(g);
 }
 if(forward<=0||Math.abs(across)>=span)return step;
 const room=forward-Math.sqrt(span*span-across*across);
 return Math.min(step,Math.max(0,room-.06));
}
