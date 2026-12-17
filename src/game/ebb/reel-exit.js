import {reelExitRoom,reelExitCases} from './reel-exit-layout.js';
import {creeks,roadAllowed,finished} from './delta.js';
import {dist,direction} from '../land.js';

const copyOf=s=>s.tide?.chronicle;
const take=s=>copyOf(s)?.reelExit;
export function reelExit(s){
 const side=s.tide?.arc?.reelStory;
 if(!Object.hasOwn(reelExitCases,side))return null;
 const v=reelExitCases[side],memory=take(s);
 return {...v,side,read:memory?.side===side&&memory.read===true,at:memory?.side===side?memory.at:null};
}
export function setReelExit(s){
 const v=reelExit(s),c=copyOf(s);
 if(!v||!c||take(s)||s.id!==reelExitRoom||!finished(s,s.id))return false;
 c.reelExit={side:v.side,at:s.now,read:false};
 return true;
}
export function reelDirection(s){
 const v=reelExit(s);
 if(!v||s.id!==reelExitRoom||s.fight||s.cut||s.death)return null;
 const q=creeks[reelExitRoom].find(z=>z.to===v.room&&z.path.slug===v.edge);
 if(!q||!roadAllowed(s,q.path))return null;
 const [[x,y],[u,w]]=q.path.points,p={x,y};
 return {...v,p,a:direction(p,{x:u,y:w})};
}
export function reelReceipt(s,far=false){
 const x=reelExit(s);
 if(!x||s.id!==x.room||!copyOf(s)||s.fight||s.cut||s.death||s.countdown||s.panel||dist(s.p,x.post)>(far?4.35:1.271))return null;
 return {id:'reelReceipt',name:x.name,action:x.read?'重看':'收下一句',pos:x.post};
}
export function affirmReelExit(s){
 const r=reelReceipt(s),v=reelExit(s),c=copyOf(s);
 if(!r||v.read)return false;
 // A genuine legacy decision can receive the note on its real shore, but
 // no migration or area arrival may write the seen half for the player.
 if(!c.reelExit)c.reelExit={side:v.side,at:s.now,read:true};
 else c.reelExit.read=true;
 return true;
}
export function reelMemory(s){
 const x=reelExit(s);
 return x?.read?[x.side,x.name,x.msg]:null;
}
export function validReelExit(s){
 const q=take(s);
 return q==null||s.seen[reelExitRoom]&&finished(s,reelExitRoom)&&q.side===s.tide.arc?.reelStory&&
   Object.hasOwn(reelExitCases,q.side)&&typeof q.read==='boolean'&&
   (!q.read||s.seen[reelExitCases[q.side].room])&&Number.isFinite(q.at)&&q.at>=0&&q.at<=s.now+.001;
}
