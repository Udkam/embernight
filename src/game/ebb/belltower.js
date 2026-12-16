// The open gallery has eight bells that actually share the traversable
// survey. Select a lit refuge with a short measured route, not an ambient
// hint at an unreachable point or a random gap hidden behind the camera.
import {nearestSafe,pathAround,dist,areas,wrap,direction} from '../land.js';
import {stations,finalKey} from './courts.js';
export function refugeAt(p,n,turn){
 const area=areas.DryHeart;
 const choices=stations.map((k,index)=>{
   const q=nearestSafe(area.id,k,2.803);
   const path=pathAround(area.id,p,q);
   const distance=[p,...path].reduce((d,v,i,a)=>d+(i?dist(a[i-1],v):0),0);
   const radial=Math.abs(wrap(direction(area,p)-direction(area,q)));
   // Ignore the far wheel when close to the centre. On the gallery, prefer
   // a reachable next bell over the one directly beneath the player's feet.
   const score=distance+(dist(q,p)<3.2?5.1:0)+radial*.756+
     (path.length>1?1.331:0)+Math.abs(wrap(k.a-(n*.751+turn*.733)))*.137;
   return {q,index,distance,score,gap:direction(area,q),path};
 }).filter(z=>z.path.length&&dist(z.q,z.path.at(-1))<.2);
 choices.sort((a,b)=>a.score-b.score);
 return choices.find(z=>dist(z.q,p)>3.82)||choices[0]||{q:nearestSafe(area.id,p,2.803),distance:1,gap:direction(area,p),index:-1};
}
export function openGallery(s,e){
 if(s.fight?.key!==finalKey||e.model!=='Anchorite')return false;
 s.fight.courtRaised=s.fight.timer;
 e.courtInner=false;s.p.courtInner=false;
 return true;
}

