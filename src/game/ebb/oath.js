import {flueMouths,mouthPoint} from './flue-floor.js';
// The first crossing keeps the old voyage intact for imported saves. New
// runs use a separate slot and a deliberately authored sequence of matches.
import {stockOK} from './photometry.js';
import {freshInkWaves} from './ink-formation.js';
import {craftArmy} from './ally-craft.js';
import {routes} from './spurs.js';
import {validRallies} from './rally.js';
import {blankRack,validRack} from './armory.js';
import {validDelivery,delivered} from './postmark.js';
import {validWorkshops} from './workshops.js';
import { deltaWaves,reel,books,islands,heart,last,finished,emblems,isDelta,keyhole } from './delta.js';
export const edition = 'embernight.chime.6';
export const preceding = 'embernight.chime.5';
export const act = {
  pier:  [['Moth'], ['Shears','Moth']],
  tow:   [['Hauler','Leaf']],
  shoal: [['Snail','Moth'], ['Snail','Puffer','Moth']],
  watch: [['Brolly','Koi'], ['Twins']],
};
export function army(s, key, base) {
  return (s.tide.arc && (act[key]||deltaWaves[key])) || [base];
}
export const wordOf = {
  [reel]:['别压着旧影。沿铜色光束，在影子后面的蓝扇里站稳。','胶片横扫，先看缺齿。站进两道白线之间。','两次曝光。别贪刀，听第二次快门。'],
  pier: ['等它收翅闪金，弹反后接重击。','先砸钟，或把钟波弹回去。'],
  tow: ['钩索会拉住你。先把纸翼引到树后。'],
  shoal: ['冲断青线，背灯螺会失去平衡。','气鼓豚吸气时退开，再杀送灯的蛾。'],
  watch: ['冲断横线，再绕到伞背。','它有两张脸。亮掌能挡，赤掌要躲。'],
  hunt: ['等前爪两次落地，侧闪躲扑。吞火后，诱它撞炉破甲。'],
};
export function newArc() {
  return {v:1, start:null, fallen:null, defers:null, rallies:{}, rack:blankRack(), attempts:{}, ring:0, peals:0,
    saves:0, ferries:[], posts:{}, chorus:null, home:null, workshops:[], inlays:{}, tries:{}, shellHits:0, rescueBell:false, notes:[], phase:0, cleared:[], secrets:[], pledges:{}, readings:[], echoes:[], decisions:[], chapter:null, epilogue:null, contract:null};
}
// Bring an exported Tide watch forward without reclassifying a withdrawal as
// a win. A completed ferry / manual exit already opened the same sluice.
// In-flight old fights keep their own wave set until they resolve.
export function adoptVoyage(s){
  const t=s?.tide;
  if(!s?.run||!t?.voyage||s.fight||t.arc)return false;
  t.arc=newArc();
  t.arc.cleared=Object.keys(t.ledger).filter(k=>t.ledger[k]==='won');
  return true;
}
export function openPassage(s){
  const t=s.tide;
  return !!s.p.sluice&&(t.ledger.hunt==='won'||t.ledger.hunt==='lost'&&
    (t.relayResult==='manual'||t.relayResult==='opened'));
}
export function measure(s,key) {
  const {p,tide:{arc:a},stats}=s;
  if (!a) return;
  a.start={key,x:p.x,y:p.y,flasks:p.flasks,hp:p.hp,focus:p.focus,shield:p.shield,
    stream:s.stream,cash:s.cash,kills:stats.kills,coins:stats.coins,peals:a.peals,ring:a.ring};
  a.attempts[key]=(a.attempts[key]||0)+1;
  a.defers=null;
  a.fallen=null;
}
export function rosterOK(s, base) {
  const b=s.fight;
  if (!base) return false;
  const all=b.inkSet?freshInkWaves(b.key):b.craftCast?craftArmy(b.key):army(s,b.key,base);
  if(!all)return false;
  return b.waves.length===all.length && b.waves.every((w,i)=>w.length===all[i].length &&
    w.every((k,j)=>k===all[i][j])) && s.enemies.every(e=>all.flat().includes(e.model));
}
export function validOath(s, keys, rooms) {
  const a=s.tide.arc;
  if (a===undefined) return true;
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const count=n=>nat(n)&&n<=65535;
  if(!a || a.v!==1||a.chartRoute!=null&&!Object.hasOwn(routes,a.chartRoute)||!count(a.ring)||a.ring>2||!nat(a.peals)||!nat(a.shellHits)||
    !a.attempts||Array.isArray(a.attempts)||typeof a.attempts!=='object'||
    !Object.entries(a.attempts).every(([k,v])=>keys.includes(k)&&nat(v))||
    ![a.notes,a.cleared,a.secrets].every(arr=>Array.isArray(arr)&&arr.length<=256&&arr.every(v=>typeof v==='string'))||
    ![a.defers,a.fallen?.key||null].every(k=>k===null||keys.includes(k))||
    a.fallen && (s.fight||s.tide.ledger[a.fallen.key]||rooms[a.fallen.key]!==s.id||!count(a.fallen.wave))) return false;
  const unique=(arr,n,f)=>Array.isArray(arr)&&arr.length<=n&&new Set(arr).size===arr.length&&arr.every(f);
  if(!validRallies(s,keys,rooms)||!validRack(s)||!validWorkshops(s)||!validDelivery(s))return false;
  if((s.fight?.key===reel||a.defers===reel||a.fallen?.key===reel||a.cleared.includes(reel))&&
    (!a.epilogue||!finished(s,last)||a.verdictPending))return false;
  if(!stockOK(s.fight))return false;
  const door=s.fight?.furnace;
  if(door&&(s.id!=='Flue'||![door.x,door.y,door.t].every(Number.isFinite)||
      Math.hypot(door.x-islands[s.id].x,door.y-islands[s.id].y)>19||
      door.r!=null&&door.r!==1.279))return false;
  if(door?.mouth!=null){
    if(!Number.isInteger(door.mouth)||door.mouth<0||door.mouth>=flueMouths.length)return false;
    const q=mouthPoint(islands.Flue,door.mouth);
    if(Math.hypot(door.x-q.x,door.y-q.y)>.001)return false;
  }
  const lamps=s.fight?.lit,wing=s.fight?.verse?.crane;
  if(lamps!=null&&(typeof lamps!=='object'||Array.isArray(lamps)||!Object.entries(lamps).every(
    ([n,k])=>/^[0-5]$/.test(n)&&nat(k)&&k<=delivered(a,+n))))return false;
  if(wing!=null&&(!lamps?.[s.fight.verse.face]||![wing.x,wing.y,wing.beat].every(Number.isFinite)||
    wing.beat<=0||wing.beat>s.fight.verse.opening||
    Math.hypot(wing.x-islands[s.id].x,wing.y-islands[s.id].y)>18))return false;
  if(a.ferries!==undefined&&(!unique(a.ferries,6,x=>books.some(b=>b.id===x))||
     a.ferries.length&&(!s.seen[heart]||!openPassage(s))))return false;
  if(!unique(a.cleared,keys.length,k=>keys.includes(k)&&(s.tide.ledger[k]==='won'||k.startsWith('encore'))))return false;
  if(a.readings===undefined){
    // Only first-crossing saves can lack the district ledger.
    if(a.secrets.length||a.chapter||isDelta(s.id)||a.cleared.some(k=>k.startsWith('undertow')))return false;
  }else{
    if(!unique(a.readings,48,id=>isDelta(id)&&id!==heart&&id!==last&&islands[id].slot!==4&&!islands[id].quiet&&finished(s,id))||
       !unique(a.secrets,books.length,id=>books.some(b=>b.id===id&&finished(s,b.rows[4][0])))||
       !unique(a.decisions,4,k=>['letgo','remember','answer','home'].includes(k)&&finished(s,last))||
       a.decisions.includes('answer')&&(a.secrets.length!==6||emblems(s).length<6)||
       a.epilogue!=null&&!a.decisions.includes(a.epilogue)||
       a.verdictPending&&(!finished(s,last)||s.id!==last)||
       !a.pledges||typeof a.pledges!=='object'||Array.isArray(a.pledges)||
       !Object.entries(a.pledges).every(([k,v])=>/^[0-5]$/.test(k)&&nat(v)&&v<=3&&
          finished(s,books[k].rows[4][0])&&a.secrets.includes(books[k].id)===(v===3))||
       !a.secrets.every(key=>a.pledges[books.findIndex(q=>q.id===key)]===3)||
       !Array.isArray(a.echoes)||a.echoes.length>55||new Set(a.echoes.map(q=>q.id)).size!==a.echoes.length||
       a.cleared.includes(reel)!==a.echoes.some(q=>q?.id===last)||
       !a.echoes.every(q=>q&&!!deltaWaves['encore'+q.id]&&finished(s,q.id)&&nat(q.count)&&q.count>0&&
          Number.isFinite(q.best)&&q.best>=0))return false;
    for(const b of books){
      const got=n=>finished(s,b.rows[n][0]);
      // Use the same gate as the actual knock. In the spring visit only,
      // the drawing collected after the garden duel also admits the bearer.
      if(got(5)&&!got(3)||got(3)&&keyhole(s,b.rows[3][0]))return false;
    }
    for(const id of a.cleared){
      if(!id.startsWith('undertow'))continue;
      const room=id.slice(8);
      if(!s.seen[room]||!s.done[room]||keyhole(s,room))return false;
    }
    if((s.id===last||finished(s,last))&&emblems(s).length<4)return false;
    if(a.narration&&(!isDelta(a.narration)||!finished(s,a.narration)))return false;
  }
  const q=a.start;
  if (s.fight && !q) return false;
  return !q||!!s.fight&&q.key===s.fight.key&&[q.x,q.y].every(Number.isFinite)&&
    Math.abs(q.x)<640&&Math.abs(q.y)<220&&[q.hp,q.counters??0,q.stream,q.cash,q.kills,q.coins,
    q.peals,q.ring,q.flasks,q.shield].every(nat)&&q.hp<=s.p.maxHp&&q.flasks<=s.p.maxFlasks&&
    Number.isFinite(q.focus)&&q.focus>=0&&q.focus<=100;
}
