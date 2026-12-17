import {basinNote,basinSignal,underLedger,underPath,basinWitness} from './under-ledger.js';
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
 const relic=basinWitness(s);
 if(relic&&!relic.read&&dist(s.p,relic.pos)<4.28){
   const [x,y]=projection(relic.pos,relic.key==='rush'?1.587:.87);
   if(relic.key==='turn'){
      d.shape([[x-7,y-3],[x-1,y-5],[x+4,y-2],[x+8,y-4],[x+7,y+3],[x+1,y+5],[x-3,y+2],[x-8,y+4]],'#1d353b','#ffebbc',1.63);
   }else if(relic.key==='reply')for(const i of [-1,0,1])d.circle(x+i*4.41,y+(i===0?2:0),2.66,'#213a3c','#dddfbb',1.33);
   else d.shape([[x-6,y-5],[x-6,y+5],[x+6,y+5],[x+6,y-5]],null,'#f6dc9f',1.75,false);
 }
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
