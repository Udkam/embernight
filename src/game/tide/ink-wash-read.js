import {dist} from '../land.js';
import {inSwing,onScreenLine} from '../contact.js';
import {splitLive} from './first-fork.js';
import {bills,phaseNames} from './bills.js';
import {counterTarget} from './undertow.js';

const inBasin=s=>s.id==='Ink'&&splitLive(s)&&!s.death&&s.p.hp>0&&
 (s.fight?.key==='paper'||s.fight?.key==='hart');
const awake=e=>e?.hp>0&&!e.stagger&&!e.stun&&e.attack?.stage==='wind'?e.attack:null;
// Match echoes() for both parts of a recalled stroke. The angular slash
// respects line of sight, but leaving a round mark needs actual distance.
function threatens(s,q){
 const p=s.p;
 return dist(q,p)<q.r+p.r*.761||
   q.reach>0&&inSwing(q,q.a,q.reach,1.286,p,p.r)&&onScreenLine(s,q,p);
}
export const reflectedSpill=e=>e?.pools?.find(q=>!q.spent&&q.power===17&&q.t<q.life);

export function inkCue(s){
 if(!inBasin(s))return null;
 const deer=s.fight.key==='hart',source=s.enemies.find(e=>e.model===(deer?'Hart':'Nib'));
 const spill=deer&&reflectedSpill(source);
 if(spill&&threatens(s,spill))return '误击鹿影 · 走出脚下的墨圈';
 const pool=source?.pools?.find(q=>!q.spent&&q.t<q.life&&threatens(s,q));
 if(pool)return pool.reach?'旧刀痕将重斩 · 侧身让开':'墨迹将炸开 · 离开脚下';
 if(counterTarget(s))return '弹反成功   ·   可用回澜';
 if(spill)return '已出墨圈 · 等墨散再回身';
 const a=awake(source);
 if(a?.steps?.length){
  const close=a.steps.some(q=>threatens(s,q));
  if(a.id==='recall')return close?'旧脚印重现 · 走开别折返':'避开旧脚印 · 留神刀痕';
  return close?'脚下落墨 · 继续走':'墨已落定 · 别走回去';
 }
 if(deer){
  if(source?.image)return '有红签的是真身 · 别砍鹿影';
  if(a?.id==='negative')return '鹿要换位 · 找角上红签';
  if(a?.id==='cloven')return '鹿蹄点水 · 侧闪或弹反';
 }else{
  const bat=s.enemies.find(e=>e.model==='Leaf'&&e.hp);
  if(awake(bat)?.id==='fold')return '纸翼会折回 · 让开回程';
  if(a?.id==='paint')return '墨团狸近身 · 侧闪或弹反';
 }
 return null;
}

export function staleInkTip(s){
 if(!inBasin(s)||!s.toast)return false;
 const text=s.toast.msg;
 // Do not touch reward dialogue, actual impacts or the first sighting
 // of the red tassel. Retire only already superseded tutorial copies.
 if(text===bills[s.fight.key][3])return !!inkCue(s);
 return text===phaseNames.Hart+'   ·   只有真身挂着红签。'&&
  !!reflectedSpill(s.enemies.find(e=>e.model==='Hart'));
}
