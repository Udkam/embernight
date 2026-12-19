import {hubY,lower} from './ground.js';
import {bridgePose,wellFoot} from './well-layout.js';

const {min,max,abs,sin,cos}=Math;
const surveys=[];
export const withinWell=line=>line.every(([x,y])=>x>=-24.8&&x<14.3&&abs(y-hubY)<12.4);

// Scan just the two fixed walking levels. A cell is less than one pixel
// at the paper window's scale. Merge horizontal spans before painting so
// there are no subpixel cracks. The moving deck has its own true pivot.
export function wellBands(deep){
 const key=deep?1:0;
 if(surveys[key])return surveys[key];
 const rows=[],pitch=.43;
 for(let j=-29;j<29;j++){
  const y=hubY+j*pitch, runs=[];
  let a=null;
  for(let i=-58;i<=34;i++){
   const x=i*pitch;
   const over=wellFoot(x+pitch*.5,y+pitch*.5,'still',deep,.021)!=null;
   if(over&&a==null)a=x;
   if(!over&&a!=null){runs.push([a,x]);a=null;}
  }
  if(runs.length)rows.push({y,h:pitch,runs});
 }
 surveys[key]=rows;return rows;
}

export function pivotFootprint(p,turn=0){
 const {yaw}=bridgePose(p.bridge,turn),a=sin(yaw),b=cos(yaw);
 return [[-2.15,-6.1],[2.15,-6.1],[2.15,6.1],[-2.15,6.1]].map(([x,y])=>({
  x:b*x+a*y,y:hubY-a*x+b*y,
 }));
}

export function drawWell(d,s,k,co,r){
 const p=s.p;
 if(p.x< -25-1.65*r/k||p.x>14.4+1.65*r/k||abs(p.y-hubY)>12.43+1.14*r/k)return;
 const deep=lower(p),[x,y]=co({x:0,y:0});
 const paper=(below,tone)=>{
  const c=d.c;
  c.beginPath();
  for(const row of wellBands(below))for(const [a,b] of row.runs)
   c.rect(x+k*a,y+k*row.y,k*(b-a),row.h*k+.095);
  c.fillStyle=tone;c.fill();
 };
 paper(false,deep?'#29505a96':'#698688');
 if(!deep)paper(true,'#1944588a');
 const plate=pivotFootprint(p,s.tide.turn||0).map(co);
 const tint=s.tide.turn?'#b99161':deep?'#465664':'#aa8862';
 d.shape(plate,tint,'#081823',1.74);
 d.shape(plate,null,deep?'#54858f':'#ecd2a2',.71);
 d.circle(...co({x:0,y:hubY}),min(2.61,max(1.58,k*1.03)),'#282637','#d7b678',.86);
 if(deep)paper(true,'#63c7cb');
 for(const side of [-1,1]){
  const pt=(x,y)=>co({x:side*x,y:hubY-side*y});
  for(let j=0;j<4;j++){
   const size=1.42-j*.18,z=6.48-1.21*j;
   d.segment(...pt(8-size,z),...pt(8+size,z),deep?'#112938':'#c3dacd',.84);
  }
 }
 if(deep){
  d.segment(...co({x:-6.42,y:hubY}),...co({x:6.42,y:hubY}),'#10323b',.89);
 }
}
