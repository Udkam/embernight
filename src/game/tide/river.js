import {markWharf,wharfEvidence} from './wharf-survey.js';
import {harborClue,seenHarbor} from './harbor-layout.js';
import {goodsLedger,westFreight} from './port-quarter.js';
import {juryArrival,juryKey} from '../ebb/jury-director.js';
import {flueArrival} from '../ebb/flue-director.js';
import { TideJourney, quiesce } from './route.js';
import { newCity, districtAction, stepCity } from './errands.js';
import {backwashAction} from './backwash.js';
import { signals } from './story.js';
import {beginOffer} from '../ebb/hand-offer.js';
import { cargo, chime, drain, crank, routes, scenes, sceneCues, guardTips,
  manifest, account, lastLine, feedback, enemyAt, roomAt } from './script.js';
import { takeOver, carry, toShore } from './keeper.js';
import { pipe } from './ground.js';
import { direction, dist, tideLand, shuffle, areas } from '../land.js';
import { hint, heal, ring, shards, voice } from '../contact.js';
import { queueAction } from '../swordsman.js';
import { panel, option } from '../libretto.js';
import { program, takes } from './music.js';
import { keeps, mainCalls } from './bills.js';
import { forms } from '../catalog.js';
import {lockKey} from '../ebb/lock-layout.js';
import {lockShiftName} from '../ebb/lock-director.js';
import {dawnState,markDawn} from './market-dawn.js';
import {takeFit,stepFit,dropFit} from './keel-fit.js';

const receiptCost = 4;
const choices = {
  ...keeps,
  pier: ['rivet','current','mantle'], tow: ['rim','wake','braid','rift'],
  shoal: ['step','sip','mantle','rivet','current'], watch: ['sip','rim','rift','step','wake','braid'],
};
function initialize(s) {
  s.p.sluice = false;
  return Object.assign(s.tide, {
    voyage: true, city:newCity(), trail: [], history: {}, atFair: false, meal: false, letter: false, receipt: false,
    chime: false, cargoPaired: false, musicPaired: false, stageSeen: 0, relaying: null, relayResult: null,
    breath: 0, answers: 0, held: 0, relayExit:null,
  });
}

export class RiverJourney extends TideJourney {
  opening() {
    const s = this.s;
    initialize(s);
    this.movie('kindle');
  }
  fresh() {
    if (this.cached) this.seed = (Math.imul(this.cached.seed,1664525) + 1013904223) >>> 0;
    super.fresh();
  }
  title() {
    super.title();
    if (this.cached?.tide.stopped) this.s.panel.items[0].title = '回看渡口手记';
  }
  movie(name) {
    const s = this.s;
    this.show(null);
    quiesce(s);
    s.heard[name] = true;
    s.banner = s.toast = null;
    s.fx = [];
    s.cut = { name, t:0, elapsed:0, index:0, rows:scenes[name] };
  }
  closeCut(single = false) {
    const s = this.s, c = s.cut;
    if (!c || s.panel) return;
    if (single && c.index < c.rows.length-1) {
      c.t = 0;
      c.index++;
      c.elapsed = c.rows.slice(0,c.index).reduce((sum,row) => sum + row[1],0);
      return;
    }
    s.cut = null;
    s.transition = c.name===flueArrival?0:.261;
    this.handlers.flush?.();
    if (c.name==='upline'||c.name==='downline') {
      const id=c.name==='upline' ? 'Drums' : 'Tram', to=areas[id];
      Object.assign(s.p,{x:to.x,y:to.y+3.2,a:-Math.PI/2,floor:0});
      this.arrive(id);
      this.sound('hatch',.582,1.217);
      return;
    }
    if (c.name==='silk'||c.name==='counterweight') {
      this.save(true);
      return;
    }
    if(c.name===juryArrival){this.encounter(juryKey);return;}
    if(c.name===flueArrival){
      this.encounter('undertowFlue');
      return;
    }
    if (c.name===lockShiftName) {
      this.encounter(lockKey);
      return;
    }
    if (c.name === 'teeth' || c.name==='inkPrologue') {
      this.encounter(c.name==='teeth'?'hunt':'undertowLandscape');
      return;
    }
    s.p.a = -Math.PI/2;
    this.landAfterFilm();
    this.save(true);
  }
  landAfterFilm() { super.opening(); }
  resume() {
    super.resume();
    if (this.s.run && !this.s.tide.history) initialize(this.s);
    if (this.s.run) this.s.tide.city ||= newCity();
  }
  present() {
    const s = this.s, t = s.tide;
    if (t.stopped) {
      const tally = Object.values(t.ledger).filter((v) => v === 'won').length;
      this.show(panel('finish','水下第三声',[
        option('report','导出试玩记录'), option('map','回看夜图与行囊'), option('title','返回题名'),
      ],lastLine(t),routes[t.route] + '   ·   胜 ' + tally + ' 场   ·   ' +
        (s.seals.length ? '獒印在手' : '退水撤离'),null));
      return;
    }
    if (t.relaying && !t.relaying.tick && !t.relaying.accepted) {
      this.show(panel('confirm','阿釜接手',[
        option('relay','下到桥底','往右拧铜管，再到青灯下开闸。'),
        option('towboat','跟船工上岸','从东堤手动松闸。'),
      ],'你听到两声敲击。阿釜把灯塞回你手里。','退水槽   ·   只接替一次',null));
      return;
    }
    super.present();
  }
  arrive(id) {
    const s = this.s, t = s.tide, first = !t.route && (id === 'Grove' || id === 'Haven' || id === 'Hunt');
    if (id === 'Haven') t.atFair = true;
    super.arrive(id);
    if (first) hint(s,'开市的钟响了。桥下没了动静。',3.16);
  }
  encounter(key) {
    const s = this.s;
    if (roomAt[key] !== s.id || !super.encounter(key,[enemyAt[key]])) return false;
    s.tide.trail = [];
    if (key !== 'pier' && !(key==='tow'&&s.tide.arc&&s.tide.chronicle?.modern)) hint(s,guardTips[key],3.34);
    return true;
  }
  explore() {
    const s = this.s, t = s.tide, p = s.p;
    if (t.relaying) {
      // The steps are slick. Both ends stop at the foot of the stair.
      p.x = Math.max(-8.29,Math.min(8.29,p.x));
      p.y = Math.max(27.605,Math.min(30.373,p.y));
      p.floor = -3.6;
      return;
    }
    const before = s.id;
    const last = t.pressure;
    super.explore();
    if (last && !t.pressure) this.save(true);
    if (s.panel || s.fight || t.turn || t.pressure || t.stopped) return;
    if (s.id !== before || t.breath > 0 || tideLand.site(p,0.393) !== s.id) return;
    const done = t.ledger;
    if (s.id === 'Grove') {
      if (!done.tow && dist(p,areas.Grove)<13.6) this.encounter('tow');
      else if (done.tow && !done.shoal && p.y < 15.67) this.encounter('shoal');
    }
    if (s.id === 'Hunt' && !done.watch && p.y < -3.48) this.encounter('watch');
  }
  rewards(key) {
    const s = this.s;
    return shuffle(s,(choices[key] || []).filter((k) => !s.bag.includes(k))).slice(0,3);
  }
  afterBattle(b, won) {
    const s = this.s, t = s.tide;
    t.history[b.key] = { seconds:Math.round(b.timer*10)/10, best:b.best, hurt:b.hurt, guards:b.guards };
    t.breath = 147;
    if (b.key === 'hunt') s.pin = null;
    if (b.key === 'tow' || b.key === 'watch' || mainCalls[s.id]?.[0]===b.key) delete s.done[s.id];
    const rounds=mainCalls[s.id];
    if(rounds) {
      if(b.key===rounds[0])hint(s,'铜环还在响。回去可邀战，也可以先离开。',4.16);
      else {
        if(s.pin===s.id)s.pin=null;
        if(!won)hint(s,'渡船来接你了。此地已可通行。',3.41);
      }
    }
    if (b.key === 'watch') {
      if (!won) Object.assign(s.p,{ x:-40.912, y:-6.166 });
      hint(s, won ? '两面倒下了。去兽穴中央敲第三声。' : '双生拖着铁索离去。兽门开了。',4.78);
    }
    if (b.key !== 'hunt') return;
    if (won) {
      s.seals = ['hound'];
      s.p.sluice = true;
      t.relayResult = 'won';
      hint(s,'得獒印。沿东堤回无眠集。',5.14);
      this.sound('bell',0.697,0.81);
    } else if (t.route === 'reply' && !t.relay) takeOver(s);
    else toShore(s,'withdrawn');
  }
  // Two pairs can be completed in either order. Their flags survive
  // retreat, returning to the quay and a reload between the two halves.
  pair() {
    const s = this.s, t = s.tide;
    if (t.letter && t.receipt && !t.cargoPaired) {
      t.cargoPaired = true;
      s.cash += receiptCost;
      this.sound('note',0.59,0.827);
      return '两半印对上了。找回四枚碎金。';
    }
    if (t.chime && t.signal && !t.musicPaired) {
      t.musicPaired = true;
      s.p.maxFlasks++;
      s.p.flasks++;
      this.sound('bell',0.623,1.337);
      return '铜管和哑钟一同响了。多一盏灯油。';
    }
    return '';
  }
  interact() {
    const s = this.s, t = s.tide;
    if (s.cut || s.panel) return;
    if (s.fight) {
      if (s.seals.length) queueAction(s,'echo');
      return;
    }
    const signal = signals(s);
    if (!signal) return super.interact();
    const id = signal.id;
    if(id==='keelFit')return takeFit(s);
    s.p.a = direction(s.p,signal.pos);
    if (id === 'ward') return districtAction(this);
    if (id === 'backwash') return backwashAction(this);
    if (id === 'stall') {
      const result=this.counter();
      if(s.panel?.type==='talk')beginOffer(s,'lid',signal.pos);
      return result;
    }
    if(id==='marketDawn'){
      const d=dawnState(s);
      if(!d)return;
      if(markDawn(s)){
        voice(s,'peg',.424,.759,signal.pos);
        voice(s,d.light,.472,d.pitch,signal.pos,.529);
        this.save(true);
      }else if(d.opened&&d.f>.982){
        this.show(panel('talk',d.name,[option('resume','把地方留给下一个人')],d.line,'天亮的无眠集 · 亲手留下'));
      }
      return;
    }
    if (id === 'teeth') {
      this.movie('teeth');
      this.save(true);
      return;
    }
    if (id === 'gate') {
      s.p.sluice = true;
      t.relayResult = 'manual';
      ring(s,crank,2.251,'mint',0.651);
      shards(s,crank,'gold',14);
      this.sound('rise',0.74,0.737);
      hint(s,'沿东堤回无眠集。');
    } else if (id === 'prime') {
      t.relaying.primed = true;
      ring(s,pipe,1.545,'gold',0.488);
      this.sound('pipe',0.751);
      hint(s,'再往右，青灯下开闸。');
    } else if (id === 'drain') {
      voice(s,'hatch',0.771,0.817,drain);
      toShore(s,'opened');
    } else if(id==='westWing'&&t.chronicle&&!westFreight(s)){
      t.chronicle.westWing=true;s.p.westWing=true;t.revision++;
      voice(s,'hatch',.681,.836,signal.pos);
      this.save(true);
      this.show(panel('talk',goodsLedger.name,[option('resume','走仓外运药坡')],goodsLedger.text,'沉舟埠 · 西药仓'));
    } else if(id==='harborManifest'&&t.chronicle){
      const fresh=!seenHarbor(s);
      if(fresh){t.chronicle.harborManifest=true;t.revision++;this.save(true);}
      this.show(panel('talk',harborClue.name,[option('resume','留好货签','记入行旅志录。')],
        harborClue.text,'沉舟埠 · 低水泊位'));
      if(fresh)voice(s,'peg',.32,.883,signal.pos);
      return;
    } else if(id.startsWith('dockSurvey/')){
      const key=id.slice('dockSurvey/'.length),note=wharfEvidence[key];
      if(!note)return;
      if(markWharf(s,key)){t.revision++;this.save(true);}
      this.show(panel('talk',note.name,[option('resume','收好','这一处已记入行旅志录。')],
        note.text,'沉舟埠'));
      return;
    } else if(id==='dockTrace'&&t.chronicle&&!t.chronicle.trace&&t.letter){
      t.chronicle.trace=true;
      this.show(panel('talk','木上的旧水位',[option('resume','记下刻痕','西轮开桥；去桥下则听铜管。')],
        '牌上那一格是新刻的。往下摸，真水线在旧绳结旁边。涨潮没有人盖章。','东桩   ·   已记入志录'));
      voice(s,'peg',.378,.798,signal.pos);
    } else if (id === 'letter') {
      t.letter = true;
      shards(s,cargo,'gold',9);
      this.show(panel('talk','半枚印',[option('resume','收好货签',this.pair() || '另一半在无眠集的收据上。')],
        manifest(t),'沉舟埠   ·   东桩'));
    } else if (id === 'chime') {
      t.chime = true;
      ring(s,chime,4.31,'mint',1.214);
      this.sound('keel',0.758,0.793);
      voice(s,'plate',0.43,0.976,chime,0.651);
      hint(s,this.pair() || '林间哑钟，回声却从桥下传来。',4.7);
    } else {
      super.interact();
      if (id !== 'answer') return;
      const paired = this.pair();
      if (paired) hint(s,paired,4.29);
    }
    t.revision++;
    this.save(true);
  }
  counter() {
    const s = this.s, t = s.tide, late = !!t.ledger.hunt && s.p.sluice;
    const text = late ? (t.route === 'turn' ? '孩子们没有动筷子。他们正一人托着一只碗，贴耳听着。' :
      t.route === 'reply' ? '阿釜把一碗汤推到你面前。汤面有三道涟漪。' : '空摊上多摆了一双筷子，碗沿还在轻轻颤。') : t.route === 'rush' ? '摊主没来。汤还冒着热气。' :
      t.route === 'turn' ? '两个孩子并排坐着，手里各有一只空碗。' : '阿釜伸出两根手指。「别忘了第三声。」';
    const items = [];
    if (late) items.push(option('finish','记下这一夜','首段到此，可导出试玩记录。'));
    items.push(option('receipt',t.receipt ? '再看收据' : '翻开收据',t.letter ? '货签上的印记，果然在这里。' : '纸角沾了药渍。'));
    if (!late) {
      if (!t.meal) {
        const fee = t.route === 'rush' ? 0 : receiptCost;
        items.push(option('meal','喝一碗热汤',fee ? '恢复生命和灯油   ·   四枚碎金' : '早市头碗免费，恢复生命和灯油。','','cross',s.cash<fee));
      }
      items.push(option('forms','换武技','踏月、坠星、留影，可随时回来换。'));
    }
    items.push(option('resume','离开摊位',late ? '再逛一会儿。' : '从西桥去月葬林。'));
    this.sound('crock',.51,1.36);
    this.show(panel('talk','热汤摊',items,text,'无眠集   ·   碎金 ' + s.cash));
  }
  tune(song,mix) {
    const m=this.s.panel;
    if (!program[song] || !takes[mix])return;
    m.mix=mix;
    m.song=m.index=song;
    m.silent=false;
  }
  navigate(dx,dy) {
    const m=this.s.panel;
    if(m?.type!=='score')return super.navigate(dx,dy);
    if(dx) this.tune(m.song,(m.mix+Math.sign(dx)+takes.length)%takes.length);
    else if(dy){
      m.index=(m.index+Math.sign(dy)+m.items.length)%m.items.length;
      if(m.index<program.length)this.tune(m.index,m.mix);
    }
  }
  select(index) {
    const s = this.s, t = s.tide, m = s.panel, item = m?.items[index ?? m?.index];
    if (!item || item.disabled) return;
    const key = item.key;
    if (key==='credit' && m.type==='title') {
      const items=program.map(row=>option('record',row.title,row.place));
      items.push(option('credit','制作与署名'));
      this.show(Object.assign(panel('score','夜曲',items,'','','title'),{song:0,mix:0,silent:false}));
      return;
    }
    if (m.type==='score') {
      if (key==='credit') {
        super.select(index);
        this.s.panel.title='制作与署名';
        this.s.panel.rack=m;
      } else if ((index??m.index)===m.song) m.silent=!m.silent;
      else this.tune(index??m.index,m.mix);
      return;
    }
    if (key === 'relay') { t.relaying.accepted = true; this.show(null); this.save(true); return; }
    if (key === 'towboat') { this.show(null); toShore(s,'withdrawn'); }
    else if (key === 'receipt') {
      t.receipt = true;
      this.show(panel('talk','收据',[option('counter','放回碗底',this.pair() || '回到热汤摊。')],account(t),'无眠集   ·   药钱','counter'));
    } else if (key === 'counter') return this.counter();
    else if (key === 'meal') {
      if (t.meal || (t.route !== 'rush' && s.cash < receiptCost)) return;
      if (t.route !== 'rush') s.cash -= receiptCost;
      t.meal = true;
      heal(s,s.p.maxHp);
      s.p.flasks = s.p.maxFlasks;
      this.sound('rise',0.71,1.13);
      this.counter();
    } else if (key === 'forms') {
      this.show(panel('forms','换武技',Object.entries(forms).map(([id,f]) =>
        option('equip/'+id,f.name,f.text,id === s.form ? '已习得' : f.tag,'star')),
        '弹反后，三式都能接回澜。','无眠集','counter'));
      return;
    } else if (key.startsWith('equip/')) {
      s.form = key.slice(6);
      this.sound('rise',0.646,0.812);
      this.counter();
    } else if (key === 'finish') {
      t.stopped = true;
      quiesce(s);
      this.present();
      this.sound('bell',0.62,0.752);
    } else if (key === 'report') return this.handlers.report?.(feedback(s));
    else return super.select(index);
    this.save(true);
  }
  close() {
    if (this.s.panel?.rack) return this.show(this.s.panel.rack);
    if (this.s.panel?.back === 'counter') return this.counter();
    super.close();
  }
  press(key,...rest) {
    const s = this.s;
    if(s.p?.keelRamp&&['pause','map','manual','bag'].includes(key))dropFit(s);
    if(s.panel?.type==='score'){
      if(key==='listen')return this.select(s.panel.song);
      if(key==='disc/prev'||key==='disc/next'){
        const total=Math.ceil(program.length/5),next=(Math.floor(s.panel.song/5)+(key==='disc/next'?1:-1)+total)%total;
        return this.tune(next*5,s.panel.mix);
      }
      if(key.startsWith('mix/'))return this.tune(s.panel.song,Number(key.slice(4)));
    }
    if (s.tide.relaying && !s.panel && ['light','heavy','art','heal','lock'].includes(key)) return;
    if (s.cut && s.panel?.type === 'write') {
      if (['interact','accept'].includes(key)) this.select();
      else if (key.startsWith('#')) this.select(Number(key.slice(1)));
      return;
    }
    super.press(key,...rest);
  }
  step(input = {}) {
    const s = this.s, t = s.tide;
    if (!s.panel && !s.countdown && s.run) {
      if (s.cut) {
        const c = s.cut;
        for (const [at,clip,volume,rate] of sceneCues[c.name])
          if (c.elapsed < at && c.elapsed + 1/120 >= at) this.sound(clip,volume,rate);
      } else if (t.relaying) {
        if (t.relaying.tick===1) hint(s,'迎浪弹反，或冲刺穿过。',2.57);
        input = { x:(input.x||0)*0.438, y:(input.y||0)*0.438, guard:input.guard };
        if (!carry(s,input)) {
          toShore(s,'missed');
          this.save(true);
          return;
        }
      }
      if (t.breath) t.breath--;
    }
    const checking = !!t.city?.trial && !s.panel && !s.countdown && !s.cut && !s.freeze;
    super.step(input);
    if(s.p?.keelRamp)stepFit(s);
    if (checking && s===this.s && !s.panel) stepCity(this);
  }
}
