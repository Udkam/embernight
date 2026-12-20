import {dist} from '../land.js';
import {hairline} from './quill.js';
import {pageMark,dryStroke,dryPosition,dryPadding,paperPractice,paperScore} from './paper-road.js';

export function paperSigns(d,s,v,L){
 if(s.id!=='Proof'||s.cut||s.fight||s.panel||!s.seen.Proof||!paperScore(s)||dist(s.p,pageMark)>6.18)return;
 const q=paperPractice(s);if(q?.crossed)return;
 const point=(p,h)=>{
   const k=v.project(p.x,p.y,h);return [k.x/L.u,k.y/L.u];
 };
 if(!q){
   d.diamond(...point(pageMark,.269),3.73,'#eccb96','#172b35',1.2);
   return;
 }
 const path=(x,y)=>point(dryPosition(x,y),.096);
 hairline(d,dryStroke,path,29,1,true,false,dryStroke.aperture-dryPadding);
}
