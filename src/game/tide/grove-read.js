// Read only the actors on this bank. Older voyages, other instances of
// these enemies and the combat clock keep their own instructions.
import {ahead,areas,closest,dist} from '../land.js';
import {patterns} from '../catalog.js';
import {onScreenLine} from '../contact.js';
import {wordOf} from '../ebb/oath.js';
import {splitLive} from './first-fork.js';
import {guardTips,chime} from './script.js';
import {groveBank,groveAllowed} from './grove-bank.js';
import {section} from './town-layout.js';
import {counterTarget} from './undertow.js';
import {groveWinch,cableRead} from './haul-cue.js';
import {inkCue,staleInkTip} from './ink-wash-read.js';

const shoal=s=>s.id==='Grove'&&s.fight?.key==='shoal'&&splitLive(s);
const foe=(s,model)=>s.enemies.find(e=>e.model===model&&e.hp>0);
const active=e=>!e?.stagger&&!e?.stun&&['wind','live'].includes(e?.attack?.stage)?e.attack:null;
export const grovePresent=(s,f)=>!!(splitLive(s)&&s.run&&!s.cut&&!f.wardrobe&&!f.home&&!f.river&&
 !['film','ending','title'].includes(f.mode));
// The camera can already be on the next shore before the simulation
// changes room. The paired cut and willow must switch in the same frame.
export const groveInFrame=f=>Math.abs(f.center.x+36)<f.center.w*.5+22.031&&
 Math.abs(f.center.z-19)<f.center.depth+22.031;
export const willowInFrame=(s,f)=>s.id==='Grove'&&f.room===s.id&&groveInFrame(f);

// Project the actual moving lamp filament. The visible dash-width fringe
// ends in round caps, just like closest() in riverBrain.
export function groveBeam(s){
 if(!shoal(s))return null;
 const from=foe(s,'Snail'),link=from?.beam;
 if(!link||from.stagger||link.left<=0)return null;
 const to=foe(s,'Moth');
 if(!to||to.id!==link.to||!onScreenLine(s,from,to))return null;
 const foot=closest(s.p,from,to),gap=dist(s.p,foot);
 return {from,to,foot,left:link.left,dash:gap<.82,cut:gap<1.93&&onScreenLine(s,s.p,foot)};
}

// The authoritative stop is the end of the clipped, locked run. Probe the
// same leading point as collision(), including the second run's shorter cap.
export function groveRun(s){
 if(!shoal(s))return null;
 const e=foe(s,'Snail'),a=active(e);
 if(!a?.locked||(a.id!=='shellRun'&&a.id!=='rebound'))return null;
 const end=ahead(a.origin,a.a,a.reach),probe=ahead(end,a.a,.109);
 const clipped=a.reach<patterns[a.id].reach-.01;
 const wall=clipped&&areas.Grove.walls.find(w=>dist(w,probe)<w.r+e.r+.02);
 const result=wall&&wall.type!=='pit'?'break':clipped&&a.id==='shellRun'?'bounce':'coast';
 return {end,wall:wall||null,result,rebound:a.id==='rebound',from:e};
}

// Stagger alone can mean a parry or a poise break. A scrape only lights
// up on the clipped approach or with evidence of a real collision.
export function groveContact(s){
 if(groveWinch(s)){
  const e=foe(s,'Hauler'),clue=cableRead(s,e);
  if(clue?.state==='snag')return {kind:'catch',point:clue.to,age:0};
  const f=e?.stagger&&s.tide.snags&&s.fx?.find(q=>q.kind==='blink'&&q.tone==='gold'&&
   q.t<q.time&&q.to&&dist(q.to,e)<.91&&areas.Grove.walls.some(w=>w.type!=='pit'&&Math.abs(dist(q,w)-w.r-.105)<.002));
  return f?{kind:'snag',point:f,age:f.t/f.time}:null;
 }
 if(!shoal(s))return null;
 const e=foe(s,'Snail'),a=active(e);
 if(a?.bounce&&a.stage==='wind'){
  const w=areas.Grove.walls.find(q=>q.type==='pit'&&dist(e,q)<q.r+e.r+.14);
  if(w)return {kind:'ripple',point:a.locked?a.origin:e,age:a.winded/a.wind};
 }
 const f=e?.stagger&&s.tide.crashes&&s.fx?.find(q=>q.kind==='smash'&&q.tone==='gold'&&q.t<q.time&&
  Math.abs(q.r-e.r-1.894)<.001&&dist(q,e)<.93);
 if(f)return {kind:'smash',point:f,age:f.t/f.time};
 const run=groveRun(s);
 if(run?.wall&&run.result!=='coast')return {kind:run.result,point:run.end,age:0};
 return null;
}

const struck={stump:'残桩',tree:'树干',bell:'哑钟'};
const cleared=s=>s.fight.index+1<s.fight.waves?.length?'水声又近了 · 留意下一波':'林中静了下来';
function towCue(s){
 const e=foe(s,'Hauler'),a=active(e);
 if(a?.id==='lean')return '肩撞将至 · 侧闪或弹反';
 if(a?.id==='moor'){
  const hit=cableRead(s,e);
  if(hit?.state==='snag')return '绳钩将卡在'+struck[hit.wall]+'上';
  if(hit?.state==='slack')return '钩索松了 · 贴身还击';
  return hit?'绳路已定 · 侧走离开':'引钩索绕树 · 残桩也能挡';
 }
 const bat=foe(s,'Leaf');
 if(active(bat)?.id==='fold')return '纸翼会折回 · 侧身让开';
 if(active(bat)?.id==='crease')return '近身折影 · 闪金弹反';
 if(e?.stagger)return '曳索工破势 · 趁机还击';
 if(!e&&bat)return '追上折纸蝠 · 留意纸翼折返';
 return e?'树桩能挡钩索 · 近身防肩撞':cleared(s);
}

function shoalCue(s){
 const shell=foe(s,'Snail'),a=active(shell),fish=foe(s,'Puffer'),b=active(fish);
 if(a?.id==='rebound')return '螺壳弹回 · 再让一步';
 const burst=b?.id==='swell'&&!b.contact;
 if(burst&&(!a?.locked||b.stage==='live'||b.left<a.left)){
  const near=dist(fish,s.p)<3.934+s.p.r&&onScreenLine(s,fish,s.p);
  return near?'气鼓豚鼓腹 · 退出红圈':'鼓腹未散 · 留在圈外';
 }
 if(a?.id==='shellRun'){
  const path=groveRun(s);
  if(path?.result==='bounce')return path.wall?'井沿会弹回螺壳':'岸边会弹回螺壳';
  if(path?.result==='break')return '侧闪 · 让螺壳撞上'+struck[path.wall.type];
  return '螺壳直冲 · 闪金弹反或侧闪';
 }
 const beam=groveBeam(s);
 if(beam)return beam.cut?'贴近青线 · 挥刀切断':'冲过青线 · 别让蛾续灯';
 const moth=foe(s,'Moth'),c=active(moth);
 if(c?.id==='stoop')return shell?.stagger?'螺已破势 · 当心蛾俯冲':'引灯蛾俯冲 · 侧闪或弹反';
 if(c?.id==='lateGlow'||moth?.darts>0)return '灯珠连发 · 留意第二颗';
 if(fish?.pools?.some(q=>!q.spent&&dist(s.p,q)<q.r+s.p.r*.761))return '脚边起泡 · 赶快离开';
 if(shell?.stagger)return '背灯螺破势 · 趁机还击';
 if(moth?.charged)return '引灯蛾已续灯 · 小心强击';
 if(shell)return '引螺撞树 · 井沿会弹回螺壳';
 if(moth)return '追上引灯蛾 · 留意俯冲';
 if(fish)return '气鼓豚 · 避开水泡和鼓腹';
 return cleared(s);
}

export function groveCue(s){
 if(s.id==='Ink')return inkCue(s);
 if(!groveWinch(s)&&!shoal(s))return null;
 if(counterTarget(s))return '弹反成功   ·   可用回澜';
 return groveWinch(s)?towCue(s):shoalCue(s);
}

// The high path is a loop past an optional bell. Its western crest has
// no direct crossing to the beast den. Route pins remain authoritative.
export function groveAfter(s,near){
 if(s.id!=='Grove'||s.pin||!splitLive(s)||s.fight)return null;
 const {tide:t,p}=s;
 if(near?.id==='chime')return t.signal?'敲响哑钟 · 和铜管合奏添灯油':'哑钟在身旁 · 可敲钟听回声';
 if(!groveAllowed(s))return t.ledger.tow?'向北下浅滩 · 留神螺壳':'顺着树根进林';
 const hill=p.x< -49&&section(groveBank,p.x,p.y);
 if(hill&&hill.edge>0){
  if(hill.paper>.23)return p.x< -58?'西下洗月汀 · 往东回林':'西到洗月汀 · 北上根坡';
  if(hill.saddle>.23&&p.x>=-56.95)return '顺根西上坡 · 向东回林';
  if(p.y<14)return '向东下坡 · 从林北去兽穴';
  return t.chime?'沿根坡往北 · 转东回林':'根坡南回哑钟 · 北通兽穴';
 }
 if(p.x< -42&&p.y>21)return t.chime?'哑钟已响 · 西侧根坡能绕回林北':
  (p.x<chime.x?'东侧有哑钟':'西侧有哑钟')+' · 向北回林';
 return !t.chime&&p.y>13?'北去兽穴 · 西南可听哑钟':'穿过林北的坡口去兽穴';
}

// Dismiss only the first-visit copies. Leave live reaction text, other
// rooms and signed checkpoint contents untouched.
export function expiredGroveTip(s){
 if(s.id==='Ink')return staleInkTip(s);
 if(s.id!=='Grove'||!splitLive(s)||!s.toast)return false;
 const msg=s.toast.msg;
 if(msg===guardTips.shoal||msg===wordOf.shoal[0]){
  const beam=groveBeam(s);
  return !beam||beam.cut||!!counterTarget(s);
 }
 if(msg===wordOf.shoal[1])return !shoal(s)||!foe(s,'Puffer')||!foe(s,'Moth')||
   !!active(foe(s,'Snail'))||!!groveBeam(s)||!!counterTarget(s);
 return false;
}
