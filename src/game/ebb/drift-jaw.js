import {ahead,clear,copy,direction,dist,lineFree,wrap} from '../land.js';
import {driftPos} from './drift-layout.js';
import {strikePlayer,voice} from '../contact.js';

export const jawWait=.76,jawNear=.86,jawReach=2.84,jawHalf=.56,jawHold=.46;
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const still=q=>q.phase===1&&q.keel&&q.cords!==7&&!q.axle&&!q.cool&&!q.tilt&&!q.floodMark&&Math.abs(q.roll)<.083;
const footer=(s,q,h,p,r)=>clear(p,r,s.id)&&h(p)<.04&&
  [[r,0],[-r,0],[0,r],[0,-r]].every(([x,y])=>h({x:p.x+x,y:p.y+y})<.055)&&
  q.lift+q.roll*(p.x-driftPos[0])>q.water+.32;

export function jawPath(s,q,h,a,b,r){
  if(!lineFree(s.id,a,b,r))return false;
  const n=Math.max(1,Math.ceil(dist(a,b)/.14));
  for(let i=0;i<=n;i++)if(!footer(s,q,h,lerp(a,b,i/n),r))return false;
  return true;
}
const windowAt=(s,q,h,e,from,a)=>{
  const r=s.p.r+.15;
  if(!footer(s,q,h,e,.36)||!jawPath(s,q,h,e,from,r))return null;
  const sides=[-1,1].map(k=>ahead(from,a+k*1.28,1.26));
  if(!sides.every(z=>jawPath(s,q,h,from,z,r)))return null;
  const target=ahead(from,a,1.49);
  return jawPath(s,q,h,from,target,r)?target:null;
};

export function beginJaw(s,q,e,h){
  const p=s.p,a=direction(e,p);
  if(!s.fight.jawRules||q.jaw||s.fight.timer<(q.jawAfter??4.9)||!still(q)||e.phase!==1||e.attack||
     e.stagger||e.stun||e.transform||p.stun||p.hurt||p.blink||p.z>.08||
     dist(e,p)<1.44||dist(e,p)>jawReach-.09||!windowAt(s,q,h,e,p,a))return false;
  q.jaw={x:e.x,y:e.y,a,age:0};
  q.jawAfter=s.fight.timer+8.8;
  e.a=a;e.kx=e.ky=0;e.speedNow=0;e.stun=jawWait+.81;
  voice(s,'keel',.32,.64,e);
  return true;
}
export function tickJaw(s,q,e,h,dt){
  const g=q.jaw,p=s.p;
  if(!g)return;
  if(!still(q)||e.phase!==1||e.transform||e.stagger||!p.hp||dist(g,e)>.22){
    if(g.land&&p.hp)p.stun=Math.min(p.stun,.12);
    q.jaw=null;return;
  }
  const prev=g.age;g.age+=dt;e.a=g.a;
  if(prev<jawWait&&g.age>=jawWait){
    const r=dist(g,p),hit=r<jawReach&&r>jawNear&&Math.abs(wrap(direction(g,p)-g.a))<=jawHalf&&p.z<.12;
    const z=hit?windowAt(s,q,h,g,p,g.a):null;
    // Normal dodge, earned damage recovery and shields still work. A guard
    // pressed against the jaws does not turn it into a parryable stroke.
    if(z&&strikePlayer(s,{source:e,power:24,red:true,grab:true,dir:g.a})==='hurt'&&p.hp){
      g.from=copy(p);g.land=z;
      p.kx=p.ky=0;p.stun=jawHold+.18;
    }
    voice(s,'hatch',.36,g.land?.81:1.11,e);
  }
  if(g.land){
    const u=Math.min(1,(g.age-jawWait)/jawHold),k=u*u*(3-2*u);
    const at=lerp(g.from,g.land,k);
    if(!jawPath(s,q,h,p,at,p.r+.15)){p.stun=Math.min(p.stun,.12);q.jaw=null;return;}
    Object.assign(p,at);p.a=g.a;
  }
  if(g.age>=jawWait+(g.land?jawHold:.81))q.jaw=null;
}

export function validJaw(b,q){
  if(b.jawRules!=null&&b.jawRules!==1)return false;
  if(!q)return true;
  const g=q.jaw;
  const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&clear(p,.35,b.id);
  return (q.jawAfter==null||b.jawRules===1&&Number.isFinite(q.jawAfter)&&q.jawAfter>=0&&q.jawAfter<=b.timer+8.81)&&
    (g==null||b.jawRules===1&&point(g)&&Number.isFinite(g.a)&&Math.abs(g.a)<=Math.PI&&
     Number.isFinite(g.age)&&g.age>=0&&g.age<jawWait+.82&&
     (g.land==null&&g.from==null||point(g.land)&&point(g.from)&&g.age>=jawWait&&
      dist(g.land,g.from)<=1.5&&dist(g,g.from)<=jawReach+.02));
}
