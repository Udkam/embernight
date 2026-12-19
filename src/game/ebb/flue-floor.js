// Survey in metres relative to the playable Flue floor. Positive Y is south.
// The original tiles and movement hull remain authoritative.
export const mouthR=1.279;
export const flueMouths=Object.freeze([
 Object.freeze([1.66,-8.682,-.341]),
 Object.freeze([-1.07,1.27,.522]),
 Object.freeze([4.14,-1.138,1.18])
]);
export function mouthPoint(room,i){
 const [x,y]=flueMouths[i];
 return {x:room.x+x,y:room.y+y,r:mouthR,mouth:i};
}

export const flueSpawnSpot=room=>({x:room.x,y:room.y-6.61});

const [bowlX,bowlZ]=flueMouths[0];
export const flueBowlRest=Object.freeze({
 x:bowlX+.464,y:bowlZ-.217,height:.186,pitch:.624,yaw:.31,roll:.51
});
export const flueBowlReleased=beat=>beat?.fall>=1;

// The tutorial lives 3.688 s, long enough to outlast even the first
// successful stagger. Keep other toasts, including player feedback.
export function expiredFlueTip(s){
 if(s.id!=='Flue'||s.toast?.msg!=='引红线穿过亮开的地炉。白角亮起后，向侧边冲。')return false;
 const ox=s.enemies?.find(e=>e.model==='KilnOx'&&e.hp>0);
 return !s.fight?.furnace||ox?.attack?.id!=='oxrun'||!!ox.attack.locked;
}

// A parry can also stun the ox. Only a charge physically stopped at a
// mouth keeps the bellows open and gives the player this particular cue.
export function snaredOx(s){
 if(s.id!=='Flue'||!s.fight?.bankShots||s.fight.furnace||s.cut||s.death)return null;
 const ox=s.enemies?.find(e=>e.model==='KilnOx'&&e.hp>0);
 const a=ox?.attack;
 return ox?.stun>0&&a?.id==='oxrun'&&a.caught&&a.stage==='recover'?ox:null;
}

export function flueRelease(s,room){
 const ox=snaredOx(s);
 if(!ox)return null;
 const a=ox.attack,origin=a.origin;
 if(!origin||!(a.reach>0))return null;
 const x=origin.x+Math.cos(a.a)*a.reach,y=origin.y+Math.sin(a.a)*a.reach;
 for(let i=0;i<flueMouths.length;i++){
  const p=mouthPoint(room,i);
  if(Math.abs(Math.hypot(x-p.x,y-p.y)-mouthR)<.002)
   return {mouth:i,axis:Math.atan2(p.y-y,p.x-x),age:Math.max(0,1.217-ox.stun)};
 }
 return null;
}
