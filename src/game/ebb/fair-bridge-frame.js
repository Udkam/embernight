import {crossings} from './delta.js';
import {clamp,lineDist} from '../land.js';

const from='Clappers',to='Umbra';
const point=([x,y])=>({x,y});

// The winter/festival bridge belongs to one shot. Use its surveyed feet rather
// than the room id: entering each court gives a different hysteresis threshold.
export function fairBridgeFrame(s){
  if(s.fight||s.cut||(s.id!==from&&s.id!==to))return null;
  const route=crossings.ClappersToUmbra,p=s.p;
  if(!route)return null;
  const [a,b,c]=route.points.map(point);
  const dx=c.x-a.x,dy=c.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy));
  const d=Math.min(lineDist(p,a,b),lineDist(p,b,c));
  const u=clamp((d-route.width*.5)/2.6);
  if(u>=1)return null;
  if(u===0)return {from,to,t:t*t*(3-2*t)};
  const lateral=1-u*u*(3-2*u),centre=t*t*(3-2*t);
  return {from,to,t:s.id===from?centre*lateral:1-(1-centre)*lateral};
}
