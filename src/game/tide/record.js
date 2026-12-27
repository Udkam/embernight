import {spillReady,spillGate} from '../ebb/warm-tail.js';
import {clockBackGate,clockBackReady} from '../ebb/clock-backchannel.js';
import {rootReady,rootGate} from '../ebb/nursery-way.js';
import {copySpringFoot} from '../ebb/spring-paths.js';
import {copyScrollFoot,scrollState,validScroll} from '../ebb/spring-scroll-foot.js';
import {reedGateReady,reedHeadGate} from '../ebb/reed-return.js';
import {measureGate,measureReady} from '../ebb/measure-return.js';
import {silverGate,silverReady} from '../ebb/silver-return.js';
import {validPostFlight} from '../ebb/postflight.js';
import {validBossVerb} from '../ebb/boss-verb-stages.js';
import {validKeel} from '../ebb/keel-haul.js';
import {validMooring} from '../ebb/orrery-mooring.js';
import {netGate,netOpen} from '../ebb/mayfly-net.js';
import {validJuryShift} from '../ebb/jury-shift.js';
import {validHoundVent} from './hound-vent.js';
import {validFlue} from '../ebb/flue-director.js';
import {validMeasure} from '../ebb/folded-measure.js';
import {validHunt} from '../ebb/reed-hunt.js';
import {validExchange} from '../ebb/star-exchange.js';
import {validSquad} from '../ebb/squad.js';
import {formationOK} from '../ebb/ink-formation.js';
import {validateInk} from '../ebb/ink-borrow.js';
import {validBank,outerCaches} from '../ebb/bank-cues.js';
import {validCraft} from '../ebb/ally-craft.js';
import {validCinema} from '../ebb/cinema.js';
import {serviceEnd} from '../ebb/machine-cut.js';
import {validRook} from '../ebb/rook-yard.js';
import {validJury} from '../ebb/jury-director.js';
import {validDrift} from '../ebb/drift.js';
import {validFoil} from '../ebb/foil.js';
import {validDuet} from '../ebb/pair.js';
import {validBell} from '../ebb/seventh-score.js';
import {validateWatch} from '../ebb/lock-watch.js';
import {validChronicle} from './chronicle.js';
import {wharfSurface} from './wharf-survey.js';
import {validUnder} from '../ebb/under-ledger.js';
import {validKilnTrace} from '../ebb/kiln-trace.js';
import {validGlaze} from '../ebb/glaze-court.js';
import {validPaper} from '../ebb/paper-road.js';
import {validDocket} from '../ebb/docket.js';
import {validPaperHome} from '../ebb/paper-home.js';
import {validWake} from '../ebb/farewell.js';
import {validLockShift} from '../ebb/lock-director.js';
import { isDelta, islands, books, keys as lowerKeys, finished, crossWays } from '../ebb/delta.js';
import { rosterOK, validOath, openPassage } from '../ebb/oath.js';
import {validIce} from '../ebb/ice-relay.js';
import {validScale} from '../ebb/counter-scale.js';
import { bestiary, forms, moves, patterns, relics } from '../catalog.js';
import { mainCalls, wardCalls } from './bills.js';
import { woven, below } from './traces.js';
import { wards } from './wards.js';
import {groveAllowed} from './grove-bank.js';
import {keelDelivered} from './keel-yard-way.js';
import {ropesClear} from './ropewalk-way.js';
import {skiffReady} from './medicine-skiff.js';
import { streets,kilnSupport,legacyKilnFloor,gradeSupport,legacyGradeFloor,legacyAxleFoot } from './ground.js';
import {surveyFoot} from '../terrain.js';
import { scenes, enemyAt, roomAt } from './script.js';
import { tideLand, inside, areas } from '../land.js';
import { limit } from './keeper.js';

import {townFreight,townFoot,legacyRootFloor} from './town-layout.js';
import {goodsFoot,westFreight} from './port-quarter.js';

export const trialKey = 'embernight.tide.r1';
export const encounters = Object.keys(enemyAt);
const record = (v) => v && typeof v === 'object' && !Array.isArray(v);
const integer = (n, limit = 0xffffffff) => Number.isSafeInteger(n) && n >= 0 && n <= limit;
const list = (a, max) => Array.isArray(a) && a.length <= max;
const uint = integer;
const known = (dict, key) => typeof key === 'string' && Object.hasOwn(dict, key);
const finite = (...args) => args.every(Number.isFinite);
const spot = (v) => record(v) && finite(v.x, v.y) && ((Math.abs(v.x)<148 && Math.abs(v.y)<128) || (v.x>151 && v.x<606 && Math.abs(v.y)<209));
const clean = (obj, depth = 0) => {
  if (depth > 15) return false;
  if (typeof obj === 'number') return Number.isFinite(obj);
  if (typeof obj === 'string') return obj.length < 1024;
  if (obj == null || typeof obj === 'boolean') return true;
  if (Array.isArray(obj)) return list(obj, 1024) && obj.every((x) => clean(x, depth + 1));
  return record(obj) && Object.entries(obj).every(([key, value]) =>
    !['__proto__', 'prototype', 'constructor'].includes(key) && clean(value, depth + 1));
};
const validActor = (v) => spot(v) && finite(v.hp, v.maxHp, v.r, v.a, v.z) &&
  v.r > 0 && v.r < 4 && v.maxHp > 0 && v.maxHp < 1e5 && v.hp >= 0 && v.hp <= v.maxHp;
const repertoire = {
  Shears:['nip','snip','pinch'], Puffer:['brine','swell'], Brolly:['crossing','canopy'],
  Leaf:['crease','fold'], Nib:['paint','blot'], Koi:['flick','spindle'],
  Ark:['holdfast','winch','bale','grapple'], Weaver:['loomNeedle','unravel','baste','brocade'],
  Hart:['negative','traceBack','recall','rack','cloven'],
};
const footstep=q=>spot(q) && finite(q.r,q.a,q.reach) && q.r>0 && q.r<=3 && q.reach>=0 && q.reach<4;
function sideState(e) {
  const a=e.attack;
  if(!!bestiary[e.model].inlet!==!!e.inlet)return false;
  const moves=repertoire[e.model];
  if(moves && ((e.next && !moves.includes(e.next)) || (a && !moves.includes(a.id))))return false;
  if((e.memory || e.image) && e.model!=='Hart')return false;
  if(e.memory && (!list(e.memory,17) || !e.memory.every(v=>spot(v)&&finite(v.a))))return false;
  if(e.image && (!spot(e.image) || !finite(e.image.t,e.image.a,e.image.r) || e.image.r!==e.r || e.image.t<0 || e.image.t>7.16))return false;
  if(e.pools && (!list(e.pools,18)||!e.pools.every(q=>footstep(q)&&finite(q.life,q.t)&&q.life>0)))return false;
  if(e.shuffle!=null&&!finite(e.shuffle,e.stepped))return false;
  if(!a)return true;
  if(moves && (a.red!==!!patterns[a.id].red || a.reach!==patterns[a.id].reach))return false;
  if(a.id==='winch' && (!finite(a.orbit)||a.orbit<2||a.orbit>6||![1,-1].includes(a.dir)))return false;
  if(a.id==='holdfast' && (!list(a.rafts,3)||!a.rafts.length||
    !a.rafts.every(q=>spot(q)&&q.r===2.11)))return false;
  if(a.id==='negative' && !spot(a.mirror))return false;
  if(woven.has(a.id)!==Array.isArray(a.lines) || below.has(a.id)!==Array.isArray(a.steps))return false;
  if(woven.has(a.id) && (!list(a.lines,3) ||
    !a.lines.every(l=>spot(l?.start)&&spot(l.end)&&finite(l.at)&&typeof l.cut==='boolean'&&(!l.cut||finite(l.cutAt,l.split)))))return false;
  return !below.has(a.id) || (list(a.steps,4)&&a.steps.every(q=>footstep(q)&&finite(q.at)));
}
function attack(a) {
  return !a || (['wind','live','recover'].includes(a.stage) && spot(a.aim) && spot(a.origin) &&
    finite(a.a,a.live,a.wind,a.winded,a.left,a.width,a.reach,a.recovery,a.lock,a.trail) && a.wind>0);
}
function raisedWharf(s,p){
  if(s.id!=='Docks'||s.fight||s.tide.relaying)return false;
  const spot=wharfSurface(p,.021,p.floor);
  const western=goodsFoot(p,.021,p.floor);
  return spot?.id==='terrace'&&Math.abs(p.floor-spot.floor)<.02||!!western&&Math.abs(p.floor-western.floor)<.02;
}
function raisedTown(s,p){
  if(legacyRootFloor(s)!=null)return true;
  // Westbound and eastbound legacy saves can retain the name of either
  // shore until the first movement tick. Only the old ferry overlaps Ink.
  if(s.id==='Ink'&&groveAllowed(s)&&!s.fight&&!s.cut&&!s.death&&!s.tide.relaying){
    const crossing=townFoot({...p,groveRoot:true},.02);
    return crossing?.paper>=.02&&Math.abs(crossing.floor-p.floor)<.018;
  }
  if(s.fight||s.cut||s.tide.relaying||!['Steps','Haven','Grove','Hunt'].includes(s.id))return false;
  const lay=townFoot({...p,groveRoot:groveAllowed(s)},.021);
  return ((s.id==='Grove'||s.id==='Hunt')?['GroveRootBank','BeastEarthenNeck'].includes(lay?.way.id):lay?.way.id==='EaveLane')&&Math.abs(lay.floor-p.floor)<.018;
}
function validMotion(s) {
  const p=s.p, b=s.fight, g=p.swing;
  if(Object.prototype.propertyIsEnumerable.call(p,'skiff')||Object.prototype.propertyIsEnumerable.call(p,'keelRamp'))return false;
  if(p.freight!=null&&p.freight!==townFreight(s)||p.westWing!=null&&p.westWing!==westFreight(s))return false;
  if (!finite(s.cash,s.next,s.serial,s.locked,s.kick.t,s.kick.power,s.kick.a,s.freeze,s.slow,s.chill,
      s.transition,s.formShift,p.maxFlasks,p.reload,p.dashCD,p.walk,p.speed,p.stun,p.hurt,p.guardCD,
      p.kx,p.ky,p.seq,p.combo,p.streak,p.chain,p.parryGlow,p.counter,p.lag,p.charge,p.artCD,p.echoCD,
      p.healCD,p.evade,p.foot,p.focus,p.shield,p.attention,p.join,p.pace,p.parryHeal,p.guardTail) ||
      !integer(p.maxFlasks,16) || !integer(p.flasks,p.maxFlasks) || !integer(p.steps,16) ||
      !integer(s.tide.folio,1) || s.ending || s.panel || !Array.isArray(s.notes) || s.notes.length) return false;
  if(p.safeUntil!=null&&(!finite(p.safeUntil)||p.safeUntil>s.now+.701))return false;
  if (g && (!spot(g.started) || !list(g.touched,24) || !finite(g.heading,g.t,g.duration,g.beat,g.a,g.spent) ||
      !g.beats.every(Number.isFinite) || (g.key==='undertow' && (!list(g.path,48) || !g.path.every(spot))))) return false;
  if ((p.dodge && (!spot(p.dodge.start) || !finite(p.dodge.t,p.dodge.a,p.dodge.walked))) ||
      (p.follow && !known(moves,p.follow.kind)) || !p.buffer.every((o) => o && finite(o.t) &&
        ['light','heavy','guard','dash','heal','art','echo'].includes(o.key))) return false;
  if (b) {
    if(b.heirs!=null&&!integer(b.heirs,6)||b.recalled!=null&&(!list(b.recalled,768)||!b.recalled.every(k=>integer(k,5)))||
       b.verse&&(!finite(b.verse.opening,b.verse.next,b.verse.age)||!integer(b.verse.face,6)||
         !uint(b.verse.number)||b.verse.opening<0||b.verse.opening>=b.verse.next||b.verse.age<0)||
       b.coda&&(!finite(b.coda.start)||!integer(b.coda.notes,6)||!b.recalled||b.recalled.length<b.coda.notes||
         b.coda.station!=null&&(!Number.isInteger(b.coda.station)||b.coda.station< -1||b.coda.station>7)||
         b.coda.done!=null&&typeof b.coda.done!=='boolean'))return false;
    if (s.id !== roomAt[b.key] || !inside(areas[s.id],p,0) || p.floor ||
        !finite(b.attacker,b.left,b.heat,b.best,b.hurt,b.guards,b.special,b.interval) ||
        !rosterOK(s,enemyAt[b.key])) return false;
  } else {
    // Probe a copy. The support check resolves stair height in place.
    const q={...p,freight:townFreight(s),westWing:westFreight(s),groveRoot:groveAllowed(s),
      skiff:skiffReady(s),keelRamp:keelDelivered(s),reeved:ropesClear(s)};
    if(s.spring===true){copySpringFoot(p,q);copyScrollFoot(p,q);}
    const axle=legacyAxleFoot(s);
    const older=scrollState(s)?null:axle?.floor??legacyKilnFloor(s)??legacyGradeFloor(s);
    if(axle)Object.assign(q,axle);
    if(older!=null)q.floor=older;
    if (!tideLand.support(q,.02,q) || Math.abs((older??p.floor)-q.floor)>.02) return false;
  }
  return s.enemies.every((e) =>
      finite(e.age,e.walk,e.poise,e.maxPoise,e.phase,e.phaseTime,e.speed,e.turn,e.kx,e.ky,e.stagger,
        e.stun,e.gather,e.cycle,e.flank,e.choice,e.size,e.speedNow,e.flash,e.windCD,e.think,e.poiseCD) &&
      (!e.pivot||e.delta&&e.boss&&spot(e.pivot.start)&&spot(e.pivot.end)&&
        finite(e.pivot.t,e.pivot.hold,e.pivot.dur,e.pivot.h,e.pivot.side)&&e.pivot.dur>0&&e.pivot.hold>0&&
        inside(areas[s.id],e.pivot.end,e.r)) &&
      (!e.phaseTime || (spot(e.land) && spot(e.depart) && e.leap>0 &&
        (e.model==='Hound'?integer(b.bitten,1):!!(bestiary[e.model].inlet || bestiary[e.model].delta)))) && sideState(e) &&
      (!e.loping || finite(e.loping.t,e.loping.angle)) && e.route.every(spot) && attack(e.attack)) &&
    s.jars.every((j)=>spot(j) && streets.includes(j.site)) &&
    s.shots.every((v)=>finite(v.a,v.speed,v.r,v.t,v.life,v.power)) &&
    s.fields.every((v)=>finite(v.r,v.t,v.life)) &&
    s.fx.every((v)=>spot(v) && finite(v.time,v.t,v.serial,v.floor) && v.time>0 &&
      (!['blink','swallow'].includes(v.kind) || spot(v.to)));
}
function validCity(s) {
  const city=s.tide.city;
  if (city===undefined) return !known(wards,s.id);
  if (!record(city) || !integer(city.trips) ||
      !list(city.visited,16) || new Set(city.visited).size!==city.visited.length ||
      !list(city.granted,4) || new Set(city.granted).size!==city.granted.length ||
      !city.visited.every(id=>known(wards,id)&&s.seen[id]&&s.done[id])) return false;
  const counts={west:0,south:0,east:0,north:0};
  for (const id of city.visited) counts[wards[id].ward]++;
  if (city.granted.some(key=>counts[key]!==4) ||
      Object.keys(counts).some(key=>counts[key]===4&&!city.granted.includes(key))) return false;
  const q=city.trial;
  if (q && (!['Drums','Radio'].includes(q.id) || s.id!==q.id || city.visited.includes(q.id) ||
      s.fight || s.cut || !integer(q.tick,2500) || !integer(q.hits,q.id==='Drums'?2:0))) return false;
  return !city.pulse || (city.visited.includes(city.pulse.id) && finite(city.pulse.at));
}
function validVoyage(s) {
  const {tide:t, p, cut, fight:b, seals} = s;
  if (cut && (!known(scenes,cut.name) || !validLockShift(s) || !validFlue(s) || JSON.stringify(cut.rows) !== JSON.stringify(scenes[cut.name]) ||
      cut.t < 0 || cut.elapsed < 0 || b)) return false;
  // The isolated crossing test predates the district ledger. Playable voyages
  // always maintain history, even before their first knock.
  if (!t.history) return p.sluice == null && !cut && !t.relaying && !t.stopped && !p.sluice && !seals.length;
  const hunt = t.ledger.hunt;
  for(const [first,last] of Object.values(mainCalls)){
    if((b?.key===last || t.ledger[last]) && !t.ledger[first])return false;
  }
  for(const [id,key] of Object.entries(wardCalls)) {
    if((b?.key===key || t.ledger[key]) && !t.city?.visited?.includes(id))return false;
  }
  if (!validMotion(s) || !validCity(s) || Object.keys(t.history).length!==Object.keys(t.ledger).length ||
      (!t.route && (s.id==='Grove' || s.id==='Hunt' || s.id==='Haven')) ||
      (t.turn && (s.id!=='Steps' || s.fight || !t.route || t.turn>=432)) ||
      (t.route==='reply' && !t.signal) || (t.route==='turn' && !t.turns) ||
      (t.pressure && (s.id!=='Docks'||b||cut)) ||
      ![null,'missed','opened','withdrawn'].includes(t.relayExit) ||
      (t.relayExit && !t.relay) || (hunt && !t.ledger.watch) ||
      (cut && (cut.rows[cut.index][0]!==s.id || cut.t>cut.rows[cut.index][1]+.01 || cut.elapsed>13 ||
        (cut.name==='teeth' && (!t.ledger.watch || hunt || s.id!=='Hunt'))))) return false;
  if (!t.voyage || !record(t.history) || !list(t.trail,32) ||
      !t.trail.every((v) => spot(v) && finite(v.floor,v.a)) ||
      ![p.sluice,t.atFair,t.meal,t.letter,t.receipt,t.chime,t.signal,t.musicPaired,t.cargoPaired].every((v) => typeof v === 'boolean') ||
      !integer(t.breath,147) || !integer(t.held,4) || !integer(t.stageSeen,2) ||
      !integer(t.answers) || !integer(t.turns) || t.mark !== s.seed % 2 ||
      ![null,'won','opened','manual','withdrawn','missed','crossing'].includes(t.relayResult) ||
      (s.pin && !streets.includes(s.pin)&&!isDelta(s.pin)) || (s.death && !b) ||
      (p.sluice !== ['manual','won','opened'].includes(t.relayResult)) || (p.sluice && !hunt) || (t.stopped && (!hunt || !p.sluice || s.id !== 'Haven' || b || cut)) ||
      (t.relay && (t.route !== 'reply' || hunt !== 'lost')) || (t.rescue && t.route !== 'reply') ||
      (t.musicPaired && !(t.chime && t.signal)) || (t.cargoPaired && !(t.letter && t.receipt)) ||
      (hunt === 'won' ? seals[0] !== 'hound' || !p.sluice : seals.length) ||
      (!!t.relaying !== (t.relayResult === 'crossing'))) return false;
  if (t.relaying && (!t.relay || s.id !== 'Steps' || b || cut || p.sluice || p.floor !== -3.6 ||
      !integer(t.relaying.tick,limit-1) || !integer(t.relaying.caught,15) || !integer(t.relaying.blocked,4) ||
      (t.relaying.tick && !t.relaying.accepted) || typeof t.relaying.primed !== 'boolean')) return false;
  if (b && (b.key === 'hunt' && (!list(b.lamps,2) || b.lamps.length !== 2 ||
      !b.lamps.every((v) => v === 0 || v === 1)))) return false;
  if (!Object.entries(t.history).every(([key,v]) => encounters.includes(key) && t.ledger[key] &&
      record(v) && finite(v.seconds,v.best,v.hurt,v.guards))) return false;
  return true;
}
export function validState(s) {
  if (!record(s) || !s.run || !record(s.tide) || (!streets.includes(s.id)&&!isDelta(s.id)) || !uint(s.seed) ||
      !uint(s.stream) || !finite(s.now, s.played, s.death) || !validActor(s.p) ||
      !known(forms, s.form) || !list(s.bag, 48) || !s.bag.every((k) => known(relics, k)) ||
      new Set(s.bag).size !== s.bag.length || !list(s.seals, 1) || !list(s.jars, 40) ||
      !record(s.stats?.moves) || !record(s.kick) || !record(s.seen) || !record(s.done) ||
      !record(s.heard) || !list(s.recorded, 4) || !list(s.fx, 180)) return false;
  const { p, fight: b, tide: t, cut } = s;
  if(!validScroll(s))return false;
  if(Object.prototype.propertyIsEnumerable.call(p,'reeved'))return false;
  if(p.openRoutes!=null&&p.openRoutes!==crossWays(s)){
    // Derived additions are monotonic iff their own precise old ledger
    // is present. No missing historic route or forged extra bit passes.
    const entitled=crossWays(s),missing=(entitled^p.openRoutes);
    const upgrades=(spillReady(s)?spillGate:0)|(netOpen(s)?netGate:0)|(silverReady(s)?silverGate:0)|(measureReady(s)?measureGate:0)|(reedGateReady(s)?reedHeadGate:0)|(clockBackReady(s)?clockBackGate:0)|
      (rootReady(s)?rootGate:0);
    if(!Number.isSafeInteger(p.openRoutes)||p.openRoutes<0||p.openRoutes>entitled||(p.openRoutes&~entitled)!==0||
       (missing&~upgrades)!==0) return false;
  }
  if(!validHoundVent(s)||!validDrift(s)||!validJury(s)||!validRook(s)||!validJuryShift(s)||!validMooring(s)||!validBossVerb(s)||!validPostFlight(s))return false;
  if(!validFoil(s)||!validKeel(s))return false;
  if(!validDuet(s)||!validBell(s)||!validateWatch(s)||!validChronicle(s)||!validUnder(s)||!validKilnTrace(s)||!validGlaze(s)||!validPaper(s)||!validWake(s)||!validDocket(s)||!validPaperHome(s))return false;
  if(t.arc?.kilnDraftAt!=null&&(!finite(t.arc.kilnDraftAt)||t.arc.kilnDraftAt<0||t.arc.kilnDraftAt>s.now||
      !s.seen.Flue||!finished(s,'Flue')))return false;
  if(t.arc?.coldEarBowl!=null&&(t.arc.coldEarBowl!==true||!s.seen.Biscuit&&!s.seen.Flue))return false;
  if(t.arc&&Object.hasOwn(t.arc,'nightCarp')&&(t.arc.nightCarp!==true||!s.seen.Sounding))return false;
  if(t.arc?.fanImprint!=null&&(t.arc.fanImprint!==true||!finished(s,'Album')))return false;
  if(t.arc?.freightLoose!=null&&(t.arc.freightLoose!==true||!s.seen.Firetrail||!finished(s,'Firetrail')))return false;
  if(t.arc?.shadowRaised!=null&&(t.arc.shadowRaised!==true||!s.seen.Judges||t.ledger?.undertowJudges!=='won'))return false;
  if(t.arc&&Object.hasOwn(t.arc,'inkOutlet')&&(!['Mayfly','Moonpool','Sight'].includes(t.arc.inkOutlet)||
     !s.done?.Arcade||!s.seen?.Arcade||t.ledger?.undertowArcade!=='won'))return false;
  if(t.arc?.wickRoster!=null&&(t.arc.wickRoster!==true||!finished(s,'Wick')))return false;
  if(t.arc?.washAccount!=null&&(t.arc.washAccount!==true||!finished(s,'Washbank')))return false;
  if(t.arc?.canvasMemo!=null&&(t.arc.canvasMemo!==true||!finished(s,'Wings')))return false;
  if(t.arc?.weightService!=null&&(t.arc.weightService!==true||!finished(s,serviceEnd)))return false;
  if(t.arc?.winterWeir!=null&&(t.arc.winterWeir!==true||!finished(s,'Moraine')))return false;
  const declared=(x,pick)=>x==null||Array.isArray(x)&&x.length<=4&&new Set(x).size===x.length&&x.every(pick);
  if(!declared(t.arc?.openedBanks,id=>Object.hasOwn(outerCaches,id)&&finished(s,id))||
     !declared(t.arc?.bankFinds,id=>t.arc?.openedBanks?.includes(id)))return false;
  // Painted terrain is checked against its own surface by validMotion below.
  if (!finite(p.floor, p.focus, p.flasks, p.steps, p.blink, p.guard) || p.floor < -3.61 || p.floor > 0 && !scrollState(s) && !raisedTown(s,p) && !raisedWharf(s,p) && legacyKilnFloor(s)==null &&
        (b||cut||Math.abs(p.floor-(kilnSupport(p)?.floor??gradeSupport(p)?.floor??
          surveyFoot(p,.02,p.floor,crossWays(s),{keelRamp:keelDelivered(s),reeved:ropesClear(s)})?.floor??-99))>.02) ||
      !['ns', 'ew'].includes(p.bridge) || !list(p.buffer, 16) || (p.swing &&
        (!known(moves, p.swing.key) || !list(p.swing.beats, 20) ||
          p.swing.tempo39!=null&&(p.swing.tempo39!==true||!isDelta(s.id)||!t.chronicle?.modern))) || (!p.hp && !s.death)) return false;
  if (!list(s.enemies, 24) || !list(s.fields, 160) || !list(s.shots, 512) ||
      !s.enemies.every((e) => validActor(e) && known(bestiary, e.model) &&
        (!e.attack || known(patterns, e.attack.id)) && uint(e.id) && list(e.route, 250)) ||
      !s.shots.every(spot) || !s.fields.every(spot)) return false;
  if(!validMeasure(s)||!validHunt(s)||!validExchange(s))return false;
  if (!record(t.ledger) || !Object.entries(t.ledger).every(([k, v]) =>
      encounters.includes(k) && ['won', 'lost'].includes(v)) ||
      ![null, 'rush', 'reply', 'turn'].includes(t.route) ||
      ![t.rescue, t.relay, t.stopped].every((x) => typeof x === 'boolean') ||
      !uint(t.mark, 2) || !uint(t.turn, 432) || !uint(t.revision, 1000000000) ||
      (t.reward && (t.ledger[t.reward] !== 'won' || b || !list(t.pool, 3) || !t.pool.length ||
      !t.pool.every((k) => known(relics, k) && !s.bag.includes(k))))) return false;
  if (b && (b.id !== s.id || !encounters.includes(b.key) || t.ledger[b.key] ||
      !finite(b.timer, b.clock) || !list(b.bells, 8) || !list(b.waves, 8) ||
      !integer(b.index, b.waves.length - 1) || !b.waves.every((w) =>
        list(w, 12) && w.every((k) => known(bestiary, k))))) return false;
  if (!b && (s.enemies.length || s.shots.length)) return false;
  if (cut && (!list(cut.rows, 12) || !integer(cut.index, cut.rows.length - 1) ||
      !finite(cut.t, cut.elapsed) || !cut.rows.every((row) => list(row, 6) && finite(row[1])))) return false;
  if (t.pressure && (!integer(t.pressure.tick, 450) || !uint(t.pressure.id) ||
      t.pressure.id !== t.cast || t.pressure.tick >= 240 && !t.pressure.result)) return false;
  if (isDelta(s.id) && (!t.arc || !openPassage(s) || !s.seen[s.id] || s.p.x<150 || s.p.x>600)) return false;
  if (!isDelta(s.id) && s.p.x>148) return false;
  if (t.arc?.chapter && (!isDelta(t.arc.chapter) || !s.seen[t.arc.chapter])) return false;
  if (t.arc?.secrets?.some(k=>!books.some(q=>q.id===k)))return false;
  if (b?.strokes && (!list(b.strokes,90)||!b.strokes.every(q=>spot(q)&&finite(q.r,q.t,q.wind,q.life,q.a,q.reach,q.power))))return false;
  return validIce(s) && validScale(s) && validOath(s,encounters,roomAt) && validSquad(s) && formationOK(s) && validateInk(s) && validBank(s) && validCraft(s) && validCinema(s) && validVoyage(s) && clean(s);
}

// A checksum catches torn writes, not deliberate tampering. Never use the menu
// or audio queues as recovery instructions. Pending outcomes live in the ledger.
function digest(s) {
  const text = JSON.stringify(s);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}
export function checkpoint(s) {
  const state = JSON.parse(JSON.stringify({
    ...s, panel:null,notes:[],saved:true,dirty:0,locked:0,
    fx: s.fx.filter((f) => f.kind !== 'ghost' && f.kind !== 'word'),
  }));
  // Temporary visits keep their terrain on in-memory probes only. No
  // serialized flag or imported checkpoint can enable the tree crossing.
  if(s.spring===true){
    copySpringFoot(s.p,state.p);
    copyScrollFoot(s.p,state.p,state.tide.arc?.scroll);
  }
  const meta = { schema: 'tide/1', state, stamp: Date.now() };
  return { ...meta, hash: digest(meta) };
}
export function validCheckpoint(data) {
  try {
    if (!record(data) || data.schema !== 'tide/1' || !Number.isSafeInteger(data.stamp)) return false;
    const { schema, state, stamp, hash } = data;
    return validState(state) && digest({ schema, state, stamp }) === hash;
  } catch { return false; }
}
export function progress(read, write, key = trialKey) {
  const slots = [key + '.a', key + '.b'];
  function current() {
    const head = read(key);
    if (head === 0 || head === 1) {
      const value = read(slots[head]);
      if (validCheckpoint(value)) return { value, index: head };
      const other = read(slots[1 - head]);
      if (validCheckpoint(other)) return { value: other, index: 1 - head, recovered: true };
    }
    return { value: null, index: 1 };
  }
  return {
    current,
    put(value) {
      if (!validCheckpoint(value)) return false;
      const next = 1 - current().index;
      if (!write(slots[next], value)) return false;
      const check = read(slots[next]);
      if (!validCheckpoint(check) || check.hash !== value.hash) return false;
      return write(key, next) && read(key) === next;
    },
  };
}
