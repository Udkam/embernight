import {scrollSize,scrollSupport} from './spring-scroll-terrain.js';

// Only the temporary director may enter the painting. A position on the
// physical quay, a JSON save or a collision probe can't mint a painted page.
const active=new WeakMap();
export function useScrollFoot(p,state){
  if(state?.inside===true)active.set(p,state);
  else active.delete(p);
}
export function copyScrollFoot(p,q,state=active.get(p)){
  if(active.has(p))useScrollFoot(q,state);
}
export function scrollFoot(p){return active.get(p);}
export function supportInScroll(q,r,foot){
  return scrollSupport(q,r,foot,active.get(foot));
}
export function scrollState(s){
  const a=s?.tide?.arc?.scroll;
  return a?.inside&&s.spring===true&&scrollFoot(s.p)===a?a:null;
}
export function validScroll(s){
  const a=s.tide.arc?.scroll,p=s.p;
  if(a===undefined)return !active.has(p);
  // Page addresses stay well within the exact integer part of a double.
  const page=v=>Number.isSafeInteger(v)&&Math.abs(v)<2**34;
  const gate=a?.pass;
  if(gate!==undefined&&(!gate||!page(gate.i)||!page(gate.j)||
     Math.max(Math.abs(gate.i),Math.abs(gate.j))<2||
     ![1,2,3].includes(gate.sides)||typeof gate.crossed!=='boolean'||
     gate.crossed&&gate.sides!==3))return false;
  if(!a||s.spring!==true||typeof a.inside!=='boolean'||!page(a.i)||!page(a.j)||
     a.seed!==s.seed||!Number.isSafeInteger(a.marks)||a.marks<0||a.marks>=2**24||
     !['','return','archive'].includes(a.home)||typeof a.signed!=='boolean'||
     a.signed&&!s.done.Landscape||!Number.isFinite(a.entry)||a.entry<0||a.entry>s.now||
     !s.seen.Landscape)return false;
  if(!a.inside)return !active.has(p);
  const half=scrollSize/2;
  return active.get(p)===a&&s.id==='Landscape'&&p.x>=319-half&&p.x<319+half&&
    p.y>=-137-half&&p.y< -137+half&&a.home===(s.tide.chronicle?.paperHanded||'')&&
    (!(s.fight||s.cut)||(a.i===0&&a.j===-1));
}
