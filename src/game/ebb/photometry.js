// One set of dimensions for the fight, rewind, safety tests and ink.
import {clamp} from '../land.js';
import {reel} from './delta.js';
const {abs,max}=Math;
export const shutters={
  apprentice:{r:1.431,reach:.963,wind:1.683,power:16},
  master:{r:1.124,reach:1.221,wind:1.327,power:24},
};
const gauge={span:5.631,reach:17,notch:2.48};
export const rolls={
  apprentice:{r:.574,gap:1.491,wind:1.176,time:1.451,power:15,...gauge},
  master:{r:.657,gap:1.198,wind:.932,time:1.172,power:22,...gauge},
};
export const aperture=(z,x)=>z.r+max(x-z.reach,0)*.297;
export const headAt=z=>z.span*(2*clamp((z.t-z.wind)/(z.life-z.wind))-1);
export const clickAt=z=>z.shape==='reel'?(z.wind+z.life)*.5:z.wind;
export function flashHit(z,x,y,pad) {
  if(z.shape==='shade')return x<z.reach+pad||abs(y)>aperture(z,x)-pad;
  return abs(x-headAt(z))<=z.r+pad&&abs(y-z.door)>=z.gap-pad&&abs(y)<=z.reach+pad;
}

function frameOK(z){
  if(z.t<0||z.wind<=0||z.life<=z.wind||z.t>=z.life)return false;
  if(z.shape==='shade')return z.kind==='negative'&&[1,2].includes(z.take)&&
    Number.isFinite(z.veiled)&&z.veiled>=0&&z.veiled<z.wind&&
    Object.values(shutters).some(q=>z.r===q.r&&z.reach===q.reach&&z.power===q.power);
  return z.kind==='perforation'&&abs(z.door)===gauge.notch&&z.span===gauge.span&&z.reach===gauge.reach&&
    Object.values(rolls).some(q=>z.r===q.r&&z.gap===q.gap&&z.power===q.power);
}
export function stockOK(b){
  if(!b)return true;
  if(b.key===reel&&(b.heirs||b.recalled||b.coda||b.prints!=null&&
    (!Number.isSafeInteger(b.prints)||b.prints<0||b.prints>65535)))return false;
  return (b.strokes||[]).every(z=>z.shape==='shade'||z.shape==='reel'?
    b.key===reel&&frameOK(z):z.kind!=='perforation'&&(z.kind!=='negative'||b.key!==reel));
}
