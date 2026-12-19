// An errand is a projection of this traveller's real ledger, never a
// second journal. Never turn a lock, a ferry shortcut, or an unread page
// into a fictitious missing boss.
import {books,ribbons,islands,names,heart,last,finished,keyhole,cache,emblems} from './delta.js';
import {routeStatus,travelClue} from './spurs.js';
import {openPassage} from './oath.js';
import {canPost,complete,envelopes,postSeek} from './postmark.js';
import {mooringId,driftId} from './drift-layout.js';
import {counterEntry,counterRoom} from './foil-layout.js';
import {doubleId} from './pair-layout.js';
import {bellCue} from './seventh-score.js';
import {thresholdSignal} from './bell-threshold.js';
import {canalKey} from './machine-guide.js';

const annexLocks={ReelFoyer:'Apron',LampCinema:'ReelFoyer',[mooringId]:'Keelbone',[driftId]:mooringId,
  [counterEntry]:'Firetrail',[counterRoom]:counterEntry};

export function carries(id) {
  const o=islands[id];
  return !!o&&!o.annex&&o.book>=0&&o.slot>=0&&o.slot!==4&&!o.quiet;
}
export const uncollected=(s,id)=>carries(id)&&finished(s,id)&&!s.tide.arc.readings.includes(id);

// Shared by the map and the act of picking up a letter. maxHp includes
// discoveries from both banks, so late letters never promise a dead reward.
export function charmProgress(s,total=s.tide.arc?.readings?.length||0){
  const available=s.p.maxHp<140;
  return {available,raised:available&&total>0&&total%4===0,
    next:available?4-(total%4):0,bonus:5};
}

export function marginNote(s,id){
  const o=islands[id],a=s.tide.arc;
  if(!o||!a)return '';
  if(id==='LongWatch'||id==='HourDrum'){
    const won=finished(s,'LongWatch'),stamped=finished(s,'HourDrum');
    if(won&&!stamped)return uncollected(s,'LongWatch')?
      '先到十二时集取信，回百灯廊合拍后可投。':'寄笺已收，去百灯廊中央合拍后可投。';
    if(won&&id==='HourDrum'&&a.posts?.lastfair==null)return canPost(s,o.book)?
      '廊心可重读与投信，收信人由你选。':'合拍已成。去十二时集取信。';
    if(!won&&id==='HourDrum'&&!stamped)return '可选。中央击鼓合拍，守岁狮的火串少一节。';
    if(!won&&id==='LongWatch'&&!keyhole(s,id))return stamped?
      '合拍已成。场地火串少第三节，邻段仍会炸。':'可直接叩门，也可去百灯廊合拍减一节火串。';
  }
  const travel=travelClue(s,id);
  if(o.book<0||!finished(s,id))return travel;
  if(uncollected(s,id))return o.slot===8?'庭主身后有一封可投的信':
    charmProgress(s).available?'还有一封寄笺，四封织一枚护符':'这里还有一封信，可收入航簿重读';
  if(o.slot===4&&!cache(s,o.book))return travel||'三盏灯未齐，信物「'+books[o.book].gift+'」仍在这里';
  if(o.outer&&canPost(s,o.book)&&a.posts?.[ribbons[o.book].id]==null)return '回到工坊投信，或在退潮台翻开回邮';
  return travel;
}
export function prerequisite(s,id) {
  if(!keyhole(s,id))return id;
  if(id==='Turret')return canalKey(s);
  if(id===last)return heart;
  if(id===doubleId)return prerequisite(s,finished(s,'Landscape')?'LampCinema':'Landscape');
  if(annexLocks[id])return prerequisite(s,annexLocks[id]);
  const {book,slot,outer}=islands[id];
  if(outer)return ribbons[book].rows[0][0];
  const rows=books[book].rows;
  return slot===3?rows[1][0]:prerequisite(s,rows[3][0]);
}

const walk=(id,clue)=>({id,clue: islands[id].zh+'   /   '+clue});
const index=(i,clue)=>({mail:'mail/index/'+i,id:heart,clue});
export const seventhCue=s=>s.id!==last?'':bellCue(s)||(s.fight?.strokes?.some(q=>q.coda&&q.kind==='refuge'&&!q.hit&&q.t<q.wind)
  ? '穿过铜轨，进白边' : '');
// One source of truth for the last court. Approaching, fighting and returning
// use different verbs; a visited room must never send the player to its door.
// Leaving the open verdict closes its panel and transient flag, not the
// obligation to answer. Use the actual victory/ending, never a second flag.
export const unansweredBell=s=>finished(s,last)&&!s.tide.arc.epilogue&&s.tide.arc.chorus==null;
export function bellGoal(s){
  const a=s.tide.arc, count=emblems(s).length, gate=keyhole(s,last);
  if(s.id!==last){
    if(gate)return '从退潮台进钟室前，集齐四枚河印';
    if(a.verdictPending||unansweredBell(s))return '由退潮台回钟室，给水城一个答复';
    if(a.epilogue)return '由退潮台进钟室，揭开暗房的帘子';
    return '河印 '+count+' / 6 · 在退潮台叩无名钟';
  }
  if(s.fight)return seventhCue(s)||(a.epilogue?'在暗房辨认旧影':'先应掌钟人的回声');
  if(gate)return gate;
  if(a.verdictPending)return '到钟前，给水城一个答复';
  if(a.epilogue)return a.echoes?.some(q=>q.id===last)?'在钟前翻看合照，或回退潮台':'到钟前揭开暗房的帘子';
  if(finished(s,last))return '到钟前，给水城一个答复';
  if(thresholdSignal(s,true))return '沿旧石带叩门 · 右侧可看六岸水签';
  return '走到钟室中央，面对掌钟人';
}
// The actionable chapter target. Render HUD/map and route/ask from here;
// optional local objects can still take priority at touching distance.
export function journeyGoal(s){
  const a=s.tide?.arc;
  if(!a||!openPassage(s))return null;
  if(!a.chapter)return {id:heart,clue:'掀开碗盖，下城找四枚河印'};
  if(a.chorus!=null)return {id:heart,clue:'应亮着的碗 · '+a.chorus+' / 6'};
  if(s.id===last||a.verdictPending||unansweredBell(s))return {id:last,clue:bellGoal(s)};
  const count=emblems(s).length;
  if(!a.epilogue){
    const chosen=routeStatus(s);
    if(chosen)return {...chosen,clue:chosen.clue+' · 河印 '+count+(a.chartRoute==='letters'?' / 6':' / 4')};
    if(count>=4)return {id:last,clue:bellGoal(s)};
    const n=nextErrand(s);
    return {...n,clue:n.clue+' · 河印 '+count+' / 4'};
  }
  if(!a.echoes?.some(e=>e.id===last))return {id:last,clue:bellGoal(s)};
  return nextErrand(s);
}
export function nextErrand(s) {
  const a=s.tide.arc;
  if(a.chorus!=null)return {id:heart,clue:'先应亮起的碗，再听下一声。'};
  if(unansweredBell(s))return {id:last,clue:bellGoal(s)};
  const chosen=routeStatus(s);
  if(chosen)return chosen;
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
      const step=postSeek(s,k);
      return walk(step.id,step.kind==='entry'?step.gate+'，再去'+islands[court].zh:'庭主身后藏着信');
    }
    if(!canPost(s,k))return walk(court,'取回庭主身后的信');
    if(a.posts?.[run.id]==null)return index(k,'翻开'+run.name+'的信，选一个收信人。');
  }
  if(!complete(a)){
    const missing=envelopes(a).indexOf(0);
    return index(missing,'有谁收了两封？'+books[missing].scion+'还没收到。');
  }
  if(a.home==null)return {id:last,clue:'去无名钟室，听第七只碗。'};
  const id=names.find(id=>carries(id)&&!a.readings.includes(id));
  if(id)return walk(id,finished(s,id)?'地上还有一封信':'走访这条街，再收一封信');
  return {done:true,clue:'夜巡已毕，可自由探索'};
}
