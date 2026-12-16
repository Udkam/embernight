// Workshop stock and the save contract are independent of the menu and
// the combat effects. One fitted piece, earned patterns or real payment.
import {books,ribbons,heart,islands,finished} from './delta.js';

export const pieces={
  brine:{name:'纳潮扣',figure:'cross',work:'弹反转重击',effect:'近身完美弹反后，下一记重击更容易破势。同一对手才有效。',cost:46,scope:0},
  shuttle:{name:'借步环',figure:'wing',work:'擦身转追斩',effect:'擦身后的追斩命中收回一步；步数已满则回 7 刀意。打空不退。',cost:52,scope:0},
  stone:{name:'压砚坠',figure:'blade',work:'蓄力断架',effect:'对正在前摇的敌人，蓄力重击用 8 刀意压低更多架势；打空不扣。',cost:56,scope:0},
  white:{name:'留白签',figure:'wave',work:'看场回气',effect:'留白、净地或暗房判定成功时，额外回 8 刀意。每波两次。',cost:68,scope:1},
  reed:{name:'落羽钩',figure:'star',work:'抢手断招',effect:'用轻击打中正在起手的小怪，可打断刚亮的预警；每波一次。',cost:73,scope:2},
  kiln:{name:'瓷炉盏',figure:'fire',work:'喝油反击',effect:'战斗里喝灯油后，下一次武技实际命中退 12 刀意。每波一次。',cost:81,scope:3},
};
export const blankRack=()=>({owned:{},picked:[],on:null});
export const rackOf=s=>s.tide?.arc?.rack||null;
export const fitted=s=>pieces[rackOf(s)?.on]||null;
export const shelf=key=>Object.hasOwn(pieces,key)?pieces[key]:null;
export function stock(s,key){
  const k=shelf(key);
  if(!k)return false;
  return k.scope===0||books.filter(b=>finished(s,b.rows[5][0])).length>=k.scope;
}
export const atBench=s=>!s.fight&&!s.cut&&!s.death&&
  (s.id===heart||islands[s.id]?.quiet&&finished(s,s.id));

export function tickets(s){
  const rack=rackOf(s);
  if(!rack)return [];
  return ['trial',...books.filter(b=>finished(s,b.rows[5][0])).map(b=>b.id)]
    .filter(k=>!rack.picked.includes(k));
}
export function acquire(s,key,useTicket){
  const r=rackOf(s),p=shelf(key);
  if(!r||!p||!atBench(s)||!stock(s,key)||r.owned[key])return false;
  const token=tickets(s)[0];
  if(useTicket&&token){r.picked.push(token);r.owned[key]=token;}
  else if(!useTicket&&s.cash>=p.cost){s.cash-=p.cost;r.owned[key]='gold';}
  else return false;
  r.on=key;
  return true;
}
export function fitPiece(s,key){
  const r=rackOf(s);
  if(!r||!atBench(s)||key!==null&&!r.owned[key])return false;
  r.on=key;
  return true;
}
export function validRack(s){
  const a=s.tide.arc,k=a.rack;
  if(k===undefined)return true;
  if(!k||!k.owned||typeof k.owned!=='object'||Array.isArray(k.owned)||!Array.isArray(k.picked)||
    (k.on!==null&&(typeof k.on!=='string'||!Object.hasOwn(k.owned,k.on))))return false;
  if(Object.keys(k.owned).length&&!s.seen[heart])return false;
  const earned=['trial',...books.filter(v=>finished(s,v.rows[5][0])).map(v=>v.id)];
  if(new Set(k.picked).size!==k.picked.length||!k.picked.every(x=>earned.includes(x)))return false;
  const used=[];
  for(const [id,from] of Object.entries(k.owned)){
    if(!stock(s,id)||from!=='gold'&&!earned.includes(from))return false;
    if(from!=='gold')used.push(from);
  }
  if(used.length!==k.picked.length||!used.every(token=>k.picked.includes(token))||new Set(used).size!==used.length)return false;
  const stats=s.fight?.fitting,total=s.fight?.fitUses;
  if(total!=null&&(!Number.isInteger(total)||total<0||total>16))return false;
  return stats==null||!!k.on&&stats.key===k.on&&Number.isSafeInteger(stats.wave)&&stats.wave===s.fight.index&&
    Number.isInteger(stats.uses)&&stats.uses>=0&&stats.uses<=2&&
    Number.isFinite(stats.until)&&stats.until>=0&&
    Number.isSafeInteger(stats.foe)&&stats.foe>=0&&stats.foe<1e9;
}
export function ledgerCards(s){
  const a=s.tide?.arc,r=rackOf(s);if(!a?.chapter)return [];
  const legacy=books.map((b,i)=>a.secrets.includes(b.id)?{key:'keepsake/'+i,figure:'bell',title:b.gift,
    text:b.blessing,tag:b.name+' · 三灯信物'}:null);
  const plates=ribbons.map((b,i)=>a.workshops.includes(b.rows[1][0])?{key:'stamp/'+i,figure:'star',title:b.stamp,
    text:b.boon,tag:b.rows[1][1]+' · 工坊印'}:null);
  const tools=Object.keys(r?.owned||{}).map(id=>{const p=pieces[id];return {key:'fitting/'+id,figure:p.figure,title:p.name,
    tag:id===r.on?'佩用中 · '+p.work:'已收藏 · '+p.work,text:p.effect};});
  return [...tools,...legacy,...plates].filter(Boolean);
}
