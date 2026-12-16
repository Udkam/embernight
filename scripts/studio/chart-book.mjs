// Combine level data, an input-bound itinerary and browser frames. A declared
// enemy, fake wave or blank marker cannot appear as a verified atlas entry.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {areas} from '../../src/game/land.js';
import {streets} from '../../src/game/tide/ground.js';
import {avenues} from '../../src/game/tide/wards.js';
import {ferries} from '../../src/game/tide/inlets.js';
import {addresses,wardFor,gifts} from '../../src/game/tide/errands.js';
import {clutch,enemyAt,roomAt} from '../../src/game/tide/script.js';
import {bestiary} from '../../src/game/catalog.js';
import {books,ribbons,heart,last,names,islands,creeks,deltaWaves,reel} from '../../src/game/ebb/delta.js';
import {act} from '../../src/game/ebb/oath.js';
import {designs} from '../../src/game/ebb/workshops.js';
import {rites,letter} from '../../src/game/ebb/passage.js';
import {banks} from '../../src/game/ebb/banks.js';

const [input,frames,report='docs/六岸全图.md',finalTape,finalFrames]=process.argv.slice(2);
const load=path=>JSON.parse(readFileSync(path));
const {marks,ledger,arc,seenIDs,tape,history}=load(input),native=load(frames);
const ids=[...streets,...names];
assert.equal(new Set(ids).size,ids.length);
assert.equal(new Set(ids.map(q=>areas[q].zh)).size,ids.length,'distinct Chinese names');
assert.equal(new Set(ids.map(q=>areas[q].x+'_'+areas[q].y)).size,ids.length,'distinct physical centres');
assert.deepEqual(new Set(seenIDs),new Set(ids));
assert.deepEqual(new Set(native.seen),new Set(ids));
assert.ok(native.proof.every(x=>x.id===x.frame&&x.err.length===0));
assert.equal(native.proof.at(-1).id,'Haven');
assert.equal(native.proof.at(-1).key,'marketReturn');
const combat=new Map(),actors=new Set(),duels=new Set();
let count=0;
for(const [key,result] of Object.entries(ledger)){
  assert.equal(result,'won');assert.ok(history[key].seconds>0,key);
  const id=roomAt[key],waves=act[key]||deltaWaves[key]||[enemyAt[key]];
  if(!combat.has(id))combat.set(id,[]);
  const labels=waves.map(w=>w.map(k=>{
    actors.add(k);count++;
    const foe=bestiary[k];if(foe.boss)duels.add(k);
    return (foe.boss?'★':'')+foe.zh;
  }).join('＋')).join(' → ');
  combat.get(id).push(labels);
}
assert.deepEqual(new Set(native.actors),actors);
assert.equal(count,native.proof.at(-1).kills);
assert.ok(duels.size>=15&&actors.size-duels.size>=30&&ids.length>=80);
const core={
 Docks:['北去百灯阶，西走芦苇道','把码头应声钟弹回去或重击敲碎；西北支路可避战。','货签一半，去汤摊合另一半。'],
 Steps:['沉舟埠北边','南北桥直走、把手轮转成东西向或下桥回敲，桥上桥下不同层。','水下回声改变哑钟与撤离路线。'],
 Grove:['桥西的月葬林弯道','钩索夹纸翼；战后寻林西哑钟。','有回声再敲钟可补一盏灯油。'],
 Hunt:['月葬林向北','打掉两面，敲兽门；熄灯后诱撞，辨二连落点。','獒印与东堤退水闸。'],
 Haven:['南北桥北端、东堤回城','热汤摊对货签、换刀谱，翻碗底下潜。','上城与下城双向换乘，收据与旧行程双线保留。'],
 Keel:['沉舟埠以西','敲船钲。读负舟公的船影与拖缆。','船影前后两段守门战。'],
 Ink:['月葬林西侧','点湿石砚。避过鹿影再找水面折返。','照水鹿的倒影与两段守门战。'],
 Loom:['桥东转向雨楼','拨动雨轮。青丝可切，先破一段再穿过。','织电伶的拨弦与两段守门战。'],
};
const surfaces=['长卷与松石','皮影台','金缮瓷','霜花冰网','铜轮漏刻','贴金星图','沉钟六响'];
const evenings=['飞燕木刻','琉璃彩窗','茶山绿版','鲸骨蓝晒','醒狮金红','朝颜晨光'];
const keys=[...Object.keys(avenues),...Object.keys(ferries)];
const all={...avenues,...ferries};
function record(id){
  const o=islands[id],foes=combat.get(id)?.join(' ／ ')||'非战斗';
  const proof=native.proof.find(q=>q.id===id);
  assert.ok(proof&&areas[id].zh===proof.area,id);
  const mark=proof.key;assert.ok(marks[mark]!==undefined,mark);
  let from,story,reward,art;
  if(!o){
    if(core[id]){
      [from,story,reward]=core[id];art=areas[id].zh;
    }else{
      from=keys.map(k=>all[k]).filter(q=>q.street===id||q.end===id).map(q=>q.end==='Viaduct'?'高架栈桥岔口':areas[q.street===id?q.end:q.street].zh).join('、');
      const [name,job,res]=addresses[id];
      art=name;story=job+'。'+res;reward='同行章：'+gifts[wardFor(id)][0]+'（同岸集齐）';
      assert.ok(marks[id+'-act'],id+' interaction');
    }
  }else if(id===heart){
    art='六向渡口，倒挂铜管';from='无眠集热汤摊';story='在桥边看第一段机关，走短渡练习，补给后沿六桥任选。';reward='四印启钟；答过仍能返回上城。';
  }else if(id===last){
    art=surfaces[6];from='退潮台、任意四印';story=o.story;reward='选择放行或刻名，六印六物可代响。';
    assert.equal(arc.epilogue,'answer');
  }else{
    const ward=o.outer?ribbons[o.book]:books[o.book],isLetter=!!letter(id);
    const front=banks[id].list[0]?.type;
    art=(o.outer?evenings[o.book]:surfaces[o.book])+(typeof front==='string'?' · '+front:' · 栈桥岸线');
    from=creeks[id].map(q=>areas[q.to].zh).join('、');story=o.story;
    if(o.quiet){
      reward=designs[o.book].title+'，'+ward.boon;
      assert.ok(arc.workshops.includes(id)&&marks[id+'-discovery']);
    }else if(o.slot===4){
      reward=rites[o.book]+' → '+ward.gift+'。'+ward.blessing;
      assert.ok(arc.secrets.includes(ward.id));
    }else{
      assert.ok(isLetter&&arc.readings.includes(id),id+' lost letter');
      reward=o.outer?o.note:o.slot===5?'取得河印，'+ward.reveal:o.rule+'；找回'+ward.scion+'的信。';
    }
  }
  assert.ok(from&&story&&reward&&art&&!reward.includes('undefined'),id);
  return [areas[id].zh+' · '+id,from,art,story,foes,reward,mark+' @ '+marks[mark]].join(' | ');
}
const lines=[
 '# 断钟长夜 · 六岸全图',
 '',
 '以下为内部验收表，包含剧透。只计亲自走入、可定位、存在遭遇或有叙事/操作回报的独立地点。按 ID、中文地点名、坐标三重去重；同一处潮位、演出、重赛与分波不计新地区。',
 '',
 '上城 '+streets.length+' 处，下城 '+names.length+' 处，共 '+ids.length+' 处。战斗场地 '+combat.size+' 处，首通 '+Object.keys(ledger).length+' 场、'+count+' 个出场位。以本轮结算和渲染共同核对到 '+duels.size+' 种首领与 '+(actors.size-duels.size)+' 种小怪。★ 是首领；箭头是同场下一波，斜线是另一战。',
 '',
 '从片头到回答后回无眠集，seed 214，'+tape.length+' 条输入，原生 EgoLite '+native.proof.length+' 个渲染观察点。最后一栏是回放标记与输入下标，不是秒数。自动化证实功能可达，不等价于审美、平衡或真人验收。',
 '',
 '数据入口：上城 tide/wards、inlets、errands、script；下城 ebb/delta、tributaries；碰撞与导航 land、tide/ground、ebb/survey、projection；谜题 ebb/ferry、workshops；画稿 ebb/murals；重放 tests/ebb-pilot、ebb-bridges。细查时先看 marks 中的入场检查点，再沿同地区前缀找交互、读招或结算。'
];
for(const [label,list] of [['上城',streets],['下城枢纽',[heart,last]],...books.map((b,i)=>[b.name+' / '+ribbons[i].name,[...b.rows,...ribbons[i].rows].map(q=>q[0])])]){
  lines.push('','## '+label,'','| 地区 | 相邻与入口 | 美术地标 | 在场线索或行动 | 遭遇 | 发现、结果或读招 | 回放入口 |','|---|---|---|---|---|---|---|');
  for(const id of list)lines.push('| '+record(id)+' |');
}
// A completed watch and a postscript are distinct. The photobooth is a new
// encounter at an existing coordinate, never a second map pin or imported kill.
if(finalTape||finalFrames){
  assert.ok(finalTape&&finalFrames,'provide both postscript witnesses');
  const run=load(finalTape),stage=load(finalFrames),cut=run.bouts.at(-1);
  const guest=deltaWaves[reel].flat(),all=new Set([...actors,...guest]);
  assert.deepEqual(new Set(run.seenIDs),new Set(ids));
  assert.deepEqual(new Set(stage.seen),new Set(ids));
  assert.deepEqual(new Set(stage.actors),all);
  assert.equal(stage.resources.offline,true);
  assert.deepEqual(stage.resources.external,[]);
  assert.ok(stage.proof.every(x=>x.id===x.frame&&!x.err.length));
  assert.equal(stage.proof.at(-1).key,'marketReturn');
  assert.equal(stage.proof.at(-1).id,'Haven');
  assert.equal(run.arc.epilogue,'home');
  assert.ok(run.arc.cleared.includes(reel)&&run.arc.echoes.some(e=>e.id===last&&e.count>0));
  assert.ok(cut.id===reel&&cut.won&&cut.duration>0&&cut.prints>0);
  const portraits=stage.proof.find(p=>p.key==='portrait');
  assert.ok(run.marks.portrait&&portraits?.id===last&&portraits.mode==='talk');
  const cues=['Pinhole-shade11','Reelrunner-roll1','Apparitor-shade22'];
  const trials=['旧影背光，避开第一次显影','从齿片缺口穿过胶卷','先借旧影，再读第二次换向的曝光'];
  assert.equal(cues.length,guest.length);
  const heads=[...all].filter(k=>bestiary[k].boss).length;
  lines.push('','## 月照暗房 · 钟室的后记','',
    '同一座无名钟室，结局后重访，增加一场三波，不增加地点，不把三波另算三关。首通与后记合计 '+heads+' 种首领、'+(all.size-heads)+' 种小怪，合计 '+ids.length+' 个地区。',
    '','断网从标题走到第七只碗、暗房合照与无眠集，'+run.tape.length+' 条输入、'+stage.proof.length+' 个渲染观察点。后记演出与战斗独立记账，原夜巡击退数保持不变。',
    '','| 波次 | 相遇 | 破解 | 回放入口 |','|---|---|---|---|');
  guest.forEach((key,i)=>{
    const p=stage.proof.find(q=>q.key===cues[i]);
    assert.ok(p&&p.id===last&&p.foes.includes(key)&&p.mode==='battle');
    assert.ok(run.marks[cues[i]]!==undefined);
    const foe=bestiary[key];
    lines.push('| '+(i+1)+' | '+(foe.boss?'★':'')+foe.zh+' | '+trials[i]+' | '+cues[i]+' @ '+run.marks[cues[i]]+' |');
  });
  lines.push('','合照：portrait @ '+run.marks.portrait+'。'+cut.prints+' 次藏光或穿片是这条输入的样本，不是通关条件。');
}
writeFileSync(report,lines.join('\n')+'\n');
console.log(lines[4]);

