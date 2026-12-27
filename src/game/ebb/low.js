import {swallowLetterRoom,swallowLetterTime} from './swallow-letter.js';
import {beginOffer} from './hand-offer.js';
import {bridgeBeat,catchCord,clapperRoom} from './clapper-bridge.js';
import {proofReceiptCopy} from './receipt.js';
import {applyGroveAccess} from '../tide/grove-bank.js';
import {canvasMemo} from './canvas-yard.js';
import {washRecord} from './wash-shelf.js';
import {coldBench,coldNote,coldSignal} from './kiln-way.js';
import {draftSignal} from './kiln-spine.js';
import {handleTea,tendTea,clearTeaNote} from './tea-service.js';
import {canShowJury,juryArrival} from './jury-director.js';
import {canShowFlue,flueArrival} from './flue-director.js';
import {kilnJoin} from './kiln-director.js';
import {fitKilnTrace,kilnTraceLine} from './kiln-trace.js';
import {nextErrand,prerequisite,charmProgress,journeyGoal} from './pursuit.js';
import {inkLanding} from './ink-borrow.js';
import {canWake,wakeChoice,wakeChoices} from './farewell.js';
import {applySeatFoot} from './seat-foot.js';
import {applyReceiptFoot} from './reel-receipt-foot.js';
import {applyTicketFurniture} from './ticket-furniture.js';
import {startColdTurn,stepColdTurn} from './cold-bowl-turn.js';
import {crossedPaper,unfoldPaper} from './paper-road.js';
import {docketMemo,setDocket} from './docket.js';
import {earnedPressTrial} from './spring-press-trial.js';
import {paperHomeRoom} from './paper-home-layout.js';
import {preparePaper,paperRelay,placePaper,paperRoute,affirmPaper,paperReceiver,paperHanded} from './paper-home.js';
import {curtainPoint,cinemaLetter} from './cinema.js';
import {serviceEnd,serviceNote,serviceOpen} from './machine-cut.js';
import {wickRoster} from './backstage.js';
import {winterLedger,winterOpen} from './winter-banks.js';
import {reelExit,setReelExit,affirmReelExit} from './reel-exit.js';
import {bankCache,outerCaches} from './bank-cues.js';
import {driftAct,driftOutcome,trestleCrank,driftStory,recordHaulIn,readMooring,houseLights,houseLetter} from './drift.js';
import {driftId} from './drift-layout.js';
import {marketWindow,marketPost} from './foil.js';
import {counterRoom} from './foil-layout.js';
import {duetBill} from './pair.js';
import {lockInteract,shiftCard} from './lock-watch.js';
import {turnShade} from './shade-lamp.js';
import {tripScale} from './counter-scale.js';
import {lockCourt} from './lock-layout.js';
import {underLedger,underStory,enterUnder,underArrive,basinWitness,readBasinWitness} from './under-ledger.js';
import {bellInteract,bellVerdict} from './seventh-score.js';
import {thresholdLine,sixChimes,thresholdSlot} from './bell-threshold.js';
import {doubleId} from './pair-layout.js';
import {canEncore} from './rally.js';
import {routes,routeStatus} from './spurs.js';
import {forge} from './forge.js';
import {rackOf,tickets} from './armory.js';
import {openPassage} from './oath.js';
import {addDesk,recognition,collect,workshopPost,handleMail,ringHome,showHomeVerdict} from './postdesk.js';
import {invite,envelopes,mailWaypoint} from './postmark.js';
import {closing} from './testimony.js';
import {springScene,springMapSites,isSpringAtlasSite,springLetter,recipients} from './spring-story.js';
import {practice} from './workshops.js';
import {petalRoom,petalSeat,catchPetalDew} from './petal-workbench.js';
import {dewCopyRoom,dewCopyReply} from './dew-copy.js';
import {airlockRoom} from './airlock-layout.js';
import {stitchRoom,stitchReply} from './lung-letter.js';
import {ribbons} from './tributaries.js';
import {nightPassage} from './night-passage.js';
import {readStars,skySignal,skyLesson,skyTitle} from './sky-survey.js';
import {canShowShift,lockShiftName} from './lock-director.js';
import { canFerry,drill,stopClock } from './ferry.js';
import {marketWelcome} from './market-advice.js';
import {takeLine,haulStep} from './sounding-carp.js';
import {pendulaRoom,reverseBeat,turnReverse,pullPendula,pendulaRiteReply} from './pendula-rite.js';
import {pressProof,proofReply,isProofReply} from './proof-press.js';
import {streetLit} from './moon-pool-plan.js';
import { RiverJourney } from '../tide/river.js';
import { quiesce } from '../tide/route.js';
import { names,books,heart,last,islands,isDelta,keyhole,finished,keepsake,emblems,hintTarget,cache,crossWays } from './delta.js';
import { puzzle,letter,deepSignal,rites } from './passage.js';
import { option, panel } from '../libretto.js';
import { heal,hint,ring,voice,shards,word,maxSteps } from '../contact.js';
import { areas,dist,nearestSafe,tideLand } from '../land.js';
import { forms } from '../catalog.js';
import { stops } from '../tide/story.js';

const menu=(j,title,text,items,label='沉城纪事')=>j.show(panel('talk',title,items,text,label));
const leave=()=>option('resume','离开');
// Switching maps only changes the open folio. An errand outside the
// garden stays pinned and can be cleared from either map.
function prepareSpringFolio(s,world=!!s.panel?.world){
  const m=s.panel;
  if(m?.type!=='folio'||!springScene(s))return;
  if(!!m.world!==world){
    m.detail=false;
    if(world&&isDelta(s.pin)&&!isSpringAtlasSite(s,s.pin))m.cursor=s.pin;
  }
  m.world=world;
  if(m.page===0)m.title=world?'夜图':'山图';
  if(!world&&!isSpringAtlasSite(s,m.cursor))m.cursor=s.id;
}
const unsignedShift='把交班牌送回南边石台。值房还没签下一更。';
function clearShiftNote(s){
  if(s.tide?.arc?.lockSigned&&s.toast?.msg===unsignedShift)s.toast=null;
}
const verdict={
  letgo:['放行','给活人留一条路','天亮那刻，六条街第一次同时开门。河水卷走口供与印泥。热汤摊上，碗一只只被翻正。'],
  remember:['刻名','把下城写回航簿','天亮之前，你把每一个名字都写回去。河工歇下船桨。两岸的人轮流念，念到最后一个，天已大亮。'],
  answer:['代响','六印与六件信物俱全','你把六件信物放回六只碗，借它们敲出最后一声。铜管里传来六个孩子的声音，参差不齐地说：「回来啦。」'],
};
const apronHint='东窗下的地柜开了。皮围裙里有碎金。';
export class LowJourney extends RiverJourney {
  resume(){
    const result=super.resume();applyGroveAccess(this.s);clearTeaNote(this.s);
    clearShiftNote(this.s);
    if(this.s.id===airlockRoom&&this.s.toast?.msg==='没有变化。先拉东索。铜浮箱会等碰到舱壁或舱肋才停。')this.s.toast=null;
    applyReceiptFoot(this.s,tideLand.support);
    applyTicketFurniture(this.s,tideLand.support);
    applySeatFoot(this.s,islands[heart],tideLand.support);
    if(this.s.tide?.arc)this.s.p.openRoutes=crossWays(this.s);
    return result;
  }
  save(critical=false){
    applyGroveAccess(this.s);
    if(this.s.tide?.arc)this.s.p.openRoutes=crossWays(this.s);
    return super.save(critical);
  }
  step(input){
    applyReceiptFoot(this.s,tideLand.support);
    applyTicketFurniture(this.s,tideLand.support);
    applySeatFoot(this.s,islands[heart],tideLand.support);
    applyGroveAccess(this.s);
    if(this.s.tide.arc)this.s.p.openRoutes=crossWays(this.s);
    const s=this.s,prev={id:s.id,x:s.p.x,y:s.p.y};
    const inkOutlet=s.tide.arc?.inkOutlet;
    const value=super.step(input);
    if(s===this.s&&inkOutlet!==s.tide.arc?.inkOutlet)this.save(true);
    const fish=s===this.s&&haulStep(s);
    if(fish?.tight){
      voice(s,'peg',.566,1.16,s.p);
      if(s.toast?.msg==='牵着绳，向右走到两道铜箍之间。')s.toast=null;
    }
    else if(fish){
      const filled=fish.first&&s.p.flasks<s.p.maxFlasks;
      if(filled)s.p.flasks++;
      voice(s,fish.ok?'pact':'stave',.699,fish.ok?1.16:.86,s.p);
      if(fish.ok)word(s,s.p,filled?'灯油 +1':'鱼帆上檐','gold',2.35,1.13);
      hint(s,fish.msg,fish.ok?3.24:4.05);
      if(fish.first)this.save(true);
    }
    tendTea(s,prev);
    reverseBeat(s);
    bridgeBeat(s,voice);
    const cold=stepColdTurn(s,input,prev);
    if(cold){
      const a=s.tide.arc,first=cold.first&&!a.coldEarBowl;
      if(first){a.coldEarBowl=true;s.cash+=coldNote.loot;s.stats.coins+=coldNote.loot;}
      menu(this,coldNote.title,coldNote.story,[option('resume','把碗翻回去',first?'碎金 +'+coldNote.loot:'已经记下')],'瓷窑 · 低火侧室');
      if(first){voice(s,'crock',.392,.935,coldBench);this.save(true);}
    }
    const pending=this.roomReply;
    if(pending&&(pending.state!==s||s.id!==pending.room||
       pending.point&&dist(s.p,pending.point)>3.5))this.roomReply=null;
    else if(pending&&s.now>=pending.after&&!s.panel&&!s.fight&&!s.cut){
      this.roomReply=null;
      if(pending.room===airlockRoom||pending.room===petalRoom)this.workshopReply(pending.result);
      else collect(this,pending.result);
    }
    if(crossedPaper(s,prev)){
      hint(s,'纸不挡脚。无边卷里的墨河也会留这样的断口。',3.71);
      voice(s,'plume',.394,.917,s.p);this.save(true);
    }
    return value;
  }
  workshopReply(result){
    const {s}=this,a=s.tide.arc;
    const line=springScene(s)?.solution??result.b.solution;
    menu(this,result.b.title,line,workshopPost(s,[option('resume','把印记带走',result.route.boon)]),
      result.route.name+'   /   工坊 '+a.workshops.length+' · 已补给');
  }
  counter(){
    const s=this.s,t=s.tide,a=t.arc;
    if(!a||!openPassage(s))return super.counter();
    const count=emblems(s).length;
    const text=a.epilogue==='home'?closing(a):a.chapter?'汤摊还留着你上次坐的那张凳子。碗底沉着'+count+'道印。':
      (t.signal?'阿釜把汤碗翻过来，露出一扇比指甲还小的门。':'碗底有两声细响。你放低身子，里面也有一座城。');
    menu(this,'热汤摊',text,addDesk(s,[
      option('descend',a.chapter?'回到退潮台':'跟着碗底的灯走',journeyGoal(s)?.clue||'下城六地自由选路。'),
      option('receipt',t.receipt?'再看收据':'翻开收据','细看两半货签。'),
      option('forms','换武技','三套刀谱可随时重选。'),
      option('finish','记下这一夜','只歇脚，不会封住下城入口。'),
      leave(),
    ]),'无眠集    /    '+count+' 枚河印');
  }
  present(){
    const s=this.s,a=s.tide?.arc;
    if(a&&s.tide.stopped){
      super.present();
      if(s.panel?.type==='finish'){
        s.panel.items.unshift(option('returnDeep','继续守夜','回到热汤摊。'));
        s.panel.index=0;
      }
      return;
    }
    if(a?.narration===s.id&&islands[s.id]&&finished(s,s.id))return recognition(this);
    if(a?.verdictPending && s.id===last && finished(s,last))return this.judge();
    return super.present();
  }
  arrive(id){
    if(!isDelta(id))return super.arrive(id);
    const s=this.s,t=s.tide,a=t.arc,o=islands[id];
    const first=!s.seen[id];
    s.id=id;s.seen[id]=true;
    if(s.pin===id&&!mailWaypoint(s,id))s.pin=null;
    if(id===heart)s.done[id]=true;
    if(first)s.banner={id,t:0,duration:2.47};
    if(first&&o.slot===0)hint(s,books[o.book].clue,5.22);
    if(first&&s.spring&&(id==='Registry'||id==='Landscape'))hint(s,springScene(s).arrival,5.65);
    if(first&&o.outer){
      const run=ribbons[o.book],scene=springScene(s);
      hint(s,scene?.arrival??scene?.story??(o.quiet||o.annex?o.story:run.arrivals?.[id]||run.introduction),5.65);
    }
    a.chapter=id;
    if(underArrive(s)){
      const picked=a.chartRoute?id==='Catch'?'机渠的船票通往回邮。':'写下这里遇见的人，再找庭门的钥。':
        '踏过了第一座桥。印可以带走，纸笺能留下人声。';
      hint(s,picked,4.39);
    }
    t.trail=[];t.breath=49;

    this.save(true);
  }
  travel(id){
    const s=this.s,t=s.tide,a=t.arc;
    if(!a||s.fight||s.death||s.cut||!openPassage(s))return false;
    if(!isDelta(id)&&id!=='Haven')return false;
    if(id===last&&keyhole(s,id))return false;
    const point=id==='Haven'?stops.Haven:nearestSafe(id,{x:islands[id].x,y:islands[id].y+(id===heart?2.22:3.84)},.57);
    this.show(null);quiesce(s);s.pin=null;
    s.transition=.672;s.fx=[];s.banner=s.toast=null;
    Object.assign(s.p,{x:point.x,y:point.y,floor:0,a:-Math.PI/2,kx:0,ky:0});
    if(id===heart){
      this.restock();
      const goal=journeyGoal(s);
      if(goal&&!goal.done)hint(s,goal.clue,4.7);
    }
    this.arrive(id);this.sound('keel',.532,.831);
    voice(s,'pipe',.41,1.223,s.p,.323);
    return true;
  }
  restock(){
    const s=this.s;
    heal(s,s.p.maxHp,false);
    Object.assign(s.p,{flasks:s.p.maxFlasks,steps:maxSteps(s),focus:Math.max(s.p.focus,34)});
  }
  explore(){
    const s=this.s;
    if(!isDelta(s.id))return super.explore();
    drill(s,()=>this.save(true));
    const {tide:t,p}=s,a=t.arc,here=tideLand.site(p,.394);
    if(here&&s.id!==here)return this.arrive(here);
    if(!here||s.fight||s.panel||t.breath||here===heart||finished(s,here))return;
    const o=islands[here];
    if(!o.boss&&!o.quiet&&!keyhole(s,here)&&dist(p,o)<5.942)this.encounter(o.key);
  }
  afterBattle(b,won){
    const s=this.s,t=s.tide;
    if(!isDelta(s.id))return super.afterBattle(b,won);
    const a=t.arc,o=islands[s.id],book=books[o.book],rematch=b.key.startsWith('encore');
    if(!won)return;
    s.p.frost=0;
    if(rematch){
      const score=Math.round(b.timer*10)/10;
      const prior=a.echoes.find(q=>q.id===s.id);
      if(prior){prior.best=Math.min(prior.best,score);prior.count++;}
      else a.echoes.push({id:s.id,best:score,count:1});
      delete t.ledger[b.key];
      s.cash=s.earnStart;
      if(s.id===last){
        this.restock();
        voice(s,'hatch',.699,.869);voice(s,'pipe',.547,1.14,s.p,.394);
        hint(s,'显影完成   ·   '+score+' 秒   ·   在钟前看合照',6);
      }else if(s.spring&&b.pressTrial===1)hint(s,'试印通过   ·   '+score+' 秒   ·   归信仍在原处',5);
      else hint(s,'追战已记   ·   '+score+' 秒   ·   不重复领取战利品',5);
      t.breath=122;
      return;
    }
    t.history[b.key]={seconds:Math.round(b.timer*10)/10,best:b.best,hurt:b.hurt,guards:b.guards};
    t.breath=129;
    if(s.id==='Umbra')streetLit(s);
    if(s.pin===s.id)s.pin=null;
    if(o.boss){s.p.flasks=Math.min(s.p.maxFlasks,s.p.flasks+1);heal(s,18);}
    const scene=springScene(s);
    const after=scene?.after??scene?.story??(o.slot===8?ribbons[o.book].after:o.slot===5?book.reveal:o.slot===4?rites[o.book]:o.story);
    hint(s,after,5.777);
    if(o.slot===5||o.slot===8){s.tide.arc.narration=s.id;voice(s,'homecall',.849,1,s.p,.349);
      if(o.slot===5&&rackOf(s)&&!scene)hint(s,'河印已记。退潮台工坊也亮起一张新印票。',4.95);
    }
    else voice(s,'pipe',.43,.773,s.p,.361);
    if(s.id===lockCourt&&b.lockWatch){
      a.lockFirst=b.lockWatch.first||'both';
      hint(s,unsignedShift,5.33);
      voice(s,'keel',.439,.883,s.p,.239);
    }
    if(s.id===last){
      const q=b.bellScore;
      if(q&&b.coda?.done)a.bellClose={order:q.order.slice(),answered:q.answers.filter(x=>x==='answer').length,
        echo:q.short&&b.coda.station===-1?q.borrow:null,inside:!!b.coda.inside};
      a.verdictPending=true;this.restock();
    }
    if(s.id==='Landscape'&&b.brushFerry&&b.inkArt?.crossed){
      a.inkFerry=true;
      const dock=inkLanding(s);
      hint(s,'船浮起来了。可从卷边搭这趟逆流船回退潮台。',5.45);
      voice(s,'keel',.505,.82,dock);
    }
    if(s.id==='Album'&&b.inkSet&&b.inkArt?.imprint){
      a.fanImprint=true;
      hint(s,finished(s,'Proof')?'纸背小径已铺开。向东过晒架，可到衔书檐。':'残印已拓。先过白页渡，才能放下纸背小径。',5.22);
    }
    if(b.inkSet?.bank?.opening&&outerCaches[s.id]){
      const led=a.openedBanks??=[];
      if(!led.includes(s.id))led.push(s.id);
      if(s.id==='Spin'){
        if(!a.bankFinds?.includes(s.id))hint(s,apronHint,5.2);
      }else hint(s,outerCaches[s.id].name+'已打开。',5.2);
    }
    if(s.id===driftId&&!a.driftResult){
      const cords=b.drift?.cords;
      a.driftResult=driftOutcome({...s,fight:b})||'still';
      if(cords>0&&cords<7)a.driftReleased=cords;
      hint(s,a.driftReleased?houseLights(a.driftReleased):a.driftResult==='lights'?'三盏窗灯都在。可踏过屋脊靠向葬雪礼堂。':
        a.driftResult==='fast'?'船快靠岸了。从低舷走向百汤井。':'船稳在原岸。舱尾还留了一张泊船单。',5.2);
    }
    if(s.id===doubleId&&b.pair){
      a.foldFirst=b.pair.first||'both';
      hint(s,'幕翻过去了。岸边还夹着两人的合演单。',5.13);
    }
    s.p.openRoutes=crossWays(s);
  }
  rewards(key){
    return isDelta(this.s.id)?[]:super.rewards(key);
  }
  soundings(){
    const s=this.s,count=emblems(s).length,a=s.tide.arc,errand=nextErrand(s);
    this.restock();
    const u=underLedger(s),line=u&&!a.chartRoute&&!count?underStory(s).line:(journeyGoal(s)?.clue||'六条小桥从脚下伸出去。');
    menu(this,'退潮台',line,addDesk(s,[
      option('approach',a.epilogue?'钟室与暗房':'叩无名钟',a.epilogue?'底片上有一个人，从来没入过镜。揭开帘子找他。':count<4?'尚缺 '+(4-count)+' 枚河印。':'可以先去，也可以继续找齐六印。','','bell',count<4),
      option('seek',errand.mail?'翻开六岸回邮':'辨认下一条路',errand.clue,'','bell',!errand.id&&!errand.mail),
      option('chart','问两条路','循印找近路，或沿灯先找船票。随时可换，不锁结局。','','star'),
      option('lowForms','重抄刀谱','换武技，补齐灯油。'),
      option('surface','回无眠集','六桥与捷径全部保留。'),leave(),
    ]).concat(rackOf(s)?[option('fittings','潮骨工坊','配件可换。'+tickets(s).length+' 张印票可用。')]:[]),
      '河印 '+count+' / 6     ·     信物 '+a.secrets.length+' / 6     ·     已补给');
    this.save(true);
  }
  benchReturn(){
    const s=this.s,o=islands[s.id];
    if(s.id===heart)return this.soundings();
    if(o?.quiet&&finished(s,s.id)){
      this.show(null);return this.interact();
    }
    this.show(null);
  }
  presentVerdict(k){
    const s=this.s,a=s.tide.arc,[name,_,end]=verdict[k];
    menu(this,name,end,[option('hub','守下一夜','回退潮台。未找到的信和信物仍在原处。'),option('surface','回上城','热汤摊和旧路全部保留。')],
      '枝上无花    /    河印 '+emblems(s).length+'   ·   书信 '+a.readings.length+'   ·   信物 '+a.secrets.length);
  }
  judge(){
    const s=this.s,a=s.tide.arc;
    const n=emblems(s).length;
    const endings=Object.entries(verdict).map(([id,[name,text]])=>
      option('vow/'+id,name,text,'','bell',id==='answer'&&(n<6||a.secrets.length<6))).concat(
      option('hub','先回去找人','离开钟室。你的回答可以晚一点再给。'));
    const lit=envelopes(a).filter(Boolean).length;
    if(lit)endings.splice(3,0,option('mail/home','第七只碗',invite(s)?'回到退潮台。听六个孩子依次应声。':
      '六印、六件信物，再给每个孩子寄一封信。已寄到 '+lit+' 人。','','bell',!invite(s)));
    if(a.epilogue){
      const kept=a.echoes.find(q=>q.id===last);
      endings.unshift(option('mail/photo',kept?'翻看合照':'揭开暗房的帘子',kept?'洗印 '+kept.count+' 次   ·   最快 '+kept.best+' 秒。':'另有三场连战。不会改写结局。'));
    }
    menu(this,a.epilogue?'钟声以后':'谁敲第三声？',a.epilogue?
      '帘后有人摆了六只矮凳。掌镜人反复数着凳子，始终差一只。':bellVerdict(s)||islands[last].story,endings,
      '无名钟室     /     找回 '+n+' 人     ·     '+a.secrets.length+' 件信物');
  }
  map(back){
    super.map(back);
    prepareSpringFolio(this.s);
  }
  switchPage(page){
    super.switchPage(page);
    if(page===0)prepareSpringFolio(this.s);
  }
  navigate(dx,dy) {
    const s=this.s,m=s.panel;
    if(m?.type==='folio'&&!m.page&&isDelta(s.id)&&dy){
      const options=springScene(s)&&!m.world?springMapSites(s):names.filter(id=>id!==last||emblems(s).length>=4);
      m.cursor=options[(options.indexOf(m.cursor)+dy+options.length)%options.length];
      this.sound('click',.267);return;
    }
    return super.navigate(dx,dy);
  }
  press(key,...args){
    const s=this.s,m=s.panel;
    if(m?.type==='folio'&&!m.page&&isDelta(s.id)){
      const spring=springScene(s);
      if(key==='springWorld'&&spring){
        prepareSpringFolio(s,!m.world);
        this.sound('click',.27);return;
      }
      if(key.startsWith('loc/')){
        const id=key.slice(4);
        if(isDelta(id)){
          if(spring&&!m.world&&!isSpringAtlasSite(s,id))prepareSpringFolio(s,true);
          m.cursor=id;this.sound('click',.27);return;
        }
        if(spring)return;
      }
      if(key==='locate'){m.cursor=s.id;return;}
      if(key==='magnify'||key==='dash'){m.detail=!m.detail;this.sound('note',.32);return;}
    }
    return super.press(key,...args);
  }
  mark(id,warp=false){
    const s=this.s;
    if(!isDelta(s.id))return super.mark(id,warp);
    if(!isDelta(id)||s.panel?.type!=='folio'||s.panel.page)return;
    const journey=nightPassage(s,id);
    if(!warp){
      if(id===s.id&&s.pin){s.pin=null;this.sound('note',.381);return;}
      if(!journey.mayPin)return;
      s.pin=s.pin===id?null:id;this.sound('note',.381);return;
    }
    if(journey.boat)this.travel(id);
  }
  interact(){
    const s=this.s;
    if(s.fight&&(driftAct(s)||bellInteract(s)||lockInteract(s)||tripScale(s)||turnShade(s)))return;
    if(!isDelta(s.id)||s.fight)return super.interact();
    const q=deepSignal(s);if(!q)return;
    const t=s.tide,a=t.arc,o=islands[s.id],book=books[o.book];
    if(q.id==='nightCarp'){
      if(takeLine(s)){
        voice(s,'peg',.624,.881,s.p);
        hint(s,'牵着绳，向右走到两道铜箍之间。',2.33);
      }
      return;
    }
    if(q.id==='teaWork')return handleTea(s);
    if(q.id==='plankCord')return catchCord(s,q.pos,q.k);
    if(q.id==='kilnDraft'&&draftSignal(s,finished(s,'Flue'))){
      a.kilnDraftAt=s.now;
      s.p.openRoutes=crossWays(s);
      voice(s,'hatch',.515,.824,q.pos);
      hint(s,'听，下面那扇冷闸升起来了。',3.44);
      this.save(true);return;
    }
    if(q.id==='coldEarBowl'&&coldSignal(s)){
      startColdTurn(s,!a.coldEarBowl);
      return;
    }
    if(q.id==='kilnShard'||q.id==='kilnSeam'){
      const step=fitKilnTrace(s,q.id);
      if(!step)return;
      if(step==='read'){
        menu(this,'补好也要留个缺口',kilnTraceLine(s),[leave()],'金缮阶 · 碗沿旧手印');
        return;
      }
      if(step==='fitted'){this.movie(kilnJoin);this.save(true);return;}
      hint(s,'青釉缺片 · 金缮阶留着另半边。',4.18);
      voice(s,'crock',.389,.968,q.pos);
      this.save(true);return;
    }
    if(q.id==='thresholdStone'){
      const rows=sixChimes(s),line=thresholdLine(s,rows);
      menu(this,'六响照名',line.text,[
        option('resume','沿石带去叩门',line.forward),
        option('hub','回退潮台',line.miss.length?'还能去'+line.miss.join('、')+'。':'还可以送信或找信物，不会改掉这六印。'),
      ],line.docket);
      for(const e of rows.filter(q=>q.order))voice(s,'pipe',.271,.81+e.k*.087,thresholdSlot(e.k),.134*(e.order-1));
      return;
    }
    if(q.id==='basinWitness'){
      const x=basinWitness(s);if(!x)return;
      const seen=readBasinWitness(s);
      menu(this,x.name,x.line,[option('resume','把它放回原处')],'退潮台 · 来路留下的物证');
      if(seen){voice(s,'note',.384,.91,q.pos);this.save(true);}
      return;
    }
    if(q.id==='basinNote'||q.id==='basinEcho'){
      const u=underLedger(s);if(!u)return;
      if(q.id==='basinNote'&&!u.rubbed){
        u.rubbed=true;
        menu(this,'碗沿少了一耳','缺口朝前。边上的名字被退潮章擦去半个，纸纹里还留着「阿釜」。'+underStory(s).line,[
          option('resume','把拓纸折起来','真实来路不必按推荐顺序走。'),option('chart','比较两条路','循印或沿灯，可随时换。')],'退潮台 · 记入志录');
        voice(s,'plume',.419,.891,q.pos);this.save(true);return;
      }
      if(q.id==='basinEcho'&&u.rubbed&&!u.echo&&a.readings.length){
        u.echo=a.readings[0];
        menu(this,'把第一句话交回去','阿釜摸了摸'+islands[u.echo].zh+'那张纸的折角：「他在那一步停过。印不必替他说话。」',[
          option('resume','留一声在这里','已记入志录；没有扣掉信或重复给赏。'),option('mail/archive','翻自己的信')],'退潮台 · 实地回响');
        voice(s,'homecall',.465,.934,q.pos);this.save(true);return;
      }
    }
    if(q.id==='drySheet'&&unfoldPaper(s)){
      hint(s,'从两头墨迹之间走过去；这张干纸不会伤人。',4.38);
      voice(s,'peg',.375,1.049,q.pos);this.save(true);return;
    }
    if(q.id==='paperInvite'&&preparePaper(s)){
      s.p.openRoutes=crossWays(s);s.pin=paperHomeRoom;
      hint(s,'月门打开。沿淡金脚印去藏名檐。',4.14);voice(s,'hatch',.389,1.075,q.pos);this.save(true);return;
    }
    if(q.id==='paperRelay'){
      const a=paperRelay(s);if(!a)return;
      const placed=placePaper(s);
      if(placed){s.done[s.id]=true;s.p.openRoutes=crossWays(s);s.pin=paperRoute(s).to;voice(s,'plume',.43,.997,q.pos);}
      const stamp=s.spring&&recipients[t.chronicle.paperHome];
      if(stamp){
        menu(this,stamp.verb,paperHanded(s)?stamp.last:stamp.route,
          [option('resume',paperHanded(s)?'收起画夹':'去'+islands[a.to].zh),option('map','看山图')],'藏名檐   ·   归信');
        s.panel.leaf={id:s.id,scene:'hang'};
      }else menu(this,a.verb,paperHanded(s)?a.line:a.relayLine,[option('resume','走到新亮的桥头'),option('map','从夜图看新开的木桥')],'藏名檐 · 原路仍可返回');
      if(placed)this.save(true);return;
    }
    if(q.id==='paperReceiver'){
      const line=paperReceiver(s);if(!line)return;
      const fresh=affirmPaper(s);
      const stamp=s.spring&&recipients[line.key];
      if(stamp){
        const reply=[option('resume','把画留在这里',stamp.last)];
        if(!finished(s,'Landscape'))reply.push(option('findScroll','在山图上找纸船',stamp.next));
        menu(this,stamp.name,stamp.answer,reply,'枝上无花   ·   偷春   /   尾声');
        s.panel.leaf={id:s.id,scene:'answer'};
      }else menu(this,line.receiver,line.hand,[option('resume','把纸留在这里')],islands[s.id].zh+' · 收件人手记');
      if(fresh){voice(s,'homecall',.434,.903,q.pos);this.save(true);}
      return;
    }
    if(q.id==='docketProof'){
      if(s.spring){
        menu(this,'画该送给谁','印官摊开两张纸。一张画着树，一张画着树下的小阿缺。「你长高了。现在两只信夹都够得着了。」',[
          option('docket/archive','把拓印送给老树','从藏名檐的晴窗回映花庭。'),
          option('docket/return','给小时候的自己','从藏名檐的灯架回垂露亭。'),
          leave()
        ],'墨坊   ·   断印台');
        s.panel.leaf={id:s.id,scene:'print'};
        return;
      }
      menu(this,'木柄上的两道牙印','朱批使把名字按在木柄凹处，印台不留字，他就认不出自己是谁。纸还在。',[option('docket/archive','把名字留在城簿','留下见证。'),option('docket/return','把原纸还给家里','留住那一夜之前的名字。'),leave()],'断印台 · 收据背面');
      return;
    }
    if(q.id==='ratchet')return stopClock(s,()=>this.save(true));
    if(q.id==='canvasMemo'&&s.id==='Wings'&&finished(s,'Wings')){
      const first=!a.canvasMemo;a.canvasMemo=true;
      menu(this,canvasMemo.name,canvasMemo.body,[option('resume','把纸夹回晒幕绳')],'侧台 · 晒幕台');
      if(first){voice(s,'plume',.378,.883,q.pos);this.save(true);}
      return;
    }
    if(q.id==='washAccount'&&s.id==='Washbank'&&finished(s,'Washbank')){
      const first=!a.washAccount;a.washAccount=true;
      menu(this,washRecord.name,washRecord.body,[option('resume','把湿单压回石下')],'漂书汀 · 洗纸坪');
      if(first){voice(s,'plume',.396,.902,q.pos);this.save(true);}
      return;
    }
    if(q.id==='wickRoster'&&s.id==='Wick'&&finished(s,'Wick')){
      const first=!a.wickRoster;a.wickRoster=true;
      menu(this,wickRoster.name,wickRoster.body,[option('resume','把班牌扣回木板')],'灯芯巷 · 末排');
      if(first){voice(s,'plume',.38,.938,q.pos);this.save(true);}
      return;
    }
    if(q.id==='weightService'&&s.id===serviceEnd&&finished(s,serviceEnd)){
      const first=!serviceOpen(s);a.weightService=true;s.p.openRoutes=crossWays(s);
      menu(this,serviceNote.name,serviceNote.body,[option('resume','放下检修闩')],'配重塘 · 检修槽');
      if(first){voice(s,'hatch',.413,.71,q.pos);this.save(true);}
      return;
    }
    if(q.id==='winterWeir'&&s.id==='Moraine'&&finished(s,'Moraine')){
      const first=!winterOpen(s);a.winterWeir=true;s.p.openRoutes=crossWays(s);
      menu(this,winterLedger.name,winterLedger.text,[option('resume','沿原路下山')],'逐雪峰 · 背浪岸已通');
      if(first){voice(s,'crock',.422,.79,q.pos);this.save(true);}
      return;
    }
    if(q.id==='inkboat'&&inkLanding(s))return this.travel(heart);
    if(q.id==='starSurvey'&&skySignal(s)){
      const fresh=readStars(s);
      menu(this,skyTitle,skyLesson,[option('resume','把铜片放回镜架')],'没点灯以前 · 支桥折镜');
      if(fresh){voice(s,'pipe',.41,1.041,q.pos);this.save(true);}
      return;
    }
    if(q.id==='bankCache'){
      const c=bankCache(s);if(!c)return;
      (a.bankFinds??=[]).push(s.id);s.cash+=c.coin;s.stats.coins+=c.coin;
      if(s.id==='Spin'&&s.toast?.msg===apronHint)s.toast=null;
      menu(this,c.name,c.story,[option('resume','收好碎金','碎金 +'+c.coin)]);
      voice(s,'crock',.544,.82,c.pos);this.save(true);return;
    }
    if(q.id==='lockCard'&&!a.lockSigned&&shiftCard(s)){
      a.lockSigned=true;s.cash+=31;s.stats.coins+=31;
      clearShiftNote(s);
      const scene=a.lockFirst==='weight'?'更夫把手从杠杆上松开。测潮人留够了下游的药水，又在最底一格写了「可过」。':
        a.lockFirst==='gauge'?'测潮人坐倒在盐白石上。更夫把黯下去的尺尖挪到白线里；这一次他先让人走，再等水。':
        '砣和潮尺一前一后落下。两个人没再争谁值最后一更，交班单上终于签了两次。';
      menu(this,'夜闸交班牌',scene,[option('resume','收好交班水纹','碎金 +31')]);
      voice(s,'hatch',.589,.889,q.pos);this.save(true);return;
    }
    if(q.id==='trestleCrank'&&trestleCrank(s)){
      const gate=keyhole(s,s.id);
      if(gate){hint(s,gate,3.72);return;}
      if(!a.driftRig){
        a.driftRig=true;s.done[s.id]=true;s.p.openRoutes=crossWays(s);s.pin=driftId;
        recordHaulIn(s);
        voice(s,'hatch',.488,.879,q.pos);
        hint(s,'船已靠稳。沿绷紧的泊绳登船。',4.38);this.save(true);
      }else hint(s,readMooring(s),4.561);
      return;
    }
    if(q.id==='driftStory'&&driftStory(s)&&!a.driftMail&&a.driftResult){
      a.driftMail=true;s.cash+=18;s.stats.coins+=18;
      const rows={lights:'三家人都还在灯后。潮落之前，他们又煮起一壶茶。',fast:'这夜快了一刻。坏掉的轴承沉了下去，有人替那三扇窗盖好纸。',still:'整条街终于站稳了。旧屋的人敲了两声门，说坐一会儿再走。'};
      menu(this,'泊船单',a.driftReleased?houseLetter(a):rows[a.driftResult],[option('resume','记好去向','碎金 +18')],'夜航浮坞 · 舱尾');
      this.save(true);return;
    }
    if(q.id==='marketWindow'&&marketWindow(s)){
      const gate=keyhole(s,s.id);
      if(gate){hint(s,gate,3.9);return;}
      if(!a.marketOpen){
        a.marketOpen=true;s.done[s.id]=true;s.p.openRoutes=crossWays(s);s.pin=counterRoom;
        hint(s,'早到章盖好了。灯未亮也能走到未开市。',4.02);voice(s,'peg',.495,.853,q.pos);this.save(true);
      }else hint(s,'时辰不写在票上。早到时，脚下本来就有路。',4.1);
      return;
    }
    if(q.id==='marketPost'&&marketPost(s)&&!a.marketReceipt&&finished(s,s.id)){
      menu(this,'赊来的时辰','柜上空出来的那格，并不是欠下的一刻。原来那时街坊们都在替路人提灯。',[
        option('market/file','把收据插回灯架','开通返往十二时集的灯板路。碎金 +21'),
        option('resume','先不插','仍能从封灯票亭沿原路离开。'),
      ],'未开市 · 拆封后的收据');
      return;
    }
    if(q.id==='duetBill'&&duetBill(s)&&a.foldFirst&&!a.foldRead){
      a.foldRead=true;s.cash+=23;s.stats.coins+=23;
      const dates={ink:'最后一格过去后，她没再扯那根青丝，只给落下的影留了把空凳。',
        lamp:'他说留白不能等人来画，边说边把幕翻了个面，桌脚露出一排脚印。',
        both:'白幕和灯同时落下。后排的人彼此看了一眼，谁也没有先鼓掌。'};
      menu(this,'合演单',dates[a.foldFirst],[option('resume','记下两位署名','碎金 +23')],'墨幕渡场 · 无人点场');
      voice(s,'pipe',.519,.849,q.pos);this.save(true);return;
    }
    if(q.id==='reelLatch'&&curtainPoint(s)){
      const gate=keyhole(s,s.id);
      if(gate){hint(s,gate,3.72);return;}
      if(!a.reelCurtain){
        a.reelCurtain=true;s.done.ReelFoyer=true;s.p.openRoutes=crossWays(s);
        voice(s,'hatch',.462,1.123,q.pos);hint(s,'封幕和洗布巷同时打开。从幕后进戏院。',4.22);
        s.pin='LampCinema';this.save(true);
      }else hint(s,'戏票后写着：散场音没有响。',3.9);
      return;
    }
    if(q.id==='reelLetter'&&cinemaLetter(s)&&finished(s,s.id)&&!a.reelStory){
      menu(this,'没有散场的一夜','她剪去没人下船的那一格，以为这样就不用听见道别。信封里只有一句：我会回来。',[
        option('reel/restore','把家书放回卷盘','两盏孔灯会亮在真正打开的散场板道上。'),
        option('reel/stay','留一个空座','沿原路回去。下次有人会在这张凳子上等。'),leave(),
      ],'丢帧戏院 · 后排');
      return;
    }
    if(q.id==='reelReceipt'){
      const v=reelExit(s);if(!v)return;
      const fresh=affirmReelExit(s);
      menu(this,v.name,v.msg,[option('resume','把话留在这里')],islands[s.id].zh+' · 散场以后');
      if(fresh){voice(s,'note',.433,1.012,q.pos);this.save(true);}
      return;
    }
    if(q.id==='ferry'&&canFerry(s,q.target))return this.travel(q.target);
    if(q.id==='bowl')return ringHome(this,q.pos);
    if(q.id==='sound')return this.soundings();
    if(q.id==='verdict')return this.judge();
    if(q.id==='proofReceipt'){
      menu(this,'双面尺簿',proofReceiptCopy(s),[option('resume','合上尺簿')],islands[s.id].zh+' · 验尺低廊');
      return;
    }
    if(q.id==='seedhouseNote'){
      menu(this,'七格留种匣','「每年留七粒种子，其余的给下游。」花心能避开花瓣，躲不开水珠。抽根时可斩芽眼，也可侧身让过。',[option('resume','把刻词留在匣底')],'七瓣圃 · 晾种坡');
      return;
    }
    if(q.id==='craft'){
      const result=practice(s,q.k);if(!result)return;
      if(result.done){
        this.restock();this.sound('rise',.573,.942);
        if(s.id==='TwinPots'&&s.toast?.msg===result.b.objective(result.v))s.toast=null;
        if(s.id===petalRoom){
          catchPetalDew(s,q.k);
          // Let the bowl carry the result, not the stale progress ribbon
          // or a flash at the actor.
          if(s.toast?.msg===result.b.objective(result.v))s.toast=null;
        }else ring(s,q.pos,3.161,'gold',.59);
        // The award has already been committed. Show the last slide and
        // close before opening the optional workshop reading panel.
        if(s.id===airlockRoom)this.roomReply={state:s,room:s.id,after:s.now+.47,result};
        else if(s.id===petalRoom)this.roomReply={state:s,room:s.id,after:s.now+petalSeat,result,point:q.pos};
        else this.workshopReply(result);
      }else{
        this.sound(result.changed?'peg':'crock',.437,.816+.109*(q.k+1));
        ring(s,q.pos,1.693,result.changed?'mint':'gold',.327);hint(s,result.message,4.223);
      }
      this.save(true);return;
    }
    if(q.id==='letter'){
      if(a.readings.includes(s.id))return;
      a.readings.push(s.id);
      if(s.id==='Epicycle'||s.id==='Umbra')beginOffer(s,s.id==='Epicycle'?'boat':'letter',q.pos);
      if(s.id===clapperRoom)catchCord(s,q.pos,1,true);
      if(s.id==='Mayfly')s.p.openRoutes=crossWays(s);
      const progress=charmProgress(s);
      if(progress.raised){s.p.maxHp+=progress.bonus;heal(s,progress.bonus);}
      if(s.id===stitchRoom){
        this.roomReply={state:s,room:s.id,after:s.now+stitchReply,result:progress,point:q.pos};
        this.sound('latch',.384,.972);
      }else if(s.id===swallowLetterRoom){
        this.roomReply={state:s,room:s.id,after:s.now+swallowLetterTime,result:progress,point:q.pos};
      }else if(s.id===dewCopyRoom){
        this.roomReply={state:s,room:s.id,after:s.now+dewCopyReply,result:progress,point:q.pos};
        this.sound('plume',.427,.855);
      }else collect(this,progress);
      if(s.id!==swallowLetterRoom)ring(s,q.pos,2,'mint',.593);
      this.sound('pipe',.42,1.334);this.save(true);return;
    }
    if(q.id==='reverseWheel'){turnReverse(s);return;}
    if(q.id==='rune'){
      const v=puzzle(s),p=v.posts.find(o=>o.name===q.name);
      if(!p)return;
      const ok=v.order[v.step]===p.k;
      a.pledges[v.type]=ok?v.step+1:v.order[0]===p.k?1:0;
      if(s.id===pendulaRoom)pullPendula(s,p,ok,v.step);
      else if(s.id==='Proof'){
        pressProof(s,p,ok,v.step);
        this.sound(ok?'peg':'crock',.66,[.87,1.04,1.21][p.k]);
      }
      else{
        ring(s,q.pos,2.67,ok?'mint':'fire',.611);
        this.sound(ok?'peg':'crock',.74,[.87,1.04,1.21][p.k]);
      }
      if(a.pledges[v.type]===3){
        // The last two flames can be reached inside one hint's lifetime.
        // Only retire the previous line of this rite, not unrelated cues.
        if(s.toast?.msg?.endsWith(rites[v.type]))s.toast=null;
        if(s.id==='Proof'&&isProofReply(s.toast?.msg))s.toast=null;
        a.secrets.push(book.id);
        menu(this,book.gift,pendulaRiteReply(s)||book.reply,[option('resume','收好信物',book.blessing)],book.name+'    /    '+a.secrets.length+' 件信物');
        this.sound('rise',.517,.931);
        this.restock();
      }else if(s.id==='Proof'){
        hint(s,proofReply(ok,a.pledges[v.type]),2.58);
      }else if(s.id!==pendulaRoom){
        const kept=a.pledges[v.type];
        const response=s.id==='Props'?
          (ok?p.name+'熄了。':kept?'重来，'+p.name+'已熄。':'三盏都亮了，再试一次。'):
          (ok?'应了第 '+kept+' 响。':kept?'这一响算作第一声。':'错了，听听第一声。');
        hint(s,response+rites[v.type],4.31);
      }
      this.save(true);return;
    }
    if(q.id==='challenge'){
      const gate=keyhole(s,s.id);
      if(gate){
        hint(s,gate,4.25);
        // A delivery pin remains the long goal if the courier visits the
        // locked door first, then takes either of its legitimate side paths.
        if(s.pin!==s.id||!mailWaypoint(s,s.id))s.pin=prerequisite(s,s.id);
        this.sound('crock',.38,.742);return;
      }
      if(!o.boss)return this.encounter(o.key);
      const run=o.outer&&ribbons[o.book],scene=springScene(s);
      const text=scene?.challenge??(o.id===last?'木门上刻着七个名字。你的名字排在末尾。':
        run?run.challenge||run.introduction:o.slot===5?book.clue:'门背后传来一声轻敲。'+book.scion+'的信正压在门缝下。');
      const rule=scene?.meeting??(scene?.challenge&&run&&keepsake(s,o.book)?run.boon:o.rule);
      menu(this,o.zh,text,[option('contest',scene?.action??'叩门',rule),
        option('hub','回退潮台整备',scene?'也能从山图返回已走过的地方。':'可从夜图回到已清过的街巷。'),leave()],
        (scene?.title??(o.outer?ribbons[o.book].name:book?.name||'河心'))+'    /    刀谱 · '+forms[s.form].name);
      return;
    }
    if(q.id==='recall'){
      if(o.quiet){
        const run=ribbons[o.book];
        menu(this,o.zh,run.boon,workshopPost(s,[option('nextRoad','跟着河灯走',islands[hintTarget(s)].zh),
          option('hub','退潮台','回到退潮台休整。'),leave()]).concat(
          rackOf(s)?[option('fittings','配件工坊','用印票或碎金调整构筑。')]:[]),run.name+'   ·   '+run.stamp);
        return;
      }
      const best=a.echoes.find(x=>x.id===s.id);
      const trial=earnedPressTrial(s,'encore'+s.id);
      const upriver=trial&&!finished(s,'Landscape');
      menu(this,o.zh,springScene(s)?.story??o.story,[
        upriver?option('nextRoad','沿卷桥去无边卷','印台东北面，画师的船还搁在纸上。'):
          option('nextRoad','循灯去下一处',islands[hintTarget(s)].zh+'   ·   在夜图中另选也可以。'),
        ...(canEncore(s,'encore'+s.id)?[trial?
          option('encore','试印 · 进阶','双印内扣时侧闪，扑空再还击。'+(best?'最快 '+best.best+' 秒。':'不影响归信。')):
          option('encore','追战',best?'上次最佳 '+best.best+' 秒。':'强化首敌，改变出场次序。不重复结算首胜战利品。')]:[]),
        option('hub','回退潮台整备',s.spring?'在山图中选一处已打通的地点。':'可在夜图传送至已打通的地点。'),
        leave(),
      ],trial?'墨坊   /   朱批使':o.outer?ribbons[o.book].name+'   /   '+ribbons[o.book].stamp:book.name+'    /    '+(o.slot===5?book.reveal:book.scion));
    }
  }
  closeCut(single=false){
    const s=this.s,c=s.cut,k=wakeChoice(s);
    if(!c||single&&c.index<c.rows.length-1||s.panel)return super.closeCut(single);
    if(k){
      s.cut=null;s.transition=.261;this.handlers.flush?.();
      if(k==='home')showHomeVerdict(this);else this.presentVerdict(k);
      this.save(true);return;
    }
    if(c.name===kilnJoin){
      s.cut=null;s.transition=.195;this.handlers.flush?.();
      hint(s,'青釉水盘 → 金缮 → 朱印。那三声仍要你自己敲。',4.16);
      this.save(true);return;
    }
    if(c.name!=='bowlDown')return super.closeCut(single);
    s.cut=null;s.transition=.21;this.handlers.flush?.();
    hint(s,marketWelcome,4.71);
    this.save(true);
  }
  close(){
    const s=this.s;
    if(s.panel?.forge){
      if(s.panel.forge==='index')return this.benchReturn();
      return forge(this,'fittings');
    }
    if(s.panel?.leaf?.ack){
      s.tide.arc.narration=null;this.show(null);this.save(true);return;
    }
    return super.close();
  }
  select(index){
    const s=this.s,t=s.tide,m=s.panel,item=m?.items[index??m.index],key=item?.key,a=t?.arc;
    if(!item||item.disabled||!a)return super.select(index);
    if(key==='findScroll'&&s.spring&&m.leaf?.scene==='answer'&&paperHanded(s)&&!finished(s,'Landscape')){
      this.show(null);this.map();this.press('loc/Landscape');return;
    }
    if(key==='resume'&&m.leaf?.travel&&springLetter(s)&&!finished(s,'Registry')){
      s.pin='Registry';this.show(null);
      hint(s,'沿根桥下山，过了水车往东走。墨坊在河对岸。',5.3);
      return;
    }
    if(key?.startsWith('fitting')&&forge(this,key))return;
    if(key?.startsWith('mail/'))return handleMail(this,key);
    if(key==='returnDeep'){t.stopped=false;this.show(null);this.save(true);return;}
    if(key==='descend'){
      if(a.chapter)return this.travel(heart);
      menu(this,'河水往上流','上城说，退潮以后就没有人了。碗里的灯却亮了六次，一次比一次矮。',[
        option('hub','把灯放下去','去退潮台。找到四名孩子便能见到掌钟人。'),
        option('counter','先整备','回到热汤摊。'),
      ],t.signal?'阿釜   /   「你答过我。再答他们一声吧。」':'碗底   /   两下敲门声');
      return;
    }
    if(!isDelta(s.id)&&key!=='hub')return super.select(index);
    if(key==='surface'||key==='hub'||key==='approach'){
      const upper=key==='hub'&&s.id==='Haven'&&!a.chapter;
      if(s.id===last)a.verdictPending=false;
      const moved=this.travel(key==='hub'?heart:key==='surface'?'Haven':last);
      if(moved&&upper&&enterUnder(s)){
        this.movie('bowlDown');this.save(true);
      }
      return moved;
    }
    if(key==='chart'&&s.id===heart){
      const u=underLedger(s),guide=u?underStory(s):null;
      menu(this,'两条出发路','河印够四枚就能去河心；也可先把信物和信送完。这张路书不封任何街巷。',[
        ...Object.entries(routes).map(([id,r])=>option('course/'+id,r.name,r.intent,id===a.chartRoute?'当前':guide?.route===id?'与你的来路呼应':'','bell')),
        option('course/free','不设路线','交给自己在夜图选路。','','star'),option('soundings','回退潮台'),
      ],a.chartRoute?routes[a.chartRoute].decision:'悬一盏寻路灯 · 不会自动走路');
      return;
    }
    if(key==='soundings'&&s.id===heart)return this.soundings();
    if(key.startsWith('course/')&&s.id===heart){
      const id=key.slice(7);if(id!=='free'&&!Object.hasOwn(routes,id))return;
      a.chartRoute=id==='free'?null:id;
      const goal=routeStatus(s);
      s.pin=goal?.id||null;this.show(null);
      if(goal)hint(s,goal.clue,5.821);else hint(s,'可在夜图另择一路。',4.281);
      this.save(true);return;
    }
    if(key==='lowForms'){
      menu(this,'重抄刀谱','弹反后，三式都能接回澜。',Object.entries(forms).map(([id,f])=>
        option('bind/'+id,f.name,f.text,id===s.form?'当前':'','star')),'退潮台    /    已补给');
      return;
    }
    if(key.startsWith('bind/')&&forms[key.slice(5)]){
      s.form=key.slice(5);this.sound('rise',.582,.813);this.soundings();return;
    }
    if(key==='market/file'){
      const post=marketPost(s);
      if(post&&a.marketOpen&&!a.marketReceipt&&finished(s,s.id)&&dist(s.p,post)<1.92){
        a.marketReceipt=true;s.cash+=21;s.stats.coins+=21;s.p.openRoutes=crossWays(s);
        this.show(null);voice(s,'pipe',.527,.892,post);
        hint(s,'灯板路已亮。可从未开市返十二时集。',4.1);this.save(true);
      }
      return;
    }
    if((key==='reel/restore'||key==='reel/stay')&&s.id==='LampCinema'&&finished(s,s.id)&&!a.reelStory){
      a.reelStory=key.slice(5);s.p.openRoutes=crossWays(s);setReelExit(s);
      this.show(null);voice(s,'pipe',.587,a.reelStory==='restore'?1.217:.849,s.p);
      hint(s,reelExit(s).label,3.83);
      this.save(true);return;
    }
    if(key==='docket/archive'||key==='docket/return'){
      if(setDocket(s,key.slice(7))){
        this.show(null);
        hint(s,s.spring?'画已经印好。再按互动取画，月门就会打开。':docketMemo(s),4.13);
        voice(s,'peg',.431,.927,s.p);this.save(true);
      }
      return;
    }
    if(key==='contest'||key==='encore'){
      if(key==='encore'&&!canEncore(s,'encore'+s.id))return;
      this.show(null);this.handlers.flush?.();
      if(key==='contest'&&canShowShift(s)){
        this.movie(lockShiftName);this.save(true);return;
      }
      if(key==='contest'&&canShowJury(s)){this.movie(juryArrival);this.save(true);return;}
      if(key==='contest'&&canShowFlue(s)){
        this.movie(flueArrival);this.save(true);return;
      }
      if(key==='contest'&&s.id==='Landscape'&&!s.heard.inkPrologue&&!a.attempts.undertowLandscape)return this.movie('inkPrologue');
      if(s.id===last&&key==='encore')this.restock();
      this.encounter(key==='encore'?'encore'+s.id:islands[s.id].key);return;
    }
    if(key==='seek'||key==='nextRoad'){
      s.pin=null;
      const errand=key==='seek'?nextErrand(s):null;
      if(errand?.mail)return handleMail(this,errand.mail);
      const scroll=key==='nextRoad'&&s.id==='Registry'&&earnedPressTrial(s,'encoreRegistry')&&!finished(s,'Landscape');
      const next=scroll?'Landscape':errand?(errand.id===last&&s.id===heart?null:errand.id):hintTarget(s);
      s.pin=next&&next!==s.id?next:null;
      this.show(null);
      hint(s,s.pin?'循灯去'+islands[s.pin].zh+'。':errand?.clue||journeyGoal(s)?.clue||'可在夜图另择一路。',4.158);this.save(true);return;
    }
    if(key.startsWith('vow/')&&verdict[key.slice(4)]){
      const k=key.slice(4);
      if(s.id!==last||!finished(s,last)||k==='answer'&&(emblems(s).length<6||a.secrets.length<6))return;
      a.verdictPending=false;a.epilogue=k;
      if(!a.decisions.includes(k))a.decisions.push(k);
      if(canWake(s,k))this.movie(wakeChoices[k]);
      else{
        this.sound('homecall',.842,1);voice(s,'pipe',.45,.933,s.p,.458);voice(s,'keel',.351,1.021,s.p,1.421);
        this.presentVerdict(k);
      }
      this.save(true);return;
    }
    return super.select(index);
  }
}
