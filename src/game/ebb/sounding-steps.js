// One open quay runs into the bowl square. The stair and first plaza
// share a profile with support(), down to the millimetre on both lips.
import {loftLevel,netLoft} from './sounding-loft.js';
import {plat,courses} from '../terrain.js';
import {carpentry,stain} from './festival-joinery.js';
import {gateAt} from './moon-pool.js';
const {hypot,ceil,abs,sin}=Math;

export function gradeSquare(o,b){
 landingStone(o,b);
 const [left,west,north]=[o.edge[4],o.edge[5],o.edge[6]];
 const cuts=[left[0],west[0],-4.415,0,o.edge[7][0],o.edge[0][0]];
 const extent=x=>{
   const f=abs(x);
   return f<=-west[0]? -north[1]+f*(west[1]-north[1])/west[0] : west[1]*(-left[0]-f)/(left[0]-west[0]);
 };
 const dot=(x,z)=>[x,.017+loftLevel(o.y+z,o.x+x),z];
 const tint=stain('646d6b');
 let prev;
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],d=cuts[i],n=d<=-4?ceil((d-a)/.343):1;
  for(let j=i===1?0:1;j<=n;j++){
   const x=a+(d-a)*j/n,z=extent(x);
   const line=[];
   // The crease at the western apron is important. Keep the remaining
   // broad unbroken slabs open beneath the central cutscene.
   for(let k=0;k<=68;k++){
    const y=z*(k-34)/34;
    line.push(dot(x,y));
    if(prev&&k){
     const strip=[prev[k-1],line[k-1],line[k],prev[k]];
     if(abs(prev[0][2])<.001)strip.pop();
     if(z<.001)strip.splice(1,1);
     b.facet(strip,tint,true);
    }
   }
   prev=line;
  }
 }
}

export function squareFoundation(o,b){
 const {face}=carpentry(b);
 o.edge.forEach(([x,z],i)=>{
  const [a,d]=o.edge[(i+1)%o.edge.length],n=ceil(hypot(a-x,d-z)/.795);
  const at=(t,w,h)=>{
   const u=x+(a-x)*t/n,v=z+(d-z)*t/n;
   return [u*w,loftLevel(o.y+v,o.x+u)+h,v*w];
  };
  for(let k=0;k<n;k++){
   const p=at(k,1,.017),q=at(k+1,1,.017);
   // No black wall rises through the lowered quay at the old seam.
   if(p[0]<-12.492&&Math.max(abs(p[2]),abs(q[2]))<5.129)continue;
   face([p,q,at(k+1,1,-.895),at(k,1,-.895)],'413b37');
   face([at(k,1,-.895),at(k+1,1,-.895),at(k+1,1,-2.791),at(k,1,-2.791)],'17222a');
   if(gateAt(o,p[0],p[2],.112)||gateAt(o,q[0],q[2],.112))continue;
   if(p[2]<-7.61)continue;
   const shade=.856+.163*sin(i*1.451+k*2.412);
   const end=k+.984,wide=1.012+.009*sin(k*4.72);
   const shape=[[.977,.028],[.986,.067],[wide,.054],[wide+.003,-.066],[wide-.001,-.416],[wide+.016,-.932],[wide+.045,-1.48]];
   for(let j=1;j<shape.length;j++){
    const l=shape[j-1],r=shape[j];
    face([at(k,...l),at(end,...l),at(end,...r),at(k,...r)],
       ['','615e50','918572','756b57','48463d','383a37','213037'][j],0,shade);
   }
   for(const s of [k,end])face(shape.slice(0,4).map(r=>at(s,...r)),'544a3f',0,shade);
  }
 });
}

// The adjacent terrain atlas draws the foundation up to -9 mm. This
// skin crosses the old boundary continuously, underneath the three lips.
export function landingStone(o,b){
 const base=stain('514e44');
 const here=plat(netLoft.lots[0]);
 const v=(a,z)=>[a-o.x,loftLevel(z,a)+.009,z-o.y];
 for(const quad of courses(here,.206)){
  if(quad.length<4){
    b.facet(quad.map(p=>v(...p)),base,true);
    continue;
  }
  const [[x,y],[u],[q,z],[d]]=quad;
  const n=Math.max(1,ceil(Math.max(u-x,q-d)/.225));
  let low=v(x,y),high=v(d,z);
  for(let j=1;j<=n;j++){
    const lo=v(x+(u-x)*j/n,y),hi=v(d+(q-d)*j/n,z);
    b.facet([low,lo,hi,high],base,true);
    low=lo;high=hi;
  }
 }
}
