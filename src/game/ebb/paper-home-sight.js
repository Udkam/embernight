import {paperRoute,paperAt,paperLand} from './paper-home.js';
import {paperHomeRoom} from './paper-home-layout.js';
import {ahead,dist,PI} from '../land.js';
export function paperHomeSigns(d,s,view,L){
 if(s.id!==paperHomeRoom||s.fight||s.cut||s.panel)return;
 const q=paperRoute(s),project=(p,h)=>{const a=view.project(p.x,p.y,h);return [a.x/L.u,a.y/L.u];};
 const hand=paperAt();
 if(!paperLand(s)&&dist(s.p,hand)<5.69)d.diamond(...project(hand,.67),4.16,'#fff0bf','#273747',1.29);
 if(q)for(const offset of [-1.72,-.77,.076]){
   const p=ahead(q.pos,q.angle,offset),across=q.angle+PI*.5;
   d.shape([project(ahead(p,across,-.24),.107),project(ahead(p,q.angle,.247),.107),project(ahead(p,across,.24),.107)],
     null,q.tone,2.14,false);
 }
}
