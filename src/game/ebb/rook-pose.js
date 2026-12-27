import {clamp} from '../land.js';
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
const gap=x=>Math.sin(Math.PI*clamp(x));

// Clock only. The existing axle cage shows load and braking;
// the chassis and wheel's world anchor are left to the original rig.
export function rookTorque(a,reduced=false){
 if(a?.id!=='turretMarch'||!a.locked)return null;
 const ease=reduced?.77:1;
 if(a.stage==='wind'){
  const n=clamp(1-a.left/(a.wind||1.036)),press=smooth(n/.61);
  return {grip:press*ease,thrust:0,brake:0};
 }
 if(a.stage==='live'){
  const n=clamp(a.live/(a.duration||.538));
  return {grip:(1-smooth(n/.49))*ease,thrust:smooth(n/.2)*(1-.36*smooth((n-.62)/.38))*ease,brake:0};
 }
 if(a.stage==='recover'){
  const n=clamp(1-a.left/(a.recovery||1.113));
  return {grip:0,thrust:.64*(1-smooth(n/.13))*ease,brake:gap(n/.39)*ease};
 }
 return null;
}
export function poseRookTorque(a,g,reduced=false){
 const q=rookTorque(a,reduced);if(!q)return false;
 const {grip,thrust,brake}=q,orbit=g('Orbit');
 if(orbit)orbit.rotation.z+=.19*grip+.055*thrust+.31*brake;
 return true;
}
