import {clamp} from '../land.js';

// The existing tail pivot sits behind the hind legs. The cast can
// change flank between moves, but the flare stays on the last scale.
export function glassSocket(e,m,place){
 const id=e.attack?.id;
 if(id==='lobBead'&&m.BeadOrbit){
  const ring=m.BeadOrbit,k=e.flank>0?-1:1;
  return {heel:place(ring,.294*k,.108,.51),tip:place(ring,.572*k,.14,0),accents:[]};
 }
 if(id==='silverTongue'&&m.GeckoHead){
  const jaw=m.GeckoHead;
  return {heel:place(jaw,0,.018,-.111),tip:place(jaw,.066,.068,.32),accents:[]};
 }
 if(id==='silverTail'&&m.GeckoTail){
  const tail=m.GeckoTail;
  return {heel:place(tail,.129,.057,-.52),tip:place(tail,.44,.102,-.876),accents:[]};
 }
 return null;
}

// During the lunge the old full turn tucked the muzzle underneath the
// board and put it outside the attacking strip. The forefeet can drive
// laterally while the snout follows the already locked heading.
export function braceGecko(e,g){
 const a=e.attack;
 if(!e.hp||a?.id!=='silverTongue'||e.stagger||e.stun)return;
 const u=clamp(a.stage==='wind'?(a.wind-a.left)/.23:a.stage==='live'?1:a.left/a.recovery);
 const hold=u*u*(3-2*u),body=g('Body'),head=g('Head');
 body.rotation.y*=1-.954*hold;
 body.rotation.x*=1-.744*hold;
 if(head){
  head.rotation.y*=1-.839*hold;
  head.rotation.x*=1-.725*hold;
 }
}
