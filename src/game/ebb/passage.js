import {proofNote} from './receipt.js';
import {paintedRoom,scrollSignal,scrollClue} from './spring-scroll-path.js';
import {scrollState} from './spring-scroll-foot.js';
import {springScene,springErrand,recipients} from './spring-story.js';
import {pressGrip} from './spring-press-trial.js';
import {orchardCue,orchardRoom} from './aurora-bloom.js';
import {curtainCue} from './apron-brake.js';
import {juryHint} from './jury-mask.js';
import {dustCue} from './fallen-cue.js';
import {hauling,carpSignal,towOrder} from './sounding-carp.js';
import {rackCue} from './rook-sight.js';
import {clapperRoom,pullOffer} from './clapper-bridge.js';
import {wolfCue} from './wolf-cairn-read.js';
import {eclipseHint} from './eclipse-tide.js';
import {orreryHint} from './orrery-track.js';
import {mailWaypoint} from './postmark.js';
import {traceKind} from './borrowed-ink-trace.js';
import {seedhouseRoad,seedhouseSignal} from './seedhouse.js';
import {petalLanding} from './petal-workbench.js';
import {canvasSlip,canvasMemo} from './canvas-yard.js';
import {washShelf,washRecord} from './wash-shelf.js';
import {coldSignal} from './kiln-way.js';
import {draftSignal,allowDraft,draftDoor} from './kiln-spine.js';
import {teaSignal} from './tea-service.js';
import {gradeSupport,kilnSupport} from '../tide/ground.js';
import {mirrorHint} from './silver-pane.js';
import {whaleBrief} from './whale-pressure.js';
import {stitchRoom} from './lung-letter.js';
import {dewCopyRoom} from './dew-copy.js';
import {mayflyRoom} from './mayfly-plan.js';
// Guidance is world-space. It never directs a player straight through the sea.
import { islands, isDelta, heart, last, reel, names, books, finished, emblems, keyhole, routeTo,
    hintTarget, cache,crossings } from './delta.js';
import {carries,uncollected,journeyGoal,charmProgress,seventhCue,bellGoal,unansweredBell} from './pursuit.js';
import {porcelainCue} from './porcelain-cue.js';
import {canEncore,rally,rallyTarget,battleName} from './rally.js';
import {squadLabel} from './squad.js';
import {catchCue} from './catch-cue.js';
import {floeCue} from './floe-cue.js';
import {summitCue} from './summit-cue.js';
import {washTactic} from './wash-reading.js';
import {quayHint,paperReturn} from './ink-quay-read.js';
import {proofCue} from './proof-read.js';
import {proofTitle} from './proof-press.js';
import {fanCue} from './ink-formation.js';
import {bankLine,bankCache} from './bank-cues.js';
import {curtainPoint,cinemaLetter,filmLine} from './cinema.js';
import {reelReceipt,reelDirection} from './reel-exit.js';
import {driftClue,trestleCrank,driftStory} from './drift.js';
import {driftId,mooringId} from './drift-layout.js';
import {berthGuide,berthTask} from './night-hull-route.js';
import {offeredSeal,followingInk,sluiceText} from './ink-outlet.js';
import {marketWindow,marketPost,foilClue} from './foil.js';
import {counterEntry,counterRoom} from './foil-layout.js';
import {duetClue,duetBill} from './pair.js';
import {glassCue} from './glass-runnel.js';
import {lockHint,shiftCard} from './lock-watch.js';
import {lockCourt} from './lock-layout.js';
import {basinSignal,basinWitnessSignal} from './under-ledger.js';
import {paperSignal,paperScore,paperPractice} from './paper-road.js';
import {docketHint,docketSignal,docketBench} from './docket.js';
import {iceHint} from './ice-relay.js';
import {thresholdSignal} from './bell-threshold.js';
import {scaleClue} from './counter-scale.js';
import {shadeBrief} from './shade-lamp.js';
import {paperHomeSignal,paperInviteSignal,paperAside,paperAt,paperLand,paperReceiver,paperReceiverSignal} from './paper-home.js';
import {paperHomeRoom} from './paper-home-layout.js';
import {doubleId} from './pair-layout.js';
import {inkResidue,inkLanding,ferryBeat} from './ink-borrow.js';
import {bells} from './postmark.js';
import {table,workSignal} from './workshops.js';
import { courseText,dockPrompt,ferrySlip,soupInHand } from './ferry.js';
import {canalCrossing,canalKey,canalRoom,canalRoute} from './machine-guide.js';
import {nightPassage} from './night-passage.js';
import {yardTrip,tripGuide,approachStreet} from './yard-guide.js';
import {lowerPass,lowerGuide} from './lower-passage.js';
import {skySignal} from './sky-survey.js';
import {kilnTraceSignal} from './kiln-trace.js';
import {serviceEnd,serviceHandle,serviceNote,serviceOpen} from './machine-cut.js';
import {audienceSeat,wickRoster,rigSill,sceneCarrier} from './backstage.js';
import {gradeProfile} from './graded-path.js';
import {postSortingWay} from './ink-waterways.js';
import {winterControl,winterLedger,winterOpen} from './winter-banks.js';
import {puzzle,rites} from './lantern-rite.js';
import {pendulaRoom,reversePoint,reverseSignal,reverseLine,reverseFrame} from './pendula-rite.js';
import {askedPilot} from './skiff.js';
import { areas, dist, nearestSafe, lineDist, pathAround, inside, local, tideLand } from '../land.js';

export {puzzle,patterns,titles,inks,rites} from './lantern-rite.js';
export function letter(id) {
  const o=islands[id];
  if(!carries(id))return null;
  if(o.outer)return nearestSafe(id,local(id,[[-6.11,1.84],[0,0],[1.44,-6.75],[6.22,-2.38]][o.slot-6]),.795);
  return nearestSafe(id,local(id,[[6.1,-3.51],[-5.89,4.73],[-6.25,-3.83],[6.418,4.312],[0,-5],[0,-7.33]][o.slot]),.792);
}
export function deepSignal(s,far=false) {
  const {id,p,tide:{arc:a}}=s,o=islands[id];
  if(!o||!a||s.cut||s.panel?.type==='retry'||s.fight||s.death||s.countdown)return null;
  if(paintedRoom(s))return scrollSignal(s,far);
  if(hauling(s))return null;
  const fish=carpSignal(s,far);if(fish)return fish;
  if(far&&petalLanding(s))return null;
  if(far&&(offeredSeal(s)||followingInk(s)))return null;
  const evidence=proofNote(s,far);if(evidence)return evidence;
  const seed=!far&&seedhouseSignal(s);if(seed)return seed;
  const cold=coldSignal(s,far),vent=draftSignal(s,finished(s,'Flue'),far);if(cold||vent)return cold||vent;
  if(s.id===heart&&a.chorus!=null){
    const q=bells(s).find(row=>dist(row,p)<1.724);
    if(q)return {id:'bowl',name:q.name,action:q.now?'应一声':q.done?'已入席':'还没轮到',pos:q};
  }
  const basin=s.id===heart?[basinSignal(s,far),basinWitnessSignal(s,far)].filter(Boolean).sort((q,r)=>dist(p,q.pos)-dist(p,r.pos))[0]:null;
  const dry=basin||paperSignal(s)||docketSignal(s)||paperHomeSignal(s,far)||paperInviteSignal(s,far)||paperReceiverSignal(s,far)||skySignal(s,far)||thresholdSignal(s,far);
  if(dry){
    if(s.spring){
      const c=s.tide.chronicle;
      if(dry.id==='docketProof')return {...dry,name:'笔架下的画',action:'挑一张'};
      if(dry.id==='paperInvite')return {...dry,name:'月门',action:'取画去藏名檐'};
      if(dry.id==='paperRelay')return {...dry,name:'系黄布的木夹',action:c.paperHome?'再看一眼':'挂画'};
      if(dry.id==='paperReceiver')return {...dry,name:recipients[c.paperHome].name,action:c.paperHanded?'再看一眼':'按下爪印'};
    }
    return dry;
  }
  const card=shiftCard(s);
  if(card&&a.lockFirst&&!a.lockSigned&&dist(s.p,card)<(far?10:1.91))
    return {id:'lockCard',name:'交班牌',action:'签下一更',pos:card};
  const boarding=dockPrompt(s);if(boarding)return boarding;
  const slip=duetBill(s);
  if(slip&&a.foldFirst&&!a.foldRead&&dist(s.p,slip)<(far?10:1.917))
    return {id:'duetBill',name:'合演单',action:'查看两人署名',pos:slip};
  const toll=marketWindow(s),foil=marketPost(s);
  if(toll&&dist(s.p,toll)<(far?10:1.98))
    return {id:'marketWindow',name:'封灯票窗',action:a.marketOpen?'看旧章':'盖早到章',pos:toll};
  if(toll&&!finished(s,s.id))return null;
  if(foil&&finished(s,s.id)&&!a.marketReceipt&&dist(s.p,foil)<(far?10:1.92))
    return {id:'marketPost',name:'撤账收据',action:'翻看收据',pos:foil};
  const crank=trestleCrank(s);
  // Once the gangway is out, the mooring and its journal are optional
  // close readings. A second gold beacon behind the player competes
  // with the actual berth at the bend.
  if(crank&&a.driftRig)far=false;
  if(crank&&dist(s.p,crank)<(far?10:2.02))
    return {id:'trestleCrank',name:'泊船绞柄',action:a.driftRig?'看灯绳':'把船绞过来',pos:crank};
  if(crank&&!finished(s,s.id))return null;
  const dockLog=driftStory(s);
  if(dockLog&&a.driftResult&&!a.driftMail&&dist(s.p,dockLog)<(far?10:1.91))
    return {id:'driftStory',name:'舱尾泊船单',action:'看去向',pos:dockLog};
  const arrival=reelReceipt(s,far);if(arrival)return arrival;
  const latch=curtainPoint(s);
  if(latch){
    if(dist(s.p,latch)<(far?10:2.05))
      return {id:'reelLatch',name:'封幕绞柄',action:a.reelCurtain?'看纸背上的戏票':'放开封幕',pos:latch};
    return null;
  }
  const post=cinemaLetter(s);
  if(post&&finished(s,s.id)&&!a.reelStory&&dist(s.p,post)<(far?7:1.96))
    return {id:'reelLetter',name:'被剪的家书',action:'翻开',pos:post};
  const tea=teaSignal(s);if(tea)return tea;
  if(o.quiet&&!finished(s,id))return workSignal(s,far)||null;
  const offers=[];
  function add(key,name,action,z,r=2.399){
    const d=dist(p,z);
    if(d<=(far?11:r))offers.push({id:key,name,action,pos:{x:z.x,y:z.y},d});
  }
  const done=finished(s,id);
  const kiln=kilnTraceSignal(s,far);
  if(kiln)add(kiln.id,kiln.name,kiln.action,kiln.pos,2);
  const reverse=reverseSignal(s,far);
  if(reverse)add(reverse.id,reverse.name,reverse.action,reverse.pos,1.794);
  const dock=inkLanding(s);
  if(dock)add('inkboat','卷边逆渡','登船回退潮台',dock,1.912);
  const shelf=bankCache(s);
  if(shelf)add('bankCache',shelf.name,id==='Spin'?'翻看皮围裙':id===dewCopyRoom?'收取碎金':'翻开暗匣',shelf.pos,1.817);
  if(id===heart)add('sound','退潮台','听钟与摆渡',o,3.152);
  else if(!done&&!rally(s,o.key)?.held)add('challenge',o.zh,keyhole(s,id)||(o.boss?'叩门':'迎战'),o,3.417);
  else if(done){
    if(id===last)add('verdict','不响的钟',s.tide.arc.epilogue?'暗房与回答':'作出回答',o,4.12);
    else add('recall',o.zh,o.quiet?'重读与投信':canEncore(s,'encore'+id)?'重读与追战':'重读',o,2.47);
    if(id===serviceEnd)add('weightService',serviceNote.name,serviceOpen(s)?serviceNote.open:serviceNote.shut,serviceHandle,1.74);
    if(id==='Wick')add('wickRoster',wickRoster.name,'翻班牌背面',local(id,audienceSeat),1.87);
    if(id==='Washbank')add('washAccount',washRecord.name,'读湿单',local(id,washShelf),1.725);
    if(id==='Wings')add('canvasMemo',canvasMemo.name,'认两条返场路',local(id,canvasSlip),1.78);
    if(id==='Moraine')add('winterWeir',winterLedger.name,winterOpen(s)?'看浮冰留下的缆印':'放出红缆',winterControl,1.73);
    const l=letter(id);
    if(id===clapperRoom){
      if(l&&!a.readings.includes(id))add('letter','望仔的三孔板','揭笺牵线',l,1.969);
      const pull=pullOffer(s,l,far);
      if(pull)offers.push(pull);
    }else if(id==='Epicycle'&&l&&!a.readings.includes(id))add('letter','掌心天船','托起天船',l,1.969);
    else if(id==='Umbra'&&l&&!a.readings.includes(id))add('letter','灯下的街图','展开折页',l,1.969);
    else if(l&&!a.readings.includes(id))add('letter',id===stitchRoom?'水轮缝机的寄笺':id===dewCopyRoom?'栏边字帖':id===mayflyRoom?'六灯木签':'水下寄笺',id===stitchRoom?'放开送纸槽':id===dewCopyRoom?'展字帖':id===mayflyRoom?'翻灯签':'取走',l,1.969);
    for(const q of puzzle(s)?.posts||[])add('rune',q.name,id==='Proof'?'压'+proofTitle(q.k)+'片':id==='Arcade'?'敲响 · '+q.name:'敲响',q,1.713);
  }
  const mark=offers.sort((a,b)=>a.d-b.d)[0],again=rallyTarget(s,far);
  if(mark&&(mark.id==='letter'||mark.id==='rune'||mark.id==='reverseWheel'||mark.id==='inkboat'||mark.id==='bankCache'))return mark;
  if(again&&(!mark||again.d<=mark.d+.41))return again;
  return mark||null;
}
export function deepMarker(s,id){
  if(scrollState(s))return null;
  const o=islands[id];
  if(!o)return null;
  if(id==='Registry'&&springErrand(s)?.desk)return {key:'docketProof',name:'笔架下的画',pos:docketBench,icon:'bell'};
  if(id===paperHomeRoom)return {key:'paperRelay',name:o.zh,pos:paperAt(),icon:'bell'};
  const paper=paperReceiver(s,id);
  if(paper&&!paper.done)return {key:'paperReceiver',name:paper.receiver,pos:paper.pos,icon:'bell'};
  if(o.quiet&&!finished(s,id))return {key:'craft',name:o.zh,pos:workSignal(s,true)?.pos||o,icon:'bell'};
  const local=s.id===id&&puzzle(s);
  if(local&&id==='Proof')return {key:'rune',name:'压染留名',pos:local.posts[local.order[local.step]],icon:'bell'};
  if(local)return {key:'rune',name:id===pendulaRoom?'倒转轮':'寻三盏灯',pos:id===pendulaRoom?reversePoint:o,icon:'bell'};
  return {key:'challenge',name:o.zh,pos:o,icon:'bell'};
}
export function deepTask(s){
  const o=islands[s.id],a=s.tide.arc;
  if(paintedRoom(s)&&!s.fight&&!s.cut&&!s.death)return scrollClue(s);
  const seal=sluiceText(s);if(seal)return seal;
  const lower=lowerPass(s);if(lower)return lower.clue;
  const errand=springErrand(s);
  if(errand&&(!s.pin||s.pin===errand.id)&&
    (s.id!=='Dewfall'||finished(s,s.id)||errand.done||errand.id===s.id))return errand.clue;
  if(paperAside(s))return paperAside(s);
  if(s.id==='Proof'){const cue=proofCue(s);if(cue)return cue;}
  if(s.id===driftId&&driftClue(s))return driftClue(s);
  const stage=s.fight?.strokes||[];
  if(s.spring&&s.fight){
    const grip=pressGrip(s);
    if(grip){
      if(grip.stage==='wind')return '合印不可格挡   ·   侧闪出朱线';
      if(grip.stage==='recover')return grip.land?'印官收势   ·   起身后反击':'双印扑空   ·   趁现在反击';
      return '合印   ·   落地后留意白槽';
    }
    if(s.id==='Landscape'){
      const a=s.enemies.find(e=>e.hp&&e.model==='Shanshui')?.attack;
      if(a?.id==='brushDive'&&!a.contact){
        if(!a.locked)return '画师藏进墨里   ·   看笔尖';
        // Crossing the bridge can open the verse while the red stroke is
        // still moving. Neither the crossing nor hit-stop clears the ink.
        if(a.reach>.08){
          if(a.stage==='wind')return '笔锋已定   ·   向两侧闪开';
          const bridge=ferryBeat(s);
          if(a.stage==='live'){
            if(bridge?.stage==='laying')return '纸板未定   ·   让开笔锋';
            if(bridge?.stage==='walk')return '避开笔锋   ·   从纸板过墨';
            return '让过笔锋   ·   别追进墨里';
          }
          if(a.stage==='recover'&&!bridge&&a.left>.27&&!s.p.stun){
            const wet=kind=>stage.some(z=>z.kind===kind&&!z.hit&&!z.cut&&!z.paperSafe&&z.t<z.life);
            if(wet('seal'))return '悬针落空   ·   先避朱印';
            return wet('ink')?'悬针落空   ·   沿纸白近身':'悬针落空   ·   趁提笔追击';
          }
        }
      }
    }
  }
  const postal=s.id==='Posthouse'&&s.enemies.find(q=>q.hp&&q.attack?.postFlight&&!q.attack.postAbort)?.attack;
  if(postal?.stage==='wind')return '燕翼循签掠过，两条边线之外可走';
  if(postal?.stage==='recover')return '燕足着地 · 可近身回击';
  if(stage.some(q=>q.kind==='iceSweepNet'&&!q.cut)){
    if(stage.some(q=>q.iceStep&&!q.cut&&!q.hit&&q.wind-q.t<.36&&q.t<q.life))return '暖炉余势未退；熄后再过冰网';
    return '冰绳正合，网结断处仍能过';
  }
  if(stage.some(q=>q.kind===traceKind&&!q.cut))return '墨从旧脚印来，擦出旧路，不要原路退回';
  if(stage.some(q=>q.kind==='prismRebound'&&!q.cut))return '虚线只是入镜，实边内才会返照';
  if(s.id===orchardRoom&&s.fight)return orchardCue(s);
  if(stage.some(q=>q.kind==='teaGutter'&&!q.cut))return '先上干岸，茶退后顺槽回身';
  if(stage.some(q=>q.kind==='ledgerBead'&&!q.cut&&!q.hit))return '看两枚珠影，第二笔落在另一侧';
  if(s.id===counterRoom&&foilClue(s))return foilClue(s);
  if(s.id===doubleId&&duetClue(s))return duetClue(s);
  if(s.id===lockCourt&&lockHint(s))return lockHint(s);
  if(s.fight) {
    const b=s.fight, boss=s.enemies.find(q=>q.boss&&q.hp);
    const coda=seventhCue(s);if(coda)return coda;
    const glass=glassCue(s);if(glass)return glass;
    const pottery=porcelainCue(s);if(pottery)return pottery;
    const theater=filmLine(s);if(theater)return theater;
    const eclipse=eclipseHint(s,boss);if(eclipse)return eclipse;
    const orrery=orreryHint(s,boss);if(orrery)return orrery;
    const wolf=wolfCue(s,boss);if(wolf)return wolf;
    const cloth=shadeBrief(s);if(cloth)return cloth;
    const authored=bankLine(s)||docketHint(s)||iceHint(s)||scaleClue(s)||mirrorHint(s)||whaleBrief(s);if(authored)return authored;
    const crossing=ferryBeat(s);
    if(crossing)return {borrow:'靠近余墨，蓄满重击再松开',held:'墨已收住，等墨线接到纸端',laying:'纸板未定，先避开墨与朱印',walk:'走过纸板两端，再攻水墨大师'}[crossing.stage];
    if(s.id==='Washbank')return washTactic(s);
    const riverInk=quayHint(s);if(riverInk)return riverInk;
    const wet=inkResidue(s),fan=fanCue(s);
    if(wet&&!b.brushFerry&&(b.inkArt?.used||0)<2)return wet.kind==='wet'?'在湿墨上蓄重击':wet.kind==='stamp'?'踩近残印，蓄重击拓印':'在墨痕上蓄重击，借笔铺桥';
    if(fan)return fan.locked?'印已定，绕开脚印':'开扇供印，先打断一翼';
    const lock=catchCue(s);if(lock)return lock;
    const floe=floeCue(s);if(floe)return floe;
    const summit=summitCue(s);if(summit)return summit;
    const tactic=squadLabel(s);if(tactic)return tactic;
    if(b.key===reel){
      const mark=b.strokes?.find(q=>!q.hit&&!q.rested&&q.t>= (q.veiled||0));
      // The red rushing cape can commit before either shutter. Standing
      // behind an old print is safe from the flash, never from the actor.
      const rush=s.enemies.find(e=>e.hp&&e.model==='Apparitor')?.attack;
      if(rush?.id==='longCape'&&rush.locked&&rush.stage==='wind'&&
         (!mark||mark.wind-mark.t>rush.left+.12))
        return mark?.shape==='shade'?'先侧闪退幕，再绕回旧影身后':'退幕锁定 · 向侧边闪开';
      if(mark?.shape==='shade')return mark.take===2?'第二次曝光   ·   换个方向藏身':'沿箭头跑到旧影身后';
      if(mark?.shape==='reel')return '胶片扫过来，穿白线之间的缺口';
      return b.verse?.lift?'快门卡住了   ·   追击':b.index===2?'看准两次快门，提防横扫':b.index?'认准片盘上的缺齿':'旧影替你挡光';
    }
    if(b.heirs&&!b.coda&&!b.verse)return '弹反与借势反击可穿透河印';
    if(b.furnace){
      const strike=boss?.attack;
      return !strike?.locked?'引红线穿过炉口':strike.caught?'白角亮了   ·   现在向侧面冲':'这次没对准   ·   避开蹄印和尾焰';
    }
    if(b.strokes?.some(q=>q.kind==='skyShutter'&&!q.cut&&q.t<q.wind))return '铜盘将亮，避入器影或退到圈外';
    if(b.strokes?.some(q=>q.kind==='mooringCast'&&!q.cut&&q.t<q.wind))return '泊绳将收，离开两线之间';
    if(b.strokes?.some(q=>q.kind==='firing'&&!q.cut))return '离开尾焰，别贴着后蹄';
    if(s.id==='Apron'){const cue=curtainCue(s);if(cue)return cue;}
    if(b.strokes?.some(q=>q.kind==='shuttle'&&!q.cut))return '飞梭走中缝，留在两侧';
    if(b.strokes?.some(q=>q.t<q.wind&&q.kind==='refuge'))return '踏进有白边的净地';
    if(boss?.model==='Shanshui'&&boss.phase>1)return '过纸白，避旧脚印';
    if(s.id==='Turret'){const cue=rackCue(s);if(cue)return cue;}
    if(s.id==='Judges'){const cue=juryHint(s);if(cue)return cue;}
    if(s.spring&&s.id==='Registry'&&boss?.model==='NailSeal'){
      const a=boss.attack;
      if(a&&(a.stage==='wind'||a.stage==='live')){
        if(a.id==='redDocket'&&!a.contact)return a.stage==='wind'?'重审   ·   红印落下前向侧面闪':'避开印官面前的朱墨';
        if(a.id==='edict'&&!a.contact)return '双印齐落   ·   先避开印面';
      }
    }
    const v=b.verse;
    if(v&&!v.opened&&(o.outer||s.id==='Apron'||s.id==='Flue'))return o.rule;
    if(v&&!v.opened&&v.face===6)return '第七声   ·   往空灯下跑';
    if(v&&!v.opened)return ['避朱印，笔断处回身','冲断提线，或绕到光背后','避开金裂，等窑火熄下去','跟着足迹走进净地','避开轨道，再往里走','看月缺，别停在星环上'][v.face]||o.rule;
    if(v?.lift&&v.age<v.opening+.927)return '破阵   ·   趁缺口追击';
    if (a.ring===2)return s.spring?'重击回枝，打散迎面的飞弹':'重击还一响，可清面前的飞弹';
    if(o.id==='Dust')return dustCue(s);
    return o.rule;
  }
  if(hauling(s))return towOrder(s);
  const child=bells(s).find(q=>q.now);
  if(child)return '第七只碗   ·   去应'+child.name+'   '+a.chorus+' / 6';
  const bridge=courseText(s);if(bridge)return bridge;
  const delivery=mailWaypoint(s,s.pin);
  const lane=yardTrip(s,delivery?.id||s.pin);
  if(lane)return lane.clue;
  const canal=canalCrossing(s,delivery?.id||s.pin);
  if(canal)return canal.clue;
  const onboard=berthTask(s,delivery?.id||s.pin);if(onboard)return onboard;
  if(s.id==='ReelFoyer')return keyhole(s,s.id)||(a.reelCurtain?'沿板道去丢帧戏院':'拧东侧绞柄，放开封幕');
  if(s.id===mooringId&&!delivery&&(!s.pin||s.pin===driftId)&&!finished(s,driftId))
    return keyhole(s,s.id)||(a.driftRig?'沿绷紧的泊绳登上夜航浮坞':'转动东边的泊船绞柄');
  if(s.id===driftId&&finished(s,s.id)&&!a.driftMail&&!delivery&&!s.pin){
    if(a.driftResult==='lights')return '舱尾有泊船单，三盏灯照向葬雪礼堂';
    if(a.driftResult==='fast')return '舱尾有泊船单，轴侧接岸通往百汤井';
    if(a.driftResult==='still')return '舱尾有泊船单，船稳在原岸';
  }
  if(s.id===counterEntry)return keyhole(s,s.id)||(a.marketOpen?'沿没点灯的板路走去未开市':'去票窗盖一记早到章');
  if(s.id===counterRoom&&finished(s,s.id)&&!a.marketReceipt)return '把柜后的收据插回灯架，亮出散路';
  if(s.id===lockCourt&&finished(s,s.id)&&!a.lockSigned)return '到南边白石签下一更';
  if(s.id===doubleId&&finished(s,s.id)&&!a.foldRead)return '南侧白幕下有合演单';
  if(s.id==='LampCinema'&&finished(s,s.id)&&!a.reelStory)return '后排还有一封家书';
  const exit=reelDirection(s);if(exit)return exit.label;
  const terrace=seedhouseRoad(s);if(terrace)return '晒种台   ·   通'+terrace.label;
  if(o.quiet&&!finished(s,o.id)&&(s.id!=='HourDrum'||!s.pin||s.pin===s.id||workSignal(s)))return table(s)?.goal||o.rule;
  const again=rallyTarget(s,true);
  if(again)return (again.retry?'途中暂退过，可回灯下再战':'先回退潮台整备')+' · '+battleName(again.target);
  const q=puzzle(s);
  if(q&&!s.pin){
    if(s.id!==pendulaRoom)return rites[q.type]+'  '+q.step+'/3';
    const frame=reverseFrame(s);
    if(frame.stage>=0&&frame.stage<3)return '试灯第 '+(frame.stage+1)+' 响 · 已应 '+q.step+'/3';
    return reverseLine(s);
  }
  const quest=journeyGoal(s);
  if(s.id===last)return bellGoal(s);
  if(!s.pin&&unansweredBell(s))return quest?.clue||bellGoal(s);
  if(!s.pin&&uncollected(s,s.id)&&s.id==='Umbra')return '月相刻台还有一封寄笺';
  if(!s.pin&&s.id==='LongWatch'&&uncollected(s,s.id)&&!finished(s,'HourDrum'))return '先取寄笺 · 百灯廊合拍后可投信';
  if(!s.pin&&springScene(s)?.letter&&uncollected(s,s.id))return springScene(s).letter;
  if(!s.pin&&uncollected(s,s.id))return o.slot===8?'取走庭主的信，寄给岸上的孩子':
    charmProgress(s).available?'捡起寄笺 · 已收 '+a.readings.length+' / 48':'捡起寄笺 · 可收入航簿重读';
  if(delivery)return delivery.gate+' · 再去'+islands[delivery.court].zh;
  if(s.pin&&isDelta(s.pin)&&s.id!==s.pin){
    const trail=nightPassage(s,s.pin);
    if(trail.kind==='walk')return '沿金线去'+islands[s.pin].zh;
    if(trail.kind==='sealed')return '路未通 · '+trail.line;
  }
  if(s.id===heart)return quest?.clue||'沿六桥找回河印';
  if(s.id==='Washbank'&&!finished(s,s.id))return keyhole(s,s.id)||'走进晒纸坪   ·   '+o.rule;
  if(s.id==='Proof'&&!finished(s,s.id))return keyhole(s,s.id)||(paperScore(s)&&!paperPractice(s)?.crossed?
    '走进纸心应战，或先在左岸试渡':'走进纸心应战');
  if(!finished(s,s.id))return keyhole(s,s.id)||(o.boss?'走到场心叩门   ·   '+o.rule:'走入场内   ·   '+o.rule);
  if(!s.pin&&canalRoom(s.id)&&quest?.id===pendulaRoom&&a.chartRoute==='letters'&&
    a.ferries?.includes('cog')&&!cache(s,4))return quest.clue;
  if(a.epilogue||emblems(s).length>=4)return quest?.clue||'可以回退潮台';
  const target=localTarget(s);
  if(o.slot===5)return '夜图可回退潮台   ·   河印 '+emblems(s).length+' / 4';
  return '下一处   ·   '+islands[target].zh+(!a.readings.includes(s.id)&&letter(s.id)?'     旁有寄笺':'');
}
function localTarget(s){
  const goal=hintTarget(s);
  return !s.pin&&goal==='Winder'&&keyhole(s,'Turret')?canalKey(s):goal;
}
function kilnGuide(s,goal,clue){
  const p=s.p,on=kilnSupport(p,.045,p.floor);
  if(!on||Math.abs(p.floor)<.035)return null;
  const w=crossings[on.slug],q=w.kiln,side=on.lane==='cold';
  if(on.lane==='yard'||on.lane==='draft'){
    const yard=on.lane==='yard',road=yard?q.yard:q.draft,open=allowDraft(s);
    // The drying yard is still on the Bisque side of the firing road.
    // Returning to the clay rooms must not route through the Ox court.
    const direction=yard?!['Biscuit','Spin','Silt'].includes(goal):
      open?!['Biscuit','Spin','Silt'].includes(goal):
      (on.index>1||on.t>.95||dist(p,draftDoor)<.61&&p.x>draftDoor.x);
    const to=yard?direction?'Flue':'Biscuit':direction?'Vitrify':'Biscuit';
    const line=(direction?road.slice(on.index):road.slice(0,on.index).reverse())
      .map(x=>({x:x.x,y:x.y,floor:x.h}));
    if(yard&&direction)line.push({x:399.44,y:44.33,floor:-.90},{x:399.51,y:40.65,floor:-.57});
    if(!yard&&direction)line.push({x:432.59,y:59.75,floor:0},{x:436.049,y:65.533,floor:0});
    if(!yard&&!direction)line.push({x:395.87,y:46.52,floor:-.94},{x:390.79,y:42.958,floor:-.94});
    if(line.length)return {goal,to,label:islands[to].zh,local:false,line,pos:line[0],road:null,clue};
  }
  const road=side?q.cold:q.deck;
  const next=routeTo(s.id,goal,s)[0];
  const forward=goal===w.end?true:goal===w.street?false:
    next?.path.slug===on.slug?next.to===w.end:s.id===w.end;
  const to=forward?w.end:w.street;
  const line=(forward?road.slice(on.index):road.slice(0,on.index).reverse()).map(x=>({x:x.x,y:x.y,floor:x.h}));
  if(side){
   const end=forward?road.at(-1).d:road[0].d;
   const ex=forward?q.deck.filter(x=>x.d>end):q.deck.filter(x=>x.d<end).reverse();
   line.push(...ex.map(x=>({x:x.x,y:x.y,floor:x.h})));
  }
  line.push({x:islands[to].x,y:islands[to].y,floor:0});
  while(line.length>1&&dist(p,line[0])<.78)line.shift();
  return {goal,to,label:islands[to].zh,local:false,line,pos:line[0],road:null,clue};
}
function gradedShoreGuide(s,goal,clue){
  const p=s.p,postal=['Cutcloud','Posthouse'].includes(s.id);
  if(!postal&&!['Judges','Props','Apron'].includes(s.id))return null;
  if(inside(areas[s.id],p,.04)&&Math.abs(p.floor)<.092)return null;
  const on=gradeSupport(p,.048,p.floor),w=on?.way;
  if(!on||Math.abs(on.floor-p.floor)>.046||!(postal?w.slug===postSortingWay:[rigSill,sceneCarrier].includes(w.slug)))return null;
  const bed=postal?w.ink:w.silk,points=bed.points,i=on.branch,a=points[i-1],b=points[i];
  const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/(dx*dx+dy*dy)));
  const cut=[a[0]+dx*u,a[1]+dy*u];
  const length=points=>points.reduce((sum,p,k)=>k?sum+Math.hypot(p[0]-points[k-1][0],p[1]-points[k-1][1]):sum,0);
  const shoreRoute=from=>{
    if(from===goal)return {distance:0,safe:true};
    const route=routeTo(from,goal,s);
    const quietRoute=postal&&s.pin===goal&&finished(s,goal);
    const risk=id=>id!==goal&&id!==heart&&!finished(s,id)&&
      !islands[id].boss&&!islands[id].quiet&&!keyhole(s,id);
    return {distance:route.length?route.reduce((sum,q)=>sum+length(q.path.points),0):Infinity,
      safe:quietRoute&&route.length>0&&!risk(from)&&!route.some(q=>risk(q.to))};
  };
  const bankA=[cut,...points.slice(0,i).reverse()],bankB=[cut,...points.slice(i)];
  const exitA=shoreRoute(w.street),exitB=shoreRoute(w.end);
  // A manually pinned return to a cleared destination should not start an
  // optional fight merely because its unvisited bank was the shorter exit.
  // Directly requesting a bank and ordinary chapter guidance stay as before.
  const quietReturn=postal&&s.pin===goal&&finished(s,goal)&&exitA.safe!==exitB.safe;
  const towardEnd=goal===w.end||goal!==w.street&&(quietReturn?exitB.safe:
    length(bankB)+exitB.distance<length(bankA)+exitA.distance);
  const to=towardEnd?w.end:w.street,bank=towardEnd?bankB:bankA,line=[];
  // The room label lingers beyond its bank. Lead on the actual low sill
  // or raised carrier before routing from a flat shore, never across water.
  for(let j=0;j<bank.length;j++){
    const b=bank[j],a=bank[j-1]||(dist(p,{x:b[0],y:b[1]})>.12?[p.x,p.y]:b);
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.64));
    for(let k=1;k<=n;k++){
      const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;
      if(postal){
        // Use real body support in order so a lower side bay cannot select a
        // distant point that is only valid from the height of the old court.
        const previous=line.at(-1)||p,q={x,y};
        if(!tideLand.support(q,p.r,{...p,floor:previous.floor}))return null;
        line.push(q);
      }else line.push({x,y,floor:gradeProfile(bed,x,y).floor});
    }
  }
  const shore=islands[to];
  if(postal){
    const at=line.at(-1)||p;
    for(const q of pathAround(to,at,shore,false))line.push({...q,floor:0});
  }else line.push({x:shore.x,y:shore.y,floor:0});
  while(line.length>1&&dist(p,line[0])<.39)line.shift();
  return {goal,to,label:shore.zh,local:to===s.id,line,pos:line[0],road:w.slug,clue};
}

export function deepGuide(s){
  if(scrollState(s))return null;
  if(!s.pin&&(offeredSeal(s)||followingInk(s)))return null;
  if(hauling(s)||soupInHand(s))return null;
  if(petalLanding(s)&&!deepSignal(s))return null;
  return approachStreet(s,paperReturn(s,nextGuide(s)));
}
function nextGuide(s){
  if(s.fight||s.cut||s.death||!s.run)return null;
  const lower=lowerGuide(s);if(lower)return lower;
  const {id,p}=s,room=areas[id],qgoal=journeyGoal(s),a=s.tide.arc;
  const order=springErrand(s),errand=order&&(!s.pin||s.pin===order.id)?order:null;
  if(errand?.done)return null;
  if(errand?.id===id){
    const receiver=paperReceiver(s);
    const aim=errand.desk?docketBench:receiver&&!receiver.done?receiver.pos:null;
    if(aim){
      if(dist(p,aim)<(errand.desk?1.36:1.51))return null;
      const line=pathAround(id,p,aim,false);
      return {goal:id,to:id,label:errand.desk?'笔架下的画':recipients[receiver.key].name,
        local:true,line,pos:line[0]||aim,road:null,clue:errand.clue};
    }
  }
  if(id===paperHomeRoom&&!paperLand(s)){
    const aim=paperAt();if(dist(p,aim)<1.46)return null;
    const line=pathAround(id,p,aim,false);
    return {goal:id,to:id,label:'折纸木夹',local:true,line,pos:line[0]||aim,road:null};
  }
  if(id===last&&!s.pin&&a.epilogue&&a.echoes.some(q=>q.id===last))return null;
  if(qgoal?.done&&!s.pin)return null;
  const relay=qgoal?.id===last&&id!==last?heart:qgoal?.id;
  const chosen=a.chartRoute&&qgoal?.id==='Pendula'&&a.ferries?.includes('cog')&&!cache(s,4);
  const delivery=mailWaypoint(s,s.pin);
  const lane=yardTrip(s,delivery?.id||s.pin);
  if(lane)return tripGuide(s,lane);
  const goal=delivery?.id||s.pin||errand?.id||((chosen||a.epilogue||emblems(s).length>=4||id===heart)?relay:null)||localTarget(s);
  const target=islands[goal];if(!target)return null;
  const remote=canalRoom(id)&&qgoal?.id!==goal&&qgoal?.id!==last;
  const clue=delivery?delivery.gate+' · 再去'+islands[delivery.court].zh:!s.pin&&!remote?qgoal?.clue:null;
  const terrace=seedhouseRoad(s);if(terrace)return seedhouseSignal(s)?null:terrace;
  const canal=canalCrossing(s,delivery?.id||s.pin);if(canal)return canal;
  const onboard=berthGuide(s,delivery?.id||s.pin);if(onboard)return onboard;
  const grade=kilnGuide(s,goal,clue)||gradedShoreGuide(s,goal,clue);if(grade)return grade;
  const line=[];
  const child=bells(s).find(q=>q.now);
  if(child){
    line.push(...pathAround(id,p,child,false));
    return {goal:id,to:id,label:child.name,local:true,line,pos:line[0]||child,road:null};
  }
  if(!s.pin&&(!errand||errand.id===id)&&!unansweredBell(s)&&uncollected(s,id)){
    const q=letter(id);
    if(dist(p,q)<1.969)return null;
    line.push(...pathAround(id,p,q,false));
    return {goal:id,to:id,label:'寄笺',signal:'letter',local:true,line,pos:line[0]||q,road:null};
  }
  // The paper pilot can show how to reach the instrument on request.
  // Neither a lit lamp nor a preview is a second interaction or a solution.
  if(!s.pin&&!unansweredBell(s)&&(id===pendulaRoom&&puzzle(s)||id==='HourDrum'&&table(s))){
    if(!askedPilot(s))return null;
    const wheel=id===pendulaRoom;
    if(wheel?reverseSignal(s)||reverseFrame(s).exposure:workSignal(s))return null;
    const aim=wheel?reversePoint:table(s).docks[0];
    if(dist(p,aim)<.1)return null;
    line.push(...pathAround(id,p,aim,false));
    return {goal:id,to:id,label:wheel?'倒转轮':'中央更鼓',local:true,line,pos:line[0]||aim,road:null,
      clue:wheel?'倒转轮只试灯，去灯前应答':finished(s,'LongWatch')?
        uncollected(s,'LongWatch')?'廊心可击鼓，寄笺在十二时集':'到廊心合拍，寄笺可投':
        '到廊心击鼓，也可直接去十二时集'};
  }
  if(goal===id) {
    if(['Turret','Bells','LongWatch'].includes(id)&&deepSignal(s)?.id==='challenge')return null;
    if(dist(p,target)<2.639||puzzle(s)||table(s))return null;
    line.push(...pathAround(id,p,target,false));
    return {goal,to:goal,label:target.zh,local:true,line,pos:line[0],road:null,clue};
  }
  const route=canalRoute(s,goal);
  if(!route.length)return null;
  const {path,to}=route[0],q=path.points.map(([x,y])=>({x,y}));
  // Only the volunteered ferry itinerary ends at the slip. A hand-pinned
  // shore still takes the continuous public road, including after charter.
  if(id===heart&&!s.pin&&qgoal?.via==='fold'&&goal==='Pendula'){
    if(dockPrompt(s)?.target===goal)return null;
    const {berth}=ferrySlip(goal);
    const mouth=q[0];
    if(inside(room,p,.04)&&(p.x-mouth.x)*(berth.x-mouth.x)+(p.y-mouth.y)*(berth.y-mouth.y)<0)
      line.push(...pathAround(id,p,mouth,false));
    line.push(berth);
    while(line.length>1&&dist(p,line[0])<.897)line.shift();
    return {goal,to,label:'机渠折渡',local:false,line,pos:line[0],road:path.slug,clue};
  }
  let index=0;
  for(let j=1;j<q.length;j++){
    const dx=q[j].x-q[j-1].x,dy=q[j].y-q[j-1].y;
    const t=(p.x-q[j-1].x)*dx+(p.y-q[j-1].y)*dy;
    if(t>-.62&&lineDist(p,q[j-1],q[j])<path.width*.81)index=j;
  }
  if(inside(room,p,.04))line.push(...pathAround(id,p,q[index],false));
  else line.push(q[index]);
  line.push(...q.slice(index+1),{x:islands[to].x,y:islands[to].y});
  while(line.length>1&&dist(p,line[0])<.897)line.shift();
  return {goal,to,label:islands[to].zh,local:false,line,pos:line[0],road:null,clue};
}
