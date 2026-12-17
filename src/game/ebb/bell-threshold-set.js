import {last} from './delta.js';
import {thresholdLive,stoneAt,sixChimes,slateYaw,thresholdSlot} from './bell-threshold.js';
import {clamp,dist} from '../land.js';

export function mountBellThreshold(o,put){
 if(o.id!==last)return ()=>{};
 const rack=put('SixBanksWaterSlate',stoneAt.x-o.x,stoneAt.y-o.y,1,slateYaw,.008);
 const aisle=put('SixBanksStoneLeads',-.15,2.15,1,-.024,.004);
 const slots=Array.from({length:6},(_,k)=>({
  leaf:rack.getObjectByName('WaterSlateLeaf'+k),
  post:[0,1].map(j=>rack.getObjectByName('WaterSlatePost'+k+j)),
 }));
 return (s,frame)=>{
  const here=s.id===last&&s.tide.chronicle?.modern&&s.tide.arc;
  rack.visible=aisle.visible=!!here;
  if(!here)return;
  const range=dist(s.p,stoneAt),open=s.fight||frame.reduced?1:clamp((5.28-range)/2.3);
  for(const q of sixChimes(s)){
   const a=slots[q.k];
   if(a.leaf){
    a.leaf.visible=!!q.order;
    a.leaf.rotation.x=-(.087+.81*open);
   }
   for(const [j,peg] of a.post.entries())if(peg)peg.visible=q.letter>j;
  }
 };
}
// The slate is an object in the scene. Brief close labels make its six
// real slots readable on a handheld layout without a second objective bar.
export function drawBellThreshold(d,s,project,L){
 if(!thresholdLive(s)||s.panel||dist(s.p,stoneAt)>4.74)return;
 const rows=sixChimes(s),[x,y]=project(stoneAt,.38),step=L.portrait?23.2:31.3;
 const w=step*6+8, cx=clamp(x,w*.5+5,L.w-w*.5-5);
 const yy=clamp(y+28,133,L.h-135);
 d.shade(cx,yy,w,45,.82);
 for(const q of rows){
  const u=cx+(q.k-2.5)*step,mark=q.order?q.mark:'·';
  if(q.order)d.text(mark,u,yy-3,15.95,q.tone,'center','serif',650,step,2.13);
  else d.circle(u,yy-4,4.76,null,'#a8b1ac',1.43);
  d.text(q.order?''+q.order:'—',u,yy+13,10.3,q.order?'#fff0d1':'#8c9a9d','center','latin',700,step,1.94);
  if(q.letter){
   const r=project(thresholdSlot(q.k),.168);
   if(r[0]>11&&r[0]<L.w-11&&r[1]>112&&r[1]<L.h-120)d.diamond(r[0],r[1]+10,2.9,'#e5af77');
  }
 }
}
