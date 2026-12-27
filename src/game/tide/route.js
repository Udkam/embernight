import { measure, army } from '../ebb/oath.js';
import { wardrobePress, fit } from './wardrobe.js';
import { inspect, toggleLens } from './atlas.js';
import { Journey, initial, validate, options } from '../journey.js';
import { ring, shards, hint, heal, clearAction, maxSteps, voice } from '../contact.js';
import { engage } from '../opposition.js';
import { panel, option, spoils, cabinet } from '../libretto.js';
import { areas, dist, inside, tideLand, direction, shuffle, makeRoom } from '../land.js';
import { relics } from '../catalog.js';
import { checkpoint, validCheckpoint } from './record.js';
import { newTide, titleOf, signals, task, places, stops, landmark } from './story.js';
import { cargo, chime } from './script.js';
import { pipe, wheel,legacyKilnFloor,legacyGradeFloor,legacyAxleFoot } from './ground.js';
import { drop, pressTick } from './pressure.js';
import {pierTrigger,pierMeet} from './pier-watch-layout.js';
import {strikeTube,echoTiming} from './pipe-echo.js';
import {splitLive} from './first-fork.js';

import {townFreight} from './town-layout.js';
import {westFreight} from './port-quarter.js';
import {applySkiffAccess} from './medicine-skiff.js';
import {applyKeelAccess} from './keel-yard-way.js';
import {setRopeAccess} from './ropewalk-way.js';

const span = 432;
export function quiesce(s) {
  clearAction(s);
  s.p.speed = 0;
  s.slow = s.chill = s.freeze = s.locked = 0;
}
function openBook(s, back) {
  const m = panel('folio', s.tide.folio ? '行囊' : '夜图', cabinet(s).items, '', '', back);
  m.page = s.tide.folio;
  m.cursor = s.pin || s.id;
  return m;
}
function archive(old) {
  // Older routes have different encounters. Keep their milestones intact
  // in the archive without treating them as wins or loot in this trial.
  if (!validate(old)) return null;
  return { seed: old.seed, done: { ...old.done }, bag: [...old.bag], seals: [...old.seals], id: old.id };
}

export class TideJourney extends Journey {
  constructor(seed, data, settings, handlers = {}) {
    super(seed, null, settings, handlers);
    this.data = validCheckpoint(data) ? data : null;
    this.retry = null;
    this.temporary = false;
    this.elapsed = 0;
    this.title();
  }
  title() {
    this.cached = this.data?.state || null;
    super.title();
    newTide(this.s);
    this.s.panel.label = '水下第三声';
    this.s.panel.items.push(option('import', '导入进度'));
    if (this.cached?.tide.stopped) this.s.panel.items[0].title = '回到渡口';
  }
  fresh() {
    this.s = newTide(initial(this.seed));
    const s = this.s;
    s.assist = !!this.settings.assist;
    s.aimHelp = this.settings.aimHelp;
    s.run = true;
    s.tide.archive = archive(this.handlers.previous?.());
    this.opening();
    this.save(true);
  }
  opening() {
    hint(this.s, '向北出发', 4.6);
    this.s.toast.tip = 'draw';
  }
  save(critical = false) {
    const s = this.s;
    if (!s.run || this.retry) return false;
    const next = checkpoint(s);
    const good = validCheckpoint(next) && (this.temporary || this.handlers.save?.(next) !== false);
    s.saved = good && !this.temporary;
    this.elapsed = 0;
    if (good) {
      this.data = next;
      this.cached = next.state;
    } else if (critical) {
      this.retry = { data: next, panel: s.panel };
      this.show(panel('write', '暂未记下', [
        option('retryWrite', '重试保存'), option('backup', '导出进度'), option('temporary', '仅本次继续'),
      ], '旧记录仍在。关闭窗口前请留一份进度。', '渡口手记', null));
    }
    return good;
  }
  readBackup(data) {
    if (this.s.run) return;
    this.imported = validCheckpoint(data) ? data : null;
    if (!this.imported) {
      this.show(panel('confirm', '进度不可用', [option('cancel', '返回')],
        '只支持从本作导出的有效进度。文件不完整时请换一份备份。', '数据未改变', 'title'));
      return;
    }
    const location = titleOf(data.state.id);
    this.show(panel('confirm', '接续这趟旅程？', [
      option('restore', '从' + location + '继续'), option('cancel', '取消'),
    ], '继续会替换当前「潮骨」进度。要留两份，请先取消并导出当前进度。', '导入进度', 'title'));
  }
  resume() {
    if (!validCheckpoint(this.data)) return;
    const s=this.s=structuredClone(this.data.state);
    const axle=legacyAxleFoot(s);
    if(axle){
      Object.assign(s.p,axle,{dodge:null,swing:null,follow:null,kx:0,ky:0});
      if(s.id==='FloodOffice')s.id='DriftDeck';
    }
    else if(!s.tide.arc?.scroll?.inside)s.p.floor=legacyKilnFloor(s)??legacyGradeFloor(s)??s.p.floor;
    // Old replies can retain breadcrumbs, but a reloaded actor stays at its story post.
    if(s.tide.trail)s.tide.trail=[];
    if(westFreight(s))s.p.westWing=true;
    s.p.freight=townFreight(s);
    applySkiffAccess(s);
    applyKeelAccess(s);
    setRopeAccess(s);
    s.locked=0;
    s.assist = !!this.settings.assist;
    s.aimHelp = this.settings.aimHelp;
    this.elapsed = 0;
    this.handlers.flush?.();
    if (s.fight || s.tide.relaying || s.tide.pressure || s.death) {
      const stamp = new Date(this.data.stamp).toLocaleTimeString('zh-CN', { hour12: false });
      this.show(panel('wake', '接续守夜', [option('wake', '准备好了'), option('title', '返回题名')],
        (this.handlers.recovered ? '从备用记录恢复   ·   ' : '进度记于   ') + stamp,
        titleOf(s.id), null));
    } else this.present();
  }
  present() {
    const s = this.s, t = s.tide;
    if (t.reward) {
      const m = spoils(s, s.id, t.pool);
      m.text = '选一件，立即生效。';
      this.show(m);
    } else this.show(null);
  }
  pause() {
    const s = this.s;
    if (!s.run || s.cut || s.death || this.retry) return;
    this.save();
    this.show(panel('pause', '歇一会儿', [
      option('resume', '继续'), option('map', '夜图与行囊'), option('manual', '按键与刀谱'),
      option('options', '设置'), option('backup', '导出进度'), option('title', '返回题名'),
    ], s.saved ? '已记下此刻' : this.temporary ? '临时游玩，关闭前请导出进度。' : '未能写入，请先导出进度。', titleOf(s.id)));
  }
  map(back = 'resume') { this.show(openBook(this.s, back)); }
  mark(id, warp = false) {
    const s = this.s;
    if (s.panel?.type !== 'folio' || s.panel.page || !places.includes(id)) return;
    if (!warp) {
      if (s.tide.stopped || s.tide.relaying) return;
      s.pin = s.pin === id || (s.id === id && !landmark(s,id)) ? null : id;
      this.sound('note', 0.38);
      return;
    }
    if (s.fight || s.tide.turn || s.tide.relaying || (s.tide.ledger.hunt && !s.p.sluice) || s.tide.pressure || !s.done[id] || s.tide.stopped || id === s.id) return;
    this.show(null);
    if(s.tide.city)s.tide.city.trial=null;
    quiesce(s);
    Object.assign(s.p, stops[id], { floor: 0 });
    s.transition = 0.58;
    this.arrive(id);
    this.sound('rise', 0.65);
  }
  switchPage(page) {
    const s=this.s, m=s.panel;
    if (m?.type!=='folio' || ![0,1,2].includes(page) || page===m.page) return;
    m.edit=false;
    m.lookAt=false;
    m.pose=-1;
    m.focusDepth=0;
    m.page=page;
    // A settings visit is transient. Retain the last reading leaf in saves.
    if (page!==2) s.tide.folio=page;
    m.title=['夜图','行囊','设置'][page];
    m.items=page===2 ? options(this.settings,m.back).items : cabinet(s).items;
    m.index=page===1 ? m.scroll : 0;
    this.sound('click',.31);
  }
  navigate(dx, dy) {
    const s = this.s, m = s.panel;
    if (m?.type !== 'folio') return super.navigate(dx, dy);
    if (m.lookAt) {
      if(dx) wardrobePress(m,dx<0?'spin-':'spin+');
      if(dy) fit(m,-Math.sign(dy)*.2);
      return;
    }
    if (m.page===2 && m.edit && dx) return this.changeOption(m.items[m.index].key,Math.sign(dx));
    if (dx) return this.switchPage((m.page+Math.sign(dx)+3)%3);
    if (m.page===2) {
      m.edit=false;
      const n=m.items.length+Number(m.back!=='finish');
      m.index=(m.index+Math.sign(dy)+n)%n;
    } else if (m.page) {
      const to=Math.min(m.items.length - 1, Math.max(0, m.scroll + dy));
      if(to===m.scroll)return;
      m.index=m.scroll=to;
      m.leafAt=m.elapsed;
    } else inspect(m,places[(places.indexOf(m.cursor) + dy + places.length) % places.length]);
    this.sound('click', 0.31);
  }
  press(key, ...args) {
    const s = this.s, m = s.panel;
    if (m?.type === 'folio') {
      if (key==='bag' && m.page===1) return this.close();
      if (wardrobePress(m,key,s.spring)) {
        this.sound('click',.23);
        return;
      }
      if (m.page===1 && key.startsWith('leaf/')) {
        const idx=Number(key.slice(5));
        if (Number.isInteger(idx) && m.items[idx]) this.navigate(0,idx-m.scroll);
        return;
      }
      if (key.startsWith('page/')) return this.switchPage(Number(key.slice(5)));
      if (['pause','map','back'].includes(key)) {
        if (key!=='map' && m.edit) { m.edit=false; return; }
        if(key==='map')m.lookAt=false;
        return this.close();
      }
      if (m.page===2) {
        const click=/^(#|minus\/)(\d+)$/.exec(key);
        if (!click && !['accept','interact','more'].includes(key)) return;
        const i=click ? Number(click[2]) : key==='more' ? m.items.length : m.index;
        if (i===m.items.length && m.back!=='finish') return this.pause();
        const option=m.items[i];
        if (!option) return;
        m.index=i;
        if (option.key==='remap') return this.handlers.remap?.();
        if (click) {
          m.edit=false;
          return this.changeOption(option.key,click[1]==='#'?1:-1);
        }
        if (['music','sound','shake','quality','aimHelp'].includes(option.key)) {
          m.edit=!m.edit;
          this.sound('click',.372);
        } else this.changeOption(option.key);
        return;
      }
      if (!m.page && key.startsWith('loc/') && places.includes(key.slice(4))) {
        inspect(m,key.slice(4));
        this.sound('click',0.322);
      } else if (!m.page && (key==='magnify'|| key==='dash')) {
        toggleLens(m);
        this.sound('note',0.382,m.zoom>1?1.283:.922);
      } else if (!m.page && key==='locate') {
        inspect(m,s.id);
        this.sound('note',.376);
      }
      else if (key === 'accept' || key === 'warp') this.mark(m.cursor, key === 'warp');
      return;
    }
    if (m?.type === 'write' && ['accept', 'interact'].includes(key)) return this.select();
    if (!m && (s.countdown || s.tide.turn) && !['pause', 'map'].includes(key)) return;
    // The direct shortcut needs the same turntable, gestures and return
    // target as opening the equipment leaf via the chart.
    if (!m && key==='bag' && s.run && !s.cut && !s.death && s.p.hp) {
      this.map();
      return this.switchPage(1);
    }
    return super.press(key, ...args);
  }
  close() {
    const s = this.s;
    if (s.panel?.lookAt) return wardrobePress(s.panel,'back');
    if (s.panel?.type === 'folio' && s.panel.back === 'finish') return this.present();
    return super.close();
  }
  select(index) {
    const s = this.s, m = s.panel, item = m?.items[index ?? m?.index];
    if (!item || item.disabled) return;
    const key = item.key;
    if (key === 'retryWrite' || key === 'temporary') {
      if (!this.retry) return;
      const old = this.retry.panel;
      this.retry = null;
      this.show(old);
      if (key === 'temporary') this.temporary = true;
      this.save(true);
      return;
    }
    if (key === 'import') return this.handlers.import?.((data) => this.readBackup(data));
    if (key === 'restore' && this.imported) {
      this.data = this.imported;
      this.imported = null;
      this.resume();
      this.save(true);
      return;
    }
    if (key === 'backup') {
      this.handlers.export?.(this.retry?.data || checkpoint(s));
      return;
    }
    if (key === 'title') {
      if (s.run && !this.save(true)) return;
      return this.title();
    }
    if (key === 'wake') {
      this.present();
      if (!s.panel) s.countdown = 192;
      return;
    }
    if (key === 'crank') return this.crank();
    if (key === 'drop') {
      this.show(null);
      if (drop(s)) this.save(true);
      return;
    }
    super.select(index);
  }
  arrive(id) {
    const s = this.s, t = s.tide;
    if (!places.includes(id)) return;
    s.id = id;
    if (!s.seen[id]) s.banner = { id, t: 0, duration: 2.57 };
    s.seen[id] = true;
    if (s.pin === id && !landmark(s,id)) s.pin = null;
    if (['Haven', 'Grove','Hunt'].includes(id) && !t.route) t.route = 'rush';
    if(id==='Grove')setRopeAccess(s,true);
    if (id === 'Haven' || id === 'Steps') s.done[id] = true;
    this.save(true);
  }
  explore() {
    const s = this.s, t = s.tide, p = s.p;
    pressTick(s);
    if (t.pressure) return;
    // A return trip can supply a new player body after the bell has fallen.
    if(t.drop&&!p.skiff)applySkiffAccess(s);
    if(!p.keelRamp)applyKeelAccess(s);
    if(t.route&&!p.reeved)setRopeAccess(s);
    const id = tideLand.site(p, 0.393);
    if (id && id !== s.id) { this.arrive(id); return; }
    if (s.id === 'Docks' && id === 'Docks' && !t.ledger.pier && p.y < pierTrigger && inside(areas.Docks,p,.48) &&
      this.encounter('pier', [['Moth']])) {
      if(!pierMeet(s)){
        hint(s, '闪金弹反，赤焰闪避', 4.7);
        s.toast.tip = 'read';
      }
    }
    // The sound travels through the platform before the pipe comes into view.
    if (s.id==='Steps' && !t.signal && !s.heard.rap && p.floor===0 && Math.abs(p.y-29)<10.16) {
      s.heard.rap = true;
      voice(s,'pipe',0.448,0.691,pipe);
      voice(s,'pipe',0.34,0.816,pipe,0.517);
    }
    if (s.id==='Docks' && !t.letter && dist(p, cargo)<9) s.heard.cargo=true;
    if (s.id==='Grove' && !t.chime && dist(p, chime)<10.2) s.heard.chime=true;
    if (s.pin === s.id) {
      const mark = landmark(s,s.pin);
      if (!mark || signals(s)?.id === mark.key) s.pin = null;
    }
    if (p.floor < -3 && !s.heard.pipe) {
      s.heard.pipe = true;
      if (!splitLive(s) || !t.signal) {
        strikeTube(s,'call');
        voice(s, 'pipe', 0.68, 0.72, pipe);
        voice(s, 'pipe', 0.57, 0.97, pipe, echoTiming.call);
      }
    }
  }
  interact() {
    const s = this.s, t = s.tide;
    if (s.fight || t.pressure) return;
    const item = signals(s);
    if (!item) { hint(s, task(s), 1.65); return; }
    s.p.a = direction(s.p, item.pos);
    if (item.id === 'turn') {
      if (t.route) return this.crank();
      this.show(panel('confirm', t.chronicle?.modern?'百灯阶西轮':'潮枢', [
        option('crank', '转桥放船', '孩子能靠岸，药箱会掉进水里。'),
        option('cancel', '先不转', '沿青灯走，楼梯通往桥下。'),
      ], '一条小船卡在桥下。手轮的齿间压着一箱药。', '百灯阶'));
    } else if (item.id === 'answer') {
      t.signal = true;
      s.p.freight=townFreight(s);
      if (!t.route) t.route = 'reply';
      setRopeAccess(s,true);
      strikeTube(s,'reply');
      ring(s, pipe, 1.51, 'mint', 0.54);
      voice(s, 'pipe', 0.773, 1.16, pipe);
      voice(s, 'note', 0.68, 0.81, pipe, echoTiming.return);
      if(!splitLive(s)||this.settings.filmCaptions)
        hint(s, t.route === 'reply' ? '阿釜   「别再敲了，我听见了。」' : '远处的闸门应了一声。', 4.13);
      if (!t.voyage) this.save(true);
    } else if (item.id === 'drop') {
      this.show(panel('confirm', t.chronicle?.modern?'西桩试钟 · 练习':'万钧', [
        option('drop', '松开锁扣', '闪金时弹反或冲刺。'),
        option('cancel', '先离开', '南边护栏内可以避震。'),
      ], '一声落钟，整座码头都会震动。', '沉舟埠   /   试钟台'));
    }
  }
  crank() {
    const s = this.s, t = s.tide;
    if (t.turn || s.fight || s.p.floor || dist(s.p, wheel) > 2.6) return;
    this.show(null);
    if (!t.route) t.route = 'turn';
    quiesce(s);
    s.p.a = direction(s.p, wheel);
    s.banner = s.toast = null;
    t.turn = 1;
    t.turns++;
    this.sound('hatch', t.arc?.563:.86,.79);
    if(t.arc)voice(s,'peg',.751,1,wheel,.219);
    this.save(true);
  }
  turnTick() {
    const s = this.s, t = s.tide;
    s.now += 1 / 120;
    s.played += 1 / 120;
    t.turn++;
    if (t.turn === 105) this.sound('rise', 0.72, 0.61);
    if (t.turn === 188 && t.route==='turn' && t.turns===1) this.sound('swell',0.76,1.12);
    if (t.turn === 258 && t.route==='turn' && t.turns===1) this.sound('crock',0.71,1.263);
    if (t.turn === 383) this.sound('pad', 0.65, 0.72);
    if (t.turn < span) return;
    s.p.bridge = s.p.bridge === 'ns' ? 'ew' : 'ns';
    t.turn = 0;
    setRopeAccess(s,true);
    shards(s, wheel, 'gold', 15);
    this.sound('bell', 0.67, 0.75);
    hint(s, t.turns === 1 && t.route === 'turn' ? '药散了。阿釜拿走了灯，只剩一盏检修灯。' :
      s.p.bridge === 'ns' ? '南北桥接通' : '沿西岸上桥', 3.8);
    this.save(true);
  }
  encounter(key, waves) {
    const s = this.s;
    if (s.fight || s.tide.ledger[key] || s.tide.reward || s.tide.stopped) return false;
    s.earnStart = s.cash;
    s.banner = null;
    measure(s,key);
    engage(s, s.id, { waves: s.tide.arc ? army(s,key,waves[0]) : waves, key });
    if (s.tide.city?.granted.includes('east')) {
      // Deep water washes the second coat off. Earn it back with a real
      // response rather than starting every single wave with free armour.
      if(areas[s.id]?.delta){
        s.fight.rainTicket=s.bag.includes('shell');
        s.p.shield=1;
      }else s.p.shield=Math.max(s.p.shield,1+Number(s.bag.includes('shell')));
    }
    this.save(true);
    return true;
  }
  win() { this.settle(true); }
  defeat() { this.settle(false); }
  settle(won) {
    const s = this.s, t = s.tide, b = s.fight, p = s.p;
    if (!b || t.ledger[b.key]) return;
    t.ledger[b.key] = won ? 'won' : 'lost';
    s.results = { best: b.best, hurt: b.hurt, gain: s.cash - s.earnStart };
    s.done[s.id] = true;
    s.fight = null;
    s.enemies = [];
    s.fields = [];
    s.shots = [];
    s.death = 0;
    quiesce(s);
    p.steps = maxSteps(s);
    p.reload = p.dashCD = p.guardCD = 0;
    if (won) {
      heal(s, t.arc ? (b.duel ? 16 : b.hurt===0 ? 10 : 4) : 22);
      t.pool = this.rewards(b.key);
      if (t.pool.length) t.reward = b.key;
      this.sound('rise', 0.81, 1.13);
    } else {
      const rescue = t.route === 'reply' && !t.rescue && !b.duel;
      if (rescue) t.rescue = true;
      Object.assign(p, stops[s.id], { hp: Math.ceil(p.maxHp * (rescue ? 0.94 : 0.66)), floor: 0 });
      p.flasks = Math.max(1, p.flasks);
      s.transition = 0.52;
      hint(s, rescue ? '阿釜拉你上了岸。' : '船工接应了你。这条街已经放行。', 3.86);
    }
    if (areas[s.id]?.furniture) makeRoom(p,s.id);
    s.tide.revision++;
    this.afterBattle(b, won);
    if(b.key==='ark')applyKeelAccess(s);
    this.present();
    this.save(true);
  }
  rewards() {
    const s = this.s;
    return shuffle(s, ['rim', 'wake', 'step', 'sip', 'rift', 'braid'].filter((k) => !s.bag.includes(k))).slice(0, 3);
  }
  afterBattle() {}
  take(key) {
    const s = this.s, t = s.tide;
    if (!t.reward || !t.pool.includes(key) || s.bag.includes(key)) return;
    s.bag.push(key);
    s.p.steps = maxSteps(s);
    t.reward = null;
    t.pool = [];
    t.revision++;
    this.show(null);
    hint(s, '已佩上「' + relics[key].name + '」');
    this.sound('rise', 0.56, 1.21);
    this.save(true);
  }
  step(input = {}) {
    const s = this.s;
    if(s.panel?.page===1 && s.panel.lookAt) {
      const m=s.panel;
      m.focusDepth=(m.focusDepth||0)+((m.loupe||0)-(m.focusDepth||0))*.174;
    }
    if (s.panel) return super.step(input);
    if (s.countdown) {
      if (--s.countdown === 0) {
        // A live direction held deliberately during the countdown is not
        // a queued attack. The browser can keep only that current motion.
        if (this.handlers.releaseCountdown) this.handlers.releaseCountdown();
        else this.handlers.flush?.();
      }
      return;
    }
    if (s.tide.turn) this.turnTick();
    else super.step(input);
    if (s === this.s && s.run && !s.panel && ++this.elapsed >= (s.fight || s.tide.pressure || s.tide.turn ? 90 : 300))
      this.save();
  }
}
