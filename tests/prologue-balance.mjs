// Controlled boss matchup. Both policies get the same legal pre-fight state
// and perfect target bearings. These are rules checks, not human win rates.
import assert from 'node:assert/strict';
import * as J from '../src/prologue/journey.js';
import * as C from '../src/prologue/combat.js';
import * as W from '../src/prologue/world.js';
import * as K from '../src/prologue/craft.js';
import { fight } from './prologue-pilot.mjs';

function play(checkpoint, repeat) {
  const s = J.newJourney(checkpoint);
  if (s.mode === 'film') J.advanceScene(s, true);
  let seconds = 0;
  if (!repeat) seconds = fight(s, 105);
  else
    for (let n = 0; n < 105 * 120; n++) {
      if (s.film?.key === 'split') J.advanceScene(s, true);
      if (s.mode !== 'play' || !s.enemies.length) break;
      const e = s.enemies.find((e) => e.kind === 'Regent');
      const g = e?.action === 'cocoon' ? C.targetList(s).find((x) => !x.cut) : e;
      if (!g) break;
      const a = W.angle(s.p, g),
        d = W.dist(s.p, g);
      const i =
        d > C.range(s) - 1
          ? { x: Math.cos(a), y: Math.sin(a) }
          : { cast: !s.thread && s.p.castCD <= 0.001, aim: a };
      J.step(s, i);
      seconds += 1 / 120;
    }
  return {
    won: s.won,
    seconds: +seconds.toFixed(2),
    cuts: s.stats.cuts,
    hitsTaken: s.stats.hurt,
    splices: s.stats.splices,
    counters: s.stats.perfects,
    phase: s.tier2 ? 2 : 1,
    bossHp: s.enemies.find((x) => x.kind === 'Regent')?.hp ?? 0,
  };
}

export function matchups() {
  const results = [];
  for (const voices of [
    ['Garden', 'Rain'],
    ['Garden', 'Works'],
    ['Works', 'Rain'],
    ['Garden', 'Rain', 'Works'],
  ]) {
    for (const kit of K.looms) {
      for (let n = 0; n < 1 << voices.length; n++) {
        const s = J.newJourney(null, kit, 'night');
        J.advanceScene(s, true);
        Object.assign(s, {
          zone: 'Tower',
          visited: ['Kitchen', 'Atrium', ...voices, 'Tower'],
          awake: voices,
          voices,
          patterns: voices.map((v, i) => K.blessings[v][(n >> i) & 1]),
          anchor: W.local('Tower', [-15.15, 0.834]),
        });
        if (voices.includes('Garden')) s.kites.fill(true);
        J.checkpoint(s);
        const v = J.parseJourney(JSON.stringify(s.save));
        assert.ok(v);
        results.push({ kit, voices, patterns: s.patterns, mixed: play(v, false), tap: play(v, true) });
      }
    }
  }
  return results;
}
