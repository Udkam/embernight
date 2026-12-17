import {exchangeBoss,exchangeRoom,marks,markAt} from './star-exchange.js';
import {areas,ahead,clamp,TAU,PI} from '../land.js';

const polygon=(x,y,r,n)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n),y+r*Math.sin(i*TAU/n)]);
function cast(b,loop,lo,hi,c,lit=0){
 b.cap(loop,hi,c,lit);
 loop.forEach((q,i)=>b.side(q,loop[(i+1)%loop.length],lo,hi,c,1,lit));
}
export function surveyor(T,batch,mat){
 const body=new T.Group();body.name=exchangeBoss;
 const coat=new T.Group();coat.name='SurveyTabard';body.add(coat);
 const b=batch(),base=polygon(0,0,.61,8),neck=polygon(0,0,.35,8);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  b.facet([[base[i][0],.56,base[i][1]],[base[j][0],.56,base[j][1]],
    [neck[j][0],1.81,neck[j][1]],[neck[i][0],1.81,neck[i][1]]],i%2?'4f5563':'92867c',false);
 }
 cast(b,polygon(0,-.06,.29,6),1.71,2.19,'b6aea0');
 cast(b,polygon(0,-.174,.166,6),1.9,2.08,'403a43');
 const shell=b.bake(mat);shell.name=exchangeBoss+'Body';coat.add(shell);
 for(let i=0;i<2;i++){
  const foot=batch();cast(foot,polygon(0,-.064,.146,6),-.66,.055,'484650');
  const j=new T.Group();j.name='SurveyBoot'+i;j.position.set(i*.48-.24,.73,0);
  j.add(foot.bake(mat));body.add(j);
 }
 const dial=new T.Group();dial.name='SurveyFork';dial.position.set(.51,1.18,-.37);body.add(dial);
 const ring=batch();cast(ring,polygon(0,-.49,.128,6),-.041,.043,'695e5e');
 ring.line([0,.85],[0,-1.15],.092,.053,'b89666',.22);
 ring.ring([0,-1.21],.67,.116,.061,'c9b484',28,.115,0,PI*1.56);
 ring.ring([0,-1.21],.48,.072,.065,'c9b484',24,.134,PI,PI*2.31);
 for(let i=0;i<5;i++)ring.line([0,-1.21], [.51*Math.cos(i*1.31),-1.21+.51*Math.sin(i*1.31)],.026,.069,'a9998f',.1);
 dial.add(ring.bake(mat));return body;
}
export function starCourt(batch,mat){
 const b=batch();
 marks.forEach(([x,y],n)=>{
   b.ring([x,y],1.29,.17,.035,'a9a098',12,.119);
   b.ring([x,y],.97,.046,.039,'7b8390',24,.119);
   for(let i=0;i<3;i++){
     const a=i*TAU/3+n*.22,pt=r=>[x+r*Math.cos(a),y+r*Math.sin(a)];
     b.line(pt(.54),pt(1.34),.05,.035,'c0b498',.103);
   }
   const other=marks[(n+1)%marks.length], dx=other[0]-x,dy=other[1]-y,len=Math.hypot(dx,dy);
   for(let i=1;i<Math.floor(len/1.36);i++){
     const t=i*1.36/len,basis=[x+dx*t,y+dy*t];
     b.line(basis,[basis[0]+dx*.018,basis[1]+dy*.018],.072,.027,'757d86',.04);
   }
 });
 return b.bake(mat);
}
export function exchangeSight(d,s,project,L){
 if(s.id!==exchangeRoom)return;
 const q=s.fight?.exchange;
 if(!q)return;
 if(q.state==='recover'&&q.cut==='arc'){
   const z=s.fight.strokes?.find(v=>v.kind==='starCut'&&!v.fired);
   if(z){
     const p=ahead(z,z.a,z.r*.93),k=project(p,.1);
     const a=project(ahead(p,z.a+PI*.5,.39),.1),b=project(ahead(p,z.a-PI*.5,.39),.1);
     d.shape([a,k,b],null,'#2e2534',7.9,false);
     d.shape([a,k,b],null,'#ffe09b',3.8,false);
   }
 }
 if(q.state!=='forecast'&&q.state!=='landed')return;
 const mid=areas[s.id],truePlace=markAt(q.index,mid);
 const marker=(p,decoy)=>{
   const p4=Array.from({length:4},(_,i)=>project(ahead(p,i*TAU/4,.96),.084));
   d.shape(p4,decoy?null:'#30274bb8','#2d2536',6.31);
   d.shape(p4,null,decoy?'#bdabc0':'#f9e0a8',decoy?2.1:3.35);
   if(decoy){
      const [x,y]=project(p,.084);
      d.segment(x-12,y-7,x+12,y+7,'#d6b6c4',1.98);
   }else{
      const [x,y]=project(p,.086),[qx,qy]=project(p,1.235);
      d.segment(x,y,qx,qy,'#2d2536',7.74);d.segment(x,y,qx,qy,'#f9e0a8',3.13);
      d.circle(qx,qy,4.7,'#f9e0a8','#2d2536',1.6);
   }
 };
 if(q.shade>=0)marker(markAt(q.shade,mid),true);
 marker(truePlace,false);
 // The camera can crop one of the three stones on a narrow screen. Show
 // only a directional echo of the actual marked stone, never the false one.
 const [x,y]=project(truePlace,.06),right=L.w-18,top=L.portrait?187:108,bottom=L.h-(L.portrait?218:113);
 if(x<18||x>right||y<top||y>bottom){
   const dx=x-L.w*.5,dy=y-L.h*.5,tx=clamp(x,18,right),ty=clamp(y,top,bottom),a=Math.atan2(dy,dx);
   const f=(u,v)=>[tx+u*Math.cos(a)-v*Math.sin(a),ty+u*Math.sin(a)+v*Math.cos(a)];
   d.shape([f(12,0),f(-7,-8),f(-5,0),f(-7,8)],'#423046','#f8df9c',2.3);
   d.circle(...f(-9,0),2.8,'#f8df9c','#372c3a',1.13);
 }
}
