// The north crossing carries the wet scroll test. Each of the other five
// streets first crosses the exposed stone stair, then reaches a trade.
import {heart} from './delta.js';
import {mountSandLanding} from './fallen-beach.js';
import {carpentry} from './festival-joinery.js';

import {laneFrame} from './sounding-lane.js';
const {cos,sin,ceil}=Math;
const scheme={
 Wick:['8a5740','703d31','bd8252','55372f'],
 Silt:['62625b','87765c','777161','675b4e'],
 Crust:['8e9996','6d8487','527179','778d93'],
 Catch:['5c554b','75695d','635249','504d46'],
 Dust:['82715a','635849','6f6251','8a705a']
};


function crossDrain(b,at,d,r,colour){
 const {face,beam}=carpentry(b);
 face([at(d,-r),at(d,r),at(d+.218,r),at(d+.218,-r)],'2f302b');
 for(let i=0;i<5;i++)beam(at(d+i*.051,-r,.006),at(d+i*.051,r,.006),.032,.024,colour);
}

// Exposed steps follow the ebb. The same stone is visible at every
// threshold, but not in the same state of repair.
function course(link,b,hired){
 const {face,beam}=carpentry(b),{r,point,len,tail}=laneFrame(link);
 const id=link.end,colours=scheme[id];
 const width=r-.225;
 const ice=id==='Crust';
 const stop=hired?len:len+tail;
 const run=(d,u,h=0)=>point(d,u,h-.023);
 const quad=(a,u,z,v,h,c,k=1)=>face([run(a,u,h),run(a,v,h),run(z,v,h),run(z,u,h)],c,0,k);
 // The lip of the step is below the main square. No rail, paint,
 // or ornamental bollard crosses the old ferry trial.
 let k=0;
 const start=id==='Crust'?5.01:4.087;
 quad(start,-r,stop,r,-.134,colours[3]);
 const cap=hired?stop:len+.032;
 for(let i=0,n=ceil((cap-start)/(ice?1.273:.847));i<n;i++){
  const a=start+(cap-start)*i/n,c=start+(cap-start)*(i+1)/n;
  const seam=i%3===1?[.821]:i%3===0?[-1.637,.298]:[-.785];
  let first=-width;
  for(const end of [...seam,width]){
   const h=i===n-1?0:-.011*sin(k*1.332);
   const tint=colours[(++k+2*i)%4];
   const stone=i<4?['9e9580','8a8778','9d9582','908676'][k%4]:tint;
   const groove=i===n-1&&hired?0:.026;
   quad(a,first,c-groove,end-.016,h,stone,.87+.136*sin(k));
   quad(a,first,c-groove,first+.041,h+.003,'827a66',.76);
   face([run(a,first,h),run(a,end,h),run(a,end,-.152),run(a,first,-.152)],'615545');
   if(i===1||i===4||i===6){
    const d=a+.027;
    quad(d,first+.05,d+.057,end-.088,h+.003,'d5c5a2',.83);
   }
   first=end;
  }
 }
 if(!hired)nearTrade(id,b,run,len,tail,width);
 for(const side of [-1,1]){
  const at=(q,x,h=0)=>run(q,side*(r+x),h);
  const wall=(q,f)=>[at(q,-.225,.0),at(q,0,0),at(q,.042,-.154),at(q,.201,-.681),
     at(q,.437+f,-1.164),at(q,.68+f,-2.139)];
  let wallA=wall(start,0);
  const n=ceil((stop-start)/1.215);
  for(let i=0;i<n;i++){
   const c=start+(stop-start)*(i+1)/n,wallB=wall(c,.171*cos(i+side));
   for(let j=0;j<5;j++)face([wallA[j],wallB[j],wallB[j+1],wallA[j+1]],
    [ice?'99b0b2':'858073','564a3a','3d3431','2a3236','1a252a'][j],0,.841+.161*cos(i*2.093+side));
   wallA=wallB;
  }
 }
}

function nearTrade(id,b,at,len,tail,w){
 const {face,beam}=carpentry(b);
 const end=len+tail,tones=scheme[id];
 // Dark timber lies below the smooth street paving. The grain, the
 // horizontal tracks and the passage for the ferry share one level.
 const span=(d,z,u,v,h,t,k)=>face([at(d,u,h),at(d,v,h),at(z,v,h),at(z,u,h)],t,0,k);
 if(id==='Crust'){
  // The ice is fractured lengthwise. A line of ground frost ends at
  // each crossing of the actual knotted rope.
  const r=[[-w,-1.81,-.476,1.16,w],[-w,-1.055,.184,1.727,w],[-w,-1.573,.847,1.461,w]];
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const u=len+tail*j/2+.032,v=len+tail*(j+1)/2;
   face([at(u,r[j][i]),at(v,r[j+1][i]),at(v,r[j+1][i+1]-.024),at(u,r[j][i+1]-.024)],tones[(i+j)%4]);
   if(i)beam(at(u,r[j][i],.007),at(v,r[j+1][i],.007),.037,.019,'94aeb5');
  }
  return;
 }
 const n=ceil(tail/.736);
 for(let i=0;i<n;i++){
  const a=len+.027+tail*i/n,z=len+tail*(i+1)/n-.012;
  const cols=[-w,-1.317,-.23,.845,1.923,w];
  for(let j=1;j<cols.length;j++)span(a,z,cols[j-1],cols[j]-.018,-.01,tones[(i+j*5)%4],.88+.13*sin(i*2+j));
 }
 if(id==='Silt'){
  // Beyond the fold the west shoulder enters the potter's floor first.
  // Don't draw a transverse grate on top of the wet workshop floor.
  crossDrain(b,at,len+1.469,w,'786854');
 }else{
  crossDrain(b,at,len+3.748,w,'967356');
  crossDrain(b,at,len+6.287,w,'795845');
 }
}
export function mountMarketStreet(link,batch,light,landing){
 if(link.street!==heart||!scheme[link.end])return;
 const apron=link.end==='Dust'?mountSandLanding:landing;
 if(!apron&&link.end!=='Silt'&&link.end!=='Crust')return;
 const b=batch();course(link,b,!!apron);
 const mat=light.material();mat.uniforms.printGain={value:0};
 const mesh=b.bake(mat);
 mesh.name='LowStreet'+link.end;
 if(apron)mesh.add(apron(link,batch,light));
 return mesh;
}
