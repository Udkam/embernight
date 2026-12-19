import {ahead,clear,direction,dist,PI,clamp} from '../land.js';
import {juryRoom} from './jury-director.js';

export const juryFold='juryFold',foldWidth=.98,foldPower=15,foldTravel=.68,foldHold=.18;
export const foldActive=foldTravel+.024;
const at=(base,a,x,y)=>ahead(ahead(base,a,x),a+PI*.5,y);
export function juryFoldPlan(s,e){
 const p=s.p,a=direction(e,p),base=ahead(e,a,.68),d=dist(base,p);
 if(d<3.1||d>8.2||s.fight.strokes?.some(z=>!z.cut&&!z.hit&&z.life>z.t))return null;
 const reach=Math.min(9.66,d+1.07);
 // Never meet the next wall or choose a footprint with no walking exit.
 const steps=Math.ceil(reach/.33);
 for(let i=0;i<=steps;i++)
  if(![-1,0,1].every(k=>clear(at(base,a,reach*i/steps,k*foldWidth),.08,juryRoom)))return null;
 if(![-1,1].some(k=>[.42,.84,1.26,1.68].every(n=>clear(at(p,a,0,k*n),.393,juryRoom))))return null;
 return {base,a,reach};
}
export function foldFront(z){
 const t=clamp((z.t-z.wind)/foldTravel);
 const front=z.reach*t;
 return [Math.max(0,front-.91),Math.min(z.reach,front+.43)];
}
export function juryFoldHit(z,x,y,pad){
 if(z.t<z.wind||z.t-z.wind>foldActive)return false;
 const [back,front]=foldFront(z);
 return x>=back-pad&&x<=front+pad&&Math.abs(y)<=z.r+pad;
}
export function validJuryFold(z){
 return z.kind===juryFold&&z.shape===juryFold&&z.verbStep===1&&z.r===foldWidth&&
  z.power===foldPower&&z.reach>=4.17&&z.reach<=9.66&&z.life-z.wind<=foldTravel+foldHold+.00001;
}
export function paintJuryFold(d,z,path,ready,reduced,pad=0){
 if(z.kind!==juryFold)return false;
 if(z.cut||z.hit||z.t>=z.life||z.t-z.wind>foldActive)return true;
 const {shape,segment}=d,w=z.r+pad,l=z.reach;
 const panel=(a,b,q=0)=>[path(a,-w+q),path(b,-w+q),path(b,w-q),path(a,w-q)];
 const [back,front]=foldFront(z),edge=ready?front+pad:-pad;
 const lip='#f4dab2';
 if(edge<l+pad){
   // The unwound leaf is as long as the possible sweep. End it at the
   // true stopping point. The ink washes out behind the moving crease.
   shape(panel(edge,l+pad),'#efd7ae42','#2c1e22d9',3.36);
   for(const side of [-1,1]){
     segment(...path(edge,w*side),...path(l+pad,w*side),lip,1.671);
     const inset=side*(w-.155);
     segment(...path(edge,inset),...path(l+pad,inset),'#86362ce3',1.32);
     for(let x=l-.29;x>edge+.46;x-=.843){
       const u=x-.26+.147*Math.sin(x*13);
       shape([path(x,inset),path(u,inset),path(x-.033,inset*.733)],'#fbebe391');
     }
   }
   // Seal the leading end like the broken edge of a printed docket.
   const a=Math.max(edge,l+pad-.252);
   shape(panel(a,l+pad,.12),'#9c3126bd');
   segment(...path(l+pad,-w),...path(l+pad,w),lip,1.76);
 }
 if(!ready){
   const weight=clamp(z.t/z.wind);
   shape(panel(-pad,.43+pad),'#712e27ee',lip,2);
   for(const k of [-1,1]){
    const y=k*w*(1-.91*weight);
    segment(...path(-pad,k*w),...path(.43+pad,y),'#fff1c9',2.4);
   }
   const crease=.444+Math.max(0,l-.926)*(reduced?.299:weight*weight);
   shape([path(crease-.041,-.78*w),path(crease+.23,.173*w),
     path(crease,.78*w),path(crease-.22,.11*w)],'#f9eccc74');
 }else{
   const a=back-pad,b=front+pad,crease=a+.48*(b-a);
   shape(panel(a,b),'#4d2534de',lip,reduced?2:2.8);
   shape(panel(crease,b),'#e3b08ecc',null,0);
   shape([path(a,-w),path(crease,-w),path(b,-.51*w)],'#ffeed9ce');
   shape([path(a,w),path(crease,w),path(b,.61*w)],'#fff3e5a1');
   segment(...path(crease,-w),...path(crease,w),'#e39357',1.66);
   segment(...path(b,-w),...path(b,w),'#fff0c4',3.0);
 }
 return true;
}
