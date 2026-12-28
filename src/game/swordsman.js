import {graftCuttable,rootRoom} from './ebb/grafted-bud.js';
import {scrollStep} from './ebb/spring-scroll-space.js';
import {materialFor,keepTell} from './strike-read.js';
import {leaveLure} from './ebb/reed-hunt.js';
import {armFit} from './ebb/fitplay.js';
import {inkStride} from './ebb/ink-run.js';
import {cutSluice} from './ebb/ink-outlet.js';
import {cutInkSwing} from './ebb/squad.js';
import {brushMove,canLoadInk} from './ebb/ink-borrow.js';
import {closeSlip,slipChance} from './ebb/spring-slip.js';
import {passKeeper} from './ebb/spring-pruner-opening.js';
import {cutBankSwing,borrowBank} from './ebb/bank-cues.js';
import {driftCut} from './ebb/drift.js';
import {cutReceipt,settleReceipt,defensiveReceipt} from './ebb/foil.js';
import {pairCut} from './ebb/pair.js';
import {hitCounterweight} from './ebb/lock-watch.js';
import {thawKnot} from './ebb/ice-relay.js';
import {bellSwing,recordBellBorrow} from './ebb/seventh-score.js';
import {cutLionRope} from './ebb/lion-rope.js';
import {cutGoods} from './ebb/market-haul.js';
import {tripApronBrake} from './ebb/apron-brake.js';
import {liftShadow} from './ebb/theater-shadow.js';
import {crossingKind} from './ebb/bank-layout.js';
import {carriedMove} from './lock-memory.js';
import { smear } from './tide/encore.js';
import {commitHeld,edgeFocus} from './tide/tempo-rules.js';
import { answer, orbit } from './tide/undertow.js';
import * as W from './land.js';
import { inputMode, selectMark, bearing, followMark, remember, stepRoom, closingStep } from './intent.js';
import { noteContact } from './training.js';
import { moves, forms, variations, replayMove,chargeReady } from './catalog.js';
import {
  has,
  borrowed,
  artCost, artLock, artRest, artOpening, shadowSpan,
  maxSteps,
  echoOf,
  meter,
  voice,
  effect,
  hint,
  word,
  ring,
  shards,
  reaction,
  phrase,
  heal,
  slide,
  pushback,
  inSwing,
  onScreenLine,
  closestFoe,
  energy,
  hazard,
  scrape,
  shatter,
  impact,
  guardWindow,
  delayedCut,
  room,
  bells,
  hitBell,
  tollAnswer,
} from './contact.js';
const { dist, ahead, copy, abs, min, max, PI, TAU, cos, sin, atan2, direction, clamp, turn, wrap } = W;

const timers = [
  'attention',
  'stun',
  'hurt',
  'blink',
  'guard',
  'guardCD',
  'guardTail',
  'counter',
  'parryGlow',
  'parryHeal',
  'join',
  'chain',
  'dashCD',
  'pursuit',
  'lag',
  'airFollow',
  'evade',
  'boost',
  'clone',
  'twin',
  'echoCD',
  'artCD',
  'healCD',
  'lock',
  'phraseT',
  'remedy',
];
const isMoving = (i) => Math.hypot(i.x, i.y) > 0.071;
const steering = (p, i) => (isMoving(i) ? atan2(i.y, i.x) : (i.aim ?? p.a));
const pointer = (p, i) => i.aim ?? steering(p, i);
const directed = (i) => i.aim != null || isMoving(i);
// Locomotion has a bounded yaw. An explicitly directed stroke owns its
// initial heading, then sets its edge before it hits (see intent.js).
const orient = (p, dir, dt) => {
  const next = turn(p.a, dir, dt * (abs(wrap(dir - p.a)) > 1 ? 32.7 : 22.85));
  p.keep = abs(wrap(dir - next)) > 0.001 ? dir : null;
  return next;
};
const tickTimers = (p, dt) => {
  for (const key of timers) p[key] = max(0, p[key] - dt);
  if (!p.attention) p.who = 0;
  if (!p.pursuit) p.crossed = 0;
};

export const turnToThree = (a) => PI * 0.5 - a;

function rays(s, p) {
  for (let n = -3; n <= 3; n++) {
    const a = p.a + n * 0.337;
    s.shots.push({
      ...ahead(p, a, 0.75),
      id: ++s.serial,
      ally: true,
      r: 0.29,
      a,
      speed: 12.84,
      owner: 0,
      life: 1.494,
      back: true,
      t: 0,
      home: copy(p),
      power: 18,
      touched: [],
      feather: true,
    });
  }
  delayedCut(s, 'feather', p, p.a, 4.44, PI, 34, 0.963);
  voice(s, 'launch', 0.838, 1.263);
  effect(s, 'feathers', p, 0.833, { a: p.a, r: 5.7, tone: 'gold' });
  scrape(s, p, 5.111, true);
}
function start(s, key, i, specific = null, a = null, slip = null) {
  closeSlip(s);
  const p = s.p,
    d = moves[key];
  const face = a ?? pointer(p, i);
  const mode = key === 'return' || a !== null ? 'free' : inputMode(i);
  const requested = mode !== 'free';
  const range = key === 'flurry' ? 8.216 : d.reach + d.slide;
  const over = requested ? i.over || 0 : 0;
  const target =
    specific?.hp && onScreenLine(s, p, specific)
      ? specific
      : selectMark(s, face, range, mode, {
          move: d,
          broken: key === 'execute' && !p.counter,
          over,
          foes: key === 'flurry',
          crossed: p.pursuit ? p.crossed : 0,
        });
  const spin = key === 'wheel' && has(s, 'whirl');
  const beats = spin ? [0.067, 0.211, 0.363, 0.51] : d.beats;
  p.swing = {
    key,
    t: 0,
    duration: d.dur + (spin ? 0.125 : 0),
    link: d.link + (spin ? 0.141 : 0),
    beat: 0,
    beats,
    mode,
    over,
    heading: face,
    faceFrom: p.a,
    spent: 0,
    touched: [],
    started: copy(p),
    rivet: !!(d.heavy && !d.art && p.combo && p.rest >= 0.234 && has(s, 'rivet')),
    course: requested ? face : null,
    steer: requested ? face : null,
    side: d.side,
    target: target?.id || 0,
    drift: key === 'chase' && p.evade > 0,
    stiff: key === 'execute' || d.art || key === 'return',
    scale: has(s, 'haste') && p.combo >= 6 ? 1.181 : 1,
    ...(W.areas[s.id]?.delta&&s.tide?.chronicle?.modern?{tempo39:true}:{}),
  };
  p.rest = 0;
  p.dodge = null;
  p.guard = 0;
  p.guardTail = 0;
  p.charge = 0;
  p.lag = 0;
  p.keep = null;
  p.a = p.swing.a = bearing(p, target, p.swing, d, key === 'return' ? 1 : s.aimHelp);
  p.seq = key === 'cut' ? 1 : key === 'draw' ? 2 : 0;
  remember(p, target);
  p.join = p.seq ? 0.724 : 0;
  if (key === 'chase') p.pursuit = 0;
  if(slip){
    p.swing.slip=true;
    p.swing.slipAngle=slip.a;
    p.pursuit=p.evade=0;
  }
  if (key === 'dive') p.airFollow = 0;
  if (key === 'execute') p.counter = 0;
  const diving=!!W.areas[s.id]?.delta;
  if(d.art||key==='execute'){
    // A committed art has an opening rush, not an invulnerable second half.
    // A dash can cut it short after the first contact, at the cost of the art.
    p.blink=max(p.blink,diving?artOpening(key):d.dur-.033);
  }
  if(key==='chase')p.blink=max(p.blink,diving?.102:.157);
  if(key==='return')p.blink=max(p.blink,diving?.179:.346);
  if (!['cut', 'draw', 'finish'].includes(key)) phrase(s, slip?'回身挑':d.name);
  if (key === 'flurry' || key === 'pounce' || key === 'tide') {
    voice(
      s,
      key === 'pounce' ? 'roar' : key === 'tide' ? 'tide' : 'rise',
      0.752,
      key === 'tide' ? 0.87 : 1.235,
    );
    effect(s, 'act', p, 0.746, { tone: key === 'pounce' ? 'fire' : 'mint', name: d.name, a: p.a, r: d.reach });
    if (key === 'tide') scrape(s, p, 5.7, !!borrowed(s));
  }
  const count = s.stats.moves[key] || 0;
  s.stats.moves[key] = count + 1;
  voice(
    s,
    d.heavy ? 'air2' : key === 'draw' ? 'air1' : 'air0',
    key === 'wheel' ? 0.401 : 0.512,
    d.heavy ? 0.871 : 1,
  );
}
function jumpTarget(s, g, d) {
  const p = s.p;
  // Only acquired targets can carry the traveller back across the line.
  // Pointing into empty space commits the dash that way. Turning between
  // beats redirects the next jump, holding one direction retains the combo.
  const pinned = g.steer !== null;
  const heading = pinned ? g.steer : g.a;
  const mode = pinned ? g.mode : 'free';
  const carried=carriedMove(s,g);
  const options={foes:true,over:pinned?g.over:0,withoutLock:carried};
  const first =
    !g.beat &&
    s.enemies.find(
      (e) =>
        e.id === g.target &&
        e.hp &&
        !e.phaseTime &&
        e.gather <= 0.18 &&
        dist(p, e) - e.r <= 8.216 &&
        onScreenLine(s, p, e),
    );
  const t =
    first || !carried&&(
    selectMark(s,heading,8.216,mode,{...options,ignore:g.touched})||
    selectMark(s,heading,7.544,mode,options));
  if (pinned) p.a = g.a = g.steer;
  remember(p, t);
  g.target = t?.id || 0;
  const from = copy(p);
  if (t) {
    g.touched.push(t.id);
    g.steer = null;
    p.a = g.a = direction(p, t);
    const l = dist(p, t) + t.r + 0.811;
    slide(p, g.a, min(l, 8.353), room(s), true);
    p.a = g.a = direction(p, t);
  } else {
    slide(p,carried?g.a:p.a,2.343,room(s),true);
  }
  g.side = g.beat % 2 ? -1 : 1;
  effect(s, 'blink', from, 0.27, { to: copy(p), tone: 'mint', a: g.a });
}
function connect(s, g, d, index) {
  const p = s.p,
    key = g.key,
    last = index === g.beats.length - 1;
  if (key === 'flurry') jumpTarget(s, g, d);
  const isSpin = key === 'wheel';
  const lift = key === 'lift' || (key === 'flurry' && last);
  const dir = g.a,
    side = g.side,
    all = key === 'tide' || key === 'pounce';
  const reach = d.reach,
    spread = d.spread;
  const power = d.power * (g.drift ? 1.364 : 1);
  const readyToToll=s.tide?.arc?.ring===2;
  const push = last && isSpin ? 1.158 : d.push;
  let hits = 0,
    plates = 0,
    wounded = 0,
    point = null;
  for (const e of s.enemies) {
    if (!e.hp || !inSwing(p, dir, reach, spread, e, e.r) || !onScreenLine(s, p, e)) continue;
    const hp=e.hp, locked=e.attack;
    const fixed=commitHeld(g,all,e,guardWindow(s));
    const response = impact(s, e, {
      dir: direction(p, e),
      damage: power,
      move:key,drift:g.drift,
      stagger: d.poise * (p.combo >= 6 && has(s, 'haste') ? 1.433 : 1),
      launch: lift,
      heavy: d.heavy,
      push,
      bypass: key === 'return' || key === 'execute' || d.art,
      special:!!d.art,
      reply:key==='return'||key==='undertow'||g.drift||g.borrowed,
      execute: key === 'execute',
      melee: true,
      cancel: all&&!fixed,
      keepCommit:fixed,
    });
    if (!response) continue;
    hits++;
    if (response === 2) plates++;
    if (response === 1 && e.hp < hp) {
      wounded++;
      if(fixed&&e.hp>0&&e.attack===locked&&!g.keptTell){g.keptTell=true;word(s,e,'来招未断','fire',1.89,.61);}
    }
    if (!point || dist(e, p) < dist(point, p)) point = e;
  }
  const cut=cutInkSwing(s,g,d);
  if(cut){voice(s,'peg',.39,.943,cut);ring(s,cut,1.12,'mint',.31);}
  cutBankSwing(s,g,d);
  if(s.id===rootRoom&&!d.art)for(const z of s.fight?.strokes||[]){
    if(!graftCuttable(s,z))continue;
    if(!inSwing(p,dir,reach,spread,z,.27)||!onScreenLine(s,p,z))continue;
    z.cut=true;
    effect(s,'smash',z,.47,{tone:'mint',r:1.06,a:dir});voice(s,'peg',.405,1.14,z);
  }
  driftCut(s,g,d);
  pairCut(s,g,d);
  hitCounterweight(s,g,d);
  thawKnot(s,g,d);
  bellSwing(s,g,d);
  cutLionRope(s,g,d);
  cutGoods(s,g,d);
  cutSluice(s,g,d);
  tripApronBrake(s,g,d);
  liftShadow(s,g,d);
  const paper=cutReceipt(s,g,d);
  const ink=borrowBank(s,g,d)||brushMove(s,g,d);
  if(ink)recordBellBorrow(s,ink===true?crossingKind(s):ink);
  smear(s,dir,reach,spread,hits);
  for (const e of bells(s)) {
    if (inSwing(p, dir, reach, spread, e, e.r) && onScreenLine(s, p, e)) {
      hitBell(s, e, power, d.heavy);
      hits++;
      if (!point) point = e;
    }
  }
  if (hits && readyToToll && d.heavy && !d.art && !g.pealed && point) {
    g.pealed=true;
    tollAnswer(s,point);
  }
  const hitting = !!hits,
    blocked = hitting && hits === plates;
  settleReceipt(s,g,d,hitting,last,paper);
  const tone =
    g.borrowed || key === 'execute' || key === 'return' ? 'gold' : key === 'pounce' ? 'fire' : 'mint';
  const skill = d.art || key === 'execute';
  effect(s, 'cut', p, key === 'wheel' ? 0.214 : d.heavy ? 0.271 : 0.199, {
    a: dir,
    side,
    spread,
    r: reach,
    tone,
    heavy: !!d.heavy,
    skill,
    key,
    index,
    ...(s.spring===true&&(isSpin||all||key==='flurry')?{sickle:true}:{}),
    hit: hitting,
    height: key === 'dive' ? 1.496 : 0.926,
  });
  if (!ink&&(all || key === 'quake' || key === 'execute' || key === 'dive')) {
    const core = all ? p : ahead(p, dir, key === 'quake' ? 2.213 : 1.639);
    effect(s, 'smash', core, 0.487, { tone, r: all ? d.reach : key === 'execute' ? 2.616 : 1.784 });
    if (all) ring(s, p, reach, tone, 0.435);
    if(key!=='execute')voice(s,'boom',all?.61:.374,all?.923:1.109,core);
  }
  for (const jar of s.jars) {
    if (!jar.cracked && inSwing(p, dir, reach, spread, jar, 0.388) && onScreenLine(s, p, jar)) shatter(s, jar);
  }
  if (p.clone > 0 && !d.art) {
    delayedCut(s, 'shadow', p, dir, reach + 0.358, spread, power * 0.732, 0.333, -side);
    if (p.twin > 0) delayedCut(s, 'gilt', p, dir, reach + 0.587, spread + 0.102, power * 0.51, 0.551, side);
  }
  if (g.borrowed && key === 'flurry') {
    delayedCut(s, 'gilt', p, dir, reach + 0.43, spread, 18, 0.544 - 0.084 * index, -side);
    if (last && hitting) p.airFollow = 1.072;
  }
  if (g.borrowed && key === 'tide') {
    hazard(s, p, 'well', 5.51, 2.181);
    ring(s, p, 5.468, 'gold', 0.629);
  }
  if (key === 'finish' && has(s, 'wake')) {
    s.shots.push({
      ...ahead(p, dir, 0.93),
      id: ++s.serial,
      a: dir,
      speed: 14.69,
      ally: true,
      r: 0.836,
      power: 22,
      t: 0,
      life: 0.743,
      touched: [],
      wave: true,
    });
    voice(s, 'launch', 0.432, 1.273);
  }
  if (key === 'chase' && (has(s, 'braid') || g.drift))
    delayedCut(s, 'shadow', p, dir, 3.492, 2.04, 32, 0.409, -side);
  if (
    key === 'pounce' ||
    (has(s, 'plunge') && key === 'chase') ||
    (has(s, 'flare') && hitting && !ink && (key === 'quake' || key === 'execute'))
  ) {
    const embers=hazard(s, all ? p : ahead(p, dir, 1.212), 'ember', all ? 3.62 : 2.181, all ? 2.677 : 1.923);
    if(s.spring)embers.landing=dir;
  }
  if (g.rivet && hitting && last) {
    hazard(s, p, 'gilt', reach, 0.272, {
      a: dir, reach, spread, side: -side, damage: 19, stagger: 49, tone: 'gold',
    });
    phrase(s, '余响');
  }
  if (key === 'dive' && has(s, 'lift'))
    delayedCut(s, 'shadow', ahead(p, dir, 1.353), dir, 3.217, PI, 33, 0.172, -side);
  if (key === 'tide' || key === 'quake' || key === 'wheel') scrape(s, p, reach);
  if(!hitting){
    if(last&&s.fight?.key==='pier'&&!s.fight.explained&&!g.target){
      const b=s.fight;b.misses=(b.misses||0)+1;
      if(b.misses>=2){
        b.explained=true;
        hint(s,'走近再出刀，或用「锁敌」盯住灯蛾。',3.346);
      }
    }
    if (d.heavy && (key === 'wheel' || key === 'flurry')) voice(s, 'air' + (index % 3), 0.42, 1.092);
    return;
  }
  // The mirror can only borrow a move the player has actually landed.
  // Exclude the training hall, blocked swings, jars and the mirror itself.
  if (!g.hit && !blocked && replayMove[key] && s.fight && !s.fight.practice && s.id !== 'Mirror') {
    s.recorded = [key, ...s.recorded.filter((k) => k !== key)].slice(0, 3);
  }
  if (!g.hit && !blocked && s.fight?.lesson) noteContact(s, key);
  if (!g.hit && !blocked && key === 'undertow' && s.tide?.city?.granted.includes('west')) meter(s, 12);
  g.hit = true;
  energy(s, key);
  const gained=edgeFocus(g,d,wounded,plates,hits,blocked,!!W.areas[s.id]?.delta);
  if(gained)meter(s,gained);
  // Bells can still be struck and emit a good response, but aren't victims.
  if (key === 'tide' && wounded >= 3) {
    const refund = Math.ceil(artCost(s) * 0.5);
    const before = p.focus;
    meter(s, refund);
    if (p.focus > before) word(s, p, '返刀意 +' + Math.round((p.focus - before)*10)/10, 'mint', 1.92, .82);
  }
  if (key === 'lift') {
    p.airFollow = 0.825;
    if (has(s, 'lift')) meter(s, 12);
  }
  if (key === 'execute') {
    s.stats.executes++;
    if (has(s, 'sip')) {
      heal(s, 8);
      p.steps = min(maxSteps(s), p.steps + 1);
    }
  }
  if (g.drift) p.evade = 0;
  const strong = d.heavy && (!isSpin || last);
  // The first two contacts of a multi-hit flourish are much lighter than the
  // third. A porcelain fracture has no metallic guard chime, even on a kill.
  const cascade = key === 'flurry' || isSpin;
  const heavyImpact = strong && (!cascade || last);
  const timbre =
    key === 'execute'
      ? 'split'
      : key === 'return'
        ? 'return'
        : key === 'lift'
          ? 'rising'
          : ['quake', 'dive', 'tide', 'pounce'].includes(key)
            ? 'crush'
            : cascade && !last
              ? 'glide'
              : heavyImpact
                ? 'finish'
                : point.fly
                  ? 'plume'
                  : point.armor || point.model === 'Beetle'
                    ? 'iron'
                    : key === 'draw'
                      ? 'cut1'
                      : key === 'cut'
                        ? 'cut0'
                        : 'cut2';
  const material=materialFor(point.model),suppress=s.tide?.arc&&keepTell(s);
  const pitch =
    (1 + 0.034 * (((p.combo * 7) % 5) - 2)) * (cascade ? 0.91 + 0.132 * index : key === 'execute' ? 0.831 : 1);
  voice(
    s,
    blocked ? 'clink' : timbre,
    (s.tide?.arc?(blocked?.53:heavyImpact?.94:cascade?.476:.57):blocked?.802:heavyImpact?.917:cascade?.694:.791)*(suppress?.749:1),
    pitch,
    point,
  );
  if(s.tide?.arc&&heavyImpact&&!blocked&&!g.answer&&key!=='execute'&&!suppress){
    const [clip,volume,rate]={paper:['plume',.284,1.055],china:['crock',.374,1.23],wood:['smite',.379,.901],metal:['plate',.362,.846]}[material];
    voice(s,clip,volume,rate,point,.023);
  }
  if (key === 'execute') voice(s, 'fracture', 0.673, 0.728, point, 0.058);
  const stop = s.tide?.arc ? (blocked ? .026 : d.stop*(heavyImpact ? 1.23 : .83)) : blocked ? .045 : d.stop;
  reaction(
    s,
    stop,
    blocked ? 0.16 : strong ? (skill ? 0.46 : 0.316) : 0.146,
    dir,
    key === 'execute' ? 0.097 : 0,
  );
  if (!blocked && strong) effect(s, 'streak', point, 0.211, { a: dir, tone, height: 1.106, side });
}
function swordTick(s, dt, i) {
  const p = s.p,
    g = p.swing,
    d = moves[g.key];
  g.t += dt * g.scale;
  if (g.key === 'undertow') orbit(s, g);
  const beat = g.beats[0];
  if (g.key==='flurry'&&!carriedMove(s,g)&&directed(i)) {
    const facing = pointer(p, i);
    if (g.course === null || abs(wrap(facing - g.course)) > 0.48 || !g.beat) {
      if (g.course == null || abs(wrap(facing - g.course)) > 0.105 || (i.over && g.over !== i.over))
        g.target = 0;
      g.steer = g.course = facing;
      g.mode = inputMode(i);
      g.over = i.over || 0;
    }
    if (g.steer !== null) p.a = orient(p, g.steer, dt);
  }
  if (g.key==='tide'&&!carriedMove(s,g)&&directed(i)) p.a = orient(p, pointer(p, i), dt);
  let mark = null;
  if (!g.stiff && g.key !== 'wheel') {
    if (!g.beat) mark = followMark(s, g, d, i, pointer(p, i), dt);
    else if (!carriedMove(s,g)&&directed(i)&&g.t>g.beats.at(-1)+.026) p.a = orient(p, pointer(p, i), dt);
  } else if (g.target && d.slide)
    mark = s.enemies.find((e) => e.id === g.target && e.hp) || bells(s).find((e) => e.id === g.target);
  if (g.key === 'tide' || (g.key === 'wheel' && has(s, 'whirl'))) {
    const tide = g.key === 'tide';
    if (!tide || g.t < beat) {
      for (const e of s.enemies) {
        const r = dist(e, p);
        if (e.hp && !e.boss && r < (tide ? 7.852 : 4.878) && r > 1.479 + e.r && onScreenLine(s, p, e)) {
          slide(e, direction(e, p), min(dt * (tide ? 16.571 : 6.913), r - 1.416 - e.r), room(s));
        }
      }
    }
  }
  const foot = clamp(g.t / beat);
  const budget = d.slide * (1 - (1 - foot) ** 2);
  if (budget > g.spent) {
    // Approach the chosen body as it moves. A stopped step cannot be
    // banked and released as a teleport when a target disappears.
    let amount = min(budget - g.spent + closingStep(s, g, d, mark, dt),
      stepRoom(p, mark, g.a, g.key === 'pounce' ? 0.712 : 0.896));
    if (amount > 0 && s.spring && s.id === 'Aurora' && s.fight && g.key === 'chase')
      amount = passKeeper(s,g,d.slide,foot,amount);
    if (amount > 0) slide(p, g.a, amount, room(s), true);
    g.spent = budget;
  }
  if (g.key === 'pounce' || g.key === 'dive') {
    p.z = (g.key === 'pounce' ? 1.784 : 0.978) * sin(PI * foot);
  } else if (g.key === 'tide') p.z = 1.231 * sin(PI * foot);
  if (g.key === 'wheel' && isMoving(i)) slide(p, steering(p, i), dt * 3.706, room(s), true);
  else if (!g.stiff && g.t > beat && isMoving(i))
    slide(p, steering(p, i), dt * (g.t > g.link ? 5.726 : 2.267), room(s), true);
  while (g.beat < g.beats.length && g.t >= g.beats[g.beat]) {
    connect(s, g, d, g.beat);
    g.beat++;
  }
  if (g.t >= g.duration) {
    p.swing = null;
    p.z = 0;
  }
}
function dash(s, i) {
  const p = s.p,
    a = steering(p, i);
  p.keep = null;
  p.a = a;
  p.swing = null;
  p.guard = 0;
  p.guardTail = 0;
  p.kx = 0;
  p.ky = 0;
  p.z = 0;
  p.charge = 0;
  closeSlip(s);
  p.dodge = { t: 0, a, start: copy(p), walked: 0, count: 0, graze: false };
  p.blink = 0.212;
  p.steps--;
  p.dashCD = 0.261;
  p.pursuit = 0.618;
  p.crossed = 0;
  p.join = 0;
  p.seq = 0;
  p.airFollow = 0;
  if (!p.reload) p.reload = 0.971;
  s.stats.dashes++;
  defensiveReceipt(s,'step');
  voice(s, 'dash', 0.661, 0.96);
  effect(s, 'wake', p, 0.25, { a, tone: 'mint', r: 1.41 });
}
function dodgeTick(s, dt, i) {
  const p = s.p,
    g = p.dodge;
  g.t += dt;
  const t = clamp(g.t / 0.166);
  const amount = W.dodgeArrival.distance * (1 - (1 - t) ** 1.477);
  if (g.t * 42 >= g.count) {
    g.count++;
    effect(s, 'ghost', p, 0.203, { a: p.a, tone: g.graze ? 'gold' : 'mint' });
  }
  if (amount > g.walked) {
    slide(p, g.a, amount - g.walked, room(s), true);
    g.walked = amount;
    const passed = closestFoe(
      s,
      p,
      1.68,
      (e) =>
        !e.phaseTime &&
        e.gather <= 0.18 &&
        cos(direction(g.start, e) - g.a) > 0 &&
        cos(direction(p, e) - g.a) <= 0 &&
        onScreenLine(s, p, e),
    );
    if (passed) p.crossed = passed.id;
  }
  p.z = 0.211 * sin(PI * t);
  if (g.t > 0.112 && directed(i)) p.a = orient(p, pointer(p, i), dt);
  if (g.t >= W.dodgeArrival.duration) {
    p.dodge = null;
    p.z = 0;
    effect(s, 'blink', g.start, 0.148, { to: copy(p), a: g.a, tone: 'mint' });
    if (has(s, 'plunge')) hazard(s, g.start, 'trail', 0.82, 1.729, { to: copy(p) });
  }
}

export function queueAction(s, key, aim, intent = null, over = 0) {
  const p = s.p;
  // Choose one pending evasion. An accepted dodge can still lead into a
  // guard. A queued heavy branch keeps priority over a repeated light tap.
  const defense=key==='dash'||key==='guard',attack=key==='light'||key==='heavy';
  p.buffer = p.buffer.filter(x=>x.key!==key&&
    !(s.spring&&defense&&(x.key==='guard'||x.key==='dash')));
  const riposte =
    (key === 'heavy' || key === 'art') && (p.swing?.key === 'return' || p.follow?.kind === 'return');
  let t=riposte?.466:key==='heavy'?.25:.187;
  if(s.spring&&attack&&(p.swing?.key==='cut'||p.swing?.key==='draw')){
    // Keep the tapped follow-up until the first legal link, including
    // the step that tests the link before advancing the attack clock.
    const g=p.swing;
    t=max(t,(g.link-g.t)/(g.scale||1)+.018);
  }
  // Reward a chosen response, never a heavy that was already in the
  // queue when an enemy caught up with the moving player.
  const reply=key==='heavy'&&slipChance(s);
  p.buffer.push({key,t,aim,intent,over,...(reply?{reply:reply.id}:{})});
}
function cast(s, i) {
  const p = s.p;
  if (answer(s, i, start) || artLock(s)) return;
  const cost = artCost(s),
    variant = borrowed(s) > 0;
  if (p.focus < cost) {
    hint(s, '刀意还差 ' + (cost - Math.floor(p.focus)) + ' · 命中或弹反积攒', 1.418);
    return;
  }
  if(has(s,'ink')&&p.focus>=100&&p.shield<2&&!(W.areas[s.id]?.delta&&s.fight?.inkPaid)){
    p.shield++;
    if(s.fight)s.fight.inkPaid=true;
  }
  meter(s, -cost);
  p.artCD = artRest(s);
  if (has(s, 'frost')) s.chill = 2;
  if (s.form === 'veil') {
    if (directed(i)) {
      p.keep = null;
      p.a = pointer(p, i);
    }
    p.swing = null;
    p.charge = 0;
    p.guard = guardWindow(s);
    p.clone = shadowSpan;
    leaveLure(s.fight?.reedHunt,s.fight?.timer,p);
    p.twin = variant ? shadowSpan : 0;
    p.z = 0;
    p.blink = 0.284;
    phrase(s, forms[s.form].name);
    ring(s, p, 3.224, 'mint', 0.59);
    effect(s, 'act', p, 0.573, { a: p.a, name: forms.veil.name, r: 3.23, tone: 'mint' });
    voice(s, 'veil', 0.832, 1);
    s.stats.moves.veil = (s.stats.moves.veil || 0) + 1;
  } else start(s, s.form, i);
  if (variant) {
    if (s.fight?.lesson?.part === 3) noteContact(s, 'borrow');
    const name = variations[s.form].name;
    if (p.swing) p.swing.borrowed = true;
    p.counter = 0;
    p.evade = 0;
    p.pursuit = 0;
    phrase(s, name);
    word(s, p, name, 'gold', 2.414, 0.764);
    voice(s, 'perfect', 0.487, 1.266);
    ring(s, p, 2.162, 'gold', 0.311);
    s.stats.moves[s.form + 'Plus'] = (s.stats.moves[s.form + 'Plus'] || 0) + 1;
  }
  s.stats.arts++;
}
function drink(s) {
  const p = s.p;
  if (!p.flasks || p.hp >= p.maxHp || p.healCD) {
    hint(s, !p.flasks ? '灯油已尽 · 去无眠集补给' : p.healCD ? '稍候再用' : '瓷面完好', 1.163);
    return;
  }
  p.flasks--;
  p.healCD = 1.261;
  p.remedy = 0.618;
  p.blink = max(p.blink, 0.158);
  heal(s, Math.ceil(p.maxHp * 0.411));
  s.stats.used++;
  armFit(s,'oil');
  voice(s, 'oil', 0.712, 0.995);
}
function command(s, i, action) {
  const p = s.p,
    g = p.swing,
    key = action.key;
  const releasedStep=s.spring&&key==='dash'&&action.intent==='move'&&!isMoving(i);
  if (action.aim != null && (releasedStep||!directed(i)))
    i = { ...i, aim: action.aim, intent: action.intent, over: action.over };
  if (key === 'heal' && !p.dodge) {
    drink(s);
    return true;
  }
  const defense = key === 'guard' || key === 'dash';
  if (p.dodge && !(key === 'guard' && p.dodge.t > 0.11)) return false;
  if (g) {
    const cutShort=key==='dash'&&W.areas[s.id]?.delta&&g.beat>0&&g.t>=.197&&!p.dashCD&&p.steps>0;
    if(g.stiff&&g.t<g.link&&!cutShort)return false;
    if (!defense && key !== 'art' && g.t < g.link) return false;
    if (key === 'art' && !g.beat) return false;
  }
  if (p.guard > 0 && key !== 'dash') return false;
  if (key === 'guard') {
    if (p.guardCD) return false;
    closeSlip(s);
    p.swing = null;
    p.dodge = null;
    p.charge = 0;
    p.z = 0;
    p.guard = guardWindow(s);
    p.guardTail = 0.59;
    p.guardCD = 0.48;
    p.seq = 0;
    p.join = 0;
    p.guardHeld = true;
    const aim = directed(i) || s.aimHelp === 0 ? null : selectMark(s, p.a, 5.626);
    p.keep = null;
    p.a = aim ? direction(p, aim) : pointer(p, i);
    defensiveReceipt(s,'brace');
    effect(s, 'brace', p, 0.235, { a: p.a, tone: 'gold' });
    voice(s, 'guard', 0.573, 1.164);
    return true;
  }
  if (key === 'dash') {
    if (p.dashCD || p.steps <= 0) return false;
    dash(s, i);
    return true;
  }
  if (key === 'art') {
    cast(s, i);
    return true;
  }
  if (key === 'echo') {
    const echo = echoOf(s);
    if (!echo || !s.fight) return true;
    if (p.echoCD) {
      hint(s, '兽印还需 ' + Math.ceil(p.echoCD) + ' 秒', 1.107);
      return true;
    }
    p.echoCD = 12;
    p.charge = 0;
    p.z = 0;
    p.swing = null;
    if (echo !== 'heron') start(s, 'pounce', i);
    else {
      const e = directed(i) ? null : selectMark(s, pointer(p, i), 12);
      p.a = e ? direction(p, e) : pointer(p, i);
      p.blink = 0.345;
      phrase(s, '绯羽');
    }
    if (echo !== 'hound') rays(s, p);
    s.stats.echoes++;
    return true;
  }
  if (p.charge || p.lag) return false;
  const chain = p.join ? p.seq : 0;
  if (key === 'heavy') {
    const broken = selectMark(s, pointer(p, i), 6.33, inputMode(i), { broken: true, over: i.over });
    const finish=p.counter||broken;
    const tap=finish?'execute':chain===2?'wheel':chain===1?'lift':p.airFollow?'dive':'cleave';
    const inkHold=i.heavy&&canLoadInk(s,pointer(p,i),moves.quake);
    const reply=!inkHold&&tap==='cleave'&&action.reply!=null?slipChance(s):null;
    const slip=reply&&reply.id===action.reply?reply:null;
    if(!inkHold&&(tap!=='cleave'||!i.heavy)){
      if(slip)turningLift(s,i,slip);
      else start(s,tap,i,finish?broken:null);
    }
    else {
      if(!slip)closeSlip(s);
      p.paperTap=inkHold?tap:null;p.paperTarget=inkHold?broken?.id||0:0;
      p.swing = null;
      p.charge = 0.001;
      p.a = pointer(p, i);
      p.guardTail = 0;
      p.chargeAim = directed(i) ? p.a : null;
      p.chargeMode = inputMode(i);
      voice(s, 'guard', 0.349, 0.77);
    }
    return true;
  }
  if (key === 'light') {
    start(
      s,
      p.airFollow ? 'dive' : p.pursuit ? 'chase' : chain === 1 ? 'draw' : chain === 2 ? 'finish' : 'cut',
      i,
    );
    return true;
  }
  return false;
}
function turningLift(s,i,slip){
  // Only a neutral stick may turn back to the attacker. A deliberate
  // heading, manual targeting and the reach of a normal lift still apply.
  const mark=s.aimHelp&&!directed(i)&&!s.locked?s.enemies.find(e=>
    e.id===slip.id&&e.hp>0&&!e.phaseTime&&e.targetable!==false&&
    !(e.gather>.18)&&dist(s.p,e)<=e.r+moves.lift.reach+moves.lift.slide):null;
  start(s,'lift',i,mark,null,slip);
}
export function swordsman(s, i, dt) {
  const p = s.p;
  const incoming=p.speed;
  tickTimers(p, dt);
  if (has(s, 'rivet')) {
    const rest = p.rest || 0;
    p.rest = p.combo && !p.swing && !p.dodge && !p.stun ? rest + dt : 0;
    if (rest < 0.234 && p.rest >= 0.234) {
      voice(s, 'note', 0.31, 1.476, p);
      shards(s, p, 'gold', 6, 1.04, p.a);
    }
  }
  p.speed = 0;
  if (!p.chain) {
    p.combo = 0;
    p.streak = 0;
    p.rank = 0;
  }
  if (!p.join) p.seq = 0;
  if (p.steps < maxSteps(s)) {
    p.reload = max(0, p.reload - dt * (s.fight ? 1 : 1.571));
    if (!p.reload) {
      p.steps++;
      if (p.steps < maxSteps(s)) p.reload = 0.971;
    }
  } else p.reload = 0;
  pushback(s, p, dt);
  if (p.stun || p.hp <= 0) return;
  p.guardHeld = !!i.guard;
  if (!i.guard && !p.guard) p.guardTail = 0;
  if (p.follow) {
    const f = p.follow;
    p.follow = null;
    start(
      s,
      f.kind,
      i,
      s.enemies.find((e) => e.id === f.target),
      f.angle,
    );
  }
  const priority = ['guard', 'dash', 'heal', 'art', 'echo', 'heavy', 'light'];
  p.buffer = p.buffer.filter((c) => (c.t -= dt) > 0);
  p.buffer.sort((a, b) => priority.indexOf(a.key) - priority.indexOf(b.key));
  let acted = false;
  for (const c of p.buffer) {
    if (!command(s, i, c)) continue;
    acted = true;
    const parriedInput=s.spring&&(c.key==='guard'||c.key==='dash');
    p.buffer = p.buffer.filter(b=>b!==c&&!(b.key==='light'&&c.key!=='heal')&&
      !(parriedInput&&b.key==='heavy'));
    break;
  }
  // A held light button never has priority over an intentional branch or a queued defense.
  if (!acted && i.light && !p.buffer.length && !p.charge && !p.guard && !p.guardTail)
    command(s, i, { key: 'light' });
  if (p.dodge) {
    dodgeTick(s, dt, i);
    return;
  }
  if (p.swing) {
    swordTick(s, dt, i);
    return;
  }
  if (p.charge) {
    const old = p.charge;
    p.charge += dt;
    if (old < chargeReady && p.charge >= chargeReady) {
      voice(s, 'ready', 0.463, 0.773);
      ring(s, p, 1.282, 'gold', 0.238);
      phrase(s, '蓄满');
    }
    if (directed(i)) {
      p.chargeAim = pointer(p, i);
      p.chargeMode = inputMode(i);
    }
    p.a = orient(p, p.chargeAim ?? p.a, dt);
    if (!i.heavy || p.charge > 0.791) {
      const charged=p.charge>=chargeReady;
      const target=!charged&&p.paperTarget?s.enemies.find(e=>e.id===p.paperTarget&&e.hp>0):null;
      const aim=p.chargeAim == null || directed(i) ? i : { ...i, aim: p.chargeAim, intent: p.chargeMode };
      const reply=!charged&&!p.paperTap&&slipChance(s);
      if(reply)turningLift(s,aim,reply);
      else start(s,charged?'quake':p.paperTap||'cleave',aim,target);
      p.chargeAim=null;p.paperTap=null;p.paperTarget=0;
      return;
    }
  }
  if (!isMoving(i)) {
    const final = i.aim ?? p.keep;
    if (final != null && !p.charge) p.a = orient(p, final, dt);
    return;
  }
  const dir = steering(p, i);
  const sprint = !s.fight && p.pace > 0.69;
  const scale = p.charge ? 0.377 : p.guardTail ? 0.328 : p.guard ? 0.454 : 1;
  let speed = (sprint ? 9.06 : W.groundWalkSpeed) * (p.frost>0 && s.fight?.strokes?.length ? .74 : 1) * scale * min(1, Math.hypot(i.x, i.y)) * inkStride(s,dir);
  if(s.spring&&i.digital){
    // A key goes from zero to full deflection in one tick. Take a short
    // loaded step and accelerate using actual ground travel. No coast
    // on release or forward slide through a reversal. Sticks keep their
    // own analogue envelope, and attacks never pass through this block.
    const carry=incoming*(.72+.28*cos(dir-(p.drift??dir)));
    speed=min(speed,max(.58*speed,carry+W.groundWalkSpeed*dt*7.6));
  }
  const d = slide(p, dir, speed * dt, room(s), true);
  p.speed = d / dt;
  if (!p.charge) p.a = orient(p, i.aim ?? dir, dt);
  p.foot -= d;
  if (p.foot <= 0) {
    p.foot = sprint ? 1.816 : 1.441;
    if(!scrollStep(s))
      voice(s, 'foot' + (Math.floor(p.walk * 1.3) % 4), s.fight ? 0.164 : 0.211, 0.923 + 0.122 * sin(p.walk * 4));
    effect(s, 'dust', p, 0.253, { a: dir, tone: 'ash' });
  }
}
