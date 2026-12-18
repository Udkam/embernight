import {ahead,clear,direction,dist,lerp,lineFree,PI} from '../land.js';
import {postRoom} from './postflight.js';

export const postPacket='sortPacket',packetWidth=.664,packetSpeed=12.17,packetLength=1.42;
const postalFree=(from,to,r)=>{
 if(!lineFree(postRoom,from,to,r))return false;
 const n=Math.ceil(dist(from,to)/.19);
 for(let i=0;i<=n;i++)if(!clear(lerp(from,to,i/(n||1)),r,postRoom))return false;
 return true;
};
// No paper passes through a cabinet or hangs over either bank. Both a lateral
// exit and the far end must be available before choosing this dispatch.
export function packetPlan(e,p){
 const a=direction(e,p),base=ahead(e,a,e.r*.76),d=dist(base,p);
 if(d<4.08||d>9.24)return null;
 const reach=d+.61,tip=ahead(base,a,reach);
 if(!postalFree(base,tip,packetWidth+.118)||
    !postalFree(p,ahead(p,a,1.43),.455)||
    ![-1,1].some(k=>postalFree(p,ahead(p,a+k*PI*.5,1.76),.455)))return null;
 return {a,base,reach};
}
export const packetTime=z=>(z.reach+packetLength)/packetSpeed;
export function packetEnds(z){
 const head=Math.max(0,z.t-z.wind)*packetSpeed;
 return [Math.min(z.reach,Math.max(0,head-packetLength)),Math.min(z.reach,head)];
}
export function packetHit(z,x,y,pad){
 const [lo,hi]=packetEnds(z);
 return z.verbThrown&&hi>lo&&x>=lo-pad&&x<=hi+pad&&Math.abs(y)<=z.r+pad;
}
export function validPacket(z){
 return z.kind===postPacket&&z.shape===postPacket&&z.verbStep===1&&z.r===packetWidth&&z.power===14&&
  [z.x,z.y,z.a,z.reach].every(Number.isFinite)&&z.reach>=4.69&&z.reach<=9.86&&
  Math.abs(z.life-z.wind-packetTime(z))<.003&&
  postalFree(z,ahead(z,z.a,z.reach),packetWidth+.118);
}
export function paintPacket(d,z,path,ready){
 ready=ready&&z.verbThrown;
 const [from,to]=ready?packetEnds(z):[0,z.reach];
 if(ready&&to<=from)return;
 const w=z.r,shape=[path(from,-w),path(to,-w),path(to,w),path(from,w)];
 d.shape(shape,ready?'#db6656a0':'#61294629','#301e2ee6',ready?5.41:4.83,true);
 d.shape(shape,null,ready?'#fff0b9':'#f1b282',ready?2.6:1.92,true);
 const nose=ready?to:Math.min(.61,z.reach);
 const short=Math.min(.38,nose-from);
 d.shape([path(nose-short,-w*.55),path(nose,0),path(nose-short,w*.55)],null,'#fff1c9',2.07,false);
 if(ready&&to-from>.33){
  const seam=from+(to-from)*.44;
  d.shape([path(from+.077,-w*.48),path(seam,0),path(from+.077,w*.48)],null,'#853642',1.74,false);
 }
}
