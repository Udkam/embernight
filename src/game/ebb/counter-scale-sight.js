import {scaleRoom,scaleLever,balanceWitness,scaleReach} from './counter-scale.js';
import {clamp} from '../land.js';
export function mountCounterScale(o,stand){
 if(o.id!==scaleRoom||!stand)return ()=>{};
 const bar=stand.getObjectByName('ScaleLiftingBeam'),lever=stand.getObjectByName('ScaleTiller');
 const paper=stand.getObjectByName('ScaleCounterBowlPaper'),metal=stand.getObjectByName('ScaleCounterBowlMetal');
 return s=>{
  const q=s.id===scaleRoom&&balanceWitness(s),u=q?clamp(q.mark.t/q.mark.wind):0;
  const a=-.328+.602*u;
  if(bar)bar.rotation.z=a;
  if(paper)paper.rotation.z=-a;
  if(metal)metal.rotation.z=-a;
  if(lever)lever.rotation.x=q ? .41+.373*u : -.111;
 };
}
export function scaleSight(d,s,project){
 const q=balanceWitness(s);if(!q)return;
 const cap=[project(q.owner,1.12),project(q.peer,1.15)],foot=project(scaleLever,.29);
 const t=clamp(q.mark.t/q.mark.wind);
 const tail=cap[0],head=cap[1],mid=[(tail[0]+head[0])*.5,(tail[1]+head[1])*.5+(1-t)*20];
 d.shape([tail,mid,head],null,'#222029df',5.7,false);
 d.shape([tail,mid,head],null,'#e5c391',1.76,false);
 const pt=[tail[0]+(head[0]-tail[0])*t,tail[1]+(head[1]-tail[1])*t+(1-t)*t*70];
 d.diamond(...pt,3.67,'#f3d793','#263243',1.37);
 const live=scaleReach(s);
 d.diamond(...foot,6.31,live?'#eff9e4':'#0d2225',live?'#2a6254':'#c7e9cd',1.66);
}
export function scaleLane(d,z,path,t,live,thick){
 if(z.kind!=='scaleSweep')return false;
 const w=z.r,n=z.reach,col=live?'#ffdfab':'#f98e6a',shade=live?'#c85129a5':'#74322147';
 const box=[path(0,-w),path(n,-w),path(n,w),path(0,w)];
 d.shape(box,shade,'#20262c',thick+3);
 d.shape(box,null,col,thick+1);
 for(let i=0;i<Math.floor(n/1.31);i++){
  const x=(i+.39)*1.31;
  d.shape([path(x,-.61*w),path(x+.49,0),path(x,.61*w)],null,live?col:'#f19b78c5',1.48,false);
 }
 d.segment(...path(n*t,-w),...path(n*t,w),'#f9dfaa',2.15);
 return true;
}
