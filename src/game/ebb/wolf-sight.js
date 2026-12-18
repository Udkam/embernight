// The pale floor already has painted branches. A dark compressed edge
// separates the wolf's live track from those decorative marks. The mask is
// informational only: original stroke bounds, owner, damage and time stay.
import {TAU,cos,sin} from '../land.js';
export const wolfRoom='Muzzle';

export function drawWolfTrail(d,z,at,ready,urgent){
 if(z.kind!=='paw'&&z.kind!=='pawline')return false;
 const outline='#202d38',white=ready?'#fff1d2':urgent?'#ffca93':'#ffe5c5',bruised='#536b7a';
 const line=(pts,tone,width)=>d.shape(pts,null,tone,width,false);
 function print(x,y,r){
  const shape=points=>points.map(([u,v])=>at(x+u*r,y+v*r));
  const pad=shape([[-.36,.27],[-.34,-.02],[-.20,-.29],[.06,-.34],[.28,-.23],[.39,.05],[.31,.27],[.06,.37],[-.21,.34]]);
  d.shape(pad,bruised,outline,1.48);
  line(pad.slice(1,6),white,1.31);
  for(const [u,v,dx,g] of [[-.41,-.31,.174,.13],[-.15,-.53,.16,.16],[.18,-.52,.154,.15],[.41,-.32,.159,.135]]){
   const toe=shape([[u-dx,v],[u-dx*.64,v-g],[u+dx*.53,v-g],[u+dx,v],[u+dx*.57,v+g],[u-dx*.56,v+g]]);
   d.shape(toe,bruised,outline,1.36);
  }
 }
 if(z.kind==='paw'){
  const arc=Array.from({length:36},(_,i)=>at(z.r*cos(i*TAU/36),z.r*sin(i*TAU/36)));
  d.shape(arc,ready?'#a86d5437':'#23394921',outline,4.6);
  d.shape(arc,null,white,ready?2.57:1.78);
  print(0,0,Math.min(.86,z.r*.58));
  // The solid rim identifies the danger boundary. The three inset cuts
  // appear only when the already-existing impact approaches, even muted.
  if(urgent||ready)for(let i=0;i<3;i++){
   const a=TAU*(i+.75)/3,h=z.r,r=h-.24;
   line([at(r*cos(a),r*sin(a)),at(h*cos(a),h*sin(a))],white,1.7);
  }
  return true;
 }
 const r=z.r,t=z.reach,rails=[[0,-r],[t,-r],[t,r],[0,r]];
 d.shape(rails.map(([u,v])=>at(u,v)),ready?'#aa655641':'#23384e22',outline,4.4);
 for(const side of [-1,1])line([at(0,r*side),at(t,r*side)],white,ready?2.55:1.68);
 for(let i=1;i<7;i++)print(t*i/7,(i%2===0?1:-1)*r*.36,.51);
 return true;
}
