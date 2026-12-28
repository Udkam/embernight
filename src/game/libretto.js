import { gifts } from './tide/errands.js';
import { task, guide, signals } from './tide/story.js';
import {ledgerCards} from './ebb/armory.js';
import { primary } from './layout.js';
import { brief, chainText } from './bindings.js';
import * as W from './land.js';
import { forms, variations, relics, echoes, relicKeys } from './catalog.js';
import { echoOf } from './contact.js';

export const chapters = {
  intro: [
    ['Docks', 4.207, '钟响了七夜。天一直没亮。', '烛河'],
    ['Crown', 3.49, '每响一次，它就从城里偷走一个名字。', '夜钟'],
    ['Haven', 3.534, '我敲开自家的门。娘问我，「孩子，你找谁？」', '家门'],
    ['Docks', 3.149, '爹死了七年。可他留在渡船上的刀，还是热的。', '归航'],
  ],
  sluice: [['Haven', 4.173, '「这一盏，就替我照照水底下的路吧。」', '阿釜 · 沉桥']],
  temple: [['Chapel', 2.94, '守夜堂只教一件事。等刀刃闪过金光，再接住它。', '留手']],
  forge: [['Haven', 3.62, '「你也来买名字？他们连自己的名字都当给了那口钟。」', '无眠集 · 阿釜']],
  vow: [['Hollow', 2.893, '金匣里有谁在敲。敲一下，手心便多出一道裂痕。', '葬金窟']],
  hound: [['Hunt', 3.073, '它把灯一盏一盏地吞下去。像是怕有人循着光，找到墓前。', '百盏祭火']],
  heron: [['Spire', 2.872, '这些纸羽是失了名的家书。它为每一封都飞过了整座城。', '无巢之鸟']],
  crown: [
    ['Crown', 3.101, '司钟人把刀转了半圈。这是爹教我的第一招。', '最后一个醒着的人'],
    ['Crown', 2.832, '「都这么高了。把刀给爹，我们回家。」', '长夜司钟'],
  ],
  tomb: [['Crypt', 3.205, '碑上并排刻着爹和我的名字。两个名字，同一个忌日。', '刻骨']],
  garden: [['Bower', 3.295, '「你们父子都走了。我一个人，记不住两张脸。」', '娘的信']],
  reflection: [['Mirror', 3.711, '我把刀收回鞘中。它却没有。', '倒悬廊 · 镜中人']],
  silence: [['Crown', 3.199, '他低下来，拿额头轻轻碰了碰我的瓷面。', '旧伤']],
  strike: [
    ['Crown', 3.424, '钟响。它归还了全城人的名字，也收走了最后一份代价。', '晨钟'],
    ['Haven', 3.466, '娘这回认出了我。可她指着那张旧相片，问我身旁的人是谁。', '归名'],
  ],
  sever: [
    ['Crown', 3.568, '钟舌落入深井。没有一个名字能再从这里被带走。', '断索'],
    ['Docks', 3.53, '娘还是叫不出我的名字。可她留了两双筷子，等我和爹回来。', '归舟'],
  ],
  whisper: [
    ['Crown', 3.386, '我把碑上的两个名字，写在那封没寄出的家书上。', '还信'],
    ['Bower', 3.54, '黎明时，娘在庭院里收到了信。她轻轻念了一遍，我们便到了家。', '回音'],
  ],
};
export const objects = {
  Docks: { name: '渡灯', action: '换武技' },
  Chapel: { name: '旧铜像', action: '练习招式' },
  Hollow: { name: '无主金匣', action: '立血契' },
  Haven: { name: '阿釜', action: '锻刀、升桥与休息' },
  Bower: { name: '未寄出的信', action: '听风' },
  Crypt: { name: '无字碑', action: '迎战守陵人' },
  Crown: { name: '裂钟', action: '作出选择', offset: [0, -6.142] },
};
export const spot = (id) => W.local(id, objects[id]?.offset || W.areas[id]?.spot);
export function nearby(s, far = false) {
  if (s.tide) return signals(s, far);
  if (s.cut || (s.fight && !s.fight.practice)) return null;
  if (s.fight?.practice) return { id: 'leave', name: '守夜堂', action: '结束练习', pos: s.p };
  const id = s.id,
    item = objects[id];
  if (!item || (id === 'Crown' && !s.done.Crown)) return null;
  const pos = spot(id);
  if (!far && W.dist(s.p, pos) > 3.191) return null;
  let action = item.action;
  if (s.done[id] && ['Crypt', 'Bower', 'Hollow'].includes(id)) action = '回想';
  return { id, ...item, action, pos };
}
export const skillText = (device, spring = false) => [
  [
    '连击　' + chainText(['light', 'light', 'light'], device),
    '按住轻击连刀。' +
      ['鼠标定向。', '右摇杆定向。', '在右侧空白处拖动转身。'][device] +
      '设置中可调索敌。',
  ],
  ...brief.map(([name, actions, how]) => [name + '　' + chainText(actions, device), how]),
  [
    '格挡与破势',
    '长按格挡耗刀意。蓄满重击破黄条，赤焰用冲刺躲。',
  ],
  ['擦身与借势', '擦过攻击，武技变招。近身弹反优先接回澜。'],
  ...(spring ? [
    ['回身挑　' + chainText(['dash', 'heavy', 'light'], device),
      '贴身闪过刀口，双瓣亮起时点重击，反握上挑。挑中再按轻击接落燕，直接轻击则追斩。'],
  ] : []),
  [
    '武技与兽印',
    '命中或弹反积攒刀意。无眠集可换武技。得到獒印后，战斗中' +
      (device === 2 ? '点「食灯」' : '按 ' + primary('interact', device === 1)) +
      '召唤兽印。',
  ],
  ...Object.entries(variations).map(([key, item]) => [forms[key].name + '  →  ' + item.name, item.text]),
];
export const lore = {
  Hunt: '食灯獒倒下，胃里滚出一盏刻着我小名的灯。',
  Spire: '我接住了最后一根羽毛。上面只有一行字。「娘，等我。」',
  Steps: '灯芯里卷着一截旧布，上面绣着一弯月。',
  Grove: '树根下埋着几百块门牌。每一块都被刮去了姓氏。',
  Furnace: '一柄没有主人的刀还在等着淬火。',
  Mirror: '镜子背面，一笔一画刻着小时候练刀的日子。',
  Hollow: '血契已结。匣子里传来一声叹息。',
  Crypt: '我把碑上的字拓在刀鞘里。兴许有人还记得。',
  Bower: '家书折好时，起了风。',
};
export function objective(s) {
  if (s.tide) return task(s);
  const b = s.fight;
  if (b?.lesson) return '四式  ' + (b.lesson.part + 1) + ' / 4   ·   交互可离开';
  if (b?.practice) return '弹反  ' + b.guards + ' / 2   ·   交互可离开';
  if (s.done.Crown) return '走到裂钟前，决定最后一声';
  if (b?.id === 'Mirror' && b.index === 1) return '金光时弹反，夺回招式';
  if (b?.id === 'Steps' && !b.index) return '金光时弹反，接重击';
  if (b) return b.duel ? '击破架势，趁隙重击' : '第 ' + (b.index + 1) + ' / ' + b.waves.length + ' 波';
  if (s.pin === 'Crown' && !s.seals.length) return '先取一枚兽印，再登圣堂';
  if (s.pin && s.pin !== s.id) return '前往' + W.areas[s.pin].zh;
  if (s.id === 'Haven' && !W.raised(s)) return '北侧沉桥  ·  可用灯油升起';
  if (!s.seals.length) {
    if (s.id === 'Docks') return '向北迎战  ·  西边练习  ·  东边立契';
    return '任选一印   西北食灯獒  /  东北绯羽';
  }
  if (!s.done.Mirror) return '通过倒悬廊，去见司钟人';
  return '穿过北桥，登上不鸣圣堂';
}
export function destination(s) {
  if (s.pin && s.pin !== s.id) return s.pin;
  if (s.done.Crown) return 'Crown';
  if (s.done.Mirror && s.seals.length) return 'Crown';
  if (s.seals.length) return 'Mirror';
  if (s.id === 'Docks') return 'Steps';
  if (s.id === 'Hollow' || s.id === 'Furnace' || s.p.x > 8) return 'Spire';
  return 'Hunt';
}
export function guidance(s) {
  if (s.tide) return guide(s);
  const goal = destination(s),
    target = W.areas[goal];
  if (!target) return null;
  const current = W.island(s.p) || s.id;
  const path = W.itinerary(s, current, goal);
  if (!path.length) return { goal, to: goal, pos: spot(goal), label: objects[goal]?.name || target.zh };
  // The direction on a bridge belongs to its destination until both feet reach land.
  const link = path[0];
  return {
    goal,
    to: link.to,
    pos:
      W.atRoad(s.p)?.id === link.id ? W.ahead(link.end, link.yaw, 1.628) : W.ahead(link.start, link.yaw, 1.412),
    label: W.areas[link.to].zh,
    path,
  };
}
export const option = (key, title, text = '', tag = '', icon = 'disc', disabled = false) => ({
  key,
  title,
  text,
  tag,
  icon,
  disabled,
});
export function panel(type, title, items = [], text = '', label = '', back = 'resume') {
  return {
    type,
    title,
    items,
    text,
    label,
    back,
    index: Math.max(
      0,
      items.findIndex((x) => !x.disabled),
    ),
    scroll: 0,
  };
}
export const joinForms = (s, back) =>
  panel(
    'forms',
    '选择武技',
    Object.entries(forms).map(([k, f]) =>
      option(
        'form/' + k,
        f.name,
        f.text,
        s.form === k ? '佩用中' : f.tag,
        { flurry: 'moon', tide: 'fire', veil: 'star' }[k],
      ),
    ),
    '弹反或擦身后，趁武技亮金借势出招。行囊中可查看派生。',
    '渡灯 · 三式',
    back,
  );
export function pickRelics(s, tags = []) {
  const all = W.shuffle(
    s,
    relicKeys.filter((k) => !s.bag.includes(k)),
  );
  const first = all.find((k) => tags.includes(relics[k].kind)) || all[0];
  return first ? [first, ...all.filter((k) => k !== first)].slice(0, 3) : [];
}
export function spoils(s, id, items) {
  const b = s.results;
  return panel(
    'spoils',
    '留下一件遗物',
    items.map((k) => {
      const r = relics[k];
      return option('take/' + k, r.name, r.text, r.kind, r.icon);
    }),
    lore[id] || '灰烬里有东西在发亮。',
    W.areas[id].zh +
      '   /   ' +
      (b?.hurt === 0 ? '无伤  ·  ' : '') +
      '最高 ' +
      (b?.best || 0) +
      ' 连   ·   拾金 ' +
      (b?.gain || 0),
    null,
  );
}
export function market(s) {
  const price = 22 + 18 * s.temper;
  const r = s.offer ? relics[s.offer] : null;
  const list = [
    option(
      'temper',
      '淬火  ' + s.temper + ' / 3',
      '每级提升一成二伤害。',
      s.temper === 3 ? '已满' : price + ' 金',
      'fire',
      s.temper === 3 || s.cash < price,
    ),
    option(
      'buy',
      '' + (r ? r.name : '遗物售罄'),
      r?.text || '今晚的柜子已经空了。',
      r ? '30 金' : '',
      'star',
      !r || s.cash < 30,
    ),
    option(
      'flask',
      '添一盏灯',
      '灯油容量加一，立即装满。',
      s.p.maxFlasks === 3 ? '已购' : '28 金',
      'cross',
      s.p.maxFlasks === 3 || s.cash < 28,
    ),
    option('rest', '歇脚', '恢复生命，补满灯油与刀意。', s.slept ? '已用' : '免费一次', 'cross', s.slept),
    option('change', '改换武技', '更换刀意所驱的招式。', forms[s.form].name, 'wing'),
    option(
      'sluice',
      '升起沉桥',
      W.raised(s) ? '无眠集北桥已通往倒悬廊。' : '北桥直达倒悬廊。也可从对岸免费开桥。',
      W.raised(s) ? '已通' : s.p.flasks ? '一盏灯油' : '灯油不足',
      'oil',
      W.raised(s) || !s.p.flasks,
    ),
  ];
  return panel(
    'market',
    '阿釜的炉边',
    list,
    '「活人用金子，死人用名字。你打算怎么付？」',
    '无眠集   ·   碎金 ' + s.cash,
  );
}
export function cabinet(s) {
  const shown = [
    option(s.form, forms[s.form].name, forms[s.form].text, '武技', 'star', true),
    option(
      'variant',
      variations[s.form].name,
      '擦身闪金时施放。' + variations[s.form].text,
      '借势',
      'star',
      true,
    ),
    ...(s.seals.length
      ? [option('summon', echoes[echoOf(s)].name, echoes[echoOf(s)].text, '兽印', 'wing', true)]
      : []),
    ...s.bag.map((k) => {
      const item = relics[k];
      return option(k, item.name, item.text, item.kind, item.icon, true);
    }),
  ];
  if (s.tide?.voyage) {
    const t = s.tide;
    shown.push(...ledgerCards(s).map(q=>option(q.key,q.title,q.text,q.tag,q.figure,true)));
    shown.splice(1, 0, option('undertow', '回澜', '近身弹反后，立刻按武技绕背。无需刀意。','弹反','wave',true));
    for (const key of t.city?.granted || [])
      shown.push(option(key,...gifts[key],'信物','star',true));
    if (t.letter) shown.push(option('letter','东桩货签', t.mark ? '药箱送往学堂，写着两个乳名。' : '收件人阿釜。缺口碗是印记。','见闻','bell',true));
    if (t.receipt) shown.push(option('receipt','半张收据', t.letter ? '东桩和热汤摊的印记吻合。' : '另一半印记挂在码头东桩上。','见闻','bell',true));
    if (t.musicPaired) shown.push(option('concord','回声', '哑钟与铜管共鸣。多一盏灯油。','见闻','oil',true));
  }
  return panel(
    'bag',
    '行囊',
    shown,
    '淬火 ' +
      s.temper +
      ' / 3     碎金 ' +
      s.cash +
      '     灯油 ' +
      s.p.flasks +
      ' / ' +
      s.p.maxFlasks +
      (s.vow ? '     血契已立' : ''),
    '此夜所得',
    'pause',
  );
}
export const credits = [
  ['配乐', '上城五首   ·   水下第三声   /   熄灯以前   /   穿针雨等'],
  ['新章配乐', '六桥夜航八首   ·   圆桌夜曲七首   /   潮骨原创'],
  ['乐器  /  CC0', 'Versilian Studios Chamber Orchestra 2  ·  Community Edition'],
  ['实录  /  CC0', 'BMacZero  ·  RandomMind   /   OpenGameArt.org'],
  ['音效  /  CC0', 'StarNinjas  ·  Kenney  ·  artisticdude   /   OpenGameArt.org'],
  ['头颈底模  /  CC0', 'MakeHuman  ·  hm08'],
  ['制作', 'Blender  ·  Sculta  ·  Three.js  ·  meshoptimizer  ·  Web Audio'],
];
