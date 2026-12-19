import {ahead,areas,clamp,lerp,mix,sin} from '../land.js';

const lamps=areas.Hunt.walls.filter(w=>w.type==='post');
const ease=x=>clamp(x)**2*(3-2*clamp(x));

// Position-driven reveals. Never infer walking direction from a locked
// target and never move the horizon when a button prompt disappears.
export function upperWalkFrame(s,ratio,home){
 const p=s.p,portrait=ratio<.928;
 if(!s.tide?.voyage||s.fight||s.cut||s.tide.relaying||s.tide.turn)return home;
 const compose=(x,z,phi,w,t)=>({
  x:mix(home.x,x,t),z:mix(home.z,z,t),phi:mix(home.phi,phi,t),w:mix(home.w,w,t),
 });
 if(s.id==='Docks'&&s.tide.chronicle?.modern&&!s.tide.pressure){
  const landing=ease((p.y-53.1)/4.41)*ease((64.52-p.y)/4.93)*ease((8.36-Math.abs(p.x))/4.21);
  if(!landing)return home;
  return compose(p.x*.76+(portrait?.07:.29),p.y-(portrait?4.8:6.04),
    portrait?.836:.61,portrait?20.19:Math.max(26.5,ratio*15.41),landing);
 }
 if(s.id!=='Grove'&&s.id!=='Hunt'||s.tide.ledger?.hunt)return home;
 const approach=ease((11.3-p.y)/7.32)*ease((p.y+25.4)/7.4)*
  ease((14.9-Math.abs(p.x+43))/6.27);
 if(!approach)return home;
 const close=ease((.28-p.y)/11.24)*ease((13.4-Math.abs(p.x+43))/8.17);
 const tx=mix(p.x,-43.41,.16+.64*close);
 const tz=mix(p.y-(portrait?4.32:3.02),-16.89,close);
 const phi=portrait?mix(.876,.813,close):mix(.704,.624,close);
 const w=portrait?mix(16.21,23.19,close):Math.max(mix(23.75,32.28,close),ratio*mix(13.81,17.59,close));
 return compose(tx,tz,phi,w,approach);
}

// Frame the physical action, including its end before a rush starts. All
// measurements are metres on the court. Common camera damping and touch
// offsets remain in theatre.js.
export function houndFrame(s,ratio){
 const p=s.p, e=s.enemies.find(q=>q.hp&&q.model==='Hound'), a=e?.attack;
 const portrait=ratio<.928, phi=portrait?.99:.81;
 let left=p.x-1.25,right=p.x+1.25,near=p.y+1.16,far=p.y-1.91;
 function include(q,r,high=0){
  left=Math.min(left,q.x-r);right=Math.max(right,q.x+r);
  near=Math.max(near,q.y+r);far=Math.min(far,q.y-r-high);
 }
 if(e){
  include(e,3.14,.72);
  if(e.phaseTime&&e.phase===2&&e.land){
   // Both wicks must still be visible at their respective swallow beats.
   // Include the departure as well; targeting only the destination can
   // move the Hound offscreen during the first half of the leap.
   include(e.land,3.16,1.21);
   if(e.depart)include(e.depart,2.84,1.76);
   for(const post of lamps)include(post,1.72,1.43);
  }
  if(a){
   const settle=a.stage==='recover'?ease((1-a.left/a.recovery-.069)/.55):0;
   const extent=(a.stage==='wind'?ease(a.winded/a.wind/.66):1)*(1-settle);
   if(a.id==='houndSpring'||a.id==='nightSpring'){
    include(lerp(e,a.origin,extent),3.14,.72);
    include(lerp(e,ahead(a.origin,a.a,a.reach),extent),3.14,.72);
   }
   if(a.id==='nightFall')include(a.origin,mix(3.14,5.98,extent));
  }
 }
 const x=(left+right)*.5, z=(near+far)*.5;
 // Protect the upper boss strip and the lower action rail. A compact shot
 // at biting distance keeps the mask and the courier distinct on a phone.
 const w=Math.max(portrait?13.8:22.4,(right-left)/.844,
   ratio*((near-far)*sin(phi)+1.1)/(portrait?.61:.687));
 return {x,z,phi,w};
}
