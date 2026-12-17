import {direction,dist,cos,sin,clamp} from '../land.js';
import {lane} from './strokes.js';

const minimum=.072;
export function beginSharkWake(s,e,a,wind){
 // Preserve the old beat and cap. This is a wake behind a moving body, not
 // a second attack aimed at where the player was when the windup began.
 const cap=Math.min(9.626,dist(s.p,e)+.743);
 const z=lane(s,e,'foam',e,direction(e,s.p),0,.553,wind,.917,13,{wakeCap:cap});
 if(z){a.sharkWake=z.id;z.veiled=z.life;}
}
export function sampleSharkWake(s,e,a){
 if(a.sharkWake==null)return;
 const z=s.fight?.strokes?.find(q=>q.id===a.sharkWake);
 if(!z||z.cut)return;
 const {x,y}=a.origin;
 const laid=clamp((e.x-x)*cos(a.a)+(e.y-y)*sin(a.a),0,z.wakeCap);
 if(laid<minimum)return;
 z.x=x;z.y=y;z.a=a.a;
 z.reach=Math.max(z.reach,laid);z.veiled=0;
}
export function sharkWakeUnlaid(z,owner){
 // A parried or interrupted windup cannot leave a full-length wake.
 // Previously saved foam lacking wakeCap is deliberately left untouched.
 if(z.wakeCap==null||z.reach>=minimum)return false;
 if(owner.attack?.sharkWake!==z.id)z.cut=true;
 return true;
}
export function paintSharkWake(d,z,path,ready){
 if(z.kind!=='foam'||z.wakeCap==null||z.reach<minimum)return false;
 const {shape,segment}=d,len=z.reach,w=z.r;
 const edge=ready?'#ffe3b4':'#d4f4ea',water=ready?'#d4885668':'#407e8d57';
 const hull=[path(0,-w),path(len,-w),path(len,w),path(0,w)];
 shape(hull,water,'#14242dd9',3.48);
 const side=(x,y,u,v,colour,width)=>segment(...path(x,y),...path(u,v),colour,width);
 const dashes=Math.ceil(len/.53);
 for(let n=0;n<dashes;n++){
  const x=len*n/dashes,x2=len*(n+.48)/dashes;
  for(const sign of [-1,1])side(x,sign*w,x2,sign*w,edge,ready?2.19:1.47);
 }
 // Pearls sit inside the deposited ribbon; this is not a movement arrow.
 for(let x=.19;x<len-.06;x+=.56)d.circle(...path(x,0),ready?2.86:1.86,edge);
 return true;
}
