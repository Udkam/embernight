import {watchState,waterLine,floatHead} from './lock-watch.js';
import {lockBeats,lockLocal,lockNames,lockPads,watch} from './lock-layout.js';
import {ahead,PI,TAU,clamp} from '../land.js';

const brine='#baf4e4',slate='#181b2d',brass='#ffd6a5';
export function lockMarks(d,s,project){
 const q=watchState(s);if(!q)return;
 const m=q.scene;
 if(m?.stage<2){
   const t=clamp((s.fight.timer-m.since)/lockBeats.drop);
   if(!m.counter){
     // Read the actual salt/water silhouettes. The faint footprint warns of
     // the full drop radius before the old last-moment strike marker arrives.
     for(let j=0;j<12;j++){
       const a=j*TAU/12;
       d.segment(...project(ahead(m.p,a,lockBeats.radius),.159),...project(ahead(m.p,a+.31,lockBeats.radius),.159),
         t>.75?'#fed9a4':'#bd9a70b8',t>.75?2.121:1.442);
     }
     const [x,y]=project(m.wheel,.82);
     if(t>.109)d.arc(x,y,13.7,-PI*.5,-PI*.5+(1-t)*TAU,brine,1.58);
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
 if(m?.jammedAt!=null){
   const a=m.row*PI*.5,p=m.p,at=(x,w)=>project(ahead(ahead(p,a,x),a+PI*.5,w),.178);
   // Foam splits around the original submerged plummet. These are a
   // consequence marker, not another damage boundary or a new interaction.
   for(const side of [-1,1])d.shape([at(-.68,side*.48),at(-.36,side*.83),at(.78,side*.96)],null,'#edf1d9',2.38,false);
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
 const [a,b]=waterLine(z);
 d.segment(...project(a,.159),...project(b,.159),ready?'#cff3ec':'#97c0bb',thick+.546);
 // Only the edge and matching square notches are outlined; the 3D water
 // itself stays under actors and leaves physical islands unswamped.
 for(const [x,y,w,h] of lockPads){
   if(z.flood*y<=0)continue;
   for(const k of [-1,1]){
     const side=y-h*z.flood,dx=x+k*w;
     d.shape([project(lockLocal([dx-k*.345,side]),.178),project(lockLocal([dx,side]),.178),
       project(lockLocal([dx,side+z.flood*.332]),.178)],null,'#f2e8bf',2.073,false);
   }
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
