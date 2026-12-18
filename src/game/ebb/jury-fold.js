import {ahead,clear,direction,dist,PI,clamp} from '../land.js';
import {juryRoom} from './jury-director.js';

export const juryFold='juryFold',foldWidth=.98,foldPower=15,foldTravel=.68,foldHold=.18;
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
 if(z.t<z.wind||z.t-z.wind>foldTravel+.024)return false;
 const [back,front]=foldFront(z);
 return x>=back-pad&&x<=front+pad&&Math.abs(y)<=z.r+pad;
}
export function validJuryFold(z){
 return z.kind===juryFold&&z.shape===juryFold&&z.verbStep===1&&z.r===foldWidth&&
  z.power===foldPower&&z.reach>=4.17&&z.reach<=9.66&&z.life-z.wind<=foldTravel+foldHold+.00001;
}
export function paintJuryFold(d,z,path,ready,reduced){
 if(z.kind!==juryFold)return false;
 const {shape,segment}=d,w=z.r,l=z.reach;
 const panel=(a,b,q=0)=>[path(a,-w+q),path(b,-w+q),path(b,w-q),path(a,w-q)];
 shape(panel(0,l),'#1a18313c','#302332d6',4.1);
 const lip='#eed1ad',mute='#d5c6e6';
 for(const side of [-1,1])for(let x=.24;x<l-.15;x+=.61)
   segment(...path(x,w*side),...path(Math.min(x+.31,l),w*side),lip,1.58);
 // At rest the same parallel rails show where a shade can travel. Only
 // the moving fold is solid; the stained surface it has left is not a hit.
 const [back,front]=foldFront(z);
 if(!ready){
   shape(panel(.08,.5,.075),'#2b234eae',lip,2);
   for(let x=1.05;x<l-.2;x+=1.05){
    segment(...path(x-.18,-.22),...path(x+.10,0),mute,1.41);
    segment(...path(x+.10,0),...path(x-.18,.22),mute,1.41);
   }
 }else{
   if(back>0)shape(panel(0,back,.10),'#281c4935',null,0);
   if(z.t-z.wind<=foldTravel+.024){
    shape(panel(back,front,.005),'#5e497de5',lip,reduced?2:2.8);
    segment(...path(front,-w),...path(front,w),'#fff0c4',3.0);
   }
 }
 return true;
}
