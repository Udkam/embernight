import {ahead,areas,clear,direction,dist,local,PI} from '../land.js';
import {orreryBoss,orreryRoom} from './orrery-harbor.js';
import {lane} from './strokes.js';

export const orreryKey='undertow'+orreryRoom;
export const mooringPoints=[[-16.1,-1.68],[16.2,1.45]];
const fits=(p,r)=>clear(p,r,orreryRoom);
const lay=(p,a,r)=>ahead(p,a,r);
export function checkedMooring(p,e) {
 const o=areas[orreryRoom];
 if(Math.abs(p.x-o.x)<8.35||dist(p,e)<5.7||p.floor!==0)return null;
 const ix=p.x>o.x?1:0,q=local(orreryRoom,mooringPoints[ix]),a=direction(q,p),d=dist(q,p),r=.945;
 if(d<1.54||d>18.75)return null;
 const length=width=>{
  let n=0;
  for(let along=.24;along<19.36;along+=.24){
   const at=lay(q,a,along);
   if(![-1,0,1].every(i=>fits(lay(at,a+PI*.5,i*width),.135)))break;
   n=along;
  }
  return n;
 };
 const reach=length(r);
 if(reach<d+.498)return null;
 const side=[-1,1].filter(k=>[.48,.96,1.44,1.91].every(n=>fits(lay(p,a+k*PI*.5,n),.403)));
 if(!side.length)return null;
 return {ix,q,a,reach,r};
}
export function castMooring(s,e){
 if(s.id!==orreryRoom||!s.fight.orreryMooring||e.model!==orreryBoss||e.phase<2)return null;
 const q=checkedMooring(s.p,e);if(!q)return null;
 // Wait out an existing hostile move instead of laying a second warning
 // over it. A step back to the central instrument ends the request.
 const shotInReach=(s.shots||[]).some(k=>{
   if(k.ally||k.owner!==e.id)return false;
   const x=s.p.x-k.x,y=s.p.y-k.y,d=Math.hypot(x,y);
   return d<Math.min(17,(k.life-k.t)*k.speed+3.14)&&x*Math.cos(k.a)+y*Math.sin(k.a)>-.28*d;
 });
 if((e.attack&&e.attack.stage!=='recover')||shotInReach||
    s.fight.strokes?.some(z=>z.power>0&&!z.hit&&!z.cut&&z.t+.171<z.life))return false;
 const z=lane(s,e,'mooringCast',q.q,q.a,q.reach,q.r,1.607,.261,19,{orreryPort:q.ix});
 if(z)e.windCD=Math.max(e.windCD||0,1.704);
 return z;
}
export function validMooring(s){
 const b=s.fight,marks=(b?.strokes||[]).filter(z=>z.orreryPort!=null);
 if(b?.orreryMooring==null)return !marks.length;
 if(b.orreryMooring!==1||s.id!==orreryRoom||![orreryKey,'encore'+orreryRoom].includes(b.key))return false;
 return marks.every(z=>z.kind==='mooringCast'&&z.shape==='lane'&&[0,1].includes(z.orreryPort)&&
  z.r===.945&&z.reach>1.99&&z.reach<19.36&&dist(z,local(orreryRoom,mooringPoints[z.orreryPort]))<.007);
}

export function heldMooring(s,e){
 return s.id===orreryRoom&&e.model===orreryBoss&&!!s.fight?.strokes?.some(z=>
  z.orreryPort!=null&&z.owner===e.id&&!z.cut&&z.t<z.life);
}
