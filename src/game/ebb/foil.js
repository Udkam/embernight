// The receipt only contains up to three actions settled in this encounter.
// It never reads key bindings, prior maps, local-storage values or raw input.
import {counterEntry,counterRoom,counterKey,entryAt,stallAt,counterStand,ticketPoint,receiptKnots,receiptNames,foilHold as hold} from './foil-layout.js';
import {areas,ahead,dist,copy,direction,PI,nearestSafe,clear} from '../land.js';
import {effect,voice,ring,word,onScreenLine,inSwing} from '../contact.js';
import {drawStroke,lane} from './strokes.js';

const active=s=>s.id===counterRoom&&[counterKey,'encore'+counterRoom].includes(s.fight?.key);
const boss=s=>s.enemies.find(e=>e.model==='DebtGuest'&&e.hp>0);
const point=(c,q)=>({x:c[0]+q.x,y:c[1]+q.y});
const body=s=>s.fight?.counterfoil;
const state=s=>s.fight.counterfoil??={actions:[],offers:0,casts:0,rewrites:0,empty:0,nextEmpty:0,order:null,last:null};
const actor=id=>id!=='blank'&&Object.hasOwn(receiptNames,id);
export const emptyHold=.831;
export const marketWindow=s=>s.id===counterEntry?point(entryAt,counterStand):null;
export const marketPost=s=>s.id===counterRoom?point(stallAt,ticketPoint):null;
export const counterPositions=()=>receiptKnots.map(q=>point(stallAt,q));
export const foilStage=s=>body(s);

function remember(s,key){
  if(!active(s)||!actor(key)||s.fight.waiting)return;
  const q=state(s);
  q.actions.push(key);if(q.actions.length>3)q.actions.shift();
  // A source point, never input history. The stamp takes the exact successful
  // action relay (or a deliberate whiff) out to the market press.
  q.trace={...copy(s.p),key,at:s.fight.timer};
}
export function settleReceipt(s,g,d,touched,last,paper){
  if(!active(s)||!last)return;
  const key=!(touched||g.hit||paper)?'empty':d.art?'form':d.heavy||g.key==='quake'?'charged':'quick';
  remember(s,key);
}
export function defensiveReceipt(s,key){
  remember(s,key);
}

function inReach(s,e,o,a,kind,turn){
  const field={foilCast:turn,foilVerb:kind};
  const stroke=(from,ang,n,r,tarde,power)=>
    lane(s,e,'receipt',from,ang,n,r,tarde,.27,power,{...field});
  if(kind==='quick'){
    stroke(o,a-.196,6.74,.68,.388,18);
    stroke(o,a+.196,7.15,.75,.68,20);
  }else if(kind==='charged'){
    const z=nearestSafe(s.id,ahead(o,a,3.41),.749);
    drawStroke(s,e,'receipt',z,2.55,.87,.24,29,{...field,shape:'box',a});
  }else if(kind==='brace'){
    // His copied check does not steal a player's guard. A slower forward
    // sweep follows the braced pose, with an honest gold rim to read.
    drawStroke(s,e,'receipt',o,6.33,.656,.214,22,{...field,shape:'wedge',a,reach:.417,tone:'gold'});
  }else if(kind==='step'){
    const length=7.58,z=ahead(o,a,3.55);
    stroke(o,a,length,.613,.46,22);
    stroke(ahead(z,a+PI*.5,2.28),a,4.43,.49,.89,18);
  }else if(kind==='form'){
    drawStroke(s,e,'receipt',o,5.1,.788,.34,24,{...field,shape:'ring',a,reach:.73,gap:.874});
  }
}

export function foilTurnReady(s,e){
  // If the ordinary attack was ending as the stamp became due, give the
  // next neutral frame to the receipt. Polling in coarse .43 s slices could
  // land on another windup forever for an idle or retreating player.
  if(e.model!=='DebtGuest'||!active(s)||!body(s)?.actions.length)return true;
  if(!e.attack&&!e.stun)return true;
  e.windCD=Math.max(e.windCD,.29);
  return false;
}

export function offerReceipts(s,e,n){
  const b=s.fight,q=state(s);
  if(q.order||e.attack||e.stun)return .43;
  if(!q.actions.length)return 1.54;
  const list=Array(3-q.actions.length).fill('blank').concat(q.actions);
  const slots=list.map((key,i)=>key!=='blank'?i:-1).filter(i=>i>=0);
  const idx=slots[(n+Math.max(0,e.phase-1))%slots.length];
  q.order={list,idx,at:b.timer,turn:++q.offers,cut:-1};
  e.windCD=Math.max(e.windCD,hold+.114);
  voice(s,'peg',.36,.667+idx*.175,e);
  return e.phase>1?3.78:4.49;
}

export function foilStep(s){
  if(!active(s))return;
  const b=s.fight,q=body(s),o=q?.order,e=boss(s);
  if(!o||!e)return;
  if(e.phaseTime||e.transform||e.stagger){q.order=null;return;}
  e.windCD=Math.max(e.windCD,.324);
  if(b.timer-o.at<hold)return;
  q.order=null;
  const key=o.list[o.idx],a=direction(e,s.p),from=copy(e);
  const nr=q.last={at:b.timer,a,key,turn:o.turn,x:from.x,y:from.y,cut:o.cut};
  if(key==='blank')return;
  if(key==='empty'){
    // Deliberately showing a row of empty paper pays once per long beat;
    // it cannot stunlock the opponent by filling the whole docket with air.
    if(b.timer>=q.nextEmpty){
      q.empty++;q.nextEmpty=b.timer+7.65;nr.open=true;
      e.stun=Math.max(e.stun,emptyHold);word(s,e,'付空','mint',1.423);
      ring(s,e,1.71,'mint',.378);voice(s,'crock',.362,.925,e);
    }
    return;
  }
  if(q.casts<1600){
    q.casts++;inReach(s,e,from,a,key,nr.turn);
    for(const hit of b.strokes||[])if(hit.foilCast===nr.turn)e.windCD=Math.max(e.windCD,hit.life+.13);
  }
  voice(s,'plate',.389,key==='charged'?.758:1.183,e);
}

export function foilCutTarget(s){
  const q=body(s),o=q?.order;
  if(!o||!active(s)||!(boss(s)?.phase>1)||o.cut!==-1||s.fight.timer-o.at>hold-.018)return null;
  return {at:point(stallAt,receiptKnots[o.idx]),index:o.idx,order:o,state:q};
}

export function cutReceipt(s,g,d){
  const live=foilCutTarget(s);
  if(!live||d.art)return false;
  const {at,order:o,state:q}=live;
  const p=s.p;
  if(!clear(at,.17,s.id)||!inSwing(p,g.a,d.reach,d.spread,at,.41)||!onScreenLine(s,p,at,.19))return false;
  const original=o.idx,previous=o.list[original];
  // Another copy of the same type is not a real rewrite. Burn the page
  // without a cast if all three stamps came from the same player action.
  const left=o.list.findIndex((k,i)=>actor(k)&&i!==original&&k!==previous);
  o.cut=original;o.idx=left<0?original:left;
  if(left<0)o.list[original]='blank';
  q.rewrites++;
  ring(s,at,1.735,'mint',.323);effect(s,'smash',at,.407,{r:1.42,tone:'gold'});
  voice(s,'plume',.51,.844,at);word(s,at,left<0?'作废':'改账','mint',1.455);
  return true;
}

// The last receipt remains on record after the opportunity has passed.
// Another stun later in the fight must never reopen that receipt.
export function foilOpening(s){
  const b=s.fight,q=body(s),last=q?.last;
  if(!active(s)||b.waiting||s.death||q?.order||!last?.open||last.key!=='empty')return null;
  const e=boss(s),age=b.timer-last.at;
  if(!e||e.phaseTime||e.transform||e.stagger||e.targetable===false||age<0)return null;
  const left=Math.min(emptyHold-age,e.stun);
  return left>0?{e,age,left}:null;
}
const counters={
  quick:'轻击分两道，等第二道也落下',
  step:'冲刺后还有一道平行追击',
  charged:'重印已定，退到方框外',
  brace:'扇面这一击可以弹反',
  form:'环上留了口，顺缺口穿过',
};
export function foilClue(s){
  const q=body(s),o=q?.order,last=q?.last,b=s.fight;
  if(!active(s)||b.waiting||s.death)return '';
  const e=boss(s);
  if(!e||e.phaseTime||e.transform||e.stagger)return '';
  if(!o){
    if(foilOpening(s))return '空挥骗走了一拍，趁他失神还击';
    if(last?.key==='empty'&&!last.open&&b.timer-last.at<emptyHold)return '他没上当，提防下一招';
    if(last&&b.strokes?.some(z=>z.kind==='receipt'&&z.foilCast===last.turn&&!z.cut&&!z.hit&&z.t<z.life))
      return counters[last.key]||'';
    return '收据记下最近三招，压住哪一张就还哪一招';
  }
  const key=o.list[o.idx];
  if(o.cut!==-1)return key==='blank'?'收据作废，这一笔没有回招':'改成「'+receiptNames[key]+'」，这一笔不能再改';
  const name='收据压着「'+receiptNames[key]+'」';
  if(foilCutTarget(s)){
    const other=o.list.some(k=>actor(k)&&k!==key);
    return name+(other?' · 近身挥刀可改招':' · 近身挥刀可作废');
  }
  if(key==='empty')return name;
  return name+' · 撕纸才定朝向';
}

export function validFoil(s){
  const a=s.tide.arc,b=s.fight,q=body(s),o=q?.order,t=q?.last,l=q?.trace;
  if(a?.marketOpen!=null&&(a.marketOpen!==true||!s.done.Firetrail||!s.seen[counterEntry]))return false;
  if(a?.marketReceipt!=null&&(a.marketReceipt!==true||!a.marketOpen||!s.done[counterRoom]))return false;
  if(!q)return true;
  const nat=(n,cap)=>Number.isSafeInteger(n)&&n>=0&&n<=cap;
  const finite=Number.isFinite;
  const stamp=n=>finite(n)&&n>=0&&n<=b.timer;
  return active(s)&&nat(q.offers,1600)&&nat(q.casts,q.offers)&&nat(q.rewrites,q.offers)&&nat(q.empty,q.offers)&&
    (!l||actor(l.key)&&stamp(l.at)&&finite(l.x)&&finite(l.y)&&dist(areas[counterRoom],l)<29)&&
    finite(q.nextEmpty)&&q.nextEmpty>=0&&q.nextEmpty<=b.timer+7.652&&
    Array.isArray(q.actions)&&q.actions.length<=3&&q.actions.every(actor)&&
    (!o||Array.isArray(o.list)&&o.list.length===3&&o.list.every(k=>Object.hasOwn(receiptNames,k))&&
      nat(o.idx,2)&&nat(o.turn,q.offers)&&[-1,0,1,2].includes(o.cut)&&stamp(o.at)&&b.timer-o.at<hold+.015)&&
    (!t||Object.hasOwn(receiptNames,t.key)&&(t.open==null||t.open===true&&t.key==='empty')&&stamp(t.at)&&finite(t.a)&&Math.abs(t.a)<=PI+.014&&nat(t.turn,q.offers)&&
      finite(t.x)&&finite(t.y)&&dist(areas[counterRoom],t)<24&&[-1,0,1,2].includes(t.cut));
}
