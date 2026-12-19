import {lionRail,lionKnot} from './lion-rail.js';
import {lionCourt} from './lion-watch.js';
import {ropeBreak,ropeCut} from './rope-cut.js';

// A launched pair stays committed. Cutting the lifted knot consumes the
// second floor stroke only. No interrupt, poise, focus or cooldown change.
export function cutLionRope(s,g,d){
 if(s.id!==lionCourt||!s.fight?.strokes?.length)return false;
 for(const z of s.fight.strokes){
  if(z.kind!==lionRail||z.verbStep!==2||!z.verbThrown)continue;
  const knot=lionKnot(s,z);
  if(!knot?.open||!ropeCut(s,g,d,knot.at))continue;
  z.cut=true;
  const ends=ropeBreak(s,knot.at,z.a);
  ends.lionId=z.owner;ends.verbBeat=z.verbBeat;
  return true;
 }
 return false;
}
