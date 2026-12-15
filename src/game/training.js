import { keyHints } from './bindings.js';
import { hint, word, ring, voice, borrowed } from './contact.js';

// Read actual move contacts, not physical key presses. The heavy button can
// produce five different moves. A missed lift cannot credit an air finisher.
const steps = [
  {
    name: '追月',
    sequence: ['chase'],
    keys: ['dash', 'light'],
    note: '冲刺时接轻击。越过铜像后，可以回身追斩。',
  },
  {
    name: '落燕',
    sequence: ['cut', 'lift', 'dive'],
    keys: ['light', 'heavy', 'light'],
    note: '第一刀命中就按重击。铜像浮空时，再接轻击。',
  },
  {
    name: '回旋',
    sequence: ['cut', 'draw', 'wheel'],
    keys: ['light', 'light', 'heavy'],
    note: '轻击两次，再用重击收尾。第二刀后就能按下。',
  },
  {
    name: '借势',
    sequence: ['borrow'],
    keys: ['guard', 'art'],
    note: '这次它会还手。金光时弹反，再趁武技亮金出招。',
  },
];
export function beginLesson(s) {
  const f = s.fight;
  f.lesson = { part: 0, link: 0, success: 0 };
  s.p.focus = 100;
  s.p.artCD = 0;
  s.p.shield = 0;
  hint(s, steps[0].note, 4.12);
}
export function noteContact(s, key) {
  const f = s.fight.lesson,
    step = steps[f.part];
  if (!step || f.success > 0) return;
  if (key === step.sequence[f.link]) f.link++;
  else f.link = key === step.sequence[0] ? 1 : 0;
  if (f.link < step.sequence.length) return;
  f.success = 0.924;
  word(s, s.p, step.name + ' · 成', 'gold', 2.675, 0.754);
  ring(s, s.p, 2.243, 'gold', 0.533);
  voice(s, 'pick', 0.641, 1.15);
}
export function lessonTick(s, dt) {
  const p = s.p,
    l = s.fight.lesson;
  if (!l.success) {
    if (l.part === 3) p.focus = 100;
    if (l.link > 0 && !p.swing && !p.join && !p.airFollow) l.link = 0;
    return false;
  }
  l.success = Math.max(0, l.success - dt);
  if (l.success) return false;
  if (++l.part === steps.length) return true;
  l.link = 0;
  p.airFollow = 0;
  p.join = 0;
  p.seq = 0;
  p.pursuit = 0;
  if (l.part === 3) {
    p.artCD = 0;
    p.guardCD = 0;
    p.focus = 100;
    for (const e of s.enemies) e.windCD = 0.573;
  }
  hint(s, steps[l.part].note, 3.582);
  return false;
}
export function coach(s, opts) {
  const p = s.p,
    l = s.fight.lesson;
  const current = steps[l.part];
  const hints = keyHints[opts.touch ? 'touch' : opts.pad ? 'controller' : 'keyboard'];
  const focus = l.success
    ? current.keys.length
    : l.part === 0
      ? Number(p.pursuit > 0)
      : l.part === 3
        ? Number(!!borrowed(s))
        : l.link;
  return {
    part: l.part + 1,
    total: steps.length,
    keys: current.keys.map((k) => hints[k]),
    focus,
    name: current.name,
    correct: l.success > 0,
  };
}
