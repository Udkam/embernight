import {exchangeBoss,exchangeRoom,marks,markAt,setup} from './star-exchange.js';
import {areas,ahead,clamp,TAU,PI} from '../land.js';
import {figure,sleevePair} from './pole-star-tailor.js';
import {starBraceReady} from './pole-star-motion.js';
import {topLayout} from '../tide/ribbon.js';

const polygon=(x,y,r,n)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n),y+r*Math.sin(i*TAU/n)]);
function cast(b,loop,lo,hi,c,lit=0){
 b.cap(loop,hi,c,lit);
 loop.forEach((q,i)=>b.side(q,loop[(i+1)%loop.length],lo,hi,c,1,lit));
}
export function surveyor(T,batch,mat){
 const {root:body,front,coat}=figure(T,exchangeBoss,'SurveyTabard');
 const b=batch(),base=polygon(0,.092,.615,8),neck=polygon(0,0,.393,8);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  const hem=k=>[base[k][0],.56+.176*Math.sin(PI*k*.5),base[k][1]];
  const collar=k=>[neck[k][0],1.72,neck[k][1]];
  b.facet([hem(i),collar(i),collar(j),hem(j)],i===5?'ded1a8':i%2?'3e394c':'2e2b42',false);
  if(i<4){
   const a=collar(i),q=collar(j);
   const tip=[base[i][0]*1.28,.375,base[i][1]+.24];
   b.facet([a,q,tip],i%2?'785267':'563953',true);
   b.facet([a,[a[0]+.039,1.728,a[2]+.024],tip],'bb945d',true);
  }
 }
 cast(b,polygon(0,.021,.551,8),.956,1.061,'876042');
 cast(b,polygon(0,-.022,.455,8),1.627,1.796,'ae8749');
 cast(b,polygon(0,-.06,.29,8),1.71,2.127,'554258');
 cast(b,polygon(0,-.166,.235,8),1.81,2.186,'d4bea0');
 cast(b,polygon(.053,-.376,.094,6),1.881,2.097,'432536');
 cast(b,polygon(.059,-.448,.046,6),1.964,2.035,'ffdf94',.207);
 // A sloped copper sight and split ivory crest. The opening faces
 // the same way as the fork even at a steep overhead camera angle.
 cast(b,polygon(0,-.061,.354,8),2.106,2.213,'513453');
 cast(b,polygon(0,-.061,.314,8),2.209,2.276,'77536b');
 for(const k of [-1,1]){
  b.facet([[k*.207,2.077,-.214],[k*.337,2.123,.099],[k*.215,2.562,.321],[k*.097,2.44,.141]],'d1ad76',true);
  b.facet([[k*.095,2.311,.103],[k*.215,2.562,.321],[k*.119,2.203,-.168]],'f4e3b4',true);
 }
 b.line([0,-.342],[0,.227],.061,2.278,'e3ab57');
 const shell=b.bake(mat);shell.name=exchangeBoss+'Body';shell.position.y=-.74;coat.add(shell);
 for(let i=0;i<2;i++){
  const foot=batch();cast(foot,polygon(0,-.064,.146,6),-.571,.055,'302a3d');
  cast(foot,polygon(0,-.128,.176,7),-.639,-.513,'412e35');
  cast(foot,polygon(0,-.064,.155,6),-.411,-.362,'b59561');
  const j=new T.Group();j.name='SurveyBoot'+i;j.position.set(i*.48-.24,.73,0);
  j.add(foot.bake(mat));front.add(j);
 }
 sleevePair(T,batch,mat,front,'Survey','483855','cab47e','4b3432');
 const dial=new T.Group();dial.name='SurveyFork';dial.position.set(.51,1.18,-.37);front.add(dial);
 const ring=batch();
 cast(ring,[[-.059,-1.204],[.059,-1.204],[.059,.717],[-.059,.717]],-.057,.049,'754731');
 ring.line([0,.718],[0,-1.15],.068,.053,'dfb66b',.074);
 cast(ring,polygon(0,.717,.106,6),-.091,.092,'ac7f43');
 // Thicken both sides of the open rim. A straight cut rolls it onto
 // edge and must still have a silhouette from the other side.
 for(let i=0;i<21;i++){
  const point=(j,r)=>[r*Math.cos(j*PI/12),-1.21+r*Math.sin(j*PI/12)];
  const loop=[point(i,.67),point(i+1,.67),point(i+1,.538),point(i,.538)];
  cast(ring,loop,-.052,.061,i>=17?'e9c179':'ba8e4b',.061);
  ring.facet(loop.map(([x,z])=>[x,-.052,z]),'b57a42',false,.06);
 }
 ring.ring([0,-1.21],.425,.048,.063,'dab982',24,.088,PI,PI*2.31);
 for(let i=0;i<5;i++)ring.line([0,-1.21],[.535*Math.cos(i*1.31),-1.21+.535*Math.sin(i*1.31)],.041,.069,'b79862',.069);
 cast(ring,polygon(0,-1.21,.132,8),-.11,.127,'552f38');
 cast(ring,polygon(0,-1.21,.071,6),.127,.179,'efd698',.169);
 dial.add(ring.bake(mat));return body;
}
export {starCourt} from './night-summit.js';
export function exchangeSight(d,s,project,L){
 if(s.id!==exchangeRoom)return;
 const q=s.fight?.exchange;
 if(!q)return;
 if(q.state==='recover'&&q.cut==='arc'){
   const z=s.fight.strokes?.find(v=>v.kind==='starCut'&&!v.fired&&!v.cut&&!v.hit);
   if(z){
     const ready=starBraceReady(s,z),p=ahead(z,z.a,z.r*.92);
     const pin=(x,y)=>project(ahead(ahead(p,z.a,x),z.a+PI*.5,y),.1);
     // A pair of bent prongs, which meet only while a correctly timed
     // guard can actually reach this sweep. The rail has no prongs.
     for(const k of [-1,1]){
      const gap=ready?.063:.248;
      const pts=[pin(-.32,k*.561),pin(.114,k*.371),pin(.114,k*gap)];
      d.shape(pts,null,'#2e2534',ready?8.3:6.5,false);
      d.shape(pts,null,ready?'#ffe794':'#c8c0be',ready?4.4:2.36,false);
     }
   }
 }
 if(q.state!=='forecast'&&q.state!=='landed')return;
 const mid=areas[s.id],truePlace=markAt(q.index,mid);
 // The loose paper lies under the actors. The real pin strikes the
 // stone once, leaving an unobscured silhouette for the cut itself.
 const [x,y]=project(truePlace,.086);
 if(q.state==='forecast'){
   const fall=clamp((q.due-s.fight.timer)/setup,0,1);
   const [qx,qy]=project(truePlace,.22+1.01*(1-(1-fall)**4));
   const p4=Array.from({length:4},(_,i)=>project(ahead(truePlace,i*TAU/4,.94),.084));
   d.shape(p4,null,'#2d2536',6.31);
   d.shape(p4,null,'#ffd574',3.35);
   d.segment(x,y,qx,qy,'#2d2536',7.74);
   d.segment(x,y,qx,qy,'#ffd365',3.13);
   d.shape(Array.from({length:8},(_,i)=>{
     const a=i*TAU/8,r=i%2===0?9.1:2.65;
     return [qx+Math.cos(a)*r,qy+Math.sin(a)*r*1.17];
   }),'#ffea90','#43272d',1.61);
   d.circle(qx,qy,2.3,'#fffdfa');
 }
 // The camera can crop one of the three stones on a narrow screen. Show
 // only a directional echo of the actual marked stone, never the false one.
 const right=L.w-18,head=topLayout(L);
 const top=Math.max(head.bossY+74,L.portrait?head.captionY+47:0,
  x<head.end+22?head.ringY+43:0,x>L.w-231?174:0);
 const bottom=L.h-(L.portrait?218:113);
 const hidden=y<(L.portrait||x>L.w-231?top:x<207?head.ringY+19:head.bossY+64);
 if(x<18||x>right||hidden||y>bottom){
   const tx=clamp(x,18,right),ty=clamp(hidden?Math.max(top,y+28):y,top,bottom);
   const a=Math.atan2(y-ty,x-tx);
   const f=(u,v)=>[tx+u*Math.cos(a)-v*Math.sin(a),ty+u*Math.sin(a)+v*Math.cos(a)];
   d.shape([f(12,0),f(-7,-8),f(-5,0),f(-7,8)],'#423046','#f8df9c',2.3);
   d.circle(...f(-9,0),2.8,'#f8df9c','#372c3a',1.13);
 }
}
