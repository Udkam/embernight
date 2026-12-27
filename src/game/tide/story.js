import { areas, dist, tideLand } from '../land.js';
import { lower, pipe, wheel, streets } from './ground.js';
import { cargo, chime, drain, crank, stall, challenge } from './script.js';
import { trace, followGrade } from './survey.js';
import { districtNote, cityTask } from './errands.js';
import { counterTarget } from './undertow.js';
import {sluiceHint} from './sluice-cues.js';
import {groveAfter,groveCue} from './grove-read.js';
import { nextTip } from './bills.js';
import {houndCue} from './hound-cue.js';
import { brake } from './pressure.js';

import { isDelta } from '../ebb/delta.js';
import { deepSignal, deepMarker, deepTask, deepGuide } from '../ebb/passage.js';
import { rally, rallyTarget, battleName } from '../ebb/rally.js';
import { journeyGoal } from '../ebb/pursuit.js';
import {activeChronicle,landingTrace} from './chronicle.js';
import {pierBell,pierMeet} from './pier-watch-layout.js';
import {mothVolley} from '../moth-volley.js';
import {dawnSignal} from './market-dawn.js';
import {backwashSignal,paperSite} from './backwash.js';
import {splitLive,onUndecidedDeck,wellCourse,afterWheel,deckLine} from './first-fork.js';
import {askedPilot} from '../ebb/skiff.js';
import {wharfEvidence,wharfNote} from './wharf-survey.js';
import {harborClue,seenHarbor} from './harbor-layout.js';
import {townIndicator} from './town-layout.js';
import {goodsLatch,goodsLedger,goodsGrade,westFreight} from './port-quarter.js';
import {fitCue} from './keel-fit.js';
export function newTide(s) {
  s.p.bridge = 'ns';
  s.p.floor = 0;
  s.done = {};
  s.tide = {
    route: null, revision: 0, turn: 0, turns: 0, rescue: false, relay: false, stopped: false,
    cast: 0, pressure: null, drop: null, ledger: {}, mark: s.seed % 2, reward: null, pool: [],
    read: false, folio: 0, signal: false,
  };
  s.jars = s.jars.filter((j) => ['Docks', 'Grove', 'Hunt'].includes(j.site));
  return s;
}
export const places = ['Docks', 'Steps', 'Haven', 'Grove', 'Hunt', ...streets.slice(5)];
export const titleOf = (id) => areas[id].zh;
export const stops = {
  Docks: { x: 0, y: 57.8 }, Steps: { x: 0, y: 38.8 }, Grove: { x: -34, y: 22.7 },
  Haven: { x: 1.87, y: 2.41 }, Hunt: { x: -42.51, y: -6.14 },
  ...Object.fromEntries(streets.slice(5).map(id=>[id,{x:areas[id].x,y:areas[id].y+4.54}])),
};

export function signals(s, far = false) {
  const p = s.p, t = s.tide, events = [];
  if (s.fight || s.cut || s.death || !s.run || t.turn || t.pressure || t.stopped) return null;
  if(isDelta(s.id))return deepSignal(s,far);
  function add(id, name, action, pos, radius = 2.46) {
    const d = dist(p, pos);
    if ((far ? d <= 11 : d <= radius) && Math.abs((p.floor || 0) - (pos.floor || 0)) < 1)
      events.push({ id, name, action, pos, d });
  }
  if (t.relaying) {
    const primed = t.relaying.primed;
    add(primed ? 'drain' : 'prime', primed ? '退水闸' : '铜管', primed ? '开闸' : '拧开铜管', primed ? drain : pipe, 2.24);
    return events[0];
  }
  if (t.voyage) {
    if(p.keelRamp){
      const fit=fitCue(s,far);
      if(fit)return {...fit,d:dist(s.p,fit.pos)};
    }
    const item=districtNote(s,s.id);
    if (item) add(item.key,item.name,item.action,item.pos,t.city?.trial ? 6.3 : 3.15);
    const wet=backwashSignal(s,far);
    if(wet)add(wet.id,wet.name,wet.action,wet.pos,1.41);
    if(s.id==='Docks'&&activeChronicle(s)&&!westFreight(s))
      add('westWing',goodsLedger.name,goodsLedger.action,{...goodsLatch,floor:goodsGrade(goodsLatch).floor},1.36);
    if (s.id === 'Docks' && !t.letter) add('letter', '东桩', '揭下货签', cargo, 2.93);
    if(s.id==='Docks'&&activeChronicle(s)){
      for(const [key,note] of Object.entries(wharfEvidence))
        add('dockSurvey/'+key,note.name,wharfNote(s,key)?'再看一眼':note.action,note,1.43);
      if(Math.abs((p.floor||0)-harborClue.floor)<.32)
        add('harborManifest',harborClue.name,seenHarbor(s)?'再看一眼':harborClue.action,harborClue,1.36);
    }
    if (s.id === 'Docks' && t.letter&&activeChronicle(s)&&!t.chronicle.trace)
      add('dockTrace','缆棚的真水线','摸出旧槽',landingTrace,1.326);
    if (s.id === 'Grove' && !t.chime) add('chime', '哑钟', '敲钟', chime, 2.93);
    if (s.id === 'Haven') {
      const work=dawnSignal(s,far);
      if(work)add(work.id,work.name,work.action,work.pos,1.241);
      add('stall','热汤摊',t.arc?.chapter?'到热汤摊':'掀开碗盖',stall,3.08);
    }
    if (s.id === 'Hunt') {
      if (t.ledger.watch && !t.ledger.hunt && !rally(s,'hunt')?.held) add('teeth', '兽门', '敲第三声', challenge, 3.717);
      if (t.ledger.hunt && !p.sluice) add('gate', '退水闸', '松闸', crank, 3.13);
    }
  }
  if (s.id === 'Docks' && !t.drop && t.ledger.pier)
    add('drop', splitLive(s)?'西桩试钟台':'试钟台', splitLive(s)?'练一次落钟':'试一次落钟', brake, 3.12);
  if (s.id === 'Steps') {
    add('turn', splitLive(s)?'百灯阶西轮':'潮枢', t.route ? '转动桥面' : '查看手轮', wheel, 2.54);
    if (!t.signal) add('answer', '铜管', '回敲第三声', pipe, 2.54);
  }
  const local=events.sort((a,b)=>a.d-b.d)[0],again=rallyTarget(s,far);
  // An unopened cargo tag, wheel or letter beats even a nearby retry.
  if(local&&!(local.id==='ward'&&again&&again.d<local.d+.2))return local;
  return again||null;
}
// The map only names clues seen by this traveller. A destination can
// narrow down from a district to a landing as evidence comes in.
export function landmark(s,id) {
  if(isDelta(id))return deepMarker(s,id);
  const t=s.tide;
  if (!t.voyage || t.stopped) return null;
  if (s.seen[id]) {
    const target=paperSite(s,id);
    if(target)return target;
    const local=districtNote(s,id);
    if (local) return local;
  }
  if (id==='Steps') {
    // Pinning the whole landing ends on arrival, not on an unchosen lower branch.
    if(s.id===id&&onUndecidedDeck(s))return null;
    if (!t.signal && (s.heard.rap || s.heard.pipe || t.chime)) return { key:'answer', name:'桥下铜管', pos:pipe, icon:'wave' };
    if (s.seen.Steps) return { key:'turn', name:'转桥手轮', pos:wheel, icon:'disc' };
  }
  if (id==='Docks') {
    if(t.letter&&activeChronicle(s)&&!t.chronicle.trace&&s.pin==='Docks')
      return {key:'dockTrace',name:'东桩棚下刮痕',pos:landingTrace,icon:'wave'};
    if (!t.letter && (s.heard.cargo || t.receipt)) return { key:'letter', name:'东桩货签', pos:cargo, icon:'bag' };
    if (!t.drop && t.ledger.pier) return { key:'drop', name:'西侧试钟台', pos:brake, icon:'bell' };
  }
  if (id==='Grove' && !t.chime && (s.heard.chime || (s.seen.Grove && t.signal)))
    return { key:'chime', name:'林间哑钟', pos:chime, icon:'bell' };
  if (id==='Haven' && (s.seen.Haven || t.letter || t.ledger.hunt))
    return { key:'stall', name:'热汤摊', pos:stall, icon:'fire' };
  if (id==='Hunt') {
    if (t.ledger.hunt && !s.p.sluice) return { key:'gate', name:'东侧退水闸', pos:crank, icon:'disc' };
    if (t.ledger.watch && !t.ledger.hunt && !rally(s,'hunt')?.held) return { key:'teeth', name:'兽门铜环', pos:challenge, icon:'bell' };
  }
  return null;
}
export function task(s) {
  if(isDelta(s.id))return deepTask(s);
  const t = s.tide, p = s.p;
  if (t.pressure) return t.pressure.tick < 240 ? '链条闪金时弹反或冲刺' : '余震散去';
  if (t.relaying) return t.relaying.primed ? '往右走，到青灯下开闸' : '阿釜   ·   往右走，拧开铜管';

  if (pierBell(s)?.hp) return '应声钟在照亮铁剪，砸钟或还声';
  const watch=sluiceHint(s);if(watch)return watch;
  if (t.arc && s.fight?.bells?.some(b=>b.answer&&b.hp)) return '碎钟破甲   ·   波纹也能弹反';
  if (t.arc && s.fight?.key==='pier' && !s.fight.index){
    if(!pierMeet(s))return '看翅尖收紧，闪金时弹反';
    if(counterTarget(s))return '弹反得手 · 接重击或回澜';
    const volley=mothVolley(s.enemies.find(e=>e.model==='Moth'&&e.hp));
    if(volley?.beat==='second-held')return '第一颗已经飞出 · 还有一颗';
    if(volley)return '看两片翅膀 · 灯珠会连吐两颗';
    return '引灯蛾 · 等收翅，再接第一刀';
  }
  const wood=groveCue(s);if(wood)return wood;
  if (t.arc && s.fight?.key==='tow') return splitLive(s)?'侧走离开绳路 · 树桩能卡住钩索':'绕开钩索，先断折纸蝠';
  if (t.voyage && s.fight) {
    if (counterTarget(s)) return '弹反成功   ·   可用回澜';
    if(s.fight.key==='hunt'&&t.chronicle?.modern&&!s.assist&&
      s.enemies.some(e=>e.hp&&e.attack?.id==='nightFall'&&['wind','live'].includes(e.attack.stage)))
      return '落火贴地 · 侧闪，刀术只护起步';
    if (s.fight.key === 'hunt' && t.stageSeen === 2) return houndCue(s.enemies.find(e=>e.model==='Hound'&&e.hp));
    return nextTip(s) || ({ pier:'闪金弹反   ·   赤焰冲刺', tow:'贴近避索   ·   侧闪肩撞', shoal:'切断青光，别让蛾续灯', watch:'金光弹反   ·   赤掌侧闪', hunt:'留意落爪的节拍' })[s.fight.key];
  }
  if (s.fight) return s.fight.duel ? '破势后接重击' : '闪金弹反   ·   赤焰冲刺';
  const local=t.voyage && cityTask(s);
  if (t.city?.trial) return local;
  const wet=paperSite(s,s.id);
  if(wet)return wet.step==='lift'?'跟上逆水里的湿纸':wet.name+' · '+wet.action;
  if (t.ledger.hunt && !s.p.sluice) return '去兽穴东侧松闸';
  if (s.pin) {
    const target=landmark(s,s.pin);
    if (target || s.pin !== s.id) return '循金线去' + (target?.name || titleOf(s.pin));
  }
  const again=rallyTarget(s,true);
  if(again){
    const active=signals(s);
    if(active&&active.id!=='rally')return active.action+'   ·   '+active.name;
    return (again.retry?'灯下可再战':'快速再战已用完，回灯下整备')+'   ·   '+battleName(again.target);
  }
  const quest=journeyGoal(s);
  if(t.ledger.hunt&&p.sluice&&s.id==='Hunt'&&!t.arc?.chapter)return '沿东堤回无眠集';
  if(quest)return quest.done?'夜巡已毕，可自由探索':(s.id==='Haven'?'热汤摊：':'先回热汤摊 · ')+quest.clue;
  if (local) return local;
  if (t.ledger.hunt) return s.id === 'Haven' ? '揭开摊上的碗盖' : s.id === 'Hunt' ? '从东堤回无眠集' : '回无眠集的热汤摊';
  if (t.voyage && s.id === 'Hunt') return t.ledger.watch ? '到兽穴中央敲第三声' : '往北走   ·   当心守闸人';
  if (t.voyage && s.id === 'Haven') return '西去月葬林   ·   摊前可歇脚';
  const course=wellCourse(s);
  if(course)return course.task;
  if (t.arc && s.id==='Docks') return t.ledger.pier ? (t.drop?'沿北桥去百灯阶':splitLive(s)?'沿北桥去百灯阶 · 西桩试钟是练习':'北桥找阿釜   ·   西桩可试钟') : (t.letter?'向北救船   ·   收据在无眠集':'向北救船   ·   东桩挂着半枚印');
  if (s.id === 'Docks') return t.drop ? '向北过桥   ·   西栈可绕行' : t.ledger.pier ? '向北过桥   ·   西侧可试钟' : '沿灯火向北';
  if (s.id === 'Steps') {
    if (t.turn) return '潮枢转动中';
    if(townIndicator(s))return '西侧水闸已起 · 下沿回沉舟埠';
    if (lower(p)) return t.signal ? '沿青灯走到东侧楼梯' : '桥底敲两下，去铜管回第三声';
    if (!t.route) return onUndecidedDeck(s)?deckLine(s):t.arc ? '转轮放船，或循青灯下桥' : '直过桥，或循青灯下桥';
    return splitLive(s)?afterWheel(p):'西去月葬林，北到无眠集';
  }
  if (s.id === 'Grove') return (splitLive(s)&&groveAfter(s,signals(s)))||(t.ledger.tow && !t.ledger.shoal ? '往北走   ·   留意灯火' : '沿北桥进兽穴');
  return '听一听水里的钟声';
}
export function guide(s) {
  if(isDelta(s.id))return deepGuide(s);
  const p = s.p, t = s.tide;
  if(t.relaying||t.stopped||s.fight||t.turn||t.pressure)return null;
  const quest=journeyGoal(s);
  if(quest?.done&&!s.pin)return null;
  const gate=t.ledger.hunt&&!p.sluice;
  const fork=s.id==='Steps'&&!t.route&&!s.pin;
  if(onUndecidedDeck(s)&&(!s.pin||s.pin==='Steps')&&!askedPilot(s))return null;
  const course=wellCourse(s);
  if(course){
    const {signal,label}=course,goal=signal==='freightOut'?'Docks':'Steps',local=s.id===goal;
    const line=trace(p,signal);
    return line.length?{goal,to:goal,pos:line[0],line,label,local,signal}:null;
  }
  if(!t.arc&&(gate||fork))return null;
  const goal=gate?'Hunt':s.pin||(fork||s.id==='Docks'?'Steps':t.ledger.hunt?'Haven':'Hunt');
  const mark=fork?{key:'answer',name:'桥下铜管'}:
    (gate||s.pin||s.id===goal&&t.arc)?landmark(s,goal):null;
  if(s.id===goal&&!mark)return null;
  const line = followGrade(p, mark?.key === 'ward' ? goal : mark?.key || goal);
  if (!line.length) return null;
  const to = line.map((q) => tideLand.site({ ...q, bridge: p.bridge, groveRoot:p.groveRoot },0.048)).find((id) => id && id !== s.id) || goal;
  const pos = line[0];
  const local = mark && s.id === goal && to === goal;
  const label = local ? (mark.key === 'answer' && !lower(p) ? '下楼梯' : mark.name) : titleOf(to);
  return { goal, to, pos, label, local:!!local, signal:mark?.key, line, road: tideLand.road(p, 0.05)?.id, clue:!s.pin?quest?.clue:null };
}
