import {lower,wheel} from './ground.js';
import {brake} from './pressure.js';
import {southLanding,eastLanding} from './survey.js';

export const splitStage=Object.freeze({
  gong:{x:brake.x+.63,y:brake.y+1.48,floor:.031,scale:.87,angle:-.13,asset:'PierPracticeSeal93'},
  crank:{x:wheel.x-.54,y:wheel.y+.13,floor:.02,scale:1,angle:-.289,asset:'FerryKnotTag93'},
  down:{x:southLanding.x+.18,y:southLanding.y-.58,floor:.021,scale:1.21,angle:0,asset:'FerryReedStair93'},
  up:{x:3.22,y:29.63,floor:-3.583,scale:1.12,angle:Math.PI/2,asset:'FerryReedStair93'}
});
export const splitLive=s=>s.tide?.chronicle?.modern===true&&!!s.tide.arc;
export const onUndecidedDeck=s=>splitLive(s)&&s.id==='Steps'&&!s.tide.route&&!lower(s.p);

export function choosingExit(s){
  if(!splitLive(s)||s.id!=='Steps'||s.pin||!s.tide.signal)return false;
  const p=s.p;
  // Continue along the actual east slope to its first upper landing. A
  // stair grade just above -0.48 m is still not the corridor to the forest.
  const ramp=p.x>6.45&&p.y<29.0&&p.y>eastLanding.y+.41;
  return lower(p)||ramp;
}

export function deckLine(s){
  return s.p.bridge==='ns'?'直行过桥 · 西轮放船 · 青灯下桥':'西轮可转 · 青灯下桥';
}
