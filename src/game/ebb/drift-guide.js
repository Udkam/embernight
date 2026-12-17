import {driftActions,driftHeight} from './drift.js';
import {driftId,driftPos,roofs} from './drift-layout.js';
import {clamp,clear,dist,lineFree} from '../land.js';

const [X,Y]=driftPos,reach=1.79;
const close=(a,b)=>dist(a,b);
const dryMargin=.218;
// Do not aim towards a clipped roof that cannot carry feet at the present
// roll. We suggest a nearby point with a real walkable approach, never a warp.
export function driftBeacon(s){
 const b=s.fight,q=b?.drift,p=s.p;
 if(!q||b.waiting||s.id!==driftId||s.cut||s.panel||s.death||s.countdown)return null;
 if(q.phase===2&&q.floodMark>0&&q.cords!==7){
   const water=.65+(q.water-.65)*Math.exp(-.99*q.floodMark);
   if(driftHeight(s,p)>=water+dryMargin)return null;
   const travel=Math.max(2,q.floodMark*8.72);
   const picks=[];
   for(const r of roofs)for(const x of [-.67,0,.67]){
     const z={x:X+r.x+x*r.w,y:Y+r.y+clamp(p.y-Y-r.y,-r.top+.43,r.top-.43)};
     const height=driftHeight(s,z),d=close(p,z);
     if(height>water+dryMargin&&d<travel&&clear(z,.51,s.id)&&lineFree(s.id,p,z,.34))picks.push({kind:'roof',z,d,height});
   }
   return picks.sort((a,b)=>a.d-b.d||b.height-a.height)[0]||null;
 }
 const leads=driftActions(s).filter(z=>z.id==='driftCord'&&z.on).map(z=>({kind:'rope',z:z.pos,n:z.n,d:close(p,z.pos)}))
  .sort((a,b)=>a.d-b.d);
 if(!leads.length||leads[0].d<=reach+.07||leads[0].d>16.2)return null;
 return leads[0];
}

// Same ray in wide or narrow: keep edge icon inside the live picture, clear
// of top status and bottom touch controls. No position is a second hitbox.
export function driftEdgeLayout(L,origin,target){
 const {w,h,portrait}=L;
 const box={x:31,x2:w-31,y:portrait?158:120,y2:h-(portrait?242:125)};
 if(box.x2<=box.x||box.y2<=box.y)return null;
 const inside=x=>x[0]>=box.x&&x[0]<=box.x2&&x[1]>=box.y&&x[1]<=box.y2;
 if(inside(target))return null;
 const px=clamp(origin[0],box.x+2,box.x2-2),py=clamp(origin[1],box.y+2,box.y2-2);
 const dx=target[0]-px,dy=target[1]-py;
 const tx=dx>0?(box.x2-px)/dx:dx<0?(box.x-px)/dx:Infinity;
 const ty=dy>0?(box.y2-py)/dy:dy<0?(box.y-py)/dy:Infinity;
 const f=Math.min(tx,ty);
 return f>0&&f<=1?{x:px+dx*f,y:py+dy*f,a:Math.atan2(dy,dx),box}:null;
}
export function driftCueFrame(s,project,L){
 const cue=driftBeacon(s);if(!cue)return null;
 const h=driftHeight(s,cue.z)+(cue.kind==='rope'?.83:.14),target=project(cue.z,h);
 const g=driftEdgeLayout(L,project(s.p,driftHeight(s,s.p)+.827),target);
 return {...cue,target,edge:g};
}
