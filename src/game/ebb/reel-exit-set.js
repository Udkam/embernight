import {reelExit,reelDirection} from './reel-exit.js';
import {reelExitCases,reelExitRoom} from './reel-exit-layout.js';
import {receiptStand} from './reel-receipt-foot.js';
import {cinemaLetter} from './cinema.js';
import {ahead,dist,clamp,sin,PI} from '../land.js';

export function mountReelExit(o,put){
 if(o.id===reelExitRoom){
   const at=cinemaLetter({id:o.id});
   const stages=Object.entries(reelExitCases).map(([k,v])=>{
     const pos={x:at.x+(k==='restore'?.143:-.109),y:at.y+(k==='restore'?.241:-.49)};
     return {k,mesh:put(v.sourceAsset,pos.x-o.x,pos.y-o.y,.945,k==='restore'?.373:-.54)};
   });
   const lamps=[-1,1].map(()=>put('ReelDoubleLamp',0,0,.683,0));
   return (s,f)=>{
    const v=reelExit(s),g=reelDirection(s),seen=v&&s.id===o.id&&!s.fight;
    for(const {k,mesh} of stages){
      mesh.visible=!!seen&&k===v.side;
      const hinge=mesh.getObjectByName('ReelReturnSpindleWheel');
      if(hinge&&mesh.visible){
        const n=!f.reduced&&v.at!=null?clamp((s.now-v.at)/1.09):1;
        hinge.rotation.z=5.71*n;
      }
    }
    for(const [j,l] of lamps.entries()){
      l.visible=!!g&&g.side==='restore';
      if(!l.visible)continue;
      const side=j===0?-1:1,q=ahead(ahead(g.p,g.a,-1.06),g.a+PI*.5,2.416*side);
      l.position.set(q.x-o.x,-.027,q.y-o.y);l.rotation.y=PI*.5-g.a;
    }
   };
 }
 const pick=Object.values(reelExitCases).find(x=>x.room===o.id);
 if(!pick)return ()=>{};
 const m=put(pick.sourceAsset,pick.post.x-o.x,pick.post.y-o.y,receiptStand.scale,receiptStand.yaw);
 return (s,f)=>{
   const v=reelExit(s);
   m.visible=!!v&&v.room===o.id&&!s.fight&&s.id===o.id;
   const hinge=m.getObjectByName('ReelReturnSpindleWheel');
   if(m.visible&&hinge)hinge.rotation.z=f.reduced?0:.053*sin(s.now*1.277);
 };
}
const gold='#f3d6ab',paper='#e4ead6';
function mark(d,z,k){
 const [x,y]=z;
 if(k==='restore'){
  d.circle(x-4.1,y,3.45,'#334952',gold,1.51);
  d.circle(x+4.1,y,3.45,'#334952',gold,1.51);
 }else{
  d.shape([[x-6,y-3.9],[x-6,y+3.9],[x+6,y+3.9],[x+6,y-3.9]],null,paper,1.69,false);
  d.segment(x-3.1,y-1.3,x+3.1,y-1.3,paper,1.42);
 }
}
export function reelExitSigns(d,s,project,L){
 if(s.panel||s.fight||s.cut||s.death)return;
 const v=reelExit(s);if(!v)return;
 const g=reelDirection(s);
 if(g){
   const floor=dist(s.p,g.p)<10.45;
   if(floor)for(const step of [-1.561,-.814,-.139,.483]){
     const q=ahead(g.p,g.a,step),[x,y]=project(q,.104);
     if(x>31&&x<L.w-31&&y>129&&y<L.h-113)mark(d,[x,y],g.side);
   }
 }else if(s.id===v.room&&!v.read&&dist(s.p,v.post)<5.411){
   mark(d,project(v.post,.755),v.side);
 }
}
