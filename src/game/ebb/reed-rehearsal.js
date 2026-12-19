// A mechanical model of the second-phase *pair*, not a combat stroke.
// The same radius and moving front meet the player's real position.
import {reedFront,reedHits,reedTravel,reedWidth} from './carillon-reeds.js';
import {lowerMoves} from './cast.js';

export const galleryKey=Object.freeze({d:12.44,k:7.3,w:.71,l:.74});
export const railStart=3.36;
const strokeLength=6.02,delay=.88,duration=reedTravel+.06;
const empty=Object.freeze({pressed:false,beat:0,front:null,first:false,second:false});
const trials=new WeakMap();

export function galleryRehearsal(s,axes){
 const p=s.p;
 if(s.fight||s.cut||s.death||s.tide?.ledger?.undertowBells==='won'||
    !['Pendula','Bells'].includes(s.id)||p.floor<.05){
  trials.delete(s);return empty;
 }
 const [d,k]=axes.along(p.x,p.y),side=d-galleryKey.d;
 const pressed=Math.abs(side)<=galleryKey.w&&Math.abs(k-galleryKey.k)<=galleryKey.l;
 let q=trials.get(s);
 if(!q){
  if(!pressed||s.panel||s.countdown)return empty;
  q={at:s.played,first:false,second:false};trials.set(s,q);
 }
 const t=s.played-q.at,lead=lowerMoves.tuneFall.wind,back=lead+delay;
 if(t<0||t>=back+duration+.28&&!pressed){trials.delete(s);return empty;}
 const beat=t<lead?0:t<lead+duration?1:t<back?0:t<back+duration?2:0;
 let front=null;
 if(beat){
  const mark={t,verbStep:beat,wind:beat===1?lead:back,reach:strokeLength,r:reedWidth};
  front=reedFront(mark);
  // A foot damps the matching tongue. Walking to either side frees it.
  // Neither result affects the next note, the door, or the player's state.
  if(reedHits(mark,k-railStart,side,p.r*.226))q[beat===1?'first':'second']=true;
 }
 return {pressed,beat,front,first:q.first,second:q.second,
  ready:t<lead?1:t>=lead+duration&&t<back?2:0};
}
