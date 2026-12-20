import {canvasMemo} from '../ebb/canvas-yard.js';
import {washRecord} from '../ebb/wash-shelf.js';
// The story index reads the real voyage ledger. Opening a book, viewing
// the credits, or hearing a future hint never writes a victory or a discovery.
import { bestiary } from '../catalog.js';
import { areas,dist,lineFree } from '../land.js';
import { enemyAt,roomAt } from './script.js';
import {paperPractice} from '../ebb/paper-road.js';
import {docketMemo} from '../ebb/docket.js';
import {paperLand,paperRelay,paperHanded} from '../ebb/paper-home.js';
import {validSky,skyTitle,skyLesson} from '../ebb/sky-survey.js';
import {basinWitnesses} from '../ebb/basin-witness-layout.js';
import {dawnMemory,validDawn} from './market-dawn.js';
import {reelMemory,validReelExit} from '../ebb/reel-exit.js';
import {letterMemo,validBackwash} from './backwash.js';
import {wharfEvidence,validWharf} from './wharf-survey.js';
import {harborClue,validHarbor,seenHarbor} from './harbor-layout.js';
import {goodsLedger,westFreight,validWest} from './port-quarter.js';
import {coldNote} from '../ebb/kiln-way.js';
import {carpStory} from '../ebb/sounding-carp.js';
import {kilnTrace,kilnTraceLine} from '../ebb/kiln-trace.js';
import {serviceOpen,serviceNote} from '../ebb/machine-cut.js';
import {wickRoster} from '../ebb/backstage.js';
import {winterLedger,winterOpen} from '../ebb/winter-banks.js';

export const chapterOrder=Object.freeze([
 {id:'ferry',name:'第一章 · 沉舟送药',need:s=>!!s.heard.kindle,
  line:'河牌把涨潮提前了一格；两张小船票和一口药箱却还拴在桥下。阿釜把灯交给你，第三声不能由值闸的人代敲。'},
 {id:'meal',name:'第二章 · 碗底有城',need:s=>!!s.tide.arc?.chapter,
  line:'东闸打开后，汤摊仍听见水下敲碗。揭开碗盖，沿退潮台去找被旧簿抹掉的住户。'},
 {id:'banks',name:'第三章 · 六岸有名',need:s=>Object.keys(s.tide.ledger).some(x=>x.startsWith('undertow')),
  line:'六岸各把一个人留在器物里。印只作证，寄到的信却能把活人的话放回水道。'},
 {id:'bell',name:'第四章 · 第七声',need:s=>!!s.seen.DryHeart,
  line:'掌钟人要你按找回的顺序还响；在替那只空碗作答之前，不需要把另外两岸说成不存在。'},
 {id:'photo',name:'尾声 · 截住一寸光',need:s=>!!s.tide.arc?.epilogue,
  line:'钟下帘子后另有三场留影。合照记录来过的人，不会把你已经作出的回答改掉。'}
]);
const forms=[
 ['letgo','放行','河印至少四枚；听完第七声后把路留给活人。'],
 ['remember','刻名','河印至少四枚；听完第七声后将他们写回航簿。'],
 ['answer','代响','六枚河印、六件信物；由你代空位响最后一道。'],
 ['home','第七只碗','六枚河印、六件信物、六个不同收件人都收到信；按应声次序回退潮台。']
];
const people={
 potter:['阿釜','船票背面是药费。交灯不是要你替他打仗，而是给留在两岸的人留下能应答的路。',s=>s.heard.kindle&&!s.cut||s.tide.receipt],
 cabin:['桥下两个孩子','一人敲铜管，一人托住箱绳。涨潮时，药箱和船不能同时离开桥影。',s=>s.tide.route==='turn'||s.tide.signal],
 nightkeepers:['夜闸值房两人','一人要留下熬药用的水，一人要放走最后一班船。拿到交班牌才知道谁先松手。',s=>!!s.tide.arc?.lockSigned]
};
export const landingTrace=Object.freeze({x:9.73,y:58.62});
const lesson={
 KilnOx:'先找开着的真炉口。白角不再转，才向侧面闪；场地其余两口炉仍能踩过。',
 Moth:'腹灯先收，再亮金；用弹反隔断那一下，冲步只避命中，不会自动追敌。',
 Hauler:'钩索拖的是落点；走向索工逼它放线，再从侧面落刀。',
 Snail:'它沿光线给同伴续灯，等光先接上，再横穿打断。',
 Hound:'两盏火各有一侧能绕。第二式火焰倒卷，别在爪落地前追着头打。',
 GateWeight:'肩先沉、砣才落；被它看见的位置会被配重堵住。靠近还能用重击卡砣。',
 TideGaugeKeeper:'白轮能同时改变低地水线和安全走向；砣声不能签字时，只追浮标尖端反而吃亏。'
};
const easy=x=>Object.hasOwn(bestiary,x)&&typeof bestiary[x].zh==='string';
export const activeChronicle=s=>s.tide?.chronicle?.v===1&&s.tide.chronicle.modern;
const seenMap=s=>s.tide.chronicle?.foes??{};
const allowedPlaces=key=>Object.hasOwn(areas,key)&&!['Shore','Credits'].includes(key);
const caps={foes:Object.keys(bestiary).length,places:Object.keys(areas).length};
export function startChronicle(s,recalled=null,modern=true){
  s.tide.chronicle={v:1,modern,foes:{},recalled,act:null};
}
export function modernCopy(s){
  if(!s.tide.chronicle)startChronicle(s,null,false);
}
export function recallLedger(s){
  if(!s?.tide?.arc?.epilogue)return null;
  const found=confirmedFoes(s);
  return {
    foes:Object.keys(found).filter(easy).sort(),places:Object.keys(s.seen).filter(x=>s.seen[x]&&allowedPlaces(x)).sort(),
    endings:forms.filter(([k])=>s.tide.arc.decisions.includes(k)).map(([k])=>k)
  };
}
export function meetFoes(s,screen){
 const ch=s.tide?.chronicle,b=s.fight;
 if(!ch||!b||b.practice||s.cut||s.death)return;
 for(const e of s.enemies){
  if(!e.hp||!easy(e.model)||e.gather>.17||dist(s.p,e)>17.65||
    screen&&!screen(e)||!lineFree(s.id,s.p,e,.174))continue;
  const ready=e.attack?.stage==='live'?2:1;
  if((ch.foes[e.model]||0)<ready)ch.foes[e.model]=ready;
 }
}
function confirmedFoes(s){
 const found={...seenMap(s)},t=s.tide;
 // Old saves have no eye-witness tags. Only a genuine won roster establishes
 // encounters; it does not manufacture discovered bonus enemies.
 for(const [key,v] of Object.entries(t.ledger)){
  if(v!=='won'||!s.seen[roomAt[key]])continue;
  for(const id of enemyAt[key]||[])if(easy(id))found[id]=2;
 }
 return found;
}
export function chapterBeat(s,won){
 const m=s.tide.chronicle;
 if(!m||!s.tide.ledger.hunt||m.act||!activeChronicle(s))return;
 m.act={at:s.now,outcome:won?'opened':'withdrawn'};
}
export function sceneHint(s){
 if(!activeChronicle(s))return null;
 const a=s.tide.chronicle.act;
 if(s.cut||s.death||s.panel||s.countdown)return null;
 if(s.id==='Registry'&&s.fight?.registryRules){
   const e=s.enemies.find(q=>q.hp&&q.model==='NailSeal');
   if(e?.phase>1&&e.phaseTime>.872)return {kind:'phase',at:1.25-e.phaseTime,title:'第二式 · 转印',text:'第二块印转过了方向。看清新的白槽。'};
 }
 if(s.id==='Landscape'&&s.fight?.brushFerry){
   const e=s.enemies.find(q=>q.hp&&q.model==='Shanshui');
   if(e?.phase>1&&e.phaseTime>.91)return {kind:'phase',at:1.25-e.phaseTime,title:'第二式 · 朱印回追',text:'墨河仍有缺口。朱印会照着旧脚印落下。'};
 }
 if(s.id!=='Hunt')return null;
 if(a&&!s.fight&&s.now-a.at<4.31){
   const text=a.outcome==='opened'?'旧簿写着关门，你救下的是沿堤回家的一条路。':'没能打倒守闸兽。东堤仍有另一条路可以回去。';
   return {kind:'end',at:s.now-a.at,title:a.outcome==='opened'?'东堤放行':'灯熄之后',text};
 }
 const e=s.enemies.find(o=>o.hp&&o.model==='Hound');
 return e?.phase===2&&e.phaseTime>1.02?{kind:'phase',at:e.leap-e.phaseTime,title:'第二式 · 灯焰倒卷',text:'两侧的灯同时翻向水边'}:null;
}
export const firstLines={
 kindle:[
  ['别开闸。水牌早了一格，桥下还有两个孩子。','船工'],
  ['药箱和船拴在一起。再拉一下，就只能留下一样。','阿釜'],
  ['收讫早已盖章。水里的手，却还没接过药。','药票背面'],
  ['你拿这盏灯。第三声由你去应，别让水牌替你答。','阿釜'],
 ],
 teeth:[
  ['它不是守船，是在守「不许回头」的旧令。','桩牌'],
  ['两盏灯照着门轴，爪一落，逃路只剩东堤。','水面的倒影'],
  ['第三声。让东边的人也听见。','旅人'],
 ]
};
function entries(s,category,old){
 const t=s.tide,ch=t.chronicle,known=confirmedFoes(s),prior=old?ch?.recalled:null;
 const roster=Array.from(new Set([...Object.keys(known),...(prior?.foes||[])])).filter(easy).sort((a,b)=>bestiary[a].zh.localeCompare(bestiary[b].zh,'zh-CN'));
 const memory=t.arc?.decisions||[];
 switch(category){
  case 'story':{
    const seen=chapterOrder.filter(x=>x.need(s)).map(({id,name,line})=>[id,name,line]);
    const receipt=basinWitnesses[ch?.under?.witness];
    if(receipt)seen.push(['basinWitness',receipt.name,receipt.line]);
    if(ch?.under?.rubbed)seen.push(['bowl','碗沿缺口拓纸','缺口旁的潮籍把阿釜划掉半个字。退潮台的路可以自由选，拓纸不会替你锁门。']);
    if(paperLand(s))seen.push(['nameEaves','藏名檐的回路',paperHanded(s)?paperRelay(s).line:paperRelay(s).relayLine]);
    if(paperHanded(s))seen.push(['eavesReceipt',paperRelay(s).receiver,paperRelay(s).hand]);
    if(docketMemo(s))seen.push(['docket','木柄与没有名字的一行',docketMemo(s)]);
    if(ch?.starSurvey)seen.push(['stars',skyTitle,skyLesson]);
    const reel=reelMemory(s);
    if(reel)seen.push(['reelReceipt',reel[1],reel[2]]);
    if(serviceOpen(s))seen.push(['weightService',serviceNote.name,serviceNote.body]);
    if(t.arc?.wickRoster)seen.push(['wickRoster',wickRoster.name,wickRoster.body]);
    if(t.arc?.washAccount)seen.push(['washAccount',washRecord.name,washRecord.body]);
    if(t.arc?.canvasMemo)seen.push(['canvasMemo',canvasMemo.name,canvasMemo.body]);
    if(winterOpen(s))seen.push(['winterWeir',winterLedger.name,winterLedger.text]);
    const letter=letterMemo(s);
    if(letter)seen.push(['backwashLetter',...letter]);
    if(t.arc?.coldEarBowl)seen.push(['coldEarBowl',coldNote.title,coldNote.story]);
    if(t.arc?.nightCarp)seen.push(['nightCarp',carpStory.title,carpStory.body]);
    if(kilnTrace(s))seen.push(['kilnBowl','留着缺口的碗',kilnTraceLine(s)]);
    if(paperPractice(s)?.crossed)seen.push(['paper','白页渡没有画满','你从两头墨迹间亲自走过。那条没画满的河，让无边卷还有地方可以落脚。']);
    if(ch?.under?.echo)seen.push(['echo','退潮台的第一封回声','拿'+areas[ch.under.echo].zh+'亲手拾来的纸笺看过。愿意回一句，才知道要往灯下面找谁。']);
    if(t.route){
     const text=t.route==='turn'?'你转桥救了船，两个孩子的物证会跟到汤摊。':
       t.route==='reply'?'你绕到桥下回声，引出了另一种退水救援。':'你先走直桥到了早市，药票的缺角仍能回头找。';
     seen.splice(1,0,['branch','这一章选了哪条路',text]);
    }
    if(ch?.trace)seen.push(['awning','东桩棚下的刮痕','真水线不在刻牌上。旧槽边的小绳结朝向北桥，西轮开桥，桥腹的铜管另有回声。']);
    if(t.ledger.hunt==='won'&&s.p.sluice)seen.push(['eastDyke','东堤的放行牌','旧簿命闸工关门。第三声过后，东闸沉下砣，挂出了放行牌；东堤真能走回无眠集。']);
    if(t.letter)seen.push(['tag','东桩药票','看过货签才知道收件人。带它去无眠集核对，手里握的是纸，不是一声“任务完成”。']);
    for(const [id,name,line] of forms)
     if(memory.includes(id)||prior?.endings.includes(id))seen.push([id,'结局 · '+name,line]);
    for(const k of ch?.wharf||[]){const q=wharfEvidence[k];if(q)seen.push(['wharf/'+k,q.name,q.text]);}
    if(westFreight(s))seen.push(['westWing',goodsLedger.name,goodsLedger.text]);
    if(seenHarbor(s))seen.push(['harborManifest',harborClue.name,harborClue.text]);
    seen.push(...dawnMemory(s));
    return seen;
  }
  case 'people':return Object.entries(people).filter(([,q])=>q[2](s)).map(([id,[title,text]])=>[id,title,text]);
  case 'mobs':case 'bosses':return roster.filter(id=>!!bestiary[id].boss===(category==='bosses')).map(id=>
    [id,bestiary[id].zh,(known[id]===2||prior?.foes.includes(id))?(lesson[id]||'走到有效距离再出刀；等起手定向后，先试侧步，不连追第二下。'):
      '见过轮廓，还没在这一轮见到完整起手。']);
  default:{
    const sites=Object.keys(s.seen).filter(x=>s.seen[x]&&allowedPlaces(x));
    return Array.from(new Set([...sites,...(prior?.places||[])])).map(id=>
      [id,areas[id].zh,s.seen[id]?(areas[id].story||'脚下的地形已经踏过。看真正的桥口与地势，不循天际直线追。'):
        '上个夜晚曾经来过。这个夜晚还没到。']);
  }
 }
}
export const indexSubjects={story:'篇章',people:'人物',mobs:'常敌',bosses:'首领',places:'地标'};
export function indexRows(s,category,old=false){
 return Object.hasOwn(indexSubjects,category)?entries(s,category,old):[];
}
export function validChronicle(s){
 const m=s.tide.chronicle;
 if(!m)return m==null;
 const f=m.foes,r=m.recalled,a=m.act;
 const list=(q,n,fn)=>Array.isArray(q)&&q.length<=n&&new Set(q).size===q.length&&q.every(fn);
 return m.v===1&&typeof m.modern==='boolean'&&f&&typeof f==='object'&&!Array.isArray(f)&&
   Object.entries(f).length<=caps.foes&&Object.entries(f).every(([k,v])=>easy(k)&&[1,2].includes(v))&&
   (m.trace==null||m.trace===true&&s.tide.letter&&s.seen.Docks)&&validSky(s)&&validDawn(s)&&validReelExit(s)&&validBackwash(s)&&validWharf(s)&&validHarbor(s)&&validWest(s)&&
   (!r||list(r.foes,caps.foes,easy)&&list(r.places,caps.places,allowedPlaces)&&list(r.endings,4,k=>forms.some(x=>x[0]===k))&&r.endings.length>0)&&
   (!a||(Number.isFinite(a.at)&&a.at>=0&&a.at<=s.now+.00001&&
    ((a.outcome==='opened'&&s.tide.ledger.hunt==='won')||(a.outcome==='withdrawn'&&s.tide.ledger.hunt==='lost'))));
}
