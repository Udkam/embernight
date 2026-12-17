import {ahead,direction,PI} from '../land.js';
import {postAt,postRoom,postSeconds} from './postflight.js';

export function displayPostFlight(d,s,project,reduced=false){
 if(s.id!==postRoom)return;
 const e=s.enemies.find(e=>e.hp&&e.attack?.postFlight&&!e.attack.postAbort);
 if(!e)return;
 const a=e.attack,f=a.postFlight,live=a.stage==='live',aftermath=a.stage==='recover';
 const u=live?Math.min(1,(a.live||0)/postSeconds):aftermath?1:0,extent=e.r+.157;
 const path=(t,width=0,h=.056)=>{
  const p=postAt(f,t),i=direction(postAt(f,Math.max(0,t-.019)),postAt(f,Math.min(1,t+.019)));
  return project(ahead(p,i+PI*.5,width),h);
 };
 // One broad sweep preview, never independent projectiles. In motion the
 // preview is replaced by a local wing shadow; no trailing hit area.
 if(!live&&!aftermath){
  for(const side of [-1,1]){
   const points=Array.from({length:21},(_,i)=>path(i/20,side*extent));
   d.shape(points,null,'#28303c',5.2,false);
   d.shape(points,null,'#f5d7ae',2.0,false);
  }
  for(const t of [.21,.39,.56,.73,.88]){
   d.shape([path(t-.032,-.54),path(t+.027,0),path(t-.032,.54)],null,'#d8a782',1.48,false);
  }
 }else if(live){
  const begin=Math.max(0,u-.08),end=Math.min(1,u+.04);
  for(const side of [-1,1]){
   d.segment(...path(begin,side*extent*.5),...path(end,side*extent),'#d0ddcdaf',2.66);
   d.segment(...path(begin,side*.12),...path(end,side*.48),'#f7d2a7df',1.43);
  }
 }
 const [x,y]=path(1);
 d.diamond(x,y,6.39,aftermath?'#596752':'#323344',aftermath?'#bde4bd':'#efd2aa',1.86);
 if(!aftermath){
  for(const side of [-1,1])d.segment(...path(.953,side*extent),...path(.968,side*extent*.426),'#f5d7ae',2.5);
 }else if(!reduced&&a.left>a.recovery-.23){
  d.circle(x,y,8.2+48*(a.recovery-a.left),'#edcd9b21','#dde4b785',1.33);
 }
}
