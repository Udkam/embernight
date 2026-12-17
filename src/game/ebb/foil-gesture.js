// The three physical presses and the ink overlay share a single reading
// clock. This file derives screen/prop poses, never mutates combat or saves.
import {foilHold,receiptNames} from './foil-layout.js';
import {clamp,mix,sin,PI} from '../land.js';

export function ledgerPress(b,i,reduced=false){
  const q=b?.counterfoil,o=q?.order;
  const active=o?.idx===i&&o.list[i]!=='blank';
  const cut=o?.cut===i||(!o&&q?.last?.cut===i&&b.timer-q.last.at<.43);
  const phase=o?clamp((b.timer-o.at)/foilHold):0;
  const f=reduced?(active?1:0):active?sin(phase*2.12)*.45+Math.min(phase*5,1)*.53:0;
  const key=o?.list[i]??q?.actions[i-3+(q.actions?.length||0)]??'blank';
  return {active,cut,phase,key,lift:f,h:(active?.51:.31)+.86*f,ripped:cut?1:0};
}

export const ledgerBadge=(at,p)=>({x:at.x,y:at.y-.059,z:p.h+.11});

export function ledgerTrail(b,reduced=false){
  const q=b?.counterfoil,l=q?.trace;
  if(!l||!Object.hasOwn(receiptNames,l.key))return null;
  const elapsed=b.timer-l.at;
  if(elapsed<0||elapsed>.53)return null;
  const u=reduced?1:clamp(elapsed/.43);
  return {...l,u:u*(2-u),arc:reduced?0:sin(u*PI),alpha:Math.min(1,(.56-elapsed)*8)};
}

export function ledgerReading(b){
  const q=b?.counterfoil,o=q?.order,t=q?.last;
  if(o){
    const p=clamp((b.timer-o.at)/foilHold);
    return {lift:Math.min(p*5,1),open:0,stamp:Math.max(0,p-.64)/.36,key:o.list[o.idx]};
  }
  if(!t)return null;
  const d=b.timer-t.at;
  if(d<0||d>.831)return null;
  const open=t.open?clamp((.831-d)/.17):0;
  return {lift:0,open,stamp:Math.max(0,1-d*4.3),key:t.key};
}

export function ledgerTracePoint(p,at,ticket){
  return {x:mix(p.x,at.x,ticket.u),y:mix(p.y,at.y,ticket.u),z:mix(.334,1.02,ticket.u)+ticket.arc*.81};
}
