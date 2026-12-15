// Record public commands only. A browser can replay this tape at any frame
// rate, on the same fixed tick as the Node test. Markers are not state setters.
import { writeFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { run, circuit, west, east } from './vigil-pilot.mjs';
import { describe } from '../src/vigil/journey.js';

export const routes = {
  lesson: ['Docks', 'Chapel'],
  circuit,
  west,
  east,
  bridge: ['Docks', 'Steps', 'Haven', 'Mirror', 'Spire', 'Bower', 'Mirror', 'Crown'],
  torch: ['Docks', 'Steps', 'Haven', 'Grove', 'Hunt', 'Crypt', 'Mirror', 'Crown'],
};

export function tape(path = circuit, style = 'arc', seed = 214, form = 'flurry', grain = 6, cinema = true) {
  const events = [],
    marks = [];
  let ticks = 0,
    prev = '',
    swing = null,
    counters = {},
    hud = '';
  function mark(name, detail = '') {
    marks.push({ ticks, name, detail });
  }
  function record(j) {
    const press = j.press.bind(j),
      step = j.step.bind(j);
    const track = () => {
      const s = j.s,
        p = s.p,
        f = s.fight;
      const key = s.cut
        ? 'scene/' + s.cut.name + '/' + s.cut.index
        : s.panel
          ? 'page/' + s.panel.type + '/' + s.id
          : s.death
            ? 'death'
            : f
              ? 'battle/' + s.id + '/' + f.index
              : 'visit/' + s.id;
      if (key !== prev) {
        mark('screen', key);
        prev = key;
      }
      if (s.toast && s.toast.msg !== hud) {
        mark('line', s.toast.msg);
        hud = s.toast.msg;
      }
      if (p.swing && swing !== p.swing) mark('move', p.swing.key);
      for (const key of ['flurry', 'tide', 'veil']) {
        const index = key + 'Plus';
        if ((s.stats.moves[index] || 0) > (counters[index] || 0)) mark('variant', key);
        counters[index] = s.stats.moves[index];
      }
      swing = p.swing;
      for (const e of s.enemies) {
        const tag = 'a' + e.id;
        const next =
          e.model +
          (e.phaseTime
            ? '/phase'
            : e.dial
              ? '/hand/' +
                e.dial.ordinal +
                (e.dial.hit ? '/hit' : e.dial.cue ? '/gold' : e.dial.locked ? '/lock' : '/chase')
              : e.attack
                ? '/' + e.attack.id + '/' + (e.attack.cue ? 'gold' : e.attack.stage)
                : e.stagger
                  ? '/broken'
                  : '');
        if (counters[tag] !== next) mark('foe', next);
        counters[tag] = next;
      }
      for (const k of ['guards', 'evades', 'kills', 'executes', 'bells', 'wounds', 'arts', 'echoes']) {
        if (s.stats[k] > 0 && counters[k] !== s.stats[k]) mark(k, s.stats[k]);
        counters[k] = s.stats[k];
      }
    };
    function idle(time) {
      const n = Math.floor(time * 120);
      for (let i = 0; i < n; i++) j.step();
    }
    j.press = (key) => {
      const { panel, cut } = j.s;
      if (cinema && panel) {
        const wait = {
          title: 2.236,
          seal: 1.753,
          spoils: 1.671,
          choice: 1.839,
          forms: 1.682,
          market: 0.554,
          talk: 1.343,
        };
        idle(wait[panel.type] || 0.316);
      }
      if (cinema && cut && key === 'skip') {
        idle(cut.rows.reduce((sum, row) => sum + row[1], 0) - 0.107);
        if (j.s.cut !== cut) throw Error('Unexpected scene transition');
      }
      events.push(key);
      press(key);
      track();
    };
    j.step = (input = {}) => {
      const { x = 0, y = 0, light, heavy, guard } = input;
      const mask = (light ? 1 : 0) | (heavy ? 2 : 0) | (guard ? 4 : 0);
      const latest = events.at(-1);
      if (Array.isArray(latest) && latest[0] < 3000 && latest[1] === x && latest[2] === y && latest[3] === mask)
        latest[0]++;
      else events.push([1, x, y, mask]);
      step(input);
      ticks++;
      track();
    };
    track();
  }
  const { s, summary } = run(path, style, seed, form, grain, record);
  return { seed, style, grain, form, path, events, ticks, marks, summary, expected: JSON.parse(describe(s)) };
}

export function playback(t, j) {
  for (const key of t.events) {
    if (typeof key === 'string') {
      j.press(key);
      continue;
    }
    const [n, x, y, mask] = key;
    for (let i = 0; i < n; i++) j.step({ x, y, light: !!(mask & 1), heavy: !!(mask & 2), guard: !!(mask & 4) });
    j.s.notes.length = 0;
  }
  return JSON.parse(describe(j.s));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [path, route = 'circuit', style = 'arc', seed = '214', form = 'flurry', grain = '6', mode] =
    process.argv.slice(2);
  if (!path || !isAbsolute(path) || !routes[route]) throw Error('Provide an absolute path and a named route');
  const test = tape(routes[route], style, +seed, form, +grain, mode !== 'fast');
  writeFileSync(path, JSON.stringify(test), 'utf8');
  console.log(
    test.ticks +
      ' ticks, ' +
      test.events.length +
      ' events, ' +
      test.marks.length +
      ' markers, ' +
      test.expected.mode,
  );
}
