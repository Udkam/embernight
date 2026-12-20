import {heart} from './delta.js';
import {canFerry,shorePosts,ferrySlip} from './ferry.js';
import {underPath} from './under-ledger.js';
import {PI} from '../land.js';
import {loftLevel} from './sounding-loft.js';
import {carpentry} from './festival-joinery.js';

// Low tool marks cut into the stone. The guide brings out one line of
// brass in reflected light. Nothing standing at this radius blocks feet.
const strokes=[
 [[-.64,-.16],[-.41,.14],[-.221,-.122],[.21,.18],[.395,.033],[.56,.176]],
 [[-.38,-.35],[.51,.219],[.182,.376],[.177,-.448],[-.33,.161]],
 [[-.491,-.221],[-.298,.213],[.037,.281],[.373,.128],[.497,-.37]],
 [[-.388,-.37],[.174,.029],[.461,-.248],[.285,.216],[.061,.371],[-.267,.313]],
 [[-.635,.125],[-.378,.138],[-.332,-.161],[.129,-.197],[.159,.196],[.537,.164]],
 [[-.466,-.191],[.116,.071],[.306,-.311],[.384,.269]]
];
function toolLine(o,q,batch,mat,group,lit){
 const b=batch(),p=strokes[q.book];
 const c=Math.cos(q.angle),s=Math.sin(q.angle);
 const tip=([u,v])=>[q.pos.x-o.x+u*c-v*s,q.pos.y-o.y+u*s+v*c];
 const bevel=([x,y])=>[x,loftLevel(o.y+y,o.x+x)+(lit?.045:.036),y];
 const {beam}=carpentry(b);
 for(let i=1;i<p.length;i++)beam(bevel(tip(p[i-1])),bevel(tip(p[i])),lit?.053:.073,.015,
    lit?'bc8139':'6d5b32',lit?.402:.012);
 const mesh=b.bake(mat);group.add(mesh);
 mesh.name=(lit?'GuideInlay':'TradeCut')+q.id;
 return mesh;
}
export function mountShoreSigns(o,put,batch,mat,group){
 if(o.id!==heart)return ()=>{};
 const marks=shorePosts.map(q=>({
  q,b:toolLine(o,q,batch,mat,group,false),light:toolLine(o,q,batch,mat,group,true)
 }));
 const slips=shorePosts.map(q=>{
   const v=ferrySlip(q.goal);
   const tile=put('ShoreFoldSlip69',v.plaque.x-o.x,v.plaque.y-o.y,1.15,-v.angle-PI/2,.019);
   return {q,tile,light:tile.getObjectByName('ShoreSlipLight69')};
 });
 return s=>{
   const guide=underPath(s),lit=s.id===heart&&!s.cut&&!s.fight&&s.run;
   for(const {q,b,light} of marks){
      light.visible=lit&&guide?.id===q.id;
      b.visible=!!s.tide.arc&&!light.visible;
   }
   for(const {q,tile,light} of slips){
      tile.visible=canFerry(s,q.goal);
      light.visible=lit&&guide?.via==='fold'&&guide.goal===q.goal;
   }
 };
}
