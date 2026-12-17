// The wall keeps a legible mechanical record of the same three old knocks.
// Presentation time only: the original route, reward and save stay authoritative.
import {clamp,dist} from '../land.js';
import {pipe} from './ground.js';
import {splitLive} from './first-fork.js';

const pulses=new WeakMap();
export const echoTiming=Object.freeze({call:.54,return:.76});
const ease=x=>{const q=clamp(x);return q*q*(3-2*q);};
const bump=(t,start,width)=>ease((t-start)*5/width)*ease((start+width-t)*3/width);

const local=s=>splitLive(s)&&s.id==='Steps'&&s.p.floor<-2.95&&s.run&&!s.cut&&!s.tide.relaying;
export function strikeTube(s,kind){
  if(!local(s)||(kind==='call'&&s.tide.signal))return;
  pulses.set(s,{kind,at:s.now});
}
export function tubePose(s,reduced=false){
  if(!local(s))return null;
  const event=pulses.get(s),age=event?s.now-event.at:Infinity;
  const answered=s.tide.signal;
  const returning=event?.kind==='reply'&&answered;
  const waiting=event?.kind==='call'&&!answered;
  const progress=(step,duration)=>reduced?+(age>=step+.09):ease((age-step)/duration);
  const first=waiting?progress(0,.235):1;
  const second=waiting?progress(echoTiming.call,.235):1;
  const third=returning?progress(echoTiming.return,.39):+answered;
  const lever=returning&&!reduced?bump(age,0,.48):0;
  const stage=answered?(third>=1?'received':age<echoTiming.return?'knock':'unfold'):
    waiting&&age<.81?'call':'waiting';
  return {stage,leaves:[first,second,third],lever};
}
export function tubeGesture(s,reduced){
  if(reduced||s.fight||s.p.swing||s.p.dodge||s.p.speed>.55||dist(s.p,pipe)>1.72)return 0;
  return tubePose(s)?.lever||0;
}
