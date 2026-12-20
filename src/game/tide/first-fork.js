import {hubY,lower,wheel} from './ground.js';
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
  // Finish the shallow last step above lower()'s -0.48 m cutoff. The
  // flat quay and the parallel passage east of it are already upstairs.
  const ramp=p.floor<0&&Math.abs(p.x-eastLanding.x)<=1.54&&p.y<hubY&&p.y>eastLanding.y;
  return lower(p)||ramp;
}

export function deckLine(s,portrait=false){
  const p=s.p;
  if(p.bridge!=='ns')return '西轮可转 · 青灯下桥';
  // Only the central crossing and its market neck lead straight to the
  // commitment. No prompt or timer can make a decision here.
  if(!s.pin&&p.floor===0&&Math.abs(p.x)<5.08&&p.y<=hubY+2.15)
    return '进市就错过救船 · 南岸仍可转轮';
  return portrait?'直行赶市 · 西轮放船 · 青灯下桥':'直行过桥 · 西轮放船 · 青灯下桥';
}
