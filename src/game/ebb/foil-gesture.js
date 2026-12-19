// The three physical presses and the ink overlay share a single reading
// clock. This file derives screen/prop poses, never mutates combat or saves.
import {foilHold,receiptNames,counterRoom,receiptKnots,stallAt} from './foil-layout.js';
import {emptyHold} from './foil.js';
import {clamp,mix,sin,PI} from '../land.js';

export function ledgerPress(b,i,reduced=false){
  const q=b?.counterfoil,o=q?.order;
  const active=o?.idx===i&&o.list[i]!=='blank';
  const cut=o?.cut===i||(!o&&q?.last?.cut===i&&b.timer-q.last.at<.43);
  const phase=o?clamp((b.timer-o.at)/foilHold):0;
  const f=reduced?(active?1:0):active?sin(phase*2.12)*.45+Math.min(phase*5,1)*.53:0;
  const key=o?.list[i]??q?.actions[i-3+(q.actions?.length||0)]??'blank';
  // The varnished ledge reaches .36 m in the scaled prop. Keep resting
  // paper above it, including the lower corner of each tilted torn half.
  return {active,cut,phase,key,lift:f,h:(active?.51:cut?.49:.397)+.86*f,ripped:cut?1:0};
}

// The press beds are flush traps in a walkable floor, not solid desks.
// Sink the brass frame beneath passing feet. The badge and the pointer
// use the same physical paper height as the prop, even during a dash.
export function pressAt(s,i,reduced=false){
  const here=s.id===counterRoom,pose=ledgerPress(here?s.fight:null,i,reduced);
  const seat=receiptKnots[i],x=stallAt[0]+seat.x,y=stallAt[1]+seat.y;
  const weight=q=>clamp((1.26+(q.r||0)-Math.hypot(x-q.x,y-q.y))/.61);
  let sink=here&&s.p?weight(s.p):0;
  if(here)for(const e of s.enemies||[]){
    if(e.model==='DebtGuest'&&e.hp>0&&!e.phaseTime)sink=Math.max(sink,weight(e));
  }
  const rise=1-.844*sink*sink*(3-2*sink);
  return {...pose,rise,h:.068+(pose.h-.068)*rise};
}

export const ledgerBadge=(at,p)=>({x:at.x,y:at.y-.059,z:p.h+.11});

export function ledgerTrail(b,reduced=false){
  const q=b?.counterfoil,l=q?.trace;
  if(!l||!Object.hasOwn(receiptNames,l.key))return null;
  // New actions go into the next ledger. They cannot replace a held
  // order, or restore a torn rightmost receipt while its halves separate.
  if(q.order||q.last?.cut===2&&b.timer-q.last.at<.43)return null;
  const elapsed=b.timer-l.at;
  if(elapsed<0||elapsed>.53)return null;
  const u=reduced?1:clamp(elapsed/.43);
  return {...l,u:u*(2-u),arc:reduced?0:sin(u*PI),alpha:Math.min(1,(.56-elapsed)*8)};
}

export function ledgerReading(b){
  const q=b?.counterfoil,o=q?.order,t=q?.last;
  if(b?.id===counterRoom&&!b.waiting){
    const beads=b.strokes?.filter(z=>z.kind==='ledgerBead'&&!z.cut&&z.t<z.life);
    if(beads?.length)return {lift:0,open:0,stamp:0,key:'beads',beads};
  }
  if(!q||b.waiting)return null;
  if(o){
    const p=clamp((b.timer-o.at)/foilHold),key=o.list[o.idx];
    if(key==='blank')return {lift:0,open:0,stamp:0,key};
    return {lift:Math.min(p*5,1),open:0,stamp:key==='empty'?0:Math.max(0,p-.64)/.36,key,index:o.idx};
  }
  if(!t)return null;
  const d=b.timer-t.at;
  if(d<0||d>emptyHold)return null;
  const open=t.open?clamp((emptyHold-d)/.17):0;
  const stamp=t.key==='blank'||t.key==='empty'?0:Math.max(0,1-d*4.3);
  return {lift:0,open,stamp,key:t.key};
}

export function ledgerTracePoint(p,at,ticket){
  return {x:mix(p.x,at.x,ticket.u),y:mix(p.y,at.y,ticket.u),z:mix(.334,1.02,ticket.u)+ticket.arc*.81};
}
