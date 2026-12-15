import { local, areas, offset, dist, patchAt, pi } from './world.js';

export const guardians = { Garden: 'Crane', Rain: 'Carp', Works: 'Kiln' };
export const elite = (e) => ['Regent', 'Crane', 'Carp', 'Kiln'].includes(e.kind);
export const neck = (e) => offset(e, e.angle + pi, 1.568);
export const valves = [
  [-3.15, -2.665],
  [3.15, 2.665],
].map((p) => local('Works', p));
export const chalices = (s) => areas.Rain.targets.map(([x, y]) => local('Rain', s.rainStep ? [-y, x] : [x, y]));
// The brass heads already on the Sculta pier, in their authored world positions.
export const cleats = [
  [10.5, -1.771],
  [12.817, 3.011],
  [15.134, -1.771],
].map((p) => local('Quay', p));
export function shipLamp(s) {
  const t = s.tide;
  const u = s.swell ? (t - s.swell.at) / 1.969 : 0;
  const tug = u > 0 && u < 1 ? Math.sin(pi * u) * s.swell.side : 0;
  return local('Quay', [
    9.055 + 1.104 * Math.sin(t * 1.07) + Math.abs(tug) * 0.72,
    0.62 + 1.653 * Math.sin(t * 1.37 + 0.38) + 1.844 * tug,
  ]);
}
export const kitchenBoons = ['decoy', 'chilli'];
export const mailSites = ['Garden', 'Rain', 'Works', 'Quay', 'Atrium'];
const corners = [
  [-12.63, -7.04],
  [12.912, 6.965],
  [12.83, -6.65],
  [-12.62, 7.08],
];
export function courier(s, site = s.zone) {
  const i = mailSites.indexOf(site);
  if (i < 0 || s.letters.includes(site)) return null;
  const k = ((s.seed >>> (2 * i)) + i) % 4;
  return local(site, corners[k]);
}
export const post = {
  Garden: [
    '有个孩子写给昨天的自己。纸的背面画着半只翅膀。',
    'A child wrote to yesterday. Half a wing is drawn on the back.',
  ],
  Rain: [
    '蓝墨水洇开了。只剩一行小字，「挑灯的时候，别低头看水。」',
    'Blue ink bled through. “Don’t look down when you light the lamps.”',
  ],
  Works: [
    '一张领料单。白瓷两份，红布一尺。落款是掌柜。',
    'An order for two pieces of porcelain and one length of red cloth. Signed by the keeper.',
  ],
  Quay: [
    '末班船不载影子。有人把「不」字轻轻划掉了。',
    'No shadows on the last boat. Someone has crossed out the first word.',
  ],
  Atrium: [
    '日晷的维修日志只记了一句话，「今天也没有太阳。」',
    'One line in the repair ledger. “No sun today, either.”',
  ],
};
export const wakePoint = (name) =>
  local(name, name === 'Garden' ? [1.38, -1.821] : name === 'Rain' ? [0, -3.788] : [0, -2.55]);
export function lockType(s, k) {
  // Each lock accepts two equivalent actions, so the choice of tool is free.
  return k === 0 ? 'plain' : k === 1 ? 'taut' : 'cross';
}
export function allowed(s, k, t) {
  if (!t) return false;
  const type = lockType(s, k);
  return (
    type === 'plain' ||
    (type === 'taut' && (t.wind >= 0.98 || (!!t.pin && t.steps > 1.51))) ||
    (type === 'cross' && (t.swapped || (!!t.pin && t.steps > 1.51)))
  );
}
export function branchReady(s) {
  if (s.awake.includes(s.zone)) return false;
  if (s.zone === 'Garden') return s.kites.every(Boolean);
  if (s.zone === 'Rain') return s.flow;
  if (s.zone === 'Works') return !s.enemies.length;
  return false;
}
export const targetFor = (s, e) => {
  if (s.decoy && dist(e, s.decoy) < 12 && e.kind !== 'Regent') return s.decoy;
  return s.p;
};
export function objectiveKey(s) {
  if (s.trial) return 'trialHow';
  if (s.locked) return s.enemies.some((e) => e.action === 'cocoon') ? 'breakTies' : 'bossHow';
  if (s.voices.includes(s.zone)) return null;
  if (s.awake.includes(s.zone)) return 'rule' + guardians[s.zone];
  if (s.zone === 'Garden') {
    if (!s.kites[0]) return 'howGarden';
    return !s.kites[1] ? 'taut' : 'cross';
  }
  if (s.zone === 'Rain') return s.rainStep ? 'rotate' : 'howRain';
  if (s.zone === 'Works') return 'howWorks';
  return null;
}
