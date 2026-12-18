import {reelSounding,filmSilverBreath} from './reel-sounding.js';
import {islands,books,ribbons,heart,last,reel} from './delta.js';
import {handed} from './postmark.js';
import {dockPrompt} from './ferry.js';
import {crossingKind,bankWind} from './bank-layout.js';
import {lionCourt,lionMusic} from './lion-watch.js';
import {graftKind,rootRoom} from './grafted-bud.js';
import {juryRoom} from './jury-director.js';

// Companion to scripts/studio/river_scores.py. The three recordings stay on
// one musical clock. The held breath is a mix, never a fourth copy on disk.
const voices=[
  ['ford','小灯市','应声钟',.934,.731,.91],
  ['wash','山色入纸','墨坊',.899,.71,.96],
  ['veil','倒影开台','灯戏',.884,.676,.973],
  ['clay','青火煮瓷','瓷窑',.96,.657,1.024],
  ['rope','雪地里的红绳','冰渡',.972,.681,.992],
  ['cog','漏掉的一拍','机枢',.92,.682,.93],
  ['sky','一灯引万舟','星台',.983,.742,.961],
  ['vow','代响','无名钟室',.942,.624,1.064],
  ['post','燕过四更','纸燕驿',.935,.692,.927],
  ['pane','两扇窗','琉璃市',.895,.717,.998],
  ['tea','七盏茶','夏雪汀',.931,.677,.982],
  ['lung','鲸骨回廊','鲸骨船厂',.953,.758,.918],
  ['lion','醒狮要灯','守岁市',.907,.686,.972],
  ['seed','天光入瓣','朝颜园',.936,.684,.931],
  ['bowl','一张圆桌','第七只碗',.928,.774,.897],
];
export const suites={},nextIn={},fadeIn={},clockFor={};
export const nocturnes=voices.map(([key,title,place,dry,lead,weight])=>{
  const bank=key+'Bank',oars=key+'Oars',flood=key+'Flood';
  const hush=key+'Still',lane=key+'Way',hit=key+'Run',turn=key+'Rise',rain=key+'Storm',
    last=key+'Last',out=key+'After';
  suites[lane]={[bank]:dry};
  suites[hit]={[bank]:.824,[oars]:weight*.818};
  suites[turn]={[bank]:.726,[oars]:weight,[flood]:.426};
  suites[hush]={[bank]:.316,[oars]:.092};
  suites[rain]={[bank]:lead,[oars]:weight,[flood]:.974};
  suites[last]={[bank]:.837,[oars]:weight*.73,[flood]:1.018};
  suites[out]={[bank]:.746};
  nextIn[lane]=[oars];nextIn[hit]=[flood];nextIn[turn]=[];nextIn[hush]=[flood];nextIn[rain]=[];nextIn[last]=[];nextIn[out]=[];
  fadeIn[lane]=.963;fadeIn[hit]=.306;fadeIn[turn]=.253;fadeIn[hush]=.107;fadeIn[rain]=.117;fadeIn[last]=.413;fadeIn[out]=.614;
  return {title,place,mixes:[lane,hit,rain]};
});
// The orchard's existing crack has room to speak without killing the
// phrase: all three stems keep their place on the same transport.
suites.seedRoot={seedBank:.58,seedOars:.38,seedFlood:.40};
nextIn.seedRoot=[];fadeIn.seedRoot=.121;
export const seedRootBreath=(s)=>s.id===rootRoom&&!s.fight?.waiting&&s.fight?.strokes?.some(z=>
 z.kind===graftKind&&!z.cut&&z.t<z.life&&z.wind-z.t<=.49&&z.wind-z.t>=-.265)===true;
// The prologue's bass pedal and moving water survive under the new folk song.
// The two lengths divide the same 120 BPM phrase exactly.
Object.assign(suites.fordWay,{canal:.391});
Object.assign(suites.fordRun,{canal:.317,current:.557});
Object.assign(suites.fordStorm,{chain:.392});
// In the ink domain, hold the bow above the drums; the closing measure
// has a drier, smaller foreground so the boss cues can keep their contrast.
Object.assign(suites.washRise,{washBank:.879,washOars:.683,washFlood:.343});
Object.assign(suites.washStorm,{washBank:.926,washOars:.786,washFlood:.881});
Object.assign(suites.washLast,{washBank:.913,washOars:.631,washFlood:.86});
// A held breath comes from faders alone, not a duplicate track. The same
// printed musical phrase runs through strike, hold and reprise.
for(const [name,bank,ink,swell,time] of [
  ['Way',.83,0,0,.62],['Run',.75,.845,0,.33],['Reserve',.75,.86,.68,.39],
  ['Cue',.28,.064,0,.095],['Rise',.73,.80,.22,.28],['Storm',.75,.59,.81,.385],
  ['After',.74,.27,0,.47],
]){
  const key='washPaper'+name;
  suites[key]={paperDrone:bank,...(ink?{paperQuill:ink}:{}),...(swell?{paperSurge:swell}:{})};
  nextIn[key]=!ink?['paperQuill']:!swell?['paperSurge']:[];
  fadeIn[key]=time;
}
suites.vowQuiet={vowBank:.331,vowOars:.087};
nextIn.vowQuiet=['vowFlood'];fadeIn.vowQuiet=.383;
suites.vowCoda={vowBank:.603,vowOars:.238,vowFlood:.934};
nextIn.vowCoda=[];fadeIn.vowCoda=.278;
suites.inkPrologue=suites.washPaperWay;nextIn.inkPrologue=['paperQuill'];fadeIn.inkPrologue=.361;
suites.flueArrival={clayBank:.431};nextIn.flueArrival=['clayOars'];fadeIn.flueArrival=.341;
// Clank, peg and tide front have space above a single existing bowed layer.
suites.lockShift={lungBank:.46};nextIn.lockShift=['lungOars'];fadeIn.lockShift=.292;
suites.juryArrival={veilBank:.39};nextIn.juryArrival=['veilOars'];fadeIn.juryArrival=.32;
// Keep the original 150 BPM transport and all audible stems in phase.
// Lower only the musical backing over the live shutter's strike window.
suites.veilShutter={veilBank:.605,veilOars:.432,veilFlood:.395};
nextIn.veilShutter=[];fadeIn.veilShutter=.086;
export const shutterBreath=s=>s.id===juryRoom&&!s.fight?.waiting&&s.fight?.strokes?.some(q=>
 q.kind==='judgment'&&q.shape==='lane'&&(q.juryLamp===0||q.juryLamp===1)&&
 !q.cut&&q.t<q.life&&q.wind-q.t<=.405&&q.t-q.wind<.205)===true;
nocturnes.push({title:'第七声前一拍',place:'墨坊 · 新演',mixes:['washPaperWay','washPaperRun','washPaperStorm']});
// The cinema arranges the familiar shadow-play tune as a chamber reprise.
// Keep the strings moving through a dropped frame; only the drums fall out.
for(const [suffix,strings,drums,bass,time] of [
  ['Way',.71,0,0,.63],['Run',.82,.40,0,.31],['Rise',.76,.61,0,.31],['Storm',.63,.582,.738,.31],
  ['Still',.31,.07,0,.093],['After',.61,0,.29,.59],
]){
  const k='film'+suffix;
  suites[k]={veilBank:strings,...(drums?{veilOars:drums}:{}),...(bass?{veilFlood:bass}:{})};
  nextIn[k]=!drums?['veilOars']:!bass?['veilFlood']:[];fadeIn[k]=time;
}
// Separate acoustic answers cross the *real* two elevated routes. Keep the
// old 150 BPM reed transport; the score never grants permission to walk.
suites.filmLetterLift={veilBank:.707,filmLetter:.901,veilOars:.161};
suites.filmSeatReturn={veilBank:.567,filmSeat:.993};
nextIn.filmLetterLift=[];nextIn.filmSeatReturn=[];
fadeIn.filmLetterLift=.61;fadeIn.filmSeatReturn=.94;
suites.fordShallows={fordBank:.432,canal:.749,lamplit:.233};
suites.fordTurning={fordBank:.627,fordOars:.853,current:.481};
nextIn.fordTurning=['fordFlood'];nextIn.fordShallows=['fordOars'];
fadeIn.fordShallows=.836;fadeIn.fordTurning=.386;
// Keep the street as the source of truth, not a second numerical index.
// The loud drum and second bow drop out during the same real sweep clock.
Object.assign(suites,{scaleWay:{scaleBank:.82},scaleRun:{scaleBank:.71,scaleOars:.65},scaleStill:{scaleBank:.35,scaleOars:.11},
 scaleStorm:{scaleBank:.64,scaleOars:.78,scaleFlood:.59},scaleAfter:{scaleBank:.82,scaleOars:.22}});
Object.assign(nextIn,{scaleWay:['scaleOars'],scaleRun:['scaleFlood'],scaleStill:['scaleFlood'],scaleStorm:[],scaleAfter:[]});
Object.assign(fadeIn,{scaleWay:.63,scaleRun:.23,scaleStill:.068,scaleStorm:.18,scaleAfter:.553});
nocturnes.push({title:'两盘之间',place:'配重塘',mixes:['scaleWay','scaleRun','scaleStorm']});
// Separate real instruments for the needles: all three share one phase.
// During the turn/stitch, reserve room for the actual peg and enemy sound.
for(const [name,bank,ply,draw,time,next] of [
 ['Way',.857,0,0,.655,['hemPly']],['Run',.72,.65,0,.26,['hemWeight']],
 ['Listen',.295,.071,0,.083,['hemWeight']],['Tow',.641,.73,.625,.221,[]],
 ['Cut',.766,.322,0,.171,[]],['After',.846,.193,0,.58,[]]
]){
 const key='hem'+name;
 suites[key]={hemBank:bank,...(ply?{hemPly:ply}:{}),...(draw?{hemWeight:draw}:{})};
 fadeIn[key]=time;nextIn[key]=next;clockFor[key]='side-needles';
}
nocturnes.push({title:'侧台两针',place:'侧台',mixes:['hemWay','hemRun','hemTow']});
// One musical phrase follows the letter above ground. For each latch, keep
// the peg and paper audible, then add the recorded answer without a restart.
for(const [suffix,base,eddy,wing,fade,prefetch] of [
 ['Way',.90,0,0,.79,['runnelEddy','runnelWing']],
 ['Rest',.296,.074,0,.087,['runnelWing']],
 ['Draw',.71,.661,0,.36,['runnelWing']],
 ['Carry',.821,.188,0,.47,['runnelWing']],
 ['Reply',.769,.114,.805,.448,[]],
 ['Home',.814,0,.411,.81,[]],
]){
 const key='runnel'+suffix;
 suites[key]={runnelBank:base,...(eddy?{runnelEddy:eddy}:{}),...(wing?{runnelWing:wing}:{})};
 nextIn[key]=prefetch;fadeIn[key]=fade;clockFor[key]='paper-courier';
}
nocturnes.push({title:'纸翼逆行',place:'西岸 · 雁归台',mixes:['runnelWay','runnelDraw','runnelReply']});
// The stairs and the lower-city quay are different compositions even at
// the same BPM. Both quay takes stay on a shared musical clock. The only
// quiet pocket is the real interaction range, including the unearned dial.
for(const [key,bank,reply,fade] of [
 ['bankOpen',.842,0,.716],['bankChoose',.786,.68,.406],['bankListen',.308,.071,.121],
]){
 suites[key]={shoreBank:bank,...(reply?{shoreReply:reply}:{})};
 nextIn[key]=reply?[]:['shoreReply'];fadeIn[key]=fade;clockFor[key]='six-bank-quay';
}
nocturnes.push({title:'六盏低灯',place:'退潮台',mixes:['bankOpen','bankChoose','bankListen'],
 takes:['见岸','择路','停船']});
// The desk has its own tiny acoustic ensemble. Both layers share one
// transport from the old silence through the ink, choice and aftermath.
for(const [key,bed,ink,fade] of [
 ['bookBefore',.667,0,.463],['bookPen',.255,.061,.129],
 ['bookNamed',.693,.637,.592],['bookRest',.626,.438,.518],
]){
 suites[key]={bookBank:bed,...(ink?{bookInk:ink}:{})};nextIn[key]=ink?[]:['bookInk'];
 fadeIn[key]=fade;clockFor[key]='nameless-folio';
}
nocturnes.push({title:'一行迟到',place:'无名钟室 · 刻名',mixes:['bookBefore','bookPen','bookNamed'],
 takes:['空行','落笔','写完']});
// The year market keeps its original reed theme. The real attack can
// remove the percussion from this response without moving the transport.
for(const [phase,bank,tread,answer,time,next] of [
  ['Way',.806,0,0,.586,['lionTread','lionAnswer']],
  ['Step',.677,.927,.249,.282,[]],
  ['Breath',.263,.052,.109,.074,[]],
  ['Storm',.706,1.061,.772,.286,[]],
  ['After',.637,0,.417,.528,['lionTread']],
]){
  const name='lionWatch'+phase;
  suites[name]={lionBank:bank,...(tread?{lionTread:tread}:{}),...(answer?{lionAnswer:answer}:{})};
  nextIn[name]=next;fadeIn[name]=time;
}
nocturnes.push({title:'锣止一息',place:'守岁市 · 十二时集',mixes:['lionWatchWay','lionWatchStep','lionWatchStorm'],
 takes:['街前','狮步','合鼓']});
nocturnes.push({title:'两封散场信',place:'灯戏 · 散场岔路',mixes:['filmAfter','filmLetterLift','filmSeatReturn'],takes:['合幕','还信','留座']});
const riverKey={reed:'wash',silk:'veil',fire:'clay',ice:'rope',cog:'cog',sky:'sky',
  airmail:'post',kaleidoscope:'pane',harvest:'tea',ribcage:'lung',lastfair:'lion',seedbed:'seed'};
const cinema=o=>o.annex==='lobby'||o.annex==='cinema';
export const musicFor=o=>o.id===last?'vow':cinema(o)?'film':riverKey[(o.outer?ribbons:books)[o.book].id];

// Six bowls, two orders. The same keyboard voice continues through all
// six responses. The other side doesn't enter until its name is known.
for(const [name,left,right] of [
  ['AtDoor',.483,0],['AtWindow',0,.483],['UnderEaves',.864,.372],['ByStove',.334,.897],
  ['AtTable',.926,.452],['Pouring',.464,.916]]){
  const code='bowl'+name;
  suites[code]={bowlBank:.946,...(left?{bowlOars:left}:{}),...(right?{bowlFlood:right}:{})};
  nextIn[code]=left&&right?[]:[left?'bowlFlood':'bowlOars'];
  fadeIn[code]=.517;
}
function roundTable(a){
  const withTide=(a.chorus!=null?handed(a):a.home)===1;
  if(a.chorus==null||a.chorus===5)return withTide?'bowlAtTable':'bowlPouring';
  if(a.chorus>=3)return withTide?'bowlUnderEaves':'bowlByStove';
  if(a.chorus>=1)return withTide?'bowlAtDoor':'bowlAtWindow';
  return 'bowlWay';
}
export function waterMusic(s){
  const t=s.tide,a=t?.arc,o=islands[s.id];
  if(!a)return null;
  const crossReel=reelSounding(s);if(crossReel)return crossReel;
  if(!s.fight&&(s.id===heart&&a.chorus!=null||
      (s.id===heart||s.id==='Haven')&&a.epilogue==='home'))return roundTable(a);
  if(!o){
    if(!t.ledger.hunt&&['Docks','Steps','Grove','Hunt'].includes(s.id)){
      if(s.fight)return s.fight.key==='hunt'?null:s.fight.index||s.fight.key==='watch'?'fordStorm':'fordRun';
      if(s.p.floor<-.441)return 'fordShallows';
      if(s.id==='Hunt')return null;
      return t.signal||t.turns?'fordTurning':'fordWay';
    }
    return null;
  }
  if(s.id===heart){
    if(a.epilogue)return 'vowWay';
    if(s.fight)return 'fordWay';
    return dockPrompt(s)?'bankListen':a.chartRoute?'bankChoose':'bankOpen';
  }
  if(o.id===last&&!s.fight&&t.chronicle?.modern&&a.epilogue==='remember')return 'bookRest';
  if(!s.fight&&!a.epilogue&&o.slot===0&&!o.outer&&dockPrompt(s))return 'bankListen';
  const key=s.fight?.key===reel?'cog':musicFor(o);
  if(o.id==='Wings'&&t.chronicle?.modern){
    const b=s.fight,q=b?.shadeRig;
    if(!b)return s.done.Wings?'hemAfter':'hemWay';
    if(q){
      if(b.waiting)return 'hemAfter';
      if(q.tow||q.pullAt!=null&&b.timer-q.pullAt<1.419)return 'hemTow';
      if(q.cutAt!=null&&b.timer-q.cutAt<1.125)return 'hemCut';
      return b.craftWork||q.open.some(n=>n>b.timer)?'hemListen':'hemRun';
    }
  }
  if(o.id===lionCourt)return lionMusic(s);
  if(o.id==='Counter'&&t.chronicle?.modern){
    const b=s.fight;
    if(!b)return 'scaleWay';
    if(b.waiting)return 'scaleAfter';
    if(b.scalePair&&b.strokes?.some(z=>z.id===b.scalePair.mark&&!z.cut&&z.t<z.life))return 'scaleStill';
    return b.index?'scaleStorm':'scaleRun';
  }
  if(o.annex==='nightlock'){
    const b=s.fight,q=b?.lockWatch;
    if(!b)return 'lungWay';
    if(b.waiting)return 'lungAfter';
    if(q?.scene&&q.scene.stage<2)return 'lungStill';
    if(q?.first==='weight')return 'lungRise';
    if(q?.first==='gauge')return 'lungStorm';
    return 'lungRun';
  }
  if(o.annex==='pair'){
    const duo=s.fight?.pair;
    if(!duo)return 'washPaperWay';
    if(s.fight.waiting)return 'washPaperAfter';
    if(duo.scene)return 'washPaperCue';
    return duo.first==='ink'?'washPaperStorm':duo.first==='lamp'?'washPaperRise':'washPaperRun';
  }
  if(cinema(o)){
    const b=s.fight;
    if(!b)return a.reelStory?'filmAfter':'filmWay';
    const boss=s.enemies.find(q=>q.boss&&q.hp>0);
    if(b.waiting)return 'filmAfter';
    if(boss?.phaseTime||filmSilverBreath(b)||b.strokes?.some(z=>!z.cut&&z.filmFrame&&z.wind>z.t&&z.wind-z.t<.29))return 'filmStill';
    return boss?.phase>1?'filmStorm':boss?'filmRise':'filmRun';
  }
  if(!s.fight)return s.id==='Landscape'&&a.inkFerry?'washPaperWay':key+'Way';
  const boss=s.enemies.find(q=>q.boss&&q.hp>0);
  const b=s.fight;
  const bank=crossingKind(s);
  if(bank){
    if(b.waiting)return key+'After';
    const set=b.inkSet,f=set.bank?.scene;
    const duration=bankWind[bank];
    if(f&&b.timer-f.at>duration-.292)return key+'Still';
    return key+(set.arrivals?'Rise':'Run');
  }
  if(b.inkSet||b.brushFerry){
    if(b.waiting)return 'washPaperAfter';
    if(boss?.phaseTime||b.inkSet?.fan?.q&&!b.inkSet.fan.printed||
      b.squad?.until>b.timer&&b.squad.until-b.timer<.47||
      b.brushFerry&&b.strokes?.some(z=>z.kind==='ink'&&z.wind-z.t>0&&z.wind-z.t<.265))return 'washPaperCue';
    if(boss)return boss.phase>1?'washPaperStorm':'washPaperRise';
    return b.inkSet.arrivals?'washPaperReserve':'washPaperRun';
  }
  if(s.fight.waiting)return key+'After';
  if(s.fight.drift?.floodMark>0&&s.fight.drift.floodMark<.33)return key+'Still';
  if(s.fight.counterfoil?.order&&s.fight.timer-s.fight.counterfoil.order.at>.866)return key+'Still';
  if(boss?.phaseTime)return key+'Still';
  if(key==='veil'&&shutterBreath(s))return 'veilShutter';
  if(key==='seed'&&seedRootBreath(s))return 'seedRoot';
  if(key==='vow'&&s.fight.bellScore&&s.fight.coda&&!s.fight.coda.done)return 'vowQuiet';
  if(key==='vow'&&s.fight.strokes?.some(q=>q.coda&&q.t<q.life))return 'vowCoda';
  if(boss&&boss.phase>1&&boss.hp>0&&boss.maxHp>0&&boss.hp/boss.maxHp<=.238)return key+'Last';
  if(boss)return key+(boss.phase>1?'Storm':'Rise');
  if(s.fight.index)return key+'Rise';
  return key+'Run';
}
