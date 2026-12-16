// An errand is a projection of this traveller's real ledger, never a
// second journal. Never turn a lock, a ferry shortcut, or an unread page
// into a fictitious missing boss.
import {books,ribbons,islands,names,heart,last,finished,keyhole,cache} from './delta.js';
import {canPost,complete,envelopes} from './postmark.js';

export function carries(id) {
  const o=islands[id];
  return !!o&&o.book>=0&&o.slot>=0&&o.slot!==4&&!o.quiet;
}
export const uncollected=(s,id)=>carries(id)&&finished(s,id)&&!s.tide.arc.readings.includes(id);

export function marginNote(s,id){
  const o=islands[id],a=s.tide.arc;
  if(!o||!a||o.book<0||!finished(s,id))return '';
  if(uncollected(s,id))return o.slot===8?'庭主身后有一封可投的信':'还有一封寄笺，四封织一枚护符';
  if(o.slot===4&&!cache(s,o.book))return '三盏灯未齐，信物「'+books[o.book].gift+'」仍在这里';
  if(o.outer&&canPost(s,o.book)&&a.posts?.[ribbons[o.book].id]==null)return '回到工坊投信，或在退潮台翻开回邮';
  return '';
}
export function prerequisite(s,id) {
  if(!keyhole(s,id))return id;
  if(id===last)return heart;
  const {book,slot,outer}=islands[id];
  if(outer)return ribbons[book].rows[0][0];
  const rows=books[book].rows;
  return slot===3?rows[1][0]:prerequisite(s,rows[3][0]);
}

const walk=(id,clue)=>({id,clue: islands[id].zh+'   /   '+clue});
const index=(i,clue)=>({mail:'mail/index/'+i,clue});
export function nextErrand(s) {
  const a=s.tide.arc;
  if(a.chorus!=null)return {clue:'先应亮起的碗，再听下一声。'};
  for(const book of books){
    const [base,west,east,lock,,heir]=book.rows.map(q=>q[0]);
    if(finished(s,heir))continue;
    if(!finished(s,lock)){
      if(!finished(s,west)&&!finished(s,east))return walk(finished(s,base)?west:base,'找回'+book.scion+'的河印');
      return walk(lock,'取到开庭的钥');
    }
    return walk(heir,'去见'+book.scion);
  }
  for(let k=0;k<books.length;k++)if(!cache(s,k))
    return walk(books[k].rows[4][0],'三盏灯下有「'+books[k].gift+'」');
  for(let k=0;k<ribbons.length;k++){
    const run=ribbons[k],[,desk,court]=run.rows.map(q=>q[0]);
    if(!finished(s,desk))return walk(desk,'借到一枚「'+run.stamp+'」');
    if(!finished(s,court)){
      const id=prerequisite(s,court);
      return walk(id,id===court?'庭主身后藏着信':'先从这里进入外庭');
    }
    if(!canPost(s,k))return walk(court,'取回庭主身后的信');
    if(a.posts?.[run.id]==null)return index(k,'翻开'+run.name+'的信，选一个收信人。');
  }
  if(!complete(a)){
    const missing=envelopes(a).indexOf(0);
    return index(missing,'有谁收了两封？'+books[missing].scion+'还没收到。');
  }
  if(!a.home)return {clue:'叩无名钟，找一找第七只碗。'};
  const id=names.find(id=>carries(id)&&!a.readings.includes(id));
  if(id)return walk(id,finished(s,id)?'地上还有一封信':'走访这条街，再收一封信');
  return {clue:'所有的信都到了。还想向谁讨教？'};
}
