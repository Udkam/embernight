import {basinNote,basinSignal,underLedger,underPath} from './under-ledger.js';
import {ahead,dist,PI} from '../land.js';
import {heart} from './delta.js';

// Quiet enough to leave the tide gates and the floating ferry prompt legible.
export function bowlSigns(d,s,v,L){
 const q=underLedger(s);
 if(s.id!==heart||!q||s.fight||s.cut||s.panel)return;
 const u=L.u;
 const projection=(q,h=.1)=>{
   const a=v.project(q.x,q.y,h);return [a.x/u,a.y/u];
 };
 const r=underPath(s);
 if(r){
   const sol=r.angle+PI*.5,w=.17;
   for(const step of [-1.87,-.913,.107]){
     const p=ahead(r.aim,r.angle,step);
     const a=projection(ahead(p,sol,-w)),b=projection(ahead(p,r.angle,.264)),c=projection(ahead(p,sol,w));
     d.shape([a,b,c],null,r.tone,2.71,false);
   }
 }
 if(!q.echo&&dist(s.p,basinNote)<5.74){
   const [x,y]=projection(basinNote,.31);
   d.diamond(x,y,basinSignal(s)?4.03:3.29,q.rubbed?'#a8d8ca':'#e8cc8f','#172b39',1.08);
 }
}
