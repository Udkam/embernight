import {shutterPlan,shutterWait} from './ebb/orrery-shutter.js';
import {swallowFeint,swallowPairRoom} from './ebb/swallow-duet.js';
import {tracePlan,traceRoom} from './ebb/borrowed-ink-trace.js';
import {pendingPrism,prismPlan,prismRoom} from './ebb/silver-prism.js';
import {graftPlan,pendingGraftField,rootRoom} from './ebb/grafted-bud.js';
import {postRoom,postKey,postSeconds,postAt,prepPostFlight,flyPost} from './ebb/postflight.js';
import {plateRoom,plateWait,silverPlan} from './ebb/silver-plate.js';
import {washPlan,washWait} from './ebb/whale-crosswash.js';
import {ventPlan,ventHits} from './tide/hound-vent.js';
import {lampPosts} from './tide/foes.js';
import {openingReedPlan} from './ebb/carillon-reeds.js';
import {stageBossVerb,releaseBossVerb,pendingWetVerse} from './ebb/boss-verb-stages.js';
import {orreryKey,heldMooring} from './ebb/orrery-mooring.js';
import {juryRoom,juryKey,jurySpawnSpot} from './ebb/jury-director.js';
import {
  riverSpawn, riverPattern, riverBrain, windSound, connectLamp, hooked, snag,
  collision, darken, devour,
} from './tide/foes.js';
import { announce, secondAct, repertory, orbit, premier, rehearsing, meet, echoes } from './tide/encore.js';
import { call } from './ebb/cast.js';
import {flueSpawnSpot} from './ebb/flue-floor.js';
import { clipCharge } from './ebb/duet.js';
import { launch, moveActor, ruleStep, dissolve, landing, measureStep, reedHuntStep,exchangeStep } from './ebb/paint.js';
import {measuring,foldBoss} from './ebb/folded-measure.js';
import {huntBoss} from './ebb/reed-hunt.js';
import {exchangeBoss} from './ebb/star-exchange.js';
import {primeDriftJaw} from './ebb/drift.js';
import {stepPressGrip} from './ebb/spring-press-trial.js';
import {sweepTurn} from './ebb/spring-pruner-opening.js';
import {rookRoom,rookBoss,rookMarch,rookKey} from './ebb/rook-yard.js';
import {driftId,turtleKey} from './ebb/drift-layout.js';
import {sampleSharkWake} from './ebb/shark-wake.js';
import {duetSpot,duetClock,openDuet} from './ebb/pair.js';
import {meetFoes} from './tide/chronicle.js';
import {bellBeforeBrain} from './ebb/seventh-score.js';
import {doubleId} from './ebb/pair-layout.js';
import {lockCourt} from './ebb/lock-layout.js';
import {initWatch,lockClock,lockSpawn} from './ebb/lock-watch.js';
import * as W from './land.js';
import { bestiary, patterns, squad, replayMove } from './catalog.js';
import {alignInk,squadStep} from './ebb/squad.js';
import {scaleStep} from './ebb/counter-scale.js';
import {inkPlan,freshInkWaves,startInk,inkSlot,putInkRole,inkPending,inkAdmission,stepFan} from './ebb/ink-formation.js';
import {stepBank,clearBank} from './ebb/bank-cues.js';
import {craftWatch,craftArmy,litShadow} from './ebb/ally-craft.js';
import {haulPlan,haulWitness,dropKeel,stillKeel,keelKey,keelMove} from './ebb/keel-haul.js';
import {beginShadeLamp,shadePullStep} from './ebb/shade-lamp.js';
import {
  impact,
  room,
  slide,
  voice,
  effect,
  word,
  ring,
  shards,
  signal,
  eta,
  strikePlayer,
  pushback,
  clearAction,
  inArc,
  hazard,
  reaction,
  onScreenLine,
  maxSteps,
  meter,
  has,
  hint,
  bells,
  addBell,
  ringFront,
} from './contact.js';
const {
  abs,
  min,
  max,
  PI,
  TAU,
  cos,
  sin,
  atan2,
  clamp,
  dist,
  wrap,
  turn,
  direction,
  ahead,
  point,
  copy,
  local,
  move,
  pick,
  random,
} = W;

export function spawn(s, model, pos, delay = 0, elite = false, index = 0) {
  const spec = bestiary[model];
  const health = spec.hp * (elite ? 1.49 : 1) * (s.fight?.practice ? 8 : 1);
  const hp = Math.round(health);
  const poise = Math.round(spec.poise * (elite ? 1.21 : 1));
  const id = ++s.next;
  const q = W.nearestSafe(room(s), pos, spec.r + 0.16);
  const who = {
    ...spec,
    ...q,
    id,
    hp,
    maxHp: hp,
    poise,
    maxPoise: poise,
    poiseCD: 0,
    model,
    elite,
    size: spec.model * (elite ? 1.144 : 1),
    z: spec.fly ? 1.291 : 0,
    air: 0,
    walk: 0,
    a: direction(q, s.p),
    drift: 0,
    speedNow: 0,
    phase: 1,
    phaseTime: 0,
    transform: false,
    flash: 0,
    recoil: 0,
    blockWord: 0,
    fallen: 0,
    next: null,
    attack: null,
    windCD: delay,
    ai: 'approach',
    think: 0,
    route: [],
    gather: model === 'Warden' ? 0.38 : 0.518,
    trail: 0,
    stagger: 0,
    stun: 0,
    kx: 0,
    ky: 0,
    prev: '',
    age: 0,
    cycle: 0,
    flank: index % 2 === 0 ? 1 : -1,
    choice: random(s),
    side: 1,
    from: 0,
    scorched: 0,
    marks: 0,
    relay: 0,
  };
  if (who.mirror) {
    who.script = (s.recorded || []).slice(0, s.heard.sluice && !s.seals.length ? 2 : 3);
    who.page = 0;
    who.quote = null;
    who.gather = 0.774;
  }
  riverSpawn(s, who);
  s.enemies.push(who);
  effect(s, 'spawn', q, who.gather + 0.117, { tone: elite ? 'gold' : 'fire', r: who.r * 1.631 });
  return who;
}

function birthplace(s, id, model, index, count) {
  const p = s.p,
    o = W.areas[id],
    spec = bestiary[model];
  if (s.tide?.voyage && model === 'Hound' && id === 'Hunt') return local(id,[0,-8.46]);
  if(id===doubleId&&spec.boss)return duetSpot(id,index,spec.r);
  if(id===lockCourt&&spec.boss)return lockSpawn(id,index,spec.r);
  if(id===juryRoom&&model==='ShadowCourt')return jurySpawnSpot(o);
  if(id==='Flue'&&model==='KilnOx')return flueSpawnSpot(o);
  if (spec.boss) return local(id, [0, spec.inlet || spec.delta ? -6.61 : -1.73]);
  const front = direction(o, p),
    target = clamp(dist(o, p) - 5.671, -3, 4.1);
  let best = null,
    score = -1e4;
  for (let j = 0; j < 36; j++) {
    const a = front + Math.PI * 0.42 * (index - (count - 1) * 0.5) + sin(j * 4.123) * 0.741;
    let q;
    if (j < 4)
      q = ahead(ahead(o, front, target), front + PI / 2, (index - (count - 1) * 0.5) * 4.817 + j * 0.382);
    else q = ahead(o, a, random(s) * 8.7 - 2.83);
    if (!W.clear(q, spec.r + 0.39, id)) continue;
    const from = dist(q, p);
    const gap = s.enemies.reduce((d, e) => min(d, dist(e, q) - e.r), 20);
    const ideal=spec.delta&&spec.ranged?9.629:spec.fly||model==='Cantor'?9.425:6.475;
    const value =
      -(abs(from - ideal) + max(0, 4.8 - from) * 7) -
      16 * max(0, (count >= 3 ? 5.343 : 4.311) - gap) -
      (onScreenLine(s, p, q, 0.3) ? 0 : 11) -
      0.28 * dist(q, o) -
      abs(wrap(direction(p, q) - direction(p, o)));
    if (value > score) {
      score = value;
      best = q;
    }
  }
  return best || W.nearestSafe(id, o, spec.r + 0.478);
}
function wave(s) {
  const b = s.fight,
    w = b.waves[b.index];
  let index = 0;
  const hand=b.inkSet&&inkPlan(b.key);
  for (const model of (hand?w.slice(0,hand.open):w)) {
    const elite = (b.hard && index === 0) || (b.id === 'Mirror' && b.index === 1 && index === 0);
    const place=hand&&inkSlot(s,index,bestiary[model].r,true)||birthplace(s,b.id,model,index,hand?.open||w.length);
    const e = spawn(s, model, place, 0.367 + index * 0.309, elite, index);
    if (b.practice) {
      e.gather = 0.33;
      e.windCD = 0.376;
    }
    if (b.id === 'Steps' && !b.index) e.windCD = 0.138;
    if(e.delta&&!e.boss)e.windCD=e.ranged?.419+.073*index:.287+.19*index;
    if(hand)putInkRole(s,e,index,true);
    index++;
  }
  b.waiting = false;
  b.fitting = null;
  b.squad = null;
  b.clock = 0;
  b.attacker = 0;
  if(!hand)alignInk(s);
  if(b.id===doubleId)openDuet(s);
  if(b.id===lockCourt)initWatch(s);
  if (w.length > 1 || b.index > 0) voice(s, 'alarm', 0.313, 0.717);
}
export function engage(s, id, config = {}) {
  const p = s.p;
  const practice = id === 'Chapel',
    hard = id === 'Crypt' || id === 'Hollow' || !!config.key?.startsWith('encore');
  const ink = s.tide?.arc&&config.authored!==false&&freshInkWaves(config.key);
  const craft=s.tide?.arc&&config.authored!==false&&craftArmy(config.key);
  const waves = (ink || craft || config.waves || pick(s, squad[id])).map((w) => w.slice());
  if (!config.waves && id === 'Grove' && s.variant.woods === 1) waves[0].reverse();
  if (id === 'Furnace' && s.variant.smoke === 1) waves[1].reverse();
  const duel = !!bestiary[waves[0][0]].inlet || !!W.areas[id].boss || (config.key !== 'watch' && ['Hunt', 'Spire', 'Crown'].includes(id));
  const site = W.areas[id];
  clearAction(s);
  p.steps = maxSteps(s);
  p.reload = 0;
  p.guardCD = 0;
  p.dashCD = 0;
  p.blink = 0.43;
  if (has(s, 'shell') && !practice) p.shield = max(1, p.shield);
  s.enemies = [];
  s.shots = [];
  s.fields = [];
  const pos = W.nearestSafe(id, p, p.r + 0.017);
  Object.assign(p, pos);
  s.fight = {
    id,
    ...(config.key ? { key: config.key } : {}),
    practice,
    hard,
    duel,
    waves,
    index: 0,
    clock: 0,
    attacker: 0,
    waiting: false,
    left: 0,
    heat: 1.036,
    best: 0,
    hurt: 0,
    guards: 0,
    timer: 0,
    jet: 0,
    bells: [],
    special: site.delta ? (id==='DryHeart'?1.173:1.924) : 4.053,
    practiceOld: config.practiceOld || null,
    interval: 0,
  };
  if(id===driftId&&[turtleKey,'encore'+driftId].includes(config.key))s.fight.jawRules=1;
  if(id===rookRoom&&[rookKey,'encore'+rookRoom].includes(config.key))s.fight.rookRails=1;
  if(id==='Epicycle'&&[orreryKey,'encoreEpicycle'].includes(config.key))s.fight.orreryMooring=1;
  if([postRoom,'Judges','Crystal','DebtStall','Simmer','Aurora','Manyfaces','Bells','Landscape','Vitrify',rookRoom,'Bronchus',plateRoom,'LongWatch','Epicycle','Apron'].includes(id)&&['undertow'+id,'encore'+id].includes(config.key))s.fight.signatureVerbs=1;
  if(id==='Bells'&&config.key==='undertowBells'&&s.fight.signatureVerbs===1)s.fight.reedOpening=1;
  if(id==='Vitrify'&&['undertowVitrify','encoreVitrify'].includes(config.key)&&s.tide?.chronicle?.modern)s.fight.glazeRun=1;
  if(id===postRoom&&[postKey,'encore'+postRoom].includes(config.key))s.fight.postFlightRules=1;
  if(id===juryRoom&&[juryKey,'encore'+juryRoom].includes(config.key)){
    s.fight.juryLamps=1;
    if(s.tide?.chronicle?.modern)s.fight.juryMasks=1;
  }
  if(id==='Keelbone'&&config.key===keelKey&&config.authored!==false)s.fight.keelHaul=1;
  if(ink)startInk(s);
  if(id===swallowPairRoom&&config.key==='undertow'+id&&!practice)s.fight.swallowDuo=1;
  if(craft){s.fight.craftCast=true;beginShadeLamp(s);}
  if(s.tide?.arc&&config.key==='undertowLandscape')s.fight.brushFerry=true;
  if (!practice) s.stats.fights++;
  wave(s);
  s.seen[id] = true;
  if (practice) hint(s, '看到金光就弹反 · 成功两次或按交互离开', 4.582);
  if (duel) voice(s, id === 'Hunt' ? 'roar' : 'gong', 0.744, id === 'Spire' ? 1.339 : 0.772);
}
export function future(s, e) {
  const a = e.attack;
  return a ? patterns[a.id] : null;
}
export function telegraph(s, e, id) {
  if(s.fight.reedOpening!=null&&e.model==='Carillon'&&e.phase===1&&(id==='tuneFall'||id==='tuneHarp')){
    if(openingReedPlan(s,e,s.p,(e.cycle||0)+1))id='tuneSeat';
    else if(id==='tuneFall')id=dist(e,s.p)>5.166?'tuneChase':'tuneHarp';
  }
  const spec = patterns[id];
  const p = s.p,
    b = s.fight;
  if(id==='emptyShot'&&b.signatureVerbs&&s.id===plateRoom&&e.model==='Lampcutter'&&e.phase>=2){
    const wait=plateWait(s);
    if(wait>0&&wait<=1.72&&silverPlan(s,e,p,true)){
      e.next=id;e.windCD=Math.max(e.windCD,Math.min(wait+.02,.176));
      b.special=Math.max(b.special,wait+.58);return;
    }
  }
  if(id==='bubbles'&&b.signatureVerbs&&s.id==='Bronchus'&&e.model==='BrassWhale'&&e.phase>=2){
    const wait=washWait(s);
    if(wait>0&&wait<=2.18&&washPlan(s,e,p,true)){
      e.next=id;e.windCD=Math.max(e.windCD,Math.min(wait+.025,.211));
      b.special=Math.max(b.special,wait+.69);return;
    }
  }
  if(id==='flyingInk'&&s.id===traceRoom&&b.signatureVerbs&&e.model==='Shanshui'&&e.phase>=2&&pendingWetVerse(s)&&tracePlan(s,e,p)){
    e.next=id;e.windCD=Math.max(e.windCD,.176);b.special=Math.max(b.special,.517);return;
  }
  if(id==='sow'&&s.id===rootRoom&&b.signatureVerbs&&e.model==='Orchardist'&&e.phase>=2&&pendingGraftField(s)&&graftPlan(s,e,p)){
    e.next=id;e.windCD=Math.max(e.windCD,.164);b.special=Math.max(b.special,.504);return;
  }
  if(id==='mirrorCast'&&s.id===prismRoom&&b.signatureVerbs&&e.model==='MirrorMoth'&&e.phase>=2&&pendingPrism(s)&&prismPlan(s,e,p)){
    e.next=id;e.windCD=Math.max(e.windCD,.150);b.special=Math.max(b.special,.441);return;
  }
  if(id==='skyDust'&&b.signatureVerbs&&s.id==='Epicycle'&&e.model==='Orrery'&&e.phase>=2&&shutterPlan(s,e,p)){
    const wait=shutterWait(s,e);
    if(wait>0&&wait<=2.79){
      e.next=id;e.windCD=Math.max(e.windCD,Math.min(wait+.025,.161));
      b.special=Math.max(b.special,wait+.45);return;
    }
  }
  if (e.mirror && !e.next) {
    e.quote = e.script.length ? e.script[e.page % e.script.length] : null;
    e.page++;
    if (e.quote) word(s, e, '映 · ' + spec.name, 'violet', 3.441, 0.694);
  }
  // Let the paper settle before the point sets. The final red warning,
  // distance clipped by stone screens and the actual travel time stay put.
  const dip=s.spring&&s.id==='Landscape'&&e.model==='Shanshui'&&id==='brushDive'?.369:0;
  const wind = (spec.wind+dip) * (b.practice ? 1.43 : 1) * (s.assist ? 1.142 : 1) * (e.elite ? 0.925 : 1);
  e.ai = 'wind';
  e.cycle++;
  e.side = id === 'twinRight' || id === 'houndHook' || id === 'rake2' || id === 'sweep' || id === 'last' || id === 'back' ? -1 : 1;
  e.prev = id;
  e.route = [];
  e.think = 0;
  const base = spec.target ? W.nearestSafe(room(s), p, 0.234) : copy(e);
  e.attack = {
    id,
    stage: 'wind',
    left: wind,
    wind,
    winded: 0,
    a: e.a,
    origin: base,
    locked: false,
    cue: false,
    contact: false,
    red: !!spec.red,
    live: 0,
    trail: 0,
    reach: spec.reach,
    width: spec.width || 0,
    lock: spec.lock ?? (spec.red ? 0.336 : spec.type === 'line' ? 0.271 : spec.type === 'fan' ? 0.138 : 0.209),
    aim: copy(p),
    recovery: spec.recovery,
  };
  const houndVent=ventPlan(s,e,e.attack,lampPosts);
  if(houndVent){
    e.attack.ventGap=houndVent.gap;e.attack.ventOpen=houndVent.open;
    e.attack.recovery=Math.max(e.attack.recovery,1.04);
    lock(s,e,e.attack,spec);
  }
  if(b.rookRails&&e.model===rookBoss&&id==='turretMarch'){
    e.a=rookMarch(e,p);lock(s,e,e.attack,spec);
  }
  if (e.model === 'Moth' && s.tide?.voyage) {
    e.arcTime = 0;
    e.flank *= -1;
    e.attack.charged = !!e.charged;
    e.charged = false;
  }
  if(e.delta){prepPostFlight(s,e,e.attack);stageBossVerb(s,e,e.attack);launch(s,e,e.attack);}
  if (spec.type==='tableau'||id==='snip') announce(s,e,e.attack);
  e.next = null;
  b.attacker=max(b.attacker,e.boss?.077:e.delta&&!s.assist?(spec.type==='fan'?.341:.417):spec.type==='fan'?.416:.531);
  if(spec.red && s.tide?.arc)voice(s,'uncross',e.boss?.81:.679,1,e);
  else if (spec.red) voice(s, 'alarm', 0.447, e.boss ? 0.714 : 0.946, e);
  else if (spec.type === 'ward') voice(s, 'rise', 0.482, 0.817, e);
  else if (spec.type === 'line')
    voice(s, e.model === 'Hound' ? 'roar' : 'guard', 0.329, e.model === 'Hound' ? 1.286 : 0.711, e);
  else if (e.attack.verbBeat && e.model==='Carillon') voice(s,'stave',.37,.89,e);
  else if (e.attack.verbBeat && e.model===rookBoss) voice(s,'peg',.31,.91,e);
  else if (spec.type === 'fan') voice(s, e.fly ? 'plume' : 'glide', 0.251, e.boss ? 0.712 : 1.177, e);
  else if (spec.type === 'arc')
    voice(
      s,
      e.model === 'Hound' ? 'roar' : e.model === 'Bastion' ? 'plate' : 'air1',
      0.221,
      e.boss ? 0.697 : 0.832,
      e,
    );
}
function shotFan(s, e, a, n, amount, speed, power, back = false) {
  for (let j = 0; j < n; j++) {
    const dir = a + (j - (n - 1) * 0.5) * amount;
    const o = ahead(e, dir, e.r * 0.591);
    s.shots.push({
      ...o,
      id: ++s.serial,
      owner: e.id,
      ally: false,
      a: dir,
      speed,
      r: e.boss ? 0.287 : 0.236,
      t: 0,
      life: back ? 2.33 : 3.91,
      power: power + (e.elite ? 2 : 0),
      back,
      home: copy(e),
      feather: e.model === 'Crane',
    });
  }
  voice(s, 'launch', e.boss ? 0.619 : 0.461, e.model === 'Moth' ? 1.468 : 0.952, e);
}
function release(s, e, a, spec) {
  const p = s.p;
  a.stage = 'live';
  a.left = spec.release;
  a.live = 0;
  e.ai = 'swing';
  let pos = a.origin;
  if (spec.type === 'tableau') return premier(s,e,a);
  if(a.ventOpen){
    s.fight.ventSpent=true;
    voice(s,'roar',.61,.81,a.origin);
    effect(s,'smash',a.origin,.41,{tone:'gold',r:2.11});
    return;
  }
  if(releaseBossVerb(s,e,a)){
    if(a.id==='tuneSeat'){
      const seat=s.fight.strokes.find(z=>z.owner===e.id&&z.verbBeat===a.verbBeat&&z.verbThrown&&!z.cut);
      if(seat)voice(s,'stave',.467,.80,seat);
    }else voice(s,e.model==='YearLion'?'gong':e.model==='Lampcutter'?'hatch':e.model==='SnowBride'?'glide':e.model==='Brewer'||e.model==='BrassWhale'?'keel':e.model==='Carillon'?'stave':'peg',.467,.80,e);
    return;
  }
  if (spec.type === 'fan') {
    if(a.postFlight){
      a.postAbort=dist(e,a.postFlight.o)>.62;
      a.left=a.duration=a.postAbort?.037:postSeconds;
      if(!a.postAbort)voice(s,'glide',.51,.79,e);
      return;
    }

    if (spec.second) e.darts = spec.second;
    shotFan(s, e, a.a + (spec.second ? 0.036 : 0), spec.shots, spec.angle,
      spec.speed, spec.power + (a.charged ? 4 : 0), spec.back);
    ring(s, e, e.r + 0.822, 'fire');
  } else if (spec.type === 'ward') {
    let other = null;
    for (const target of s.enemies) {
      if (target === e || !target.hp || dist(target, e) > spec.reach) continue;
      if (!other || target.hp / target.maxHp < other.hp / other.maxHp) other = target;
    }
    if (other) {
      other.hp = min(other.maxHp, other.hp + spec.power);
      other.poise = other.maxPoise;
      effect(s, 'blink', e, 0.381, { to: copy(other), tone: 'violet', a: direction(e, other) });
      word(s, other, '续灯', 'violet', 2.037);
      ring(s, other, 1.68, 'violet');
    }
    ring(s, e, 2.541, 'violet');
    voice(s, 'pick', 0.438, 0.74, e);
  } else if (spec.type === 'burst') {
    effect(s, 'smash', pos, 0.514, { tone: 'red', r: spec.reach });
    ring(s, pos, spec.reach, 'red', 0.488);
    voice(s, 'boom', 0.741, e.boss ? 0.764 : 1.18, pos);
    if (dist(pos, p) < 7.334) reaction(s, 0, 0.189, direction(pos, p));
    if (spec.nova) shotFan(s, e, a.a, spec.nova, TAU / spec.nova, 6.391, 10);
    if (spec.ember) {
      for (const da of [-1.62, 0, 1.62, PI]) {
        hazard(s, ahead(e, da + a.a, 4.617), 'meteor', 1.311, 1.677, { delay: 0.917, hostile: true });
      }
    }
    if (spec.meteor) {
      for (let k = -1; k <= 1; k += 2)
        hazard(s, ahead(pos, direction(e, pos) + k * PI * 0.5, spec.reach + 0.641), 'meteor', 1.677, 1.048, {
          delay: 0.793,
          hostile: true,
        });
    }
  } else if (spec.type === 'line') {
    voice(s, 'dash', 0.727, e.boss ? 0.711 : 0.961, e);
    effect(s, 'wake', e, 0.296, { tone: 'red', a: a.a, r: e.r + 0.51 });
  } else if (spec.cable) {
    snag(s, e, a);
  } else if (spec.type === 'arc') {
    if (a.id === 'floodgate') {
      voice(s, 'boom', 0.79, 0.681, e);
      effect(s, 'smash', ahead(e, e.a, 2.5), 0.471, { r: 2.91, tone: 'red' });
      reaction(s, 0.039, 0.264, e.a);
    }
    effect(s, 'cut', e, 0.263, {
      tone: 'fire',
      a: a.a,
      side: e.side,
      r: spec.reach,
      spread: spec.spread,
      height: e.boss ? 1.328 : 0.97,
      enemy: true,
      heavy: !!e.boss,
    });
    voice(s, 'air2', 0.565, e.boss ? 0.735 : 0.913, e);
  }
}
function lock(s, e, a, spec) {
  a.locked = true;
  a.a = e.a;
  a.origin = spec.target ? W.nearestSafe(room(s), s.p, 0.154) : copy(e);
  if (spec.cable) a.aim = copy(s.p);
  if (spec.type === 'line') {
    // Clip a charge to the actual collision path, so a pier cannot turn the charge sideways.
    const v = { ...e, ...copy(e) };
    let reach = 0;
    for (let j = 0.08; j < spec.reach + 0.079; j += 0.08) {
      const q = ahead(v, a.a, min(spec.reach, j));
      if (!(v.courtInner?W.combatClear(room(s),v,q):W.clear(q,e.r,room(s))))break;
      reach = min(spec.reach, j);
    }
    a.reach = reach;
    if(e.delta)clipCharge(s,a);
    if (s.tide?.voyage) a.duration = max(0.075, spec.release * a.reach / spec.reach);
  }
}
export function warningStep(s, e, dt) {
  const a = e.attack,
    spec = patterns[a.id],
    p = s.p;
  a.left = max(0, a.left - dt);
  if (a.stage === 'wind') {
    a.winded += dt;
    windSound(s, e, a, spec);
    if (a.bounce && !a.locked) lock(s, e, a, spec);
    if (!a.locked) {
      e.a = turn(e.a, direction(e, p), dt * e.turn * (e.boss ? 0.957 : 1.121));
      a.a = e.a;
      if (spec.target) a.origin = copy(p);
      if (spec.cable) a.aim = copy(p);
      if (a.left <= a.lock) lock(s, e, a, spec);
    }
    if (spec.type === 'tableau') {
      rehearsing(s,e,a);
      if(e.attack!==a || e.transform)return;
    }
    if (!spec.red) {
      if (spec.type === 'arc') {
        const close = spec.cable ? hooked(s, e, a) :
          inArc(a.origin, a.a, spec.reach, spec.spread, p, p.r * 0.891) && onScreenLine(s, a.origin, p);
        signal(s, a, e, close ? a.left : Infinity, 0.521, e.elite ? 0.913 : 1.055);
      }
      if (spec.type === 'line' && a.locked) {
        const flight = eta(a.origin, p, a.a, spec.width + p.r * 0.891, a.reach / (a.duration || spec.release), a.reach);
        signal(s, a, e, a.left + flight, 0.521, 0.957);
      }
    }
    if (a.left) return;
    release(s, e, a, spec);
    if (e.attack !== a) return;
  }
  if (a.stage === 'live') {
    const old = a.live, duration = a.duration || spec.release;
    a.live = min(duration, a.live + dt);
    const n = a.live / duration;
    let postSweep=null;
    if(a.postFlight&&!a.postAbort){
      if(dist(e,postAt(a.postFlight,old/duration))>.73||!(postSweep=flyPost(e,a,n,old/duration))){
        a.postAbort=true;a.live=duration;
      }
    }
    if (spec.type === 'line') {
      const goal = ahead(a.origin, a.a, a.reach * n);
      if (e.courtInner?W.combatClear(room(s),e,goal):W.clear(goal,e.r,room(s))) {
        const planted=dist(e,goal);
        e.x = goal.x;
        e.y = goal.y;
        e.walk += planted;
      }
      if(a.sharkWake!=null)sampleSharkWake(s,e,a);
      if (a.live >= a.trail) {
        effect(s, 'dust', e, 0.281, { tone: 'fire', a: e.a });
        a.trail = a.live + 0.038;
      }
      if (e.model === 'Hound') e.z = 0.422 * sin(PI * n);
      if (e.model === 'Moth') e.z = 1.264 - 0.767 * sin(PI * n);
      if (e.model === 'Crane') e.z = 0.811 + sin(PI * n) * 0.535;
    } else if (spec.type === 'arc' && spec.slide) {
      const l = (spec.slide * (a.live - old)) / spec.release;
      slide(e, a.a, l, room(s));
    }
    a.cue = false;
    if(spec.type==='tableau'){
      meet(s,e,a,spec);
      if(e.attack!==a)return;
    }else if (!a.contact && p.hp > 0) {
      if (spec.type === 'line' && !a.red) {
        const flight = eta(e, p, a.a, spec.width + p.r * 0.891, a.reach / (a.duration || spec.release), (1 - n) * a.reach);
        signal(s, a, e, flight, 0.521, 0.957);
      }
      let contact = false;
      const pad = p.r * 0.891;
      if(postSweep)contact=W.lineDist(p,postSweep.q,postSweep.p)<=e.r+.157+pad&&onScreenLine(s,postSweep.p,p,.16);
      if (spec.type === 'line') contact = dist(e, p) <= spec.width + pad;
      if (spec.type === 'arc')
        contact = spec.cable ? hooked(s, e, a) : inArc(a.origin, a.a, spec.reach, spec.spread, p, pad) && onScreenLine(s, a.origin, p);
      if (spec.type === 'burst'&&!a.verbBeat) contact = a.ventOpen?
        ventHits(a,p,duration,pad*.67)&&onScreenLine(s,a.origin,p,.13):
        dist(a.origin, p) < spec.reach + pad * 0.67;
      if (contact) {
        a.contact = true;
        a.cue = false;
        const result = strikePlayer(s, {
          dir: direction(spec.type === 'burst' ? a.origin : e, p),
          nearStrike: spec.type==='arc'||spec.type==='line',
          power: spec.power + (e.elite ? 2 : 0) + (a.charged ? 5 : 0),
          source: e,
          red: !!spec.red,
        });
        if (e.attack !== a) return;
        if (spec.cable && result === 'hurt') {
          const pull = min(4.81, dist(p, e) - 1.467);
          p.kx = -cos(a.a) * pull * 10.331;
          p.ky = -sin(a.a) * pull * 10.331;
          effect(s, 'blink', p, 0.196, { to: copy(e), tone: 'gold', a: a.a + PI });
        }
      }
    }
    if (a.live >= duration) {
      if (spec.type === 'line' && e.delta) landing(s,e,a);
      if (spec.type === 'line' && s.tide?.voyage && collision(s, e, a, spec, telegraph)) return;
      a.cue = false;
      a.stage = 'recover';
      a.left = a.recovery;
      if(a.postFlight&&!a.postAbort){effect(s,'dust',e,.303,{tone:'gold',a:e.a,r:.77});voice(s,'peg',.342,.81,e);}
      e.ai = 'recover';
      e.z = bestiary[e.model].fly ? 1.31 : 0;
    }
    return;
  }
  if (a.stage === 'recover') {
    const rate = dt * (e.delta ? max(8.771,e.turn) : e.turn) * 0.713;
    e.a = turn(e.a, direction(e, p), a.id==='bough'?rate*sweepTurn(s,e):rate);
    if (a.left <= 0) {
      e.attack = null;
      e.windCD = 0.163;
      e.ai = 'approach';
      if (e.model === 'Snail') connectLamp(s, e);
      if (spec.next) {
        e.next = spec.next;
        e.windCD = 0;
      }
    }
  }
}

function choosePattern(s, e, d) {
  const b = s.fight;
  if (b.practice) return 'slash';
  if (e.next) return e.next;
  if(e.delta)return call(e,d);
  const side=repertory(e,d);
  if(side)return side;
  if (s.tide?.voyage || ['Hauler', 'Snail', 'Twins'].includes(e.model)) {
    const next = riverPattern(e, d);
    if (next) return next;
  }
  const index = e.cycle;
  const broken = dist(e, s.p) > 0 && !onScreenLine(s, e, s.p, 0.14);
  switch (e.model) {
    case 'Glass':
      return e.script?.length ? replayMove[e.script[e.page % e.script.length]] : d > 3.36 ? 'pierce' : 'slash';
    case 'Shade':
      if (d > 3.26) return 'pierce';
      return index % 3 === 1 ? 'back' : 'slash';
    case 'Bastion':
      return d > 3.437 || index % 3 === 2 ? 'roll' : 'bash';
    case 'Beetle':
      return d < 2.758 && index % 2 !== 1 ? 'blast' : 'skitter';
    case 'Moth':
      return index % 3 === 1 ? 'needle' : 'pollen';
    case 'Cantor':
      if (index % 2 === 0 && s.enemies.some((o) => o !== e && o.hp > 0 && o.hp < o.maxHp && dist(o, e) < 8))
        return 'hymn';
      return d > 5.52 || index % 2 === 0 || broken ? 'hex' : 'chime';
    case 'Hound':
      if (index % 4 === 3 && d < 6.11) return 'howl';
      if (d > 4.24) return e.hp < e.maxHp * 0.691 && index % 2 === 1 ? 'lunge' : 'maul';
      return index % 2 === 1 ? 'rake' : 'bite';
    case 'Crane':
      if (index % 4 === 2 || broken) return 'sky';
      if (d < 3.715) return index % 2 === 0 ? 'gust' : 'quills';
      if (index % 3 === 1) return e.hp < e.maxHp * 0.671 ? 'double' : 'talon';
      return index % 4 === 0 ? 'feathers' : 'quills';
    case 'Warden':
      if (broken) return 'bell';
      if (index % 6 === 3) return e.phase >= 2 ? 'comets' : 'rain';
      if (e.phase >= 2 && d > 4.16) return index % 3 === 1 ? 'comets' : 'exile';
      if (d > 4.35) return index % 3 === 1 ? 'bell' : 'harvest';
      if (e.prev === 'sweep' || e.prev === 'last') return 'sundial';
      return e.phase >= 2 && index % 4 === 1 ? 'moon' : 'reign';
  }
}
function chase(s, e, d, dt) {
  const b = s.fight,
    p = s.p,
    site = room(s),
    goal = direction(e, p);
  const r = e.r + 0.027;
  const caster = e.ranged || ['Cantor', 'Moth', 'Crane'].includes(e.model);
  const want =
    e.model === 'Crane'
      ? 6.731
      : caster
        ? 6.828
        : e.model === 'Hound'
          ? 2.816
          : b.practice
            ? 1.931
            : e.boss
              ? 3.261
              : e.armor
                ? 2.35
                : 1.999;
  let speed = e.speed,
    a = goal;
  const blocked = !W.lineFree(site, e, p, r - 0.046);
  if (blocked) {
    e.think -= dt;
    if (e.think <= 0) {
      e.route = W.pathAround(site, e, p);
      e.think = 0.286;
    }
    while (e.route.length > 1 && dist(e, e.route[0]) < 0.339) e.route.shift();
    if (e.route.length) a = direction(e, e.route[0]);
  } else if (d < want - 0.69) {
    if (caster) {
      a = goal + e.flank * 2.636;
      speed *= 0.644;
    } else {
      speed *= 0.254;
      a = goal + PI;
    }
  } else if (d <= want + 0.459) {
    speed *= caster ? 0.716 : b.practice ? 0 : 0.522;
    a = goal + e.flank * PI * 0.5;
  } else if (!e.boss && !b.practice && d > 3.1 && d < 6.8 && s.enemies.length > 1) {
    a = goal + e.flank * 0.284;
  }
  if (e.next) speed *= 0.159;
  if (speed > 0) {
    e.speedNow = slide(e, a, speed * dt, site, true) / dt;
    if (e.speedNow < 0.5 && e.trail <= 0) {
      e.flank *= -1;
      e.trail = 0.478;
      e.think = 0;
    }
  }
}
function meander(s, e) {
  const o = W.areas[s.id],
    p = s.p;
  let best = null,
    value = -1;
  for (let j = 0; j < 16; j++) {
    const q = ahead(o, (TAU * j) / 16, 7.027);
    if (!W.clear(q, e.r + 0.27, s.id)) continue;
    const d = dist(q, p),
      score = 14 - abs(10.8 - d) + 0.421 * dist(q, e) - (W.lineFree(s.id, p, q, 0.481) ? 0 : 11);
    if (score > value) {
      value = score;
      best = q;
    }
  }
  return best || copy(o);
}
function retreat(s, e, duration, move = true) {
  e.depart = copy(e);
  e.land = move ? meander(s, e) : copy(e);
  e.leap = duration;
  e.phaseTime = duration;
  effect(s, 'spawn', e.land, duration, { tone: 'gold', r: e.r + 1.38 });
}
function gust(s, e, width, count) {
  const p = s.p,
    o = W.areas[s.id],
    a = direction(e, p) + 0.176 * e.flank;
  for (let j = 0; j < count; j++) {
    const t = a + (j * PI) / count,
      start = ahead(p, t, 19),
      end = ahead(p, t + PI, 19);
    const delay = 0.956 + j * 0.254;
    hazard(s, start, 'wire', width, delay + 0.207, { delay, hostile: true, speed: 0, to: end });
  }
}
function toll(s, e) {
  const b = s.fight;
  if (e.dial && e.dial.t < e.dial.life) {
    e.a = e.dial.a;
    return;
  }
  if (e.dial && --e.chimes === 0) {
    e.dial = null;
    e.ai = 'recover';
    e.windCD = 0.806;
    e.next = null;
    b.special = 3.489;
    return;
  }
  const ordinal = 4 - e.chimes,
    red = ordinal === 2;
  const delay = ordinal === 1 ? 1.182 : ordinal === 2 ? 0.973 : 0.872;
  const origin = local('Crown');
  const angle = -PI * 0.5 - (b.dial ?? 0);
  e.dial = hazard(s, origin, 'dial', red ? 1.551 : 1.171, delay + 0.268, {
    delay,
    ordinal,
    owner: e.id,
    a: angle,
    to: ahead(origin, angle, 17.24),
    range: 17.24,
    red,
    hostile: true,
  });
  e.ai = 'ringing';
  e.a = angle;
  voice(s, 'guard', 0.417, red ? 0.671 : 0.872, e);
}
function transform(s, e) {
  const third = e.model === 'Warden' && e.phase === 2;
  e.transform = false;
  e.phase = third ? 3 : 2;
  e.attack = null;
  e.next = null;
  e.stagger = 0;
  e.stun = 0;
  e.poise = e.maxPoise;
  e.cycle = 0;
  e.ai = 'eclipse';
  e.z = 0;
  e.kx = 0;
  e.ky = 0;
  e.air = 0;
  s.shots = [];
  s.fields = [];
  const b = s.fight;
  s.p.steps = maxSteps(s);
  b.special = 3.174;
  if (e.delta) return dissolve(s,e);
  if (e.inlet) return secondAct(s,e);
  if (third) {
    b.bells = [];
    e.chimes = 3;
    e.dial = null;
    e.depart = copy(e);
    e.land = local('Crown');
    e.leap = e.phaseTime = 1.148;
    e.poise = e.maxPoise;
    e.z = 0;
    e.lastLeap = true;
    b.special = 6.338;
    s.formShift = 1.323;
    voice(s, 'gong', 0.864, 0.637, e);
    effect(s, 'spawn', e.land, 1.126, { tone: 'gold', r: 2.511 });
    hint(s, '分针会追着你。闪金时弹反，烧红时冲出火流。', 5.239);
  } else if (e.model === 'Warden') {
    retreat(s, e, 1.904, false);
    s.formShift = 1.931;
    voice(s, 'gong', 1.064, 0.776, e);
    for (const k of [-1, 1]) {
      const seal = addBell(s, local(s.id, [k * 6.602, k * 3.531]), '缚魂钟');
      seal.charge = k > 0 ? 3.72 : 1.353;
    }
    hint(s, '击破两口缚魂钟，或弹回它们的金色音波。', 5.635);
  } else if (e.model === 'Hound' && s.tide?.voyage) {
    darken(s, e);
  } else if (e.model === 'Hound') {
    retreat(s, e, 1.298);
    voice(s, 'roar', 0.879, 0.723, e);
    const lantern = addBell(s, W.lerp(e.land, s.p, 0.482), '食灯台');
    lantern.charge = 2.124;
    hint(s, '灯台在保护它。引它冲撞、重击灯台或弹回音波。', 4.98);
  } else {
    retreat(s, e, 1.226);
    voice(s, 'launch', 0.913, 0.722, e);
    gust(s, e, 0.716, 3);
    hint(s, '绯羽劈开了风 · 冲出赤色风痕，再追上它。', 3.817);
  }
  effect(s, 'smash', e, 0.798, { r: 4.922, tone: 'gold' });
  ring(s, e, 7.711, 'gold', 1.29);
  reaction(s, 0.099, 0.478, direction(s.p, e), 0.197);
}
function arena(s, e, dt) {
  const b = s.fight;
  b.special -= dt;
  if (b.special > 0 || e.stagger || e.chimes || e.phaseTime || b.waiting) return;
  switch (e.model) {
    case 'Hound':
      if (e.phase === 2 && e.hp < 0.333 * e.maxHp && !e.lastLeap && !e.attack) {
        e.lastLeap = true;
        retreat(s, e, 0.718);
        e.next = 'lunge';
        voice(s, 'roar', 0.683, 0.811, e);
      } else {
        const c = copy(s.p);
        hazard(s, c, 'meteor', 1.944, 1.394, { delay: 1.034, hostile: true });
        b.special = e.phase === 2 ? 4.69 : 6.715;
      }
      break;
    case 'Crane':
      gust(s, e, e.phase === 2 ? 0.669 : 0.619, e.phase === 1 ? 1 : 2);
      b.special = e.phase === 2 ? 4.883 : 6.528;
      break;
    case 'Warden':
      if (e.phase === 1) {
        const pos = local(b.id, [e.flank * 5.83, -2.941]);
        ringFront(s, pos, 18.71, 0.872, false, 6.788);
        e.flank *= -1;
      } else if (e.phase === 3) {
        gust(s, e, 0.589, 2);
        voice(s, 'bell', 0.673, 0.716, e);
      } else if (!bells(s).length) {
        ringFront(s, local(b.id), 16.5, 1.024, true, 6.918);
      }
      b.special = e.phase === 3 ? 4.479 : e.phase === 2 ? 4.991 : 5.594;
      break;
  }
}
function brain(s, e, dt) {
  const gripping=s.fight.pressTrial===1&&stepPressGrip(s,e,dt,strikePlayer);
  if (!e.hp) {
    e.fallen = max(0, e.fallen - dt);
    return;
  }
  if (e.transform) {
    transform(s, e);
    return;
  }
  e.age += dt;
  e.speedNow = 0;
  const p = s.p,
    b = s.fight;
  for (const k of [
    'gather',
    'windCD',
    'flash',
    'recoil',
    'stun',
    'poiseCD',
    'blockWord',
    'air',
    'trail',
    'scorched',
  ])
    e[k] = max(0, e[k] - dt);
  if(gripping)return;
  if (e.model==='Hart' || e.pools?.length) echoes(s,e,dt);
  if (e.boss && !s.tide?.voyage) arena(s, e, dt);
  if (e.phaseTime > 0) {
    e.phaseTime = max(0, e.phaseTime - dt);
    const u = 1 - e.phaseTime / e.leap;
    const bite = e.model === 'Hound' && s.tide?.voyage;
    if (bite) devour(s, e, u, dt);
    else if (dist(e.depart, e.land) > 0.461) {
      Object.assign(e, W.lerp(e.depart, e.land, clamp((u - 0.093) / 0.811)));
      e.z = sin(u * PI) * (e.model === 'Crane' ? 3.662 : 2.132) + (bestiary[e.model].fly ? 1.311 : 0);
    }
    if (!bite) e.a = turn(e.a, direction(e, p), dt * e.turn);
    if (!e.phaseTime) {
      e.next = e.delta ? null : e.next || (e.model === 'Warden' ? 'comets' : e.model === 'Crane' ? 'double' : 'maul');
      e.windCD = 0;
      e.ai = 'approach';
      e.z = bestiary[e.model].fly ? 1.31 : 0;
      if (e.model === 'Hound') effect(s, 'smash', e, 0.473, { r: 2.149, tone: 'fire' });
    }
    return;
  }
  if (e.chimes) {
    e.z = 0;
    e.kx = e.ky = 0;
    Object.assign(e, local('Crown'));
    toll(s, e);
    return;
  }
  if(!e.attack||e.attack.stage!=='live'){
    const grounded=(e.paperGrounded||0)>b.timer;
    if(!grounded&&e.paperPressed){
      e.paperPressed=false;e.stun=max(e.stun,.353);e.windCD=max(e.windCD,.433);
      effect(s,'smash',e,.246,{tone:'gold',r:.797});
    }
    const rise=e.foldIn&&e.gather?1-e.gather/e.foldIn:1;
    e.z=(bestiary[e.model].fly?(grounded?.105:1.236+.162*sin(e.age*4.16))*rise:0)+
      (e.air>0&&!grounded?1.176*sin(PI*e.air/.681):0);
  }
  pushback(s, e, dt);
  if (e.stagger > 0) {
    e.stagger = max(0, e.stagger - dt);
    if (!e.stagger) {
      e.poise = e.maxPoise;
      e.ai = 'recover';
      e.windCD = 0.171;
    }
    return;
  }
  if (!e.poiseCD) e.poise = min(e.maxPoise, e.poise + dt * 7.258);
  if (e.gather || e.stun || e.air) return;
  if(e.delta && moveActor(s,e,dt))return;
  if (s.tide?.voyage && (orbit(s,e,dt) || riverBrain(s, e, dt, shotFan))) return;
  if (e.attack) {
    warningStep(s, e, dt);
    return;
  }
  if(e.model==='Forktail'&&swallowFeint(s,e,dt))return;
  // While the surveyed berth is burning, Orrery steadies itself at the
  // instrument. No body pursuit or ordinary attack during that readable beat.
  if(heldMooring(s,e)){e.ai='recover';e.a=turn(e.a,direction(e,p),dt*e.turn*.74);return;}
  if (e.model === 'Crane' && !e.next && e.age - e.relay > 5.721 && dist(e, p) < 3.487) {
    e.relay = e.age;
    e.flank *= -1;
    retreat(s, e, 0.742);
    e.next = 'feathers';
    return;
  }
  e.a = turn(e.a, direction(e, p), dt * e.turn);
  const diff = abs(wrap(e.a - direction(e, p))),
    d = dist(e, p);
  if(b.craftCast&&(e.model==='MountBinder'||e.model==='ShadeTailor'))e.loneCraft=!s.enemies.some(q=>q!==e&&q.hp>0);
  const key = choosePattern(s, e, d),
    spec = patterns[key];
  const sight =
    spec.target || spec.type === 'ward' || spec.type==='tableau' && spec.red || onScreenLine(s, e, p, e.model === 'Hound' ? 0.627 : 0.166);
  let reach =
    spec.type === 'burst' && !spec.target
      ? spec.reach
      : spec.type === 'arc'
        ? spec.reach - 0.307
        : spec.type === 'line'
          ? spec.reach - 0.367
          : spec.target
            ? 14
            : spec.reach;
  if(spec.type==='tableau')reach=spec.reach;
  if (b.practice) reach = 2.571;
  if (b.lesson?.part < 3) {
    chase(s, e, d, dt);
    return;
  }
  if (b.id === 'Steps' && !b.index) reach = min(reach, 3.235);
  const can = b.attacker <= 0 || e.boss || e.next;
  if (e.windCD <= 0 && can && diff < 0.419 && sight && (d <= reach || e.next)) {
    telegraph(s, e, key);
  } else {
    e.ai = 'approach';
    chase(s, e, d, dt);
    if (e.next && d > reach + 2.176 && !sight) e.next = null;
  }
}
function separate(s) {
  const p = s.p,
    id = room(s),
    all = s.enemies.filter((e) => e.hp > 0 && !e.gather && e.targetable!==false);
  for (let j = 0; j < all.length; j++) {
    const e = all[j];
    if (e.attack?.stage === 'live' && patterns[e.attack.id].type === 'line') continue;
    for (let k = j + 1; k < all.length; k++) {
      const other = all[k];
      const d = e.r + other.r + 0.19 - dist(e, other);
      if (d > 0) {
        const a = direction(e, other);
        if (!e.attack && !e.chimes) slide(e, a + PI, d * 0.366, id);
        if (!other.attack) slide(other, a, d * 0.366, id);
      }
    }
    if (p.dodge || p.swing?.key === 'flurry') continue;
    const d = e.r + p.r + W.bodySpacing - dist(e, p);
    if (d > 0) {
      const a = direction(e, p);
      const force = e.attack || e.boss ? W.bossPushShare : p.swing ? 0.231 : 0.532;
      slide(p, a, d * force, id);
      if (!e.attack) slide(e, a + PI, d * (1 - force), id);
    }
  }
}
// Kept outside foesStep so explicit lock settlement sees the old corpses
// and old live cohort first. Reserve bodies can never inherit a stale lock.
export function admitInk(s){
  const b=s.fight;
  for(let i=0;i<2;i++){
    const role=inkAdmission(s);
    if(role==null)return;
    const model=inkPlan(b.key).rows[role][0],q=inkSlot(s,role,bestiary[model].r,false);
    if(!q)return;
    putInkRole(s,spawn(s,model,q,.61,false,role),role,false);
  }
}
function keelCrew(s){
 const b=s.fight;
 let job=haulWitness(s);
 if(!job){
  const plan=haulPlan(s);
  if(!plan){
   // Give crew only a short approach beat. They still pursue and can be
   // attacked; if a brace falls or no lane fits, ordinary combat resumes.
   if(b.keelHaul===1&&b.index===1&&b.clock<=2.31&&stillKeel(s)&&
      s.enemies.filter(e=>e.hp&&e.model==='CaseCrab').length===2)
      b.attacker=max(b.attacker,.063);
   return null;
  }
  const {otter,a}=plan;
  otter.a=a;telegraph(s,otter,keelMove);
  lock(s,otter,otter.attack,patterns[keelMove]);
  if(otter.attack.reach<dist(otter,s.p)-.1){otter.attack=null;return null;}
  b.keelHaul=2;otter.attack.keel=true;
  voice(s,'hatch',.53,.727,otter);
  job=plan;
 }
 const {otter,braces}=job;
 if(otter.attack.stage!=='wind')return null;
 // Hitting one brace out of its stance early folds the attack; once the
 // runner lets go, the locked direction and charge are ordinary gameplay.
 if(otter.attack.left>.235&&(braces.length!==2||braces.some(e=>e.stun>.08||e.stagger||e.air))){
  dropKeel(job);
  voice(s,'peg',.42,.71,otter);
  return null;
 }
 b.attacker=max(b.attacker,otter.attack.left+.44);
 for(const e of braces)e.a=direction(e,otter);
 return braces.map(e=>e.id);
}
export function foesStep(s, dt, view) {
  const b = s.fight;
  if (!b) return;
  if(measuring(b)&&measureStep(s,s.enemies.find(e=>e.model===foldBoss),dt))return;
  b.timer += dt;
  b.attacker = max(0, b.attacker - dt);
  b.clock += dt;
  if (b.id === 'Crown') {
    const master = s.enemies[0];
    const rate = master?.phase === 2 ? (bells(s).length ? 0.521 : -0.574) : -0.169;
    if (!master?.dial) b.dial = (b.dial ?? -0.756) + rate * dt;
  }
  const jets = W.areas[b.id].jets;
  if (jets && !b.waiting) {
    b.heat -= dt;
    if (b.heat <= 0) {
      const [x, y, r] = jets[(b.jet++ + (s.variant.smoke ? 1 : 0)) % jets.length];
      hazard(s, local(b.id, [x, y]), 'jet', r, 2.08, { delay: 1.019, hostile: true });
      b.heat = b.id === 'Spire' ? 3.141 : 2.303;
    }
  }
  const support=keelCrew(s)||squadStep(s)||craftWatch(s),loaded=support?null:scaleStep(s,dt);
  const dragged=shadePullStep(s),caller=support||loaded||dragged,fan=stepFan(s)||stepBank(s,dt,view);
  duetClock(s,view);
  lockClock(s,view);
  bellBeforeBrain(s);
  litShadow(s);
  for(const e of s.enemies){
    if(e.hp>0)primeDriftJaw(s,e);
    if(e.model===huntBoss&&reedHuntStep(s,e,dt))continue;
    if(e.model===exchangeBoss&&exchangeStep(s,e))continue;
    if(e.id!==caller&&!(Array.isArray(caller)&&caller.includes(e.id))&&!fan?.includes(e.id))brain(s,e,dt);
    else {e.flash=max(0,e.flash-dt);e.recoil=max(0,e.recoil-dt);e.speedNow=(e.paperRole===0&&s.fight.squad?.run||loaded?.includes(e.id)||dragged===e.id)?e.speedNow:0;}
  }
  if(W.areas[b.id]?.delta)ruleStep(s,dt);
  separate(s);
  meetFoes(s,view);
  s.enemies = s.enemies.filter((e) => e.hp || e.fallen > 0);
  if (b.practice) return;
  if (!b.waiting && !inkPending(s) && s.enemies.every((e) => !e.hp)) {
    clearBank(s);
    b.waiting = true;
    b.left = b.duel ? 1.127 : 0.898;
    s.shots = s.shots.filter((q) => q.ally);
    s.fields = s.fields.filter((q) => !q.hostile);
  }
  if (b.waiting) {
    b.left -= dt;
    if (b.left <= 0) {
      b.index++;
      if (b.index >= b.waves.length) return 'won';
      wave(s);
      if (b.id === 'Mirror' && b.index === 1) return 'reflection';
    }
  }
}
