// Optional calls are answered at most once per voyage, win or lose. Keep
// the two events of a large arena separate: a visitor can leave between them.
export const bills = {
  skiff: ['Keel',['Shears','Puffer'],'剪缆蟹与气鼓豚','蟹钳能弹反，鱼腹鼓起就离远些。'],
  ark: ['Keel',['Ark'],'负舟公','躲开货箱，趁吊臂收起从侧面出刀。'],
  cord: ['Loom',['Brolly','Koi'],'巡雨伞与弦尾鲤','伞下有电。冲过细线，趁它断开追击。'],
  weaver: ['Loom',['Weaver'],'织电伶','青丝护身。冲断它，或用重击穿透。'],
  paper: ['Ink',['Nib','Leaf'],'墨团狸与折纸蝠','墨迹会咬人。纸翼飞出还会折回。'],
  hart: ['Ink',['Hart'],'照水鹿','认准鹿角上的红签。离开自己的脚印。'],
  kiln: ['Kiln',['Shears','Shears','Snail'],'窑头剪匠','先拆蟹钳，留意背灯螺折返。'],
  thicket: ['Bamboo',['Leaf','Nib','Leaf'],'回信的林子','别站在纸翼折返的路上。'],
  parade: ['Signs',['Koi','Brolly','Koi'],'雨夜巡游','闪开鱼尾，冲过电线。'],
  watchman: ['Pharmacy',['Puffer','Hauler','Nib'],'守药人','贴住曳索工，把鱼和狸引开。'],
};
export const mainCalls={
  Keel:['skiff','ark'], Loom:['cord','weaver'], Ink:['paper','hart'],
};
export const wardCalls={ Kiln:'kiln', Bamboo:'thicket', Signs:'parade', Pharmacy:'watchman' };
export const keeps={
  ark:['flare','whirl','shell'], weaver:['haste','frost','lift'], hart:['ink','gild','plunge'],
};
export const phaseNames={ Ark:'百舟悬顶', Weaver:'天衣', Hart:'一鹿两影' };
export function invitation(s,id) {
  const t=s.tide;
  if(mainCalls[id]) {
    const key=mainCalls[id].find(k=>!t.ledger[k]);
    return t.arc?.rallies?.[key]?.held?undefined:key;
  }
  const key=wardCalls[id];
  if(key && t.city?.visited.includes(id) && !t.ledger[key] && !t.arc?.rallies?.[key]?.held)return key;
}
export const nextTip = (s) => {
  const e=s.enemies[0];
  if(e?.model==='Ark' && e.attack?.id==='holdfast') return '靠近亮青灯的渡板';
  if(e?.model==='Weaver' && e.attack?.stage==='wind' && e.attack.left>.196 && e.attack.lines?.some(l=>!l.cut)) return '趁线未红，冲过去扯断它';
  if(e?.model==='Hart' && e.image) return '追有红签的鹿，离开墨迹';
  return bills[s.fight.key]?.[3];
};
