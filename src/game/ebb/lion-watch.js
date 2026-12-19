import {dist} from '../land.js';
import {voice} from '../contact.js';

const listen=.388, warn=.243, tooLate=.052, burst=.108;
export const lionCourt='LongWatch';
export const yearStringRadius=1.563;
const near=(s,z)=>dist(s.p,z)<=z.r+s.p.r*.226+.573;
const mark=z=>z.kind==='fuse'&&!z.cut&&!z.hit;
export const lionFuseBeat=z=>z.wind-z.t<=0?'burst':z.wind-z.t<=warn?'wick':'laid';

// This is attached to a single, persisted mark. Entering its footprint
// while the wick is still useful can cue it, but pausing, crossing its edge
// twice or reloading the same emitted cue cannot play it again.
export function soundLionWick(s,z,owner){
  const into=z.wind-z.t;
  if(s.id!==lionCourt||owner.model!=='YearLion'||!mark(z)||z.lionWick||
     into>warn||into<tooLate||!near(s,z))return false;
  z.lionWick=true;
  voice(s,'lionWick',.64,.705+(z.beat%3)*.06,z);
  return true;
}
export function lionMusic(s){
  const b=s.fight;
  if(b?.waiting||!b&&s.done?.[lionCourt])return 'lionWatchAfter';
  if(!b)return 'lionWatchWay';
  const e=s.enemies.find(e=>e.model==='YearLion'&&e.hp>0);
  if(e&&(e.phaseTime>0||b.strokes?.some(z=>mark(z)&&z.owner===e.id&&near(s,z)&&
      z.wind-z.t<=listen&&z.wind-z.t>=-burst)))return 'lionWatchBreath';
  return e?.phase>1?'lionWatchStorm':'lionWatchStep';
}
