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
 const b=s.fight,f=b?.juryLamps;
 if(b?.strokes!=null&&(!Array.isArray(b.strokes)||b.strokes.some(q=>!q)))return false;
 const shows=b?.strokes?.filter(q=>q.juryLamp!=null)||[];
 const masks=b?.juryMasks;
 if(masks!=null&&(masks!==1||f!==1))return false;
 for(const z of b?.strokes||[]){
  if(z.juryMask==null){
   if(masks&&z.kind==='judgment')return false;
   continue;
  }
  if(masks!==1||z.juryMask!==1||z.kind!=='judgment'||z.spin!==0)return false;
  if(z.juryLamp==null){
   if(z.shape!=='wedge'||dist(z,areas[juryRoom])>.001||z.r!==16.61||
     ![1.423,1.961].includes(z.reach))return false;
  }else{
   if(z.juryLamp!==0&&z.juryLamp!==1)return false;
   const lamp=juryLights[z.juryLamp];
   if(!lamp||dist(z,ahead(local(juryRoom,lamp),z.a,1.49))>.001)return false;
  }
 }
 if(f==null)return !shows.length;
 return f===1&&s.id===juryRoom&&[juryKey,'encore'+juryRoom].includes(b.key)&&
   shows.every(q=>q.kind==='judgment'&&q.shape==='lane'&&(q.juryLamp===0||q.juryLamp===1)&&
    q.reach>=8.2&&q.reach<=21&&q.r===.98&&
    dist(q,local(juryRoom,juryLights[q.juryLamp]))<1.50);
}
