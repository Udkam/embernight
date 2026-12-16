import {watchState,waterLine,floatHead} from './lock-watch.js';
import {lockLocal,lockNames,lockPads,watch} from './lock-layout.js';
import {ahead,PI,TAU,clamp} from '../land.js';

const brine='#baf4e4',slate='#181b2d',brass='#ffd6a5';
const rectangle=(x,y,w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>lockLocal([x+u,y+v]));
export function lockMarks(d,s,project){
 const q=watchState(s);if(!q)return;
 const m=q.scene;
 if(m?.stage<2){
   const t=clamp((s.fight.timer-m.since)/1.39);
   for(const [i,k] of [m.p,m.wheel].entries()){
     if(m.counter)continue;
     const [x,y]=project(k,.172),col=i?brine:brass;
     const pts=Array.from({length:i?18:4},(_,j)=>project(ahead(k,(i?0:PI*.25)+TAU*j/(i?18:4),i?.553:.709),.174));
     d.shape(pts,slate,'#0b3340',4.8);d.shape(pts,null,col,2.199);
     d.text(i?'轮':'砣',x,y+3.69,14.1,col,'center','serif',660,25,.73);
     d.arc(x,y,13.5,-PI*.5,-PI*.5+t*TAU,col,1.83);
     if(!i){
       const [u,v]=project(k,.16+2.65*(1-t*t));d.segment(x,y,u,v,'#553931',4.461);d.segment(x,y,u,v,'#ffd299',1.756);
       d.diamond(u,v,7.8,'#b67751',brass,2.09);
     }
   }
   if(m.stage===1||m.counter){
     const y=.59*m.row;
     d.segment(...project(lockLocal([-9.81,y]),.132),...project(lockLocal([9.81,y]),.132),brine,2.527);
     for(const x of [-7.2,-4.8,-2.4,0,2.4,4.8,7.2]){
       d.shape([project(lockLocal([x-.29,y+.176*m.row])),project(lockLocal([x,y+.691*m.row])),
         project(lockLocal([x+.29,y+.176*m.row]))],null,'#ebffe1',1.88,false);
     }
   }
 }
 if(!m&&!q.first){
   const a=s.enemies.find(e=>e.hp&&e.model===watch[q.lead]);
   if(a){const [x,y]=project(a,3.394);d.diamond(x,y,4.74,q.lead?brine:brass,slate,1.19);}
 }
}

export function drawLockField(d,z,path,project,ready,t,thick){
 if(z.shape==='gaugerun'){
   d.shape([path(0,-z.r),path(z.reach,-z.r),path(z.reach,z.r),path(0,z.r)],'#56447d52','#dbe2ff',1.71);
   const f=floatHead(z),left=Math.max(0,f-.78),right=Math.min(z.reach,f+.78);
   d.shape([path(left,-z.r),path(right,0),path(left,z.r)],ready?'#e8f9e8':'#a0bde0','#274160',2.14);
   for(const j of [2,4,6,8])d.segment(...path(j,0),...path(j+.22,z.r*.82),'#e8faff',1.3);
   return true;
 }
 if(z.shape!=='sluice')return false;
 const points=waterLine(z);
 d.shape(points.map(x=>project(x,.156)),ready?'#459ba388':'#548f9d58',brine,thick+.546);
 for(const x of lockPads){
   if(z.flood*x[1]<=0)continue;
   d.shape(rectangle(...x).map(p=>project(p,.183)), '#e4d5a4bd','#f8f0c8',2.91);
 }
 for(let i=0;i<6;i++){
  const y=z.flood*(z.dry+(i+.648)*.97),x=-9+1.3*(i%2)+t*.79;
  d.segment(...project(lockLocal([x,y]),.163),...project(lockLocal([x+17.5,y]),.163),'#d5fff3a6',i%3?1.31:1.9);
 }
 return true;
}
export function lockMeters(d,s,L,top,gauge){
 const q=watchState(s),es=watch.map(k=>s.enemies.find(e=>e.hp&&e.model===k));
 if(!q||es.some(e=>!e))return false;
 const {width,bossX:x,bossY:y}=top,w=(width-17)/2;
 d.shade(x,y,width*1.31,71,.7);
 for(const [i,e] of es.entries()){
   const c=i?brine:brass,dx=x+(i-.5)*(w+17);
   d.text(L.portrait&&w<125?(i?'浮尺':'砣声'):lockNames[i],dx,y-13,L.portrait?17.4:20,c,'center','serif',727,w-7,2.34);
   if(q.scene||i===q.lead)d.diamond(dx-w*.45,y-13,3.91,c,slate,1.15);
   gauge(d,dx-w/2,y+10,w,11.39,e.hp/e.maxHp,c,i?'#203b45':'#623d37',i?1:0);
   gauge(d,dx-w*.46,y+23,w*.92,3.42,1-e.poise/e.maxPoise,'#eee0ad','#24321e');
 }
 return true;
}
