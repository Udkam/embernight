// The post-verdict cabinet hangs on the existing east post of the broth
// stand. It owns no exits, currency, supplies, scores or ending flags.
import {dist,clamp} from '../land.js';

// Approach from the east flank, not the original ferry-to-stall aisle.
export const dawnPlace=Object.freeze({x:2.773,y:-.763});
export const dawnMount=Object.freeze({x:1.16,y:-1.127,z:1.482});
export const dawnWork=Object.freeze({
 letgo:{name:'解缆钩',act:'松开第二道缆',asset:'MarketDawnKeel',light:'pipe',pitch:.772,
  line:'药箱没带到的时候，先靠岸的是人。阿釜把门钩拴成了活结：下次涨水，谁都能自己放船。'},
 remember:{name:'抄名的铜簿',act:'翻出缺名的那页',asset:'MarketDawnNames',light:'plume',pitch:.879,
  line:'这页不盖收讫。阿釜请来领汤的人把名字亲自写下，再留两行给还住在水对面的人。'},
 answer:{name:'六槽回响匣',act:'让簧片重新挂直',asset:'MarketDawnEcho',light:'note',pitch:1.068,
  line:'最细那片铜之前是空的。他们认出了你替它应的那一下，后来自己磨出一片簧，终于不用借声了。'},
 home:{name:'还没有花纹的碗',act:'把白碗翻正',asset:'MarketDawnCup',light:'crock',pitch:.933,
  line:'你端过的那一只没有花纹。阿釜把它留给下一个迟到的人，不替那个人想好要写什么。'}
});
const chosen=s=>s.tide?.arc?.epilogue;
export function dawnChoice(s){
 const a=s.tide?.arc,key=chosen(s);
 return Object.hasOwn(dawnWork,key)&&a.decisions.includes(key)?key:null;
}
const epoch=(s,k)=>s.tide.chronicle?.marketDawn?.[k];
export function dawnState(s,reduced=false){
 const key=dawnChoice(s);
 if(s.id!=='Haven'||!key||s.cut||s.fight||s.death||s.tide.stopped)return null;
 const at=epoch(s,key),opened=at!=null;
 const n=opened?reduced?1:clamp((s.now-at)/.88):0;
 return {key,...dawnWork[key],opened,f:n*n*(3-2*n)};
}
export function dawnSignal(s,far=false){
 const q=dawnState(s);
 if(!q||!s.tide.chronicle||dist(s.p,dawnPlace)>(far?3.46:1.241))return null;
 return {id:'marketDawn',pos:dawnPlace,name:q.name,action:q.opened?'看留下的东西':q.act};
}
export function markDawn(s){
 const q=dawnState(s);
 if(!q||q.opened||!dawnSignal(s)||s.panel)return false;
 (s.tide.chronicle.marketDawn??={})[q.key]=s.now;
 return true;
}
export function dawnMemory(s){
 const h=s.tide.chronicle?.marketDawn;
 return h?Object.keys(dawnWork).filter(k=>h[k]!=null).map(k=>{
   const w=dawnWork[k];return ['marketDawn-'+k,'又开一次的热汤摊 · '+w.name,w.line];
 }):[];
}
export function validDawn(s){
 const h=s.tide.chronicle?.marketDawn;
 return h==null||h&&typeof h==='object'&&!Array.isArray(h)&&s.seen.Haven&&
   Object.entries(h).every(([k,n])=>Object.hasOwn(dawnWork,k)&&s.tide.arc?.decisions.includes(k)&&
     Number.isFinite(n)&&n>=0&&n<=s.now+.001);
}
