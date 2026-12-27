import {sealCuts,sealRadius} from './spring-seal-cut.js';

// Grow the wet ink inwards without moving any of the four collision edges.
// The open central strip stays completely clear, even at full pressure.
function printField(d,z,path,t,ready,thick){
 const gap=z.docketGap,w=z.r;
 const late=z.wind-z.t<.361;
 const level=Math.min(1,Math.max(0,t));
 const creep=1-(1-level)**1.6;
 for(const side of [-1,1]){
   const at=(x,y)=>path(side*x,y);
   const rect=(a,b,c,e)=>[at(a,c),at(b,c),at(b,e),at(a,e)];
   const held=ready?'#c5371ab5':late?'#bb321b74':'#a941305c';
   d.shape(rect(gap,w,-w,w),held,ready?'#ffe8a9':late?'#ffbe8a':'#8d3022',thick+.83);
   const centre=(w+gap)*.5,half=(w-gap)*.405;
   const frame=rect(gap+.105,w-.105,.104-w,w-.104);
   d.shape(frame,null,ready?'#6f241e':'#fff1b185',1.31);
   const engraving=ready?'#ffe395e5':late?'#8b1d1ad9':'#7926229c';
   const scale=half/sealRadius;
   sealCuts(side,(x,y,r,h)=>{
     d.shape(rect(centre+(x-r)*scale,centre+(x+r)*scale,
       (y-h)*scale*1.26,(y+h)*scale*1.26),engraving);
   });
   // Two wet strokes advance to meet opposite the central inscription.
   const space=half*1.26+.135,edge=w-.23,front=edge-(edge-space)*creep;
   for(const n of [-1,1]){
     d.shape(rect(gap+.21,w-.21,n*edge,n*front),ready?'#ffb0559b':'#98231ba6');
     d.shape([at(gap+.195,n*front),at(centre-.11,n*(front-.061)),
       at(w-.19,n*(front+.018)),at(centre+.091,n*(front+.057))],late?'#ffde8f':'#ffe0a19b');
   }
   d.segment(...at(gap,-w),...at(gap,w),'#5c251c',thick+2.45);
   d.segment(...at(gap,-w),...at(gap,w),'#fff5cf',thick+.79);
 }
}

// Both footprints are vertices from the exact same local slit as collision.
export function docketNotice(d,z,path,t,ready,thick,spring=false){
 const gap=z.docketGap;
 if(gap==null)return false;
 if(spring){printField(d,z,path,t,ready,thick);return true;}
 const w=z.r;
 for(const [u,v] of [[-w,-gap],[gap,w]]){
   const rect=[path(u,-w),path(v,-w),path(v,w),path(u,w)];
   d.shape(rect,ready?'#c5351da0':'#a738286b',ready?'#ffe79b':'#762f27',thick+.866);
   for(let j=0;j<3;j++){
     const n=u+(v-u)*(.197+.284*j);
     d.segment(...path(n,-.744*w),...path(n,w*(.413+.29*t)),ready?'#782914':'#feac8f93',1.3);
   }
 }
 for(const n of [-1,1]){
   d.segment(...path(n*gap,-w),...path(n*gap,w),'#fff4d9',2.966);
   d.shape([path(-gap,n*w*.89),path(0,n*w*1.153),path(gap,n*w*.89)],null,'#ffdeb2',1.37,false);
 }
 return true;
}
