// A suspended encounter keeps an anchor and a finite retry budget. Movement,
// harvesting, and the ward journal remain independent of that encounter.
import {areas,dist,nearestSafe} from '../land.js';
import {clutch,roomAt} from '../tide/script.js';
import {isDelta,heart,last,reel,islands,finished,deltaWaves} from './delta.js';
import {earnedPressTrial} from './spring-press-trial.js';

export const quickRetries=2;
export const rally=(s,key)=>s.tide.arc?.rallies?.[key];
export function canEncore(s,key){
  const a=s.tide.arc,id=roomAt[key],o=islands[id];
  if(!a||!o||!Object.hasOwn(deltaWaves,key)||!key.startsWith('encore')||
    !finished(s,id)||a.verdictPending)return false;
  if(id===last)return key===reel&&!!a.epilogue;
  if(earnedPressTrial(s,key))return true;
  return !o.boss||!!a.epilogue;
}
export function restSite(s,key){
  const id=roomAt[key];
  return isDelta(id)?heart:id==='Docks'||!s.seen.Haven?'Docks':'Haven';
}
export const lodgeName=(s,key)=>areas[restSite(s,key)]?.zh||'安全点';
export const battleName=key=>clutch[key]||'这场交锋';

export function park(s,key,point){
  const a=s.tide.arc;
  a.rallies??={};
  const prior=rally(s,key);
  const q=nearestSafe(roomAt[key],earnedPressTrial(s,key)?areas.Registry:point,.436);
  const row={x:q.x,y:q.y,left:prior?.left??quickRetries,held:true,fresh:false};
  a.rallies[key]=row;
  a.defers=null; // the older single-room flag is only used when importing
  return row;
}
export function rallyTarget(s,far=false){
  const a=s.tide.arc,p=s.p;
  if(!a?.rallies||p.floor<-.25||s.fight||s.cut||s.death||s.countdown||a.fallen)return null;
  const rows=Object.entries(a.rallies).filter(([key,row])=>row.held&&
    roomAt[key]===s.id&&!s.tide.ledger[key]&&(!key.startsWith('encore')||canEncore(s,key)));
  return rows.map(([key,pos])=>({id:'rally',name:earnedPressTrial(s,key)?'试印':battleName(key),
    action:pos.left?'再战':earnedPressTrial(s,key)?'在印台整备':'回灯下整备',
    pos,target:key,d:dist(p,pos),retry:pos.left})).filter(v=>v.d<=(far?12.35:2.57)).sort((a,b)=>a.d-b.d)[0]||null;
}
export function validRallies(s,keys,rooms){
  const rows=s.tide.arc.rallies;
  if(rows===undefined)return true; // 12 and earlier exports
  if(!rows||typeof rows!=='object'||Array.isArray(rows))return false;
  return Object.entries(rows).every(([key,row])=>keys.includes(key)&&rooms[key]&&row&&
    Number.isFinite(row.x)&&Number.isFinite(row.y)&&dist(row,areas[rooms[key]])<48&&
    Number.isInteger(row.left)&&row.left>=0&&row.left<=quickRetries&&
    typeof row.held==='boolean'&&typeof row.fresh==='boolean'&&
    (row.held||s.fight?.key===key)&&(!row.fresh||row.held&&row.left===quickRetries));
}
