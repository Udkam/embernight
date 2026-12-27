import {paperRoute,paperAt,paperLand,paperReceiver} from './paper-home.js';
import {paperHomeRoom,paperDesk,springReplyOffset} from './paper-home-layout.js';
import {areas,ahead,dist,PI,clamp,cos,sin} from '../land.js';
const coal='#182332';

function emblem(d,x,y,key,r,tone,filled=false){
 if(key==='archive'){
   d.shape([[x-r,y-r*.83],[x+r,y-r*.83],[x+r,y+r*.83],[x-r,y+r*.83]],filled?coal:null,tone,1.8);
   d.segment(x-r*.62,y+r*.43,x+r*.56,y+r*.43,tone,1.26);
   d.segment(x-r*.39,y-r*.28,x+r*.38,y-r*.28,tone,1.09);
 }else{
   d.circle(x,y,r,filled?coal:null,tone,1.77);
   d.circle(x,y,r*.42,tone);
 }
}
export function paperHomeSigns(d,s,view,L){
 if(s.fight||s.cut||s.panel||s.death)return;
 const {u,w,h,portrait}=L;
 const project=(p,z)=>{const a=view.project(p.x,p.y,z);return [a.x/u,a.y/u];};
 const receiver=paperReceiver(s);
 if(receiver&&!receiver.done&&dist(s.p,receiver.pos)<6.35&&(!s.spring||dist(s.p,receiver.pos)>2.27)){
   const [x,z]=s.spring?springReplyOffset[receiver.key]:[0,0];
   const a=project({x:receiver.pos.x+x,y:receiver.pos.y+z},receiver.key==='archive'?1.321:.83);
   emblem(d,...a,receiver.key,5.1,receiver.tone,true);
 }
 if(s.id!==paperHomeRoom)return;
 const q=paperRoute(s),hand=paperAt();
 if(!q&&dist(s.p,hand)<5.32)d.diamond(...project(hand,.71),4.41,'#fff0bf','#273747',1.29);
 if(!q)return;
 const k=paperLand(s),[sx,sy]=paperDesk(s,k),room=areas[s.id],stand={x:room.x+sx,y:room.y+sy};
 const from=dist(s.p,stand)<5.83?stand:q.pos;
 // Footmarks change shape with the object that received the paper.
 // Do not reveal a route rejected at the ledger, even as offscreen help.
 for(const offset of [-2.71,-1.67,-.69,.11]){
   const p=ahead(q.pos,q.angle,offset);
   if(dist(s.p,p)>8.76)continue;
   const [x,y]=project(p,.096);
   const aheadDot=ahead(p,q.angle,.32);
   if(k==='return'){
     const a=project(aheadDot,.098);
     d.segment(x,y,...a,q.tone,1.9);
     d.circle(...a,2.73,q.tone,coal,.79);
   }else{
     const arms=[ahead(p,q.angle+PI/2,.193),ahead(aheadDot,q.angle+PI/2,.193),ahead(aheadDot,q.angle-PI/2,.193),ahead(p,q.angle-PI/2,.193)];
     d.shape(arms.map(o=>project(o,.102)),null,q.tone,1.833);
   }
 }
 if(s.pin!==q.to)return;
 const [x,y]=project(from,.781),minX=36,maxX=w-36,minY=portrait?148:114,maxY=h-(portrait?218:94),inside=x>=minX&&x<=maxX&&y>=minY&&y<=maxY;
 if(inside){emblem(d,x,y-15,k,6.1,q.tone,true);return;}
 const [px,py]=project(s.p,.761),a=Math.atan2(y-py,x-px),r=14;
 const tx=clamp(x,minX,maxX),ty=clamp(y,minY,maxY);
 d.shade(tx,ty,40,42,.923);
 emblem(d,tx,ty,k,6.83,q.tone,true);
 const point=(off,u)=>[tx+cos(a+off)*u,ty+sin(a+off)*u];
 d.shape([point(-.47,r),point(0,r+5),point(.47,r)],q.tone,coal,1.35);
}
