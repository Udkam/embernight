// One branch off the *existing* graze. The live attack is the only
// authority. A projectile, an aftershock or simply passing an enemy
// earns no close counter. Nothing here changes the invulnerable frames.
const offers=new WeakMap();
const span=.57;

export function offerSlip(s,v){
  const {p}=s,e=v.source;
  if(!s.spring||!s.fight||!v.nearStrike||!e?.hp||!p.dodge?.start||s.wick||
     Math.hypot(p.x-e.x,p.y-e.y)>3.4+e.r||
     Math.hypot(p.x-p.dodge.start.x,p.y-p.dodge.start.y)<.07)return false;
  offers.set(p,{id:e.id,a:p.dodge.a,until:p.evade-span,encounter:s.fight});
  return true;
}

export function slipChance(s){
  if(!s.spring||!s.fight)return null;
  const p=s.p,q=offers.get(p);
  if(!q||q.encounter!==s.fight||p.hp<=0||p.stun||p.swing||!p.pursuit||
     p.evade<=q.until||!s.enemies.some(e=>e.id===q.id&&e.hp>0))return null;
  return {id:q.id,a:q.a,span,left:Math.min(span,p.evade-q.until)};
}

export function closeSlip(s){
  if(s.spring)offers.delete(s.p);
}
