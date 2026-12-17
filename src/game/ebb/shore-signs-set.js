import {heart} from './delta.js';
import {canFerry,shorePosts,ferrySlip} from './ferry.js';
import {underPath} from './under-ledger.js';
import {PI} from '../land.js';

const signs=['Wash','Wick','Silt','Crust','Catch','Dust'];

// Marks are physically next to the *reachable* branch, not another pin
// calculated from straight-line distance. The folded berth stays on the
// actual broad boarding range; it does not create or grant a new shortcut.
export function mountShoreSigns(o,put){
 if(o.id!==heart)return ()=>{};
 const marks=shorePosts.map(q=>{
   const root='ShoreSign'+signs[q.book]+'69';
   const b=put(root,q.pos.x-o.x,q.pos.y-o.y,1.14,-q.angle-PI/2,.003);
   const light=b.getObjectByName(root+'Glow');
   return {q,b,light,height:light.position.y};
 });
 const slips=shorePosts.map(q=>{
   const v=ferrySlip(q.goal);
   const tile=put('ShoreFoldSlip69',v.plaque.x-o.x,v.plaque.y-o.y,1.15,-v.angle-PI/2,.019);
   return {q,tile,light:tile.getObjectByName('ShoreSlipLight69')};
 });
 return (s,t,frame)=>{
   const guide=underPath(s),lit=s.id===heart&&!s.cut&&!s.fight&&s.run;
   for(const {q,b,light,height} of marks){
      b.visible=!!s.tide.arc;
      light.visible=lit&&guide?.id===q.id;
      light.position.y=height+(!frame.reduced?.042*Math.sin(t*2.08+q.book):0);
   }
   for(const {q,tile,light} of slips){
      tile.visible=canFerry(s,q.goal);
      light.visible=lit&&guide?.via==='fold'&&guide.goal===q.goal;
   }
 };
}
