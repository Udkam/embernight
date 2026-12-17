import {ahead,areas,clear,direction,dist,inside,local,PI} from '../land.js';
import {juryRoom,juryKey,juryLights} from './jury-director.js';

export function juryShift(s){
 const site=areas[juryRoom],p=s.p;
 const lamps=juryLights.map(point=>local(juryRoom,point));
 const order=lamps.map((q,i)=>[dist(q,p),i]).sort((a,b)=>b[0]-a[0]);
 for(const [,index] of order){
  const q=lamps[index],a=direction(q,p);
  const width=.98,offset=1.49,o=ahead(q,a,offset);
  if(!inside(site,o,.17)||dist(o,p)<1.32)continue;
  if(![-1,1].some(k=>[.56,1.12,1.63,2.13].every(d=>clear(ahead(p,a+k*PI*.5,d),.40,juryRoom))))continue;
  let reach=0;
  for(let i=.25;i<=21;i+=.25){
   const at=ahead(o,a,i);
   if(!inside(site,at,.17)||
      [-1,1].some(k=>!inside(site,ahead(at,a+PI*.5,k*width),.12)))break;
   reach=i;
  }
  if(reach<8.2)continue;
  return {o,a,width,reach,index};
 }
 return null;
}
export function validJuryShift(s){
 const b=s.fight,f=b?.juryLamps,shows=b?.strokes?.filter(q=>q.juryLamp!=null)||[];
 if(f==null)return !shows.length;
 return f===1&&s.id===juryRoom&&[juryKey,'encore'+juryRoom].includes(b.key)&&
   shows.every(q=>q.kind==='judgment'&&q.shape==='lane'&&(q.juryLamp===0||q.juryLamp===1)&&
    q.reach>=8.2&&q.reach<=21&&q.r===.98&&
    dist(q,local(juryRoom,juryLights[q.juryLamp]))<1.50);
}
