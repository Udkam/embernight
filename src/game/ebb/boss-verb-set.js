import {netRail} from './boss-verb-stages.js';

export function paintBossVerb(d,z,path,project,t,ready,reduced=false){
 if(z.kind==='iceSweepNet'){
  const w=netRail(z),r=z.r,len=z.reach;
  const seam=[z.netNotch-z.netSlit,z.netNotch+z.netSlit],ink=ready?'#ffefc5':'#b6e4e1';
  const band=(from,to,low,high,fill,stroke,line)=>d.shape([path(from,low),path(to,low),path(to,high),path(from,high)],fill,stroke,line);
  // The two strings move at the exact hit volume, with no cloth over the
  // open notch. Rope crosses repeat within each occupied strip only.
  for(const [a,b] of [[0,seam[0]],[seam[1],len]])for(const side of [-1,1]){
   const centre=w*side;
   band(a,b,centre-r,centre+r,ready?'#c9eecb6c':'#68c7d45d','#182939',5.6);
   band(a,b,centre-r,centre+r,null,ink,ready?3.25:2.18);
   d.segment(...path(a,centre),...path(b,centre),ready?'#f8f4c6':'#8fe7ed',ready?2.2:1.45);
   for(let i=1;i<6;i++){
    const x=a+(b-a)*i/6.0,dx=(i%2?1:-1)*.10;
    d.segment(...path(x-dx,centre-r*.81),...path(x+dx,centre+r*.81),'#223c58bd',2.1);
    d.segment(...path(x-dx,centre-r*.81),...path(x+dx,centre+r*.81),'#d9ffee',.97);
   }
  }
  for(const x of seam)for(const side of [-1,1]){
   // Knotted ends above the true opening. Nothing marks a blocked route as safe.
   d.diamond(...path(x,side*w),6.02,'#244358','#dcffee',1.79);
  }
  const [sx,sy]=path(0,0);
  d.circle(sx,sy,4.43,'#30526b','#b1eadd',1.37);
  return true;
 }
 if(z.kind!=='ledgerBead')return false;
 const {x,y}=z,[sx,sy]=project({x:z.sourceX,y:z.sourceY},.422),[qx,qy]=project(z,.075);
 const tone=ready?'#ffefae':z.verbStep===1?'#f1c484':'#e8a592';
 const bead=z.verbStep===1?'#936230':'#8d4e40';
 const rim=Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12;return project({x:x+z.r*Math.cos(a),y:y+z.r*Math.sin(a)},.037);
 });
 d.shape(rim,ready?'#db843660':'#c97a3828','#39282a',4);
 d.shape(rim,null,tone,2.65);
 // Each iron tally is engraved on two parts of the actual impact rim,
 // so the first/second mark survives when either body masks the centre.
 for(const u of [-.72,2.24]){
  const mark=(theta,r)=>project({x:x+r*Math.cos(theta),y:y+r*Math.sin(theta)},.071);
  for(let i=0;i<z.verbStep;i++){
   const angle=u+(i-(z.verbStep-1)*.5)*.23;
   const a=mark(angle,z.r-.162),b=mark(angle,z.r+.094);
   d.segment(...a,...b,'#38252b',5.24);d.segment(...a,...b,tone,2.63);
  }
 }
 if(!ready)d.segment(sx,sy,qx,qy,'#a1685528',1.20);
 const lift=ready?.10:reduced?.61:.31+.82*4*t*(1-t);
 const [bx,by]=project(z,lift);
 d.segment(qx,qy,bx,by,'#e7bb925e',1.43);
 d.diamond(bx,by,10.62,bead,tone,2.02);
 d.segment(bx-3.05,by-(z.verbStep===2?1.78:0),bx+3.05,by-(z.verbStep===2?1.78:0),'#fff2d1',1.79);
 if(z.verbStep===2)d.segment(bx-2.93,by+1.72,bx+2.93,by+1.72,'#fff2d1',1.79);
 if(ready)d.circle(qx,qy,9.21,'#f9ae5251',tone,1.22);
 return true;
}
