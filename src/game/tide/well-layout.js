import {hubY,station} from './ground.js';

const ease=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
export function bridgePose(bridge, tick) {
  const spin = ease((tick - 120) / 300), wind = ease(tick / 108);
  return {
    yaw: (bridge === 'ew' ? 1 - spin : spin) * Math.PI * 0.5,
    rotation: (bridge === 'ew' ? -1 : 1) * wind * Math.PI * 2,
    lift: 0.8 * (wind - spin),
  };
}

// Query one level of the working pivot, keeping both gradients on the map
// at either end. A zero return is the upper landing, not an absent point.
export function wellFoot(x,y,bridge,lower=false,r=.01){
 const z=y-hubY,az=Math.abs(z);
 const ramp=x*z<0&&Math.abs(Math.abs(x)-8)<=1.54&&az>=1.8&&az<=7.81;
 const floor=ramp?Math.min(0,(az-7.8)*.6):lower?-3.6:0;
 return station({x,y},r,{floor,bridge});
}
