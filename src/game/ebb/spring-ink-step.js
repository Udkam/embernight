import {brushSight} from './spring-brush-sight.js';

// The painter hides in an existing red thrust. The wind-up is the only
// clock. Keep a player's established lock and the physical hit capsule.
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
export function faintBrush(s,e){
  if(!s.spring||s.id!=='Landscape'||e?.model!=='Shanshui'||!s.fight||
    !e.hp||s.death||s.cut||e.stagger||e.phaseTime||e.transform)return 0;
  const a=e.attack;
  if(!a||a.id!=='brushDive'||a.stage!=='wind')return 0;
  // A successful blind cut exposes the silhouette during the hit flash.
  const show=ease((e.flash||0)*19);
  return (1-show)*(a.locked?1-ease((a.lock-a.left)/.089):ease(a.winded/.173));
}

export function belowInk(s,e){
  return !!s.spring&&!e?.attack?.locked&&faintBrush(s,e)>.91;
}

// The footprint outlives the veil. Keep the committed stroke through
// the unspent portion of the thrust, even after the painter is visible.
export function brushRipple(d,s,e,project,reduced){
  if(e?.attack?.id==='brushDive')brushSight(d,s,e,project,reduced,faintBrush(s,e));
}
