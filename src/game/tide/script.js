// On a chapter skip camera, machinery, and sound all follow the same score.
import { bills } from './bills.js';
import { bills as lowerBills } from '../ebb/delta.js';
import {bowlScene,bowlAudio} from '../ebb/bowl-director.js';
import {juryArrival,juryRows,juryCues} from '../ebb/jury-director.js';
import {flueArrival,flueRows,flueCues} from '../ebb/flue-director.js';
import {kilnJoin,kilnRows,kilnCues} from '../ebb/kiln-director.js';
import {wakeScenes,wakeCues} from '../ebb/farewell.js';
import {lockShiftName,lockShiftRows,lockShiftCues} from '../ebb/lock-director.js';
const ride = [
  [.321,'hatch',.73,.94],[.982,'keel',.72,.86],[2.207,'rise',.536,.649],
  [4.566,'bell',.46,1.47],[6.859,'swell',.513,.929],[7.531,'hatch',.51,1.181],
];
export const scenes = {
  ...wakeScenes,
  bowlDown:bowlScene,
  [juryArrival]:juryRows,
  [flueArrival]:flueRows,
  [kilnJoin]:kilnRows,
  [lockShiftName]:lockShiftRows,
  inkPrologue:[
    ['Landscape',1.39,'七秒前，船已经到岸了。','水墨大师'],
    ['Landscape',2.34,'有人踏上去。有人永远差那一步。','卷背的字'],
  ],
  upline: [['Tram',2.15,'',''], ['Tram',4.314,'下一站，击鼓坊。','雨线'], ['Tram',2.256,'','']],
  downline: [['Drums',2.15,'',''], ['Drums',4.314,'末班车，回东岸。','雨线'], ['Drums',2.256,'','']],
  counterweight: [
    ['Sluices',2.073,'',''],
    ['Sluices',2.62,'一边降，一边升。','闸工'],
  ],
  silk: [
    ['Opera',2.073,'',''],
    ['Opera',3.349,'「多捞一条船！」','前排的孩子'],
    ['Opera',3.812,'「慢点，右边那间是我家。」','后排的孩子'],
  ],
  kindle: [
    ['Docks', 3.27, '', ''],
    ['Docks', 1.64, '', ''],
    ['Docks', 2.13, '', ''],
    ['Docks', 4.96, '路上听见敲管子，替我应一声。', '阿釜'],
  ],
  teeth: [
    ['Hunt', 2.166, '', ''],
    ['Hunt', 2.154, '它在等第三声。', '守闸人的口供'],
    ['Hunt', 1.876, '', ''],
  ],
};
export const sceneCues = {
  ...wakeCues,
  bowlDown:bowlAudio,
  [juryArrival]:juryCues,
  [flueArrival]:flueCues,
  [kilnJoin]:kilnCues,
  [lockShiftName]:lockShiftCues,
  inkPrologue:[[.48,'plate',.318,.773],[1.39,'keel',.504,.824],[2.541,'pipe',.46,.972]],
  upline:ride, downline:ride,
  counterweight:[[.287,'keel',.716,.671],[1.373,'pad',.612,.571],[2.124,'swell',.821,.58],[3.07,'pipe',.566,.827]],
  silk:[[.433,'pipe',.578,.81],[.962,'pipe',.602,.895],[1.798,'plate',.74,1.224],[2.94,'hatch',.61,.893],
    [3.313,'keel',.669,.733],[4.488,'swell',.619,.812],[5.678,'crock',.473,.664],[7.761,'pipe',.305,.692]],
  kindle: [
    [0.461, 'pipe', 0.59, 0.92], [1.159, 'pipe', 0.64, 1.03],
    [2.094, 'pipe', 0.83, 0.86], [2.711, 'keel', 0.519, 0.763],
    [3.601, 'hatch', 0.623, 0.682], [4.113, 'rise', 0.413, 0.612],
    [5.344, 'swell', 0.663, 1.17], [6.311, 'crock', 0.864, 1.432],
    [8.864, 'bell', 0.342, 1.52], [10.569, 'note', 0.421, 1.68],
  ],
  teeth: [
    [0.68, 'bell', 0.573, 1.136], [1.167, 'pad', 0.488, 0.613],
    [2.706, 'air2', 0.775, 0.57], [3.69, 'boom', 0.811, 0.737],
    [4.732, 'fracture', 0.648, 0.86], [5.278, 'latch', 0.771, 0.661],
  ],
};
export const cargo = { x: 7.3, y: 57.1 };
export const chime = { x: -45, y: 24.89 };
export const drain = { x: 3.482, y: 27.442, floor: -3.6 };
export const crank = { x: -25.997, y: -13.204 };
export const stall = { x: 0, y: -1.32 };
export const challenge = { x: -43, y: -13.74 };
export const routes = { turn: '转桥救船', rush: '踏桥赶市', reply: '桥下回敲' };
// Used by the director and by the checkpoint reader. An encounter cannot
// be restored under a different cast or on the wrong stretch of the river.
export const enemyAt = { pier:['Moth'], tow:['Hauler'], shoal:['Snail','Moth'], watch:['Twins'], hunt:['Hound'] };
export const roomAt = { pier:'Docks', tow:'Grove', shoal:'Grove', watch:'Hunt', hunt:'Hunt' };
export const clutch = { pier: '引灯蛾', tow: '曳索工', shoal: '背灯螺与引灯蛾', watch: '守闸双生', hunt: '食灯獒' };
export const guardTips = {
  pier: '腹灯收紧时，迎着金光弹反。',
  tow: '靠近曳索工，钩索便会松开。',
  shoal: '冲过光线，切断送给蛾的灯火。',
  watch: '亮面能弹反，暗面向侧方躲。',
  hunt: '等前爪两次落地，再侧身躲扑。',
};
for (const [key,[room,cast,label,tip]] of Object.entries({...bills,...lowerBills})) {
  roomAt[key]=room;
  enemyAt[key]=cast;
  clutch[key]=label;
  guardTips[key]=tip;
}

export function manifest(t) {
  return t.mark ? '药箱贴着学堂的封条。收件人写了两个乳名。' : '药箱上是只缺口碗。收件人叫阿釜。';
}
export function account(t) {
  const found = t.letter, lost = t.route === 'turn';
  if (!found) return '收据上只有半枚印。另一半还挂在码头东桩上。';
  if (t.mark)
    return lost ? '收据背面，两只小手印盖在「药已收讫」上。' : '药箱到了。学堂退了回来，说领药的两个孩子还在船上。';
  return lost ? '阿釜付了两遍药钱。第二遍押上了自己的灯。' : '阿釜拿整条街的药钱，换了两张只许孩子上的船票。';
}
export function lastLine(t) {
  if (t.route === 'turn') return '两个孩子把碗反扣在桌上。碗底，传来三下敲门声。';
  if (t.relayResult === 'opened') return '阿釜拧干袖口。「你看见闸下那些门了？每扇都拴在一盏灯上。」';
  if (t.route === 'reply') return '阿釜吹灭桌上那盏灯。水下，竟浮起一截屋檐。';
  return '汤还烫着。桌下有人在敲，你低头看见了阿釜的灯。';
}

export function feedback(s) {
  const t = s.tide;
  return {
    format: 'embernight-playtest/1', title: '断钟长夜 · 水下第三声', seed: s.seed,
    playedSeconds: Math.round(s.played), route: routes[t.route], bridgeTurns: t.turns,
    keepsakes: [...(t.city?.granted||[])], excursions:[...(t.city?.visited||[])], rides:t.city?.trips||0,
    visits: Object.keys(s.seen).filter((id) => s.seen[id]),
    battles: Object.entries(t.ledger).map(([key, outcome]) => ({
      enemy: clutch[key], outcome, ...t.history[key],
    })),
    technique: s.form, relics: [...s.bag], parryFollowups: t.answers || 0,
    bell: t.drop, companionRescue: t.rescue, relay: t.relayExit || t.relayResult, wavesBlocked: t.held, gate: s.p.sluice,
    receipt: t.receipt && t.letter, chime: t.signal && t.chime,
    seal: !!s.seals.length, finished: t.stopped,
  };
}
