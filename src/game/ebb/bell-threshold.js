// The entrance does not own a gate, invent a story flag, or promise an ending.
// DryHeart's actual score consumes the same order projected on these six slots.
import {books,last,finished,keyhole} from './delta.js';
import {ringOrder,bellScenes} from './seventh-score.js';
import {envelopes} from './postmark.js';
import {local,dist,ahead} from '../land.js';
export const stoneAt=Object.freeze(local(last,[4.38,4.71]));
export const slateYaw=.171;
export const slotOffsets=Object.freeze([-1.53,-.915,-.306,.306,.915,1.53]);
export const thresholdSlot=k=>ahead(stoneAt,-slateYaw,slotOffsets[k]);
export const thresholdLive=s=>s.id===last&&s.tide?.chronicle?.modern&&s.tide.arc&&
 !s.tide.arc.epilogue&&!finished(s,last)&&!keyhole(s,last)&&!s.fight&&!s.cut&&!s.death;
export function sixChimes(s){
 const order=ringOrder(s),a=s.tide.arc,letters=envelopes(a);
 return books.map((book,k)=>({k,mark:book.mark,shore:book.name,child:book.scion,tone:bellScenes[k][2],
   order:order.indexOf(k)+1,letter:letters[k],gift:a.secrets.includes(book.id)}));
}
export function thresholdSignal(s,far=false){
 if(!thresholdLive(s)||dist(s.p,stoneAt)>(far?5.24:1.613))return null;
 return {id:'thresholdStone',name:'六响照名',action:'拨看六岸水签',pos:stoneAt};
}
export function thresholdLine(s,rows=sixChimes(s)){
 const came=rows.filter(q=>q.order).sort((a,b)=>a.order-b.order);
 const missing=rows.filter(q=>!q.order);
 // Knowing this is optional and does not choose any ending. Names appear only
 // on paper already brought out of the dark. A missing bank stays a place.
 const names=came.map(q=>q.child).join('、');
 const reached=rows.filter(q=>q.letter>0).length,repeat=rows.filter(q=>q.letter>1).length;
 const whom=reached?(' 已有 '+reached+' 个孩子收到信。'+(repeat?'其中 '+repeat+' 人收到了两封。':'')):' 信没有随印自动抵达。';
 return {
   count:came.length,miss:missing.map(q=>q.shore),
   text:(came.length===6?'六片铜签齐了。':'木槽还留着空位。')+'你找回'+names+'，门后会按这个顺序响。'+whom,
   forward:missing.length===1?'已经能叩门了。想听最后一岸答话，也能先回退潮台。':
    missing.length?'四印就能走到掌钟人面前。想让另外两岸自己答话，也能先回退潮台。':'六岸会按你走过的顺序作答。穿过石带即可叩门。',
   docket:came.map(q=>q.mark).join(' · ')+'  /  河印 '+came.length+' / 6',
 };
}
