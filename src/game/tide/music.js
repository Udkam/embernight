import {wakeMusic} from '../ebb/farewell.js';
import {recordMusic} from '../ebb/record-hand.js';
import {woodlandMovement,woodMixes,woodSwells} from './forest-score.js';
import { cycles, paces } from './soundbank.js';
import { wards } from './wards.js';
import {backwashScore} from './backwash.js';
import {tailraceMusicWarm} from './acoustic-space.js';
import { suites, nocturnes, nextIn, waterMusic, fadeIn, clockFor } from '../ebb/program.js';

// The clock belongs to a composition, not a location or an individual loop.
// A single gain change can reveal the reeds, bows or drums at the current beat.
export const parts = {
  upline:   { canal:.682, lamplit:.893, saffron:.616 },
  downline: { canal:.761, lamplit:.721, current:.478 },
  silk:     { canal:.332, saffron:.311 },
  counterweight: { canal:.688,chain:.314 },
  shore:    { canal:.955, lamplit:.958 },
  kindle:   { canal:.736, lamplit:.678 },
  depth:    { canal:.77, lamplit:.281 },
  hoist:    { canal:.841, current:.45, chain:.162 },
  held:     { canal:.119, lamplit:.076 },
  answer:   { canal:.84, lamplit:.538, saffron:.57 },
  combat:   { canal:.72, current:1, chain:.807 },
  tow:      { canal:.778, current:.838, chain:.935 },
  shoal:    { canal:.631, lamplit:.407, current:.975, chain:.766 },
  watch:    { canal:.856, current:1, chain:1.108 },
  market:   { canal:.856, saffron:1.06 },
  still:    { canal:.717, saffron:.488 },
  teeth:    { fang:.836, claws:.286 },
  fire:     { fang:1, claws:.969 },
  swallow:  { fang:.312, claws:.126 },
  midnight: { fang:.704, claws:1.001, hollow:1.047 },
  drowned:  { canal:.51 },
  flood:    { canal:.635, current:.471, chain:.723 },
  quay:       {harbor:.906},
  skiff:      {harbor:.834,capstan:.733},
  ark:        {harbor:.986,capstan:1.019},
  suspended:  {harbor:.397,capstan:.117},
  holdfast:   {harbor:.733,capstan:1.07,ballast:.949},
  rain:       {shuttle:.872},
  cord:       {shuttle:.824,lattice:.74},
  weaver:     {shuttle:.891,lattice:.966},
  unthread:   {shuttle:.338,lattice:.086},
  brocade:    {shuttle:.661,lattice:.993,filament:.918},
  wash:       {mirror:.889},
  paper:      {mirror:.793,hooves:.714},
  hart:       {mirror:.965,hooves:.971},
  reflection: {mirror:.353,hooves:.069},
  negative:   {mirror:.763,hooves:1.016,shadow:.983},
  ...suites,
  ...woodMixes,
};
const bpm = {}, period = {};
for(const [name,level] of Object.entries(parts)){
  const stem=Object.keys(level)[0];
  bpm[name]=paces[stem];
  const clock=clockFor[name]||paces[stem];
  period[clock]=Math.max(period[clock]||0,cycles[stem]);
}
export const tempo = key => bpm[key] ?? paces.canal;
// Legacy shared water themes still intentionally synchronize by pace. A
// separately written room need not inherit their phrase at the same tempo.
export const scoreClock = key => clockFor[key] || tempo(key);
export const cycleLength = key => period[scoreClock(key)];

// Each approach uses the opening voice of the fight ahead. Entering a new
// street with the same music must not reset the phrase or decode it again.
const districts={ south:'quay',east:'rain',west:'wash' };
const courts={ Keel:'quay',Loom:'rain',Ink:'wash' };
const skirmishes={ kiln:'skiff',parade:'cord',thicket:'paper',watchman:'watch' };
const changes={
  ark:['suspended','holdfast'], weaver:['unthread','brocade'], hart:['reflection','negative'],
};
const nextVoices={
  quay:['capstan'], rain:['lattice'], wash:['hooves'],
  skiff:['ballast'], cord:['filament'], paper:['shadow'],
  ark:['ballast'], weaver:['filament'], hart:['shadow'],
  suspended:['ballast'], unthread:['filament'], reflection:['shadow'],
  holdfast:[], brocade:[], negative:[],
};
// The title screen player uses the actual in-game arrangements. It holds
// no independent audio source or save state.
export const program = [
  {title:'水下第三声', place:'沉舟埠', mixes:['shore','combat','watch']},
  {title:'熄灯以前', place:'食灯兽穴', mixes:['teeth','fire','midnight']},
  {title:'百舟过顶', place:'泊潮坞', mixes:['quay','ark','holdfast']},
  {title:'穿针雨', place:'听雨楼', mixes:['rain','weaver','brocade']},
  {title:'影在水先', place:'洗月汀', mixes:['wash','hart','negative']},
  ...nocturnes,
];
export const takes=['初声','交锋','高潮'];
export const studio = m => m?.type==='score' ? m : m?.rack;
export function movement(s) {
  const t=s.tide;
  const desk=studio(s.panel);
  if (desk) return program[desk.song].mixes[desk.mix];
  if (!s.run) return 'shore';
  if (s.death) return 'drowned';
  if (s.cut) return s.cut.name==='finalBook'&&t.chronicle?.modern?
    recordMusic(s.cut):wakeMusic[s.cut.name]||(s.cut.name==='bowlDown'?'vowWay':s.cut.name);
  if (t.stopped) return 'still';
  if (t.relaying) return t.relaying.tick ? 'flood' : 'depth';
  if (t.pressure) {
    const n=t.pressure.tick;
    return n>=170 && n<=245 ? 'held' : 'hoist';
  }
  if (t.turn) return t.arc?'fordTurning':'hoist';
  const forest=!s.fight&&woodlandMovement(s);
  if(forest)return forest;
  const under=waterMusic(s);
  if(under)return under;
  if (s.fight) {
    const key=s.fight.key;
    if (key==='hunt') {
      if (t.stageSeen===2) return s.enemies[0]?.phaseTime>0 ? 'swallow' : 'midnight';
      return 'fire';
    }
    const turn=changes[key], boss=s.enemies[0];
    if (turn && boss?.phase===2) return turn[boss.phaseTime>0 ? 0 : 1];
    if (skirmishes[key]) return skirmishes[key];
    return parts[key] ? key : 'combat';
  }
  if (s.id==='Haven') return 'market';
  if (s.p.floor < -1) return 'depth';
  const letter=backwashScore(s);
  if(letter)return letter;
  const street=courts[s.id] || districts[wards[s.id]?.ward];
  if (street) return street;
  if (t.route==='reply') return 'answer';
  return 'shore';
}

export function incoming(s,key) {
  if (!s.run || s.tide.stopped) return [];
  if(s.id==='DryHeart'&&!s.fight&&!s.cut&&s.tide.chronicle?.modern&&s.tide.arc?.verdictPending)
    return ['bookBank','bookInk'];
  const around=tailraceMusicWarm(s);
  if(around&&(key==='lungWay'||key==='cogWay'))return [...nextIn[key],around];
  if (nextIn[key])return nextIn[key];
  if (nextVoices[key]) return nextVoices[key];
  if (key==='woodGate')return ['fang','claws'];
  if (key==='fire'||key==='swallow'||key==='teeth') return ['hollow'];
  if (s.id==='Hunt' && s.tide.ledger.watch && !s.tide.ledger.hunt && !s.fight) return ['fang','claws'];
  if (key==='midnight') return ['canal'];
  if (s.id==='Docks' || s.id==='Grove' || s.id==='Hunt') return ['current','chain'];
  return ['saffron'];
}

// A short attack at any beat. No waiting for the start of a bar, and no
// restarting an eight-bar phrase after each skirmish. Keep the same origin
// through both phases so the stagger and the counter land over one pulse.
export function envelope(previous,name) {
  if(woodSwells[name])return woodSwells[name];
  if(fadeIn[name])return fadeIn[name];
  if (['suspended','unthread','reflection'].includes(name)) return .098;
  if (['holdfast','brocade','negative'].includes(name)) return .126;
  if (['skiff','cord','paper','ark','weaver','hart'].includes(name)) return .231;
  if (name==='held' || name==='swallow') return .129;
  if (name==='midnight') return .113;
  if (name==='drowned') return .67;
  if (name==='teeth') return .732;
  if (previous==='held') return .564;
  return parts[name].chain || name==='fire' ? .278 : 1.136;
}

export const loopOffset = (when,origin,seconds) => ((when-origin)%seconds + seconds)%seconds;
