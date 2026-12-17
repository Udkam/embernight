import {reversedTrace} from './reversed-rails.js';

export function drawReversedRails(d,s,project,reduced){
 const q=reversedTrace(s);if(!q)return;
 const {c,shape,diamond}=d;
 c.save();c.globalAlpha*=Math.max(0,(1-q.n)*.784);
 for(const z of q.rails)for(const path of z.pieces){
   const limit=reduced?path.length:Math.max(2,Math.ceil((1-q.n*q.n)*path.length));
   const points=path.slice(0,limit).map(p=>project(p,.054));
   if(!reduced){
     shape(points,null,'#162733',4.095,false);
     shape(points,null,'#cae0d3',1.94,false);
   }
   diamond(...points.at(-1),reduced?4.4:3.14,'#e7d8a9','#1c2a33',1.05);
   if(reduced&&points.length>2)diamond(...points[points.length>>1],3.28,'#e7d8a9','#1c2a33',1.05);
 }
 c.restore();
}
