import { across } from './tide/ground.js';
import { armFit, fitContact } from './ebb/fitplay.js';
import {inkCover,screenInk,interruptInk,bracedInk} from './ebb/squad.js';
import {breakCraft} from './ebb/ally-craft.js';
import {breakKeel} from './ebb/keel-haul.js';
import {bellClamp} from './ebb/seventh-score.js';
import {recordReply} from './ebb/seventh-listening.js';
import {offerSlip} from './ebb/spring-slip.js';
import {huntBoss} from './ebb/reed-hunt.js';
import {isReversedRail,rememberRails} from './ebb/reversed-rails.js';
import {materialFor,readImpact} from './strike-read.js';
import * as W from './land.js';
import { bestiary, forms, moves } from './catalog.js';
const { dist, point, copy, ahead, move, clamp, cos, sin, abs, min, max, PI, direction, wrap } = W;

export const has = (s, key) => s.bag.includes(key);
// Either a successful parry or a near miss opens one free variation of
// the currently equipped art. The normal resource cost still applies.
export const borrowed = (s) => max(s.p.counter, s.p.evade);
export const artCost = (s) => forms[s.form].cost + (s.tide?.arc ? 10 : 0) - (has(s, 'ink') ? 15 : 0);
export const shadowSpan = 6;
export const artRest = (s) => s.tide?.arc ? 3.9 : 2.166;
const liveShadow = (s) => s.tide?.arc && s.form === 'veil';
export const artLock = (s) => max(s.p.artCD, liveShadow(s) ? s.p.clone : 0);
export const artPeriod = (s) => liveShadow(s) ? shadowSpan : artRest(s);
export const artOpening=key=>key==='execute'?.235:key==='tide'?.212:key==='pounce'?.207:.146;
export const maxSteps = (s) => (has(s, 'step') ? 3 : 2);
export const echoOf = (s) => (s.seals.length === 2 ? 'both' : s.seals[0] || null);
export const meter = (s, n) => (s.p.focus = clamp(s.p.focus + n, 0, 100));
export const damageScale = (s) =>
  1 + s.temper * 0.12 + (s.vow === 'blood' ? 0.235 : 0) + (s.blessed ? 0.06 : 0);
export function player(pos) {
  return {
    ...pos,
    id: 0,
    r: 0.377,
    a: -PI / 2,
    z: 0,
    model: 'Pilgrim',
    pace: 0,
    speed: 0,
    drift: 0,
    walk: 0,
    hp: 110,
    maxHp: 110,
    focus: 60,
    flasks: 2,
    maxFlasks: 2,
    shield: 0,
    steps: 2,
    reload: 0,
    who: 0,
    attention: 0,
    crossed: 0,
    seq: 0,
    join: 0,
    chain: 0,
    combo: 0,
    rank: 0,
    streak: 0,
    stun: 0,
    hurt: 0,
    blink: 0,
    kx: 0,
    ky: 0,
    guard: 0,
    counter: 0,
    guardCD: 0,
    parryGlow: 0,
    parryHeal: 0,
    guardHeld: false,
    guardTail: 0,
    dodge: null,
    dashCD: 0,
    pursuit: 0,
    charge: 0,
    chargeAim: null,
    chargeMode: null,
    swing: null,
    lag: 0,
    action: null,
    airFollow: 0,
    vanish: 0,
    clone: 0,
    twin: 0,
    echoCD: 0,
    artCD: 0,
    healCD: 0,
    evade: 0,
    boost: 0,
    lock: 0,
    follow: null,
    foot: 0,
    buffer: [],
    keep: null,
    pose: 'idle',
    phrase: '',
    phraseT: 0,
    remedy: 0,
  };
}
export const mobAlive = (e) => e.hp > 0;
export const room = (s) => s.fight?.id || null;
export const voice = (s, clip, vol = 1, pitch = 1, p = s.p, delay = 0) =>
  s.notes.push({ clip, vol, pitch, pan: clamp((p.x - s.p.x) / 10, -0.75, 0.75), delay });
export function effect(s, kind, p, time, args = {}) {
  const f = { ...copy(p), time, t: 0, kind, serial: ++s.serial, ...args };
  if (s.tide) f.floor = p.floor ?? s.p.floor;
  if (s.fx.length >= 168) s.fx.shift();
  s.fx.push(f);
  return f;
}
export function hint(s, msg, life = 2.65) {
  if (s.toast?.msg !== msg || s.toast.left < 0.4) s.toast = { msg, left: life, total: life };
}
export function word(s, p, msg, tone = 'ivory', h = 1.76, dur = 0.738) {
  // Repeated contact reports are never another danger tell. Keep a single
  // copy by this body, while allowing distinct parry/break words to appear.
  if(s.fight&&!['完美弹反','破势'].includes(msg)){
    const same=s.fx.slice(-18).find(f=>f.kind==='word'&&f.msg===msg&&f.t<.283&&dist(f,p)<1.4);
    if(same)return same;
  }
  return effect(s, 'word', p, dur, { msg, tone, height: h, actor: p.id === 0 ? -1 : p.id ? 1 : 0 });
}
export const ring = (s, p, r, tone = 'mint', time = 0.33, extra = {}) =>
  effect(s, 'ring', p, time, { r, tone, ...extra });
export const shards = (s, p, tone = 'gold', n = 11, height = 0.97, a = 0, span = 3) =>
  effect(s, 'shards', p, 0.409, { tone, n, height, a, span });
export function reaction(s, stop, force, a, slomo = 0) {
  s.freeze = max(s.freeze, stop);
  if (s.kick.power < force) Object.assign(s.kick, { a, power: force, t: 0 });
  s.slow = max(s.slow, slomo);
}
export function phrase(s, m, life = 0.82) {
  s.p.phrase = m;
  s.p.phraseT = life;
}
export function heal(s, n, pop = true) {
  const p = s.p,
    add = min(p.maxHp - p.hp, n);
  if (add <= 0) return 0;
  p.hp += add;
  if (pop) {
    word(s, p, '+' + add, 'mint', 2.33);
    ring(s, p, 1.66, 'mint', 0.43);
  }
  return add;
}
export function clearAction(s, reset = true) {
  const p = s.p;
  Object.assign(p, {
    keep: null,
    chargeAim: null,
    chargeMode: null,
    swing: null,
    dodge: null,
    guard: 0,
    guardTail: 0,
    charge: 0,
    parryGlow: 0,
    z: 0,
    kx: 0,
    ky: 0,
    lag: 0,
    blink: 0,
    stun: 0,
    buffer: [],
    follow: null,
  });
  if (reset)
    Object.assign(p, {
      pursuit: 0,
      who: 0,
      attention: 0,
      crossed: 0,
      evade: 0,
      join: 0,
      seq: 0,
      chain: 0,
      combo: 0,
      rank: 0,
      streak: 0,
      counter: 0,
      airFollow: 0,
      clone: 0,
      twin: 0,
    });
}
export function slide(e, a, amount, site, help = false) {
  const d = move(e, cos(a) * amount, sin(a) * amount, site, help);
  if (d > 0.00001) {
    e.walk += d;
    e.drift = a;
  }
  return d;
}
export function knock(e, a, d) {
  e.kx = cos(a) * d * 10.331;
  e.ky = sin(a) * d * 10.331;
}
export function pushback(s, e, dt) {
  const k = Math.hypot(e.kx, e.ky);
  if (k < 0.21) {
    e.kx = 0;
    e.ky = 0;
    return;
  }
  const d = move(e, e.kx * dt, e.ky * dt, room(s));
  const friction = Math.exp(-dt * 10);
  e.kx *= friction;
  e.ky *= friction;
  if (d < k * dt * 0.417 && e.id && k > 8 && !e.boss && e.hp > 0) {
    e.kx = 0;
    e.ky = 0;
    impact(s, e, { damage: 13, stagger: 18, dir: e.a + PI, wall: true, heavy: true });
    word(s, e, '撞击', 'gold', 2.335);
  }
}
export function inArc(center, facing, reach, spread, q, r = 0.2) {
  const d = dist(center, q);
  return (
    d <= reach + r &&
    (d <= r + 0.44 ||
      abs(wrap(direction(center, q) - facing)) <= spread + Math.asin(min(0.99, r / max(0.001, d))))
  );
}
// Overlap alone cannot turn a forward cut into a strike behind the player.
// Full spins and radial skills still reach all the way around.
export function inSwing(center, facing, reach, spread, q, r = 0.2) {
  const d = dist(center, q);
  if (d > reach + r) return false;
  if (spread >= PI || d < 0.0001) return true;
  const half = spread + Math.asin(min(0.91, r / d));
  return abs(wrap(direction(center, q) - facing)) <= min(PI - 0.224, half);
}
export function onScreenLine(s, from, to, r = 0.08) {
  if (s.tide && (!room(s) || room(s) === 'Steps')) return across(s, from, to);
  return !room(s) || W.lineFree(room(s), from, to, r);
}
export function closestFoe(s, origin = s.p, limit = 100, choose = () => true) {
  let best = limit,
    target = null;
  for (const e of s.enemies) {
    if (!e.hp || e.targetable===false || !choose(e) || (s.tide && !across(s, origin, e))) continue;
    const d = dist(e, origin) - e.r;
    if (d < best) {
      best = d;
      target = e;
    }
  }
  return target;
}
export const frontHalfAngle=1.132;
export const front = (e, p) => abs(wrap(direction(e, p) - e.a)) < frontHalfAngle;
export function energy(s, event) {
  const p = s.p;
  p.chain = 2.19;
  p.combo += 1;
  const worth = { guard: 4, evade: 3, execute: 4, dive: 3, return: 2, finish: 2, quake: 3 };
  p.streak += worth[event] || 1;
  p.rank = p.streak > 26 ? 5 : p.streak > 16 ? 4 : p.streak > 10 ? 3 : p.streak > 4 ? 2 : 1;
  s.stats.best = max(s.stats.best, p.combo);
  if (s.fight) s.fight.best = max(s.fight.best, p.combo);
}
export function hazard(s, pos, kind, r, life, extra = {}) {
  const z = { ...copy(pos), kind, r, t: 0, life, pass: 0, serial: ++s.serial, ...extra };
  s.fields.push(z);
  return z;
}
export function scrape(s, center, r, returning = false) {
  let n = 0;
  for (const v of s.shots) {
    if (v.ally || v.dead || dist(v, center) > r + v.r) continue;
    const u = closestFoe(s, v);
    shards(s, v, 'mint', 6, 0.84, v.a + PI);
    if (returning && u) {
      v.ally = true;
      v.a = direction(v, u);
      v.speed = 15;
      v.t = 0;
      v.life = 1.87;
      v.back = false;
      v.power = 44;
      v.r = 0.311;
    } else v.dead = true;
    n++;
  }
  return n;
}
export function shatter(s, jar) {
  if (jar.cracked) return;
  jar.cracked = true;
  const boom = jar.hot;
  effect(s, 'smash', jar, 0.576, { tone: boom ? 'fire' : 'gold', r: boom ? 3.362 : 1.237 });
  shards(s, jar, boom ? 'fire' : 'gold', 17, 0.391);
  voice(s, boom ? 'boom' : 'fracture', boom ? 0.757 : 0.54, 1.27, jar);
  const coin = boom ? 3 : 2;
  s.cash += coin;
  s.stats.coins += coin;
  meter(s, 5);
  word(s, jar, '+' + coin, 'gold', 1.153);
  if (boom) {
    hazard(s, jar, 'ember', 2.825, 1.832);
    for (const e of s.enemies)
      if (e.hp && dist(e, jar) <= 3.445 + e.r)
        impact(s, e, { damage: 42, stagger: 35, push: 1.61, dir: direction(jar, e), heavy: true, cast: true });
    reaction(s, 0.041, 0.26, direction(s.p, jar));
  }
}
function disperse(s, e) {
  const p = s.p;
  e.fallen = 0.632;
  e.attack = null;
  e.stagger = 0;
  e.stun = 0;
  e.air = 0;
  effect(s, 'death', e, e.boss ? 1.08 : 0.561, {
    tone: e.boss ? 'gold' : 'fire',
    height: e.boss ? 2.46 : 1.07,
    r: e.boss ? 3.34 : 1.414,
  });
  if (s.fight?.practice) return;
  const amount = e.reward + (e.elite ? 5 : 0);
  s.cash += amount;
  s.stats.coins += amount;
  s.stats.kills++;
  meter(s, e.boss ? 19 : 5);
  effect(s, 'sparks', e, 0.708, { cash: amount, height: 1.418 });
  const body=s.tide?.arc && !e.boss && ['Shard','Brick','Wheel','Dancer','Stilt','Tassel','Kite','Stamp'].includes(e.model);
  if(body)voice(s,['Shard','Brick','Wheel'].includes(e.model)?'fired':'stave',.588,1,e,.026);
  else voice(s, e.boss ? 'gong' : 'fall', e.boss ? 0.93 : 0.37, e.boss ? 0.68 : 0.93, e, 0.029);
  voice(s, 'note', 0.159, 0.938 + min(0.382, p.combo * 0.016), e, 0.52);
  reaction(
    s,
    e.boss ? 0.122 : 0.047,
    e.boss ? 0.659 : 0.218,
    direction(p, e),
    e.boss ? 0.487 : s.enemies.some((o) => o.hp > 0) ? 0 : 0.127,
  );
}
export function stagger(s, e) {
  if (e.chimes) {
    // The bell can be silenced early by actually breaking the keeper's stance.
    e.chimes = 0;
    e.dial = null;
    s.fields = s.fields.filter((q) => q.kind !== 'dial');
    s.fight.special = 3.143;
  }
  if (e.beam) e.beam = null;
  if (e.loping) { e.loping = null; e.z = 0; }
  e.stagger=e.boss?(e.delta?1.142:1.414):e.delta?1.357:1.782;
  if(e.pivot)e.pivot=null;
  // A broken wind-up drops only this handful. Earlier seeds may still be growing.
  const a=e.attack;
  if(s.spring&&a?.id==='sow'&&a.stage==='wind'&&!a.verbBeat&&Array.isArray(a.springBuds))
    for(const z of s.fight?.strokes||[])if(z.owner===e.id&&z.kind==='bud'&&a.springBuds.includes(z.id))z.cut=true;
  e.attack = null;
  e.next = null;
  e.stun = 0;
  e.ai = 'broken';
  e.poise = 0;
  s.stats.breaks++;
  voice(s, 'break', 0.722, e.boss ? 0.762 : 1.067, e);
  word(s, e, '破势', 'gold', e.boss ? 3.414 : 2.476, 0.82);
  ring(s, e, e.r + 1.361, 'gold', 0.327);
  shards(s, e, 'gold', 23, e.boss ? 1.83 : 1.095);
  reaction(s, 0.065, 0.314, direction(s.p, e));
}
// The motif is earned by reacting, not a damage counter. A graze, a
// deflection or conducting a stake gives one tone. Two prime one heavy hit.
export function answerTone(s,at=s.p) {
  const arc=s.tide?.arc;
  if(!arc||!s.fight)return;
  const b=s.fight;
  if(b.rainTicket&&!b.rainPaid){
    b.answered=(b.answered||0)+1;
    if(b.answered>=2){
      b.rainPaid=true;s.p.shield=min(2,s.p.shield+1);
      word(s,s.p,'雨线','mint',1.528);
    }
  }
  if(arc.ring>=2)return;
  const ready=++arc.ring===2;
  voice(s,'pipe',ready?.467:.331,ready?1.25:.94,at,.092);
  if(ready) {
    word(s,s.p,'重击 · 回钟','gold',3.62,.95);
    effect(s,'wave',s.p,.417,{a:0,tone:'gold',spread:PI,r:2.21});
  }
}
export function tollAnswer(s,at) {
  const arc=s.tide?.arc;
  if(!arc||!s.fight||arc.ring!==2)return;
  arc.ring=0;arc.peals++;
  voice(s,'pact',.863,1,at);
  voice(s,'bell',.47,1.42,at,.139);
  const outer=ring(s,at,6.28,'gold',.57),foam=ring(s,at,4.41,'mint',.43);
  const wake=effect(s,'smash',at,.624,{r:4.69,tone:'mint'});
  if(s.spring){
    outer.springPeal='rim';foam.springPeal='foam';wake.springPeal='wake';
  }
  const hazards=s.fight.strokes;
  const hasWheel=hazards&&arc.secrets?.includes('cog');
  const reversed=hasWheel&&rememberRails(s,hazards);
  shards(s,at,'gold',27,1.48);word(s,at,reversed?'第三声 · 逆轮收轨':'第三声','gold',3.22);
  reaction(s,.084,.371,s.p.a,.115);
  scrape(s,at,6.15,true);
  if(hasWheel)s.fight.strokes=hazards.filter(q=>!isReversedRail(q));
  for(const e of s.enemies) if(e.hp && dist(at,e)<6.2+e.r && onScreenLine(s,at,e)) {
    impact(s,e,{damage:54,stagger:81,push:1.36,heavy:true,cast:true,bypass:true,dir:direction(at,e)});
  }
}
// All offensive sources go through the same armor, poise, stagger, hit and death rules.
export function impact(s, e, v) {
  if (s.tide && !across(s, v.origin || s.p, e)) return 0;
  if(e.model===huntBoss&&e.targetable===false)return 0;
  if (!e.hp || e.phaseTime > 0 || e.transform || e.gather > 0.18) return 0;
  const p = s.p,
    dir = v.dir ?? direction(p, e);
  const braced =
    e.armor && !e.attack && !e.stagger && !e.stun && !v.bypass && !v.cast && front(e, v.origin || p);
  const opened = e.stagger > 0;
  // Swallowed fire armours only the hound's face. Crossing it, baiting
  // the post, a heavy strike or a stance break always bypasses the halves.
  const jaws = e.collar > 0 && !opened && !v.bypass && !v.heavy && !v.cast &&
    front(e, v.origin || p) && e.attack?.stage !== 'recover';
  const hull = e.model==='Ark' && !v.cast && !v.bypass && !v.heavy && !opened &&
    !e.stun && front(e, v.origin || p) && e.attack?.stage!=='recover';
  const silk = e.model==='Weaver' && e.attack?.stage==='wind' && !v.heavy && !v.bypass &&
    !v.cast && e.attack.lines?.some(l=>!l.cut);
  // After three straight light cuts, a facing foe reads the rhythm. Attack
  // backs, mix in a heavy, catch a recovery, or disengage. No hard stun lock.
  const crossing=s.tide?.arc;
  const plain=crossing && v.melee && !v.heavy && !v.bypass && !v.cast;
  const attentive=plain&&!opened&&!e.stun&&e.attack?.stage!=='recover'&&front(e,v.origin||p);
  if (crossing && v.melee) {
    if (plain) {
      e.straight=s.now-(e.lastCut??-10)<1.3 ? (e.straight||0)+1:1;
      e.lastCut=s.now;
    } else e.straight=0;
  }
  const read=attentive&&e.straight>3;
  const ringing=crossing && plain && bells(s).some(o=>o.answer) && !opened;
  const screened=plain&&inkCover(s,v.origin||p,e);
  const blocked = (braced && !v.heavy) || jaws || hull || silk || read || ringing || !!screened;
  const layers = e.script?.length || 0;
  const defense = (jaws ? 1 - 0.31 * e.collar : silk ? .39 : blocked ? 0.236 : braced ? 0.71 :
    plain&&bracedInk(s,e)&&front(e,p)?.70:1) * (1 - 0.084 * layers);
  let amount = Math.round(v.damage * defense * (opened && !v.execute ? 1.235 : 1) * damageScale(s));
  if (v.execute && opened) amount = Math.round(amount * 1.331);
  if (crossing) {
    // Light cuts open a line; large moves and counters close it. Keep
    // parry and execution worthwhile, reduce passive procs and art spam.
    const k=plain ? .76 : v.execute ? .94 : v.melee && v.special ? .72 : v.melee && !v.bypass ? .91 : !v.melee && !v.bypass ? .78 : 1;
    amount=Math.round(amount*k);
  }
  const water=W.areas[s.id]?.delta&&s.fight;
  const verse=e.delta&&e.boss&&!water?.verse?.bellLantern&&water?.verse;
  // A live measure is a stance, never a waiting-room or a health gate.
  // Deflect, execute and cut a stage thread for full damage. Otherwise
  // wait for the visible release or accept the reduced damage.
  const conducted=!!(v.cast&&v.bypass||v.execute||v.reply);
  if(verse&&!opened&&!conducted){
    if(!verse.opened)amount=Math.max(1,Math.round(amount*(e.model==='Anchorite'?.47:.63)));
    else if(verse.lift)amount=Math.round(amount*1.19);
  }
  if(water?.heirs&&e.model==='Anchorite'&&!water.coda&&!opened&&!conducted){
    const seals=max(0,water.heirs-(water.recalled?.length||0));
    amount=max(1,Math.round(amount*(1-.079*min(6,seals))));
  }
  if(v.wall)amount=v.damage;
  if (s.fight?.practice) amount = 0;
  const bound = e.boss && bells(s).length;
  // A resonating bell softens even the biggest finisher. Counter-hits and
  // damage conducted by a broken bell still pass through the link.
  if (bound && !(v.cast && v.bypass))
    amount = Math.round(amount * (v.cast ? 0.617 : bound > 1 ? 0.258 : 0.473));
  if (e.chimes && v.melee && !v.execute) amount = Math.round(amount * 0.676);
  if(amount>0&&v.melee&&!v.cast&&!v.execute&&!v.reply)recordReply(s,e,'approach');
  const previous = e.hp;
  e.hp = max(0, e.hp - amount);
  const threshold = e.threshold || (e.model === 'Warden' ? 0.51 : e.model === 'Crane' ? 0.612 : 0.626);
  const bell=bellClamp(s,e,amount);
  if (bell!=='wait'&&e.boss && e.phase === 1 && e.hp <= (bell?Math.ceil(e.maxHp * threshold):e.maxHp * threshold)) {
    e.hp = Math.ceil(e.maxHp * threshold);
    e.transform = true;
  } else if (e.model === 'Warden' && e.phase === 2 && e.hp <= e.maxHp * 0.282) {
    e.hp = Math.ceil(e.maxHp * 0.282);
    e.transform = true;
  }
  if(!bell&&e.model==='Anchorite'&&e.phase>=2&&!e.hp&&water?.key==='undertowDryHeart'&&
      !(water.coda?.done||water.coda&&water.coda.station==null)){
    e.hp=1;
    if(!water.heldNote){water.heldNote=true;word(s,e,'钟声还未落','gold',2.65,1.577);}
  }
  amount = previous - e.hp;
  const fit=amount>0&&fitContact(s,e,v,blocked,opened,maxSteps(s));
  if(fit)word(s,p,fit.name,'mint',1.86,.77);
  s.stats.damage += amount;
  const emphasized=!!(v.execute||v.heavy&&!blocked||opened&&!v.cast);
  const distinct=s.now-(e.lastBloom??-1)>.119;
  if(emphasized||distinct)e.flash=blocked?.038:emphasized?.107:.068;
  e.recoil=v.heavy?.219:.144;
  e.from = dir;
  const focus = ahead(e, dir + PI, e.r * 0.694);
  const z = e.z + (e.boss ? 1.335 : 0.897);
  let replyMark;
  if (!v.quiet&&(distinct||emphasized)) {
    e.lastBloom=s.now;
    const mark=effect(s,'contact',focus,emphasized?.229:.136,{
      tone: blocked ? 'ash' : v.cast ? 'mint' : 'ivory',
      height: z,
      a: dir,
      size: emphasized ? 1.19 : .79,
      vital:emphasized,
      body: e.model === 'Snail' || e.model === 'Twins' ? 'ceramic' : 'brass',
    });
    if(crossing){
      replyMark=mark;
      Object.assign(mark,{response:readImpact(v,blocked,amount,opened),material:materialFor(e.model),target:e.id});
      if(v.guardSerial!=null)mark.guardSerial=v.guardSerial;
    }
    const flakes=shards(s,focus,blocked?'gold':emphasized?'mint':'ivory',emphasized?11:blocked?3:5,z,dir,emphasized?2.24:1.52);
    if(v.guardSerial!=null)flakes.guardSerial=v.guardSerial;
  }
  if (blocked) {
    if(screened&&(!screened.blockWord||screened.blockWord<.4)){
      screenInk(s,screened);word(s,screened,'砚挡','gold',1.81,.65);screened.blockWord=.81;
    }
    if (!e.blockWord) {
      word(s,e,ringing?'先碎钟':screened?'绕到砚侧':read?'改用重击':silk?'冲断丝甲':'正面受阻','gold',2.753);
      if((read||ringing)&&crossing)crossing.shellHits++;
      e.blockWord = 1.751;
    }
  }else if(amount>0&&!v.quiet){
    const critical=!!(opened||v.execute||v.heavy);
    const prior=s.fx.slice(-22).findLast(f=>f.kind==='number'&&f.id===e.id&&f.critical===critical&&f.t<.208);
    if(prior)prior.amount+=amount;
    else effect(s,'number',focus,.534,{amount,id:e.id,height:z+.482,critical,tone:opened||v.execute?'gold':'ivory'});
  }
  if(amount>0&&v.melee&&(v.heavy||v.special)){
    breakCraft(s,e);
    if(breakKeel(s,e))voice(s,'peg',.42,.71,e);
  }
  if(amount>0&&interruptInk(s,e,v)){
    word(s,e,'断墨','mint',2.1,.75);voice(s,'peg',.431,.93,e);
  }
  if (e.hp === 0) {
    if(e.pivot)e.pivot=null;
    disperse(s, e);
    return 1;
  }
  if (e.transform) return 1;
  if (v.execute && opened) {
    e.stagger = 0;
    e.poise = e.maxPoise;
    e.windCD=e.delta&&e.boss?.352:.749;
    e.ai='recover';
    e.stun=e.delta&&e.boss?.168:.298;
  } else if (!opened && !s.fight?.practice) {
    const resolve=!water||conducted||v.wall ? 1 :
      e.boss ? verse&&!verse.opened?.423:v.special?.512:.729 :
      (v.special||v.cast||v.launch||v.heavy)?.729:.924;
    e.poise=max(0,e.poise-((v.stagger||0)+(fit?.poise||0))*resolve*(read||ringing?.075:silk?.38:blocked?.78:plain?.64:1));
    e.poiseCD = 2.924;
    if (e.poise <= 0 && !(bound && !v.cast)) {
      if(replyMark&&!blocked)replyMark.response='break';
      stagger(s,e);
    }
    else if (!blocked && !e.boss && !e.armor && !e.sentry && !layers && !v.quiet) {
      const will = e.attack?.stage === 'wind';
      // An ordinary slash can flinch an idle enemy. During the tell, commit to a heavy or time a parry.
      if (!e.attack || (will&&!v.keepCommit&&(v.launch||v.cancel||(v.heavy&&e.attack.left>0.19)))) {
        if (will) {
          e.attack = null;
          e.next = null;
          e.windCD = 0.438;
        }
        e.stun = max(e.stun, v.launch ? 0.61 : v.heavy ? 0.219 : 0.094);
      }
    }
  }
  const committed=e.attack?.stage==='live'||v.keepCommit&&e.attack?.stage==='wind';
  const inert=e.boss ? .115 : e.armor&&!opened ? .39 : committed ? .16 : 1;
  if (!blocked && v.push) knock(e, dir, v.push * inert);
  if (v.launch && !e.boss && !e.sentry && (!(e.armor || layers) || opened || e.stagger > 0)) {
    e.attack = null;
    e.air = 0.681;
    e.stun = 0.591;
  }
  if (!v.quiet && v.melee && has(s, 'rift') && e.hp) {
    e.marks = (e.marks || 0) + 1;
    if (e.marks >= 3) {
      e.marks = 0;
      ring(s, e, 2.593, 'mint', 0.339);
      voice(s, 'launch', 0.316, 1.476, e);
      for (const o of s.enemies)
        if (o.hp && dist(e, o) < 2.613 + o.r)
          impact(s, o, { damage: 19, stagger: 12, cast: true, dir: direction(p, o) });
    }
  }
  return blocked ? 2 : 1;
}

// A gold flash coincides with this exact window. Hit-stop runs on an unscaled clock.
export const guardWindow = (s) => (s.assist ? 0.319 : 0.226);
export const attackCue = (s) => guardWindow(s) - 0.017;
// First intersection between a moving circle and the traveller at their current
// position. The player can still step out of the line once the attack has locked.
export function eta(q, p, a, r, speed, reach) {
  const x = p.x - q.x,
    y = p.y - q.y,
    c = cos(a),
    l = sin(a);
  const side = x * l - y * c,
    under = r * r - side * side;
  if (under < 0 || speed <= 0) return Infinity;
  const center = x * c + y * l,
    offset = Math.sqrt(under);
  if (center + offset < 0 || center - offset > reach) return Infinity;
  return max(0, center - offset) / speed;
}
export function signal(s, a, q, remaining, vol, pitch) {
  // The freeze relic slows hostile movement only. Guard is on the player clock.
  const until = remaining + 0.584 * min(s.chill || 0, remaining / 0.416);
  a.cue = until >= 0 && until <= attackCue(s);
  if (a.cue) {
    a.until = until;
    if (!a.chimed) {
      a.chimed = true;
      if(s.tide?.arc)voice(s,'glint',min(.918,.48+vol*.614),1,q);
      else voice(s, 'ready', vol, pitch, q);
    }
  }
}
export function deflect(s, e, shot = null) {
  const p = s.p;
  if (p.parryGlow > 0.12) {
    if (shot) scrape(s, p, 3.31, true);
    return 'return';
  }
  const precise = p.guard > guardWindow(s) - 0.096;
  const target = e?.hp ? e : closestFoe(s, p, 12);
  const angle = target ? direction(p, target) : shot ? shot.a + PI : p.a;
  clearAction(s, false);
  Object.assign(p, {
    a: angle,
    counter: 1.029,
    parryGlow: 0.424,
    guardCD: 0.094,
    blink: 0.369,
    stun: 0,
    seq: 0,
    who: target?.id || 0,
    attention: target?.hp ? 1.029 : 0,
  });
  s.stats.guards++;
  recordReply(s,e,'parry');
  answerTone(s);
  if (precise) {s.stats.perfect++;armFit(s,'parry',target);}
  if (s.fight) s.fight.guards++;
  energy(s, 'guard');
  meter(s, precise ? 32 : 23);
  if (has(s, 'gild') && !p.parryHeal) {
    heal(s, 6);
    p.parryHeal = 2;
  }
  const pos = ahead(p, angle, 0.878);
  const mark=effect(s, 'parry', pos, 0.453, { a: angle, tone: 'gold', perfect: precise, height: 1.076 });
  if(s.tide?.arc)Object.assign(mark,{response:precise?'perfect':'guard',material:'metal',target:0});
  if(s.spring&&s.id==='Aurora'&&!shot&&target?.model==='Orchardist')mark.hookOwner=target.id;
  const flakes=shards(s,pos,'gold',s.spring&&s.id==='Aurora'?7:27,1.095,angle);
  if(mark.hookOwner!=null)flakes.guardSerial=mark.serial;
  ring(s, p, has(s, 'rim') ? 4.91 : 2.473, 'gold', 0.326);
  phrase(s, precise ? '完美弹反' : '弹反');
  word(s, p, precise ? '完美弹反' : '弹反', 'gold', 2.387, 0.756);
  voice(s,precise?'perfect':'catch',precise?1.02:.773,precise?1.104:.88,p);
  reaction(s, 0.101, 0.414, angle, 0.157);
  scrape(s, p, has(s, 'rim') ? 5.787 : 2.462, true);
  if (has(s, 'rim')) {
    for (const other of s.enemies)
      if (other.hp && other !== target && dist(p, other) < 4.96 + other.r)
        impact(s, other, {
          damage: 26,
          stagger: 27,
          push: 1.551,
          dir: direction(p, other),
          cancel: true,
          cast: true,
        });
  }
  if (target && !shot && !target.phaseTime) {
    if (
      target.mirror &&
      target.quote &&
      target.script.includes(target.quote) &&
      target.attack?.stage === 'live'
    ) {
      const key = target.quote;
      target.script = target.script.filter((k) => k !== key);
      target.quote = null;
      target.page = 0;
      s.stats.reclaimed++;
      target.poise = min(42, target.poise);
      heal(s, 9);
      meter(s, 13);
      word(s, target, '夺回「' + moves[key].name + '」', 'gold', 3.517, 1.18);
      voice(s, 'fracture', 0.71, 1.234, target, 0.053);
      effect(s, 'smash', target, 0.427, { r: 2.468, tone: 'violet' });
      shards(s, target, 'violet', 24, 1.618, angle);
    }
    target.attack = null;
    target.next = null;
    if (target.collar) {
      target.collar--;
      shards(s,target,'gold',17,1.638,angle);
      word(s,target,'卸火','gold',3.31,0.728);
    }
    target.stun=target.delta&&target.boss?.362:.55;
    target.windCD=target.delta&&target.boss?.431:.61;
    impact(s, target, {
      damage: precise ? 19 : 11,
      guardSerial:mark.hookOwner!=null?mark.serial:null,
      stagger: precise ? 66 : 48,
      push: 0.079,
      dir: angle,
      cast: true,
      heavy: true,
    });
  }
  if (!shot || !target || dist(p, target) < 6.3) {
    p.follow = { kind: 'return', target: target?.id || 0, angle };
  } else {
    effect(s, 'wave', p, 0.281, { a: angle, tone: 'gold', r: 2.9, spread: 1.123 });
  }
  return 'return';
}
export function strikePlayer(s, v) {
  const p = s.p;
  if (p.hp <= 0 || s.cut || (s.tide && v.source && !across(s, v.source, p))) return 'miss';
  if (p.dodge && p.dodge.t < 0.19) {
    if (!p.dodge.graze) {
      p.dodge.graze = true;
      p.evade = 1.186;
      p.pursuit = 1.06;
      if (has(s, 'step')) {
        p.steps = maxSteps(s);
        p.reload = 0;
      }
      if (has(s, 'current')) {
        s.chill = max(s.chill || 0, 1.023);
        effect(s, 'wave', p, 0.426, { a: p.dodge.a || p.a, r: 2.724, spread: PI, tone: 'mint' });
      }
      meter(s, 16);
      energy(s, 'evade');
      s.stats.evades++;
      recordReply(s,v.source,'dodge');
      armFit(s,'evade',v.source);
      answerTone(s);
      voice(s, 'evade', 0.674, 1.132, p);
      reaction(s, 0.029, 0.119, p.a, 0.177);
      word(s, p, '擦身', 'mint', 2.332);
      if(offerSlip(s,v))ring(s,p,1.71,'mint',.33,{springSlip:true,a:p.dodge.a});
      else ring(s, p, 1.71, 'mint');
      phrase(s, '擦身');
    }
    return 'evade';
  }
  if (!v.red && p.guard > 0) return deflect(s, v.source, v.shot);
  // The floor hits the player's position, not their animation. A real
  // dodge/parry or damage recovery still gives protection. A cinematic
  // move alone is not a way through a drawn seal.
  const field=v.field&&W.areas[s.id]?.delta&&!s.assist;
  // The Hound's unlit floor is a real contact test. An offensive art
  // contributes its short opening rush, not full-move cover against this
  // floor. Preserve genuine dodges, earned recovery and the Assist setting.
  const floorFire=!s.assist&&s.tide?.chronicle?.modern&&s.fight?.key==='hunt'&&v.source?.attack?.id==='nightFall'&&
    moves[p.swing?.key]?.art&&p.swing.t>artOpening(p.swing.key);
  if((!v.grab&&p.parryGlow>.169)||(p.blink>0&&(!field&&!floorFire||p.dodge||s.now<(p.safeUntil||0))))return 'miss';
  const pierced=field&&p.shield>0;
  if (p.shield > 0) {
    p.shield--;
    p.blink=.512;p.safeUntil=s.now+.512;
    voice(s,'plate',.573,1.292);
    ring(s,p,2.218,'mint');
    word(s,p,pierced?'护身 · 减半':'护身','mint',2.144);
    if(!pierced)return 'shell';
  }
  const guarded = p.guardHeld && p.guardTail > 0 && !v.red && p.focus >= 12;
  if (guarded) meter(s, -12);
  const n = Math.ceil(
    v.power * (pierced?.5:1) * (s.vow === 'blood' ? 1.214 : 1) * (guarded ? 0.285 : 1) * (s.assist ? 0.679 : 1),
  );
  if (s.fight?.practice) {
    word(s, p, '再等金光', 'gold', 2.118);
    p.blink = 0.38;
    voice(s, 'plate', 0.375, 0.883);
    return 'practice';
  }
  p.safeUntil=s.now+.678;
  p.hp=max(0,p.hp-n);
  s.stats.damageTaken += n;
  if (s.fight) s.fight.hurt += n;
  s.stats.wounds++;
  if (has(s, 'mantle') && p.combo && s.fight && !s.fight.mantle) {
    s.fight.mantle = true;
    p.chain = 2.19;
    word(s, p, '护灯', 'gold', 2.74);
    ring(s, p, 2.18, 'gold');
  } else {
    p.chain = 0;
    p.streak = 0;
    p.combo = 0;
    p.rank = 0;
  }
  const dir = v.dir ?? (v.source ? direction(v.source, p) : p.a + PI);
  clearAction(s, false);
  Object.assign(p, {
    blink: 0.678,
    stun: guarded ? 0.074 : 0.189,
    hurt: 0.43,
    seq: 0,
    guardCD: 0,
    pursuit: 0,
    airFollow: 0,
    evade: 0,
    counter: 0,
  });
  knock(p, dir, guarded ? 0.33 : v.red ? 1.762 : 1.147);
  voice(s, guarded ? 'plate' : 'loss', 0.931, guarded ? 1.108 : 0.863);
  word(s, p, guarded ? '格挡   −' + n : '−' + n, 'red', 2.147, 0.638);
  shards(s, p, 'fire', 18, 1.131, dir);
  const mark=effect(s, 'contact', p, 0.214, { tone: 'red', height: 1.07, a: dir, size: 1.16 });
  if(s.tide?.arc)Object.assign(mark,{response:guarded?'chip':'wound',material:guarded?'metal':'wood',target:0});
  reaction(s, 0.068, 0.497, dir);
  if (has(s, 'briar') && p.hp) {
    ring(s, p, 3.817, 'fire', 0.387);
    voice(s, 'boom', 0.633);
    for (const e of s.enemies)
      if (e.hp && dist(p, e) < 3.817 + e.r)
        impact(s, e, { damage: 34, stagger: 23, push: 1.751, dir: direction(p, e), cancel: true, cast: true });
  }
  return guarded ? 'block' : 'hurt';
}
export function slashZone(s, zone, from, paint = true) {
  const { a, reach, spread, damage, stagger, kind } = zone;
  if (paint)
    effect(s, 'wave', from, 0.217, {
      a,
      r: reach,
      spread,
      side: zone.side || 1,
      tone: zone.tone || 'mint',
      height: 0.91,
    });
  let n = 0;
  for (const e of s.enemies) {
    if (!e.hp || !inSwing(from, a, reach, spread, e, e.r) || !onScreenLine(s, from, e)) continue;
    if (impact(s, e, { damage, stagger, cast: true, origin: from, push: 0.236, dir: direction(from, e) })) n++;
  }
  return n;
}
export function delayedCut(s, kind, p, a, reach, spread, power, delay, side = 1) {
  hazard(s, p, kind, reach, delay, {
    a,
    reach,
    spread,
    side,
    damage: power,
    stagger: power * 0.552,
    tone: kind === 'feather' || kind === 'gilt' ? 'gold' : 'mint',
  });
}
// Encounter pieces are physical targets. A chase can choose an exposed bell.
// Hostile rings test the swept front, not the entire interior of the circle.
export function addBell(s, pos, name) {
  const q = W.nearestSafe(room(s), pos, 0.976);
  const bell = {
    ...q,
    id: -++s.next,
    kind: 'bell',
    name,
    hp: 59,
    maxHp: 59,
    r: 0.778,
    z: 0,
    flash: 0,
    time: 0,
    charge: 3.87,
    age: 0,
  };
  s.fight.bells.push(bell);
  ring(s, bell, 1.878, 'gold', 0.516);
  return bell;
}
export const bells = (s) => s.fight?.bells?.filter((e) => e.hp) || [];
export function ringFront(s, origin, maxRadius, delay, red = false, speed = 6.454) {
  const life = delay + maxRadius / speed;
  return hazard(s, origin, 'pulse', maxRadius, life, { delay, speed, red, hostile: true, width: 0.221 });
}
export function hitBell(s, bell, amount, heavy = false) {
  if (!bell?.hp) return;
  bell.hp = max(0, bell.hp - amount * (heavy ? 1.41 : 1));
  bell.flash = 0.16;
  voice(s, heavy ? 'perfect' : 'plate', 0.591, heavy ? 1.23 : 1.556, bell);
  shards(s, bell, 'gold', 13, 1.371);
  reaction(s, 0.05, 0.189, direction(s.p, bell));
  if (bell.hp) return;
  s.stats.bells++;
  if (bell.answer && s.tide?.arc) {
    answerTone(s,bell);
    for(const e of s.enemies)if(e.hp&&!e.boss) {
      effect(s,'blink',bell,.31,{to:copy(e),tone:'mint',a:direction(bell,e)});
      impact(s,e,{damage:24,stagger:e.maxPoise,cast:true,heavy:true,bypass:true,dir:direction(bell,e)});
    }
  }
  meter(s, 17);
  word(s, bell, '断鸣', 'gold', 2.281);
  ring(s, bell, 3.411, 'mint', 0.712);
  voice(s, 'bell', 0.617, 1.211, bell);
  effect(s, 'smash', bell, 0.473, { tone: 'gold', r: 2.717 });
  const boss = s.enemies.find((e) => e.boss && e.hp);
  if (boss && (!bells(s).length || boss.model !== 'Warden')) {
    boss.attack = null;
    boss.next = null;
    boss.stun = 0.477;
    boss.windCD = 0.449;
    impact(s, boss, {
      damage: boss.model === 'Warden' ? 226 : 150,
      stagger: 210,
      cast: true,
      heavy: true,
      dir: direction(bell, boss),
      bypass: true,
    });
  } else if (boss) {
    impact(s, boss, {
      damage: 119,
      stagger: 94,
      cast: true,
      heavy: true,
      dir: direction(bell, boss),
      bypass: true,
    });
  }
  s.fields = s.fields.filter((o) => o.sourceBell !== bell.id);
}
function pulseStep(s, z) {
  const p = s.p;
  const f = s.fight;
  if (!z.red && !z.hit && z.kind === 'pulse') {
    const t = z.delay - z.t + max(0, dist(p, z) - z.width - 0.714 * p.r) / z.speed;
    signal(s, z, p, t, 0.396, 1.117);
  }
  if (z.t < z.delay) return;
  const a = (z.t - z.delay) * z.speed;
  if (!z.pulse) {
    z.pulse = true;
    voice(s, 'gong', 0.487, z.red ? 0.879 : 1.243, z);
  }
  if (z.kind === 'wire') {
    if (z.hit) return;
    if (!z.live) {
      z.live = true;
      effect(s, 'blink', z, 0.306, { to: z.to, tone: 'red', a: direction(z, z.to) });
      voice(s, 'air2', 0.628, 0.752, z);
    }
    if (W.lineDist(p, z, z.to) < z.r + p.r * 0.63) {
      z.hit = true;
      strikePlayer(s, { power: 14, dir: direction(z.to, p), red: true });
    }
    return;
  }
  if (!z.hit && abs(a - dist(z, p)) < z.width + 0.714 * p.r) {
    z.hit = true;
    const who = s.enemies.find((e) => e.boss && e.hp);
    const result = strikePlayer(s, { dir: direction(z, p), power: 13, red: z.red, source: who });
    if (result === 'return') {
      if (z.sourceBell)
        hitBell(
          s,
          bells(s).find((b) => b.id === z.sourceBell),
          99,
          true,
        );
      z.life = 0;
    }
  }
}
// The line follows the actual minute hand. Its final bearing is fixed
// before the contact window, so running across the centre remains viable.
function handStep(s, z, dt) {
  const p = s.p,
    king = s.enemies.find((e) => e.id === z.owner);
  if (!king?.hp || !king.chimes || king.stagger) {
    z.life = 0;
    return;
  }
  if (!z.locked) {
    z.a = W.turn(z.a, direction(z, p), dt * 10.83);
    z.to = ahead(z, z.a, z.range);
    s.fight.dial = -W.PI / 2 - z.a;
    if (z.t >= z.delay - 0.467) z.locked = true;
  }
  const contact = W.lineDist(p, z, z.to) < z.r + p.r * 0.63;
  if (!z.red && !z.hit && contact) signal(s, z, p, z.delay - z.t, 0.511, 1.294);
  else z.cue = false;
  if (z.hit || z.t < z.delay) return;
  z.hit = true;
  voice(s, 'gong', 0.682, 0.72 + 0.097 * z.ordinal, z);
  effect(s, 'blink', z, 0.339, { to: z.to, tone: z.red ? 'red' : 'gold', a: z.a });
  for (let j = 0; j < 6; j++) {
    const o = ahead(z, z.a, 0.938 + j * 2.016);
    shards(s, o, z.red ? 'fire' : 'gold', 4, 0.346, z.a, 1.41);
  }
  if (contact) {
    const result = strikePlayer(s, { power: z.red ? 18 : 14, source: king, dir: z.a, red: z.red });
    if (result === 'return' && king.hp) {
      // Conduct the note back along the hand even at the edge of the nave.
      effect(s, 'blink', p, 0.361, { to: copy(king), tone: 'mint', a: direction(p, king) });
      impact(s, king, {
        damage: 68,
        stagger: 52,
        cast: true,
        bypass: true,
        heavy: true,
        dir: direction(p, king),
      });
    }
  }
}
function bellTime(s, dt) {
  const b = s.fight;
  if (!b?.bells) return;
  for (const bell of b.bells) {
    if (!bell.hp) continue;
    bell.age += dt;
    bell.flash = max(0, bell.flash - dt);
    bell.charge -= dt;
    if (bell.charge <= 0) {
      const z = ringFront(s, bell, 13.42, 1.028, false, 6.488);
      z.sourceBell = bell.id;
      bell.charge = 5.47;
    }
    if (
      b.id === 'Hunt' &&
      s.enemies.some(
        (e) =>
          e.model === 'Hound' &&
          e.attack?.stage === 'live' &&
          ['maul', 'lunge'].includes(e.attack.id) &&
          dist(e, bell) < e.r + bell.r,
      )
    ) {
      hitBell(s, bell, 100);
      word(s, bell, '撞碎灯台', 'gold', 2.85);
    }
  }
}

// Project only as far as first contact. Arrows pass over pits and use a
// smaller collision radius against masonry than against the traveller.
export function shotBlocked(place, shot, end = null) {
  return place.walls.some(
    (w) => w.type !== 'pit' && (end ? W.lineDist(w, shot, end) : dist(shot, w)) < w.r + shot.r * 0.47,
  );
}

export function fieldsTick(s, dt, enemyDt) {
  bellTime(s, enemyDt);
  const p = s.p;
  for (const z of s.fields.slice()) {
    z.t += z.hostile ? enemyDt : dt;
    if (z.kind === 'dial') handStep(s, z, enemyDt);
    else if (z.kind === 'pulse' || z.kind === 'wire') pulseStep(s, z);
    else if (z.kind === 'well') {
      // The gravity field persists where the slam landed. It does not tow
      // the player or reach through masonry.
      const power = 1 - z.t / z.life;
      for (const e of s.enemies) {
        const d = dist(e, z);
        if (!e.hp || e.boss || e.phaseTime || d > z.r + e.r || d < 0.59 + e.r || !onScreenLine(s, z, e))
          continue;
        slide(e, direction(e, z), min(d - e.r - 0.502, enemyDt * (4.8 + power * 5.3)), room(s));
      }
      if (z.t >= z.pass) {
        scrape(s, z, z.r * 0.804, true);
        z.pass = z.t + 0.186;
      }
    } else if (z.kind === 'ember' || z.kind === 'trail') {
      if (z.t >= z.pass) {
        z.pass = z.t + 0.297;
        for (const e of s.enemies) {
          if (e.hp && (z.to ? W.lineDist(e, z, z.to) : dist(z, e)) < e.r + z.r) {
            if (z.kind === 'trail' && e.scorched) continue;
            e.scorched = 0.272;
            impact(s, e, { damage: z.kind === 'ember' ? 9 : 5, stagger: 4, cast: true, quiet: true });
            shards(s, e, 'fire', 4, 0.386);
          }
        }
      }
    } else if (z.kind === 'meteor' || z.kind === 'jet') {
      if (z.t >= z.delay && z.t < z.life && !z.hit && dist(p, z) < z.r + p.r * 0.58) {
        const state = strikePlayer(s, {
          power: z.kind === 'meteor' ? 14 : 11,
          dir: direction(z, p),
          red: true,
        });
        z.hit = state !== 'miss';
      }
      if (!z.pulse && z.t >= z.delay) {
        z.pulse = true;
        effect(s, 'smash', z, 0.474, { tone: 'fire', r: z.r });
        voice(s, 'boom', 0.43, 1.137, z);
        if (z.kind === 'jet') {
          for (const e of s.enemies)
            if (e.hp && dist(z, e) <= z.r + e.r && !bestiary[e.model].fly)
              impact(s, e, { damage: 37, stagger: 21, push: 0.58, cast: true, dir: direction(z, e) });
        }
      }
    } else if (z.t >= z.life) {
      if (slashZone(s, z, z)) {
        voice(s, 'cut1', 0.311, z.kind === 'gilt' ? 1.529 : 1.294, z);
        shards(s, z, z.tone || 'mint', 7, 0.637);
      }
    }
  }
  s.fields = s.fields.filter((z) => z.t < z.life);
  for (const o of s.shots) {
    if (o.dead) continue;
    const inc = o.ally ? dt : enemyDt;
    o.t += inc;
    if (o.back && !o.turned && o.t > 0.879) {
      o.chimed = false;
      o.turned = true;
      o.a = W.direction(o, o.home);
      o.speed *= 1.217;
      ring(s, o, 0.585, 'red', 0.249);
    }
    o.x += cos(o.a) * o.speed * inc;
    o.y += sin(o.a) * o.speed * inc;
    const place = W.areas[room(s)];
    if (o.t >= o.life || (place && (!W.inside(place, o, -0.06) || shotBlocked(place, o)))) {
      o.dead = true;
      shards(s, o, o.ally ? 'mint' : 'fire', 4, 0.916);
      continue;
    }
    if (o.ally) {
      for (const b of bells(s)) {
        if (!o.touched?.includes(b.id) && dist(o, b) < o.r + b.r) {
          hitBell(s, b, o.power, true);
          if (o.touched) o.touched.push(b.id);
          else {
            o.dead = true;
            break;
          }
        }
      }
      if (o.dead) continue;
      for (const e of s.enemies) {
        if (!e.hp || o.touched?.includes(e.id) || dist(e, o) > e.r + o.r) continue;
        impact(s, e, { damage: o.power, stagger: 24, push: 0.41, dir: o.a, cast: true });
        voice(s, 'cut0', 0.467, 1.214, e);
        if (o.touched) o.touched.push(e.id);
        else {
          o.dead = true;
          break;
        }
      }
    } else if (dist(o, p) < o.r + p.r) {
      const verdict = strikePlayer(s, {
        source: s.enemies.find((e) => e.id === o.owner),
        shot: o,
        power: o.power,
        dir: o.a,
        red: false,
      });
      if (verdict !== 'return') o.dead = true;
    } else {
      const left = o.back && !o.turned ? 0.879 - o.t : o.life - o.t;
      const contact = eta(o, p, o.a, o.r + p.r, o.speed, o.speed * left);
      const blocked =
        place && contact <= attackCue(s) && shotBlocked(place, o, ahead(o, o.a, o.speed * contact));
      signal(s, o, o, blocked ? Infinity : contact, 0.331, 1.189);
    }
  }
  s.shots = s.shots.filter((o) => !o.dead);
}
