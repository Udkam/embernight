import {reel,islands,last,heart,finished} from './delta.js';
import {beginBell} from './seventh-score.js';
import {docketKey} from './docket.js';
import {earnedPressTrial} from './spring-press-trial.js';
import {iceKey} from './ice-relay.js';
import {glazedKey} from './glaze-court.js';
import {scaleKey} from './counter-scale.js';
import {startChronicle,modernCopy,recallLedger,chapterBeat} from '../tide/chronicle.js';
import {getLeaf,closeIndex} from '../tide/chronicle-menu.js';
import { battleName, canEncore, park, rally, quickRetries, restSite, lodgeName } from './rally.js';
import { canAsk, watchWake } from './skiff.js';
import { task, signals, guide, stops } from '../tide/story.js';
import { LowJourney } from './low.js';
import { quiesce } from '../tide/route.js';
import { newArc, wordOf, adoptVoyage } from './oath.js';
import { roomAt, clutch, guardTips } from '../tide/script.js';
import { option, panel } from '../libretto.js';
import { hint, player, maxSteps, voice, effect, ring, word, addBell, shards, reaction } from '../contact.js';
import { nearestSafe, areas, dist, local } from '../land.js';
import {pierAnchor} from '../tide/pier-watch-layout.js';
import {groveWinch} from '../tide/haul-cue.js';

// The lamp stakes are real, hittable resonators. A player can rush the
// stake, time the returning wave, or take the longer flanking route.
const landingStart=local('Docks',areas.Docks.spawn);
const shrines={
  pier: [1,pierAnchor.x,pierAnchor.y], shoal:[1,-37.2,17.9], watch:[0,-43.4,-12.8],
};
export class Crossing extends LowJourney {
  resume(){
    super.resume();
    // First playtest builds of this isolated edition predate the lower river.
    // The source save and checksum are immutable; add defaults only to our copy.
    const t=this.s?.tide;
    const s=this.s;
    if(s.run&&t?.arc){
      const a=t.arc={...newArc(),...t.arc};
      const barred=k=>k?.startsWith('encore')&&!canEncore(s,k);
      if(barred(s.fight?.key)&&a.start){
        this.rollback();s.countdown=0;t.breath=128;
        this.show(null);hint(s,'追战留到钟声以后。已经赢得的河印和信都还在。',4.79);
        this.save(true);
      }
      if(barred(a.defers))a.defers=null;
      if(barred(a.fallen?.key)){a.fallen=null;this.present();}
      const pending=a.fallen?.key||a.defers;
      if(pending&&!rally(s,pending)){
        const q=park(s,pending,s.id===roomAt[pending]?s.p:areas[roomAt[pending]]);
        q.left=Math.max(0,quickRetries-Math.max(0,(a.attempts[pending]||1)-1));
      }
      a.defers=null;
      if(a.fallen)this.present();
    }else if(adoptVoyage(s)&&t.stopped)this.present();
    if(s.run&&s.tide?.voyage)modernCopy(s);
    if(groveWinch(s)&&s.toast?.msg===guardTips.tow)s.toast=null;
  }
  fresh(){
    const memory=recallLedger(this.cached);
    this.beforeStory=memory;
    try{return super.fresh();}finally{this.beforeStory=null;}
  }
  opening() {
    super.opening();
    startChronicle(this.s,this.beforeStory||null);
    this.s.tide.arc=newArc();
    this.s.p.focus=27;
  }
  landAfterFilm() {
    const s=this.s;
    if(!s.tide?.arc)return super.landAfterFilm();
    hint(s,'阿釜在桥下。先听，再还一声。',6);
    // Save the same landing cue the first-time player sees live.
    s.toast.tip='shore';
  }
  explore(){
    const s=this.s;
    if(s.toast?.tip==='shore'&&dist(s.p,landingStart)>1.29)s.toast=null;
    return super.explore();
  }
  encounter(key) {
    const s=this.s,a=s.tide?.arc;
    if(key.startsWith('encore')&&!canEncore(s,key))return false;
    if(a?.fallen||rally(s,key)?.held)return false;
    const ok=super.encounter(key);
    if(ok&&a) this.stageWave();
    return ok;
  }
  stageWave(){
    const s=this.s,b=s.fight,a=s.tide.arc;
    if(!b||!a||b.bellWave===b.index||b.waiting)return;
    b.bellWave=b.index;
    const id=b.key,pillar=shrines[id];
    if(id===docketKey&&s.tide.chronicle?.modern){
      b.registryRules=true;hint(s,'认印下的白槽。绕开印面或留在白槽。',3.97);
    }
    if(earnedPressTrial(s,id)){
      b.registryRules=true;b.pressTrial=1;
      hint(s,'双印张开时向侧面闪，合印落空就能反击。',3.97);
    }
    if(id===iceKey&&s.tide.chronicle?.modern)b.iceWeave=true;
    if(id===glazedKey||id==='encoreVitrify'){
      b.glazeCourt=true;
      hint(s,'铜槽亮的才来火。横过浅釉缺口，别沿整条热缝退。',4.15);
    }
    if(id===scaleKey&&s.tide.chronicle?.modern)b.scaleTactics=true;
    if(id===reel&&s.toast?.msg===guardTips[id])s.toast=null;
    if(id===islands[last].key&&!b.heirs){
      b.heirs=s.tide.arc.cleared.filter(key=>key.startsWith('undertow')&&areas[key.slice(8)]?.slot===5).length;
      if(beginBell(s))hint(s,'河印按取回的次序还响 · 看一道，答一道。',4.56);
      else hint(s,'每响一次少一层河印，弹反和反击直入钟心。',5.28);
    }
    if(pillar && pillar[0]===b.index){
      const bell=addBell(s,{x:pillar[1],y:pillar[2]},'应声钟');
      Object.assign(bell,{charge:1.98,hp:82,maxHp:82,answer:true});
      voice(s,'pipe',.69,.87,bell);
      voice(s,'pipe',.57,1.04,bell,.32);
      effect(s,'smash',bell,.52,{tone:'gold',r:2.45});
      // The live bell label and objective now share the whole instruction.
      if(s.toast?.msg===guardTips[id])s.toast=null;
    }else if(b.index>0||id===reel){
      if(id!==reel)hint(s,wordOf[id]?.[b.index]||guardTips[id],4.5);
      voice(s,'hatch',.53,.85);
    }
    if(id==='hunt' && s.tide.signal) {
      a.ring=2;
      hint(s,'桥下送来两声。重击还第三声，震开护甲。',4.42);
    }
  }
  step(input={}) {
    const prev=this.s;
    super.step(input);
    const s=this.s,a=s.tide?.arc;
    if (!a||prev!==s||!s.run||s.panel||s.death||s.cut||s.countdown) return;
    watchWake(s);
    if(s.fight?.key==='hunt'&&s.toast?.msg===guardTips.hunt&&s.tide.chronicle?.modern){
      const hound=s.enemies.find(e=>e.model==='Hound'&&e.hp);
      const act=hound?.attack;
      if(!hound||hound.stun>0||hound.phase>1||act&&(act.id!=='houndSpring'||act.stage!=='wind'))s.toast=null;
    }
    if(s.fight){this.stageWave();return;}
    // Parked encounters survive leaving the room and saving.
  }
  afterBattle(b,won){
    const s=this.s,a=s.tide.arc;
    if(a){
      if(won&&b.key.startsWith('encore')&&a.start){
        const entry=a.start;
        s.stats.coins=entry.coins;s.stats.kills=entry.kills;s.results.gain=0;
        if(b.key!==reel){
          s.p.hp=Math.min(s.p.hp,entry.hp);s.p.flasks=Math.min(s.p.flasks,entry.flasks);
          s.p.focus=Math.min(s.p.focus,entry.focus);
          a.ring=entry.ring;a.peals=entry.peals;
        }
      }
      a.start=null;
      if(won&&a.rallies)delete a.rallies[b.key];
      if(won&&!a.cleared.includes(b.key))a.cleared.push(b.key);
    }
    super.afterBattle(b,won);
    if(b.key==='hunt')chapterBeat(s,won);
    if(!a)adoptVoyage(s);
    if(!a||!won) return;
    if(b.key==='pier')hint(s,s.tide.chronicle?.modern?'孩子还在桥下。先沿北桥到百灯阶，再找西轮。':'两个孩子困在桥下。西边手轮能让船过。',5.1);
    if(b.key==='tow')hint(s,'青树下藏着哑钟。桥下回过声，试着敲它。',5.1);
  }
  // Reset this attempt, not exploration. Retries cannot mint gold or oil.
  rollback(){
    const s=this.s,a=s.tide.arc,entry=a.start,p=s.p;
    a.ring=entry.ring;a.peals=entry.peals;a.start=null;
    s.stats.coins=entry.coins;s.stats.kills=entry.kills;s.cash=entry.cash;s.stream=entry.stream;
    const spot=nearestSafe(s.id,entry,.436);
    s.p=Object.assign(player(spot),{
      bridge:p.bridge,floor:0,sluice:p.sluice,maxHp:p.maxHp,maxFlasks:p.maxFlasks,
      hp:Math.max(entry.hp,1),focus:entry.focus,flasks:entry.flasks,steps:maxSteps(s),shield:entry.shield,
    });
    s.fight=null;s.enemies=[];s.shots=[];s.fields=[];s.fx=[];s.death=0;
    s.banner=s.toast=null;s.transition=.26;s.pin=null;s.locked=false;
    quiesce(s);return spot;
  }
  pause(){
    super.pause();
    const s=this.s;
    if(s.panel?.type==='pause'&&s.tide.arc)s.panel.items.splice(2,0,option('chronicle','行旅志录','由实遇、实走和实际结局解锁。'));
    if(s.panel?.type==='pause'&&s.tide.arc?.start&&s.fight&&!s.fight.practice)
      s.panel.items.splice(1,0,option('putOff','暂退本场',s.fight.pressTrial?'保留归信和入场资源，回到印台可再试。':'留住探索和入场资源。可以回到灯下再战。'));
  }
  defeat(){
    const s=this.s,b=s.fight,a=s.tide?.arc;
    if(!a||!b||!a.start)return super.defeat();
    const foe=s.enemies.find(e=>e.hp>0);
    a.fallen={key:b.key,wave:b.index,finish:foe?.attack?.id||'',hp:foe?.hp||0,best:b.best,hurt:b.hurt};
    park(s,b.key,this.rollback());this.present();this.save(true);
  }
  present(){
    const s=this.s,r=s?.tide?.arc?.fallen;
    if(!r)return super.present();
    const left=rally(s,r.key)?.left??quickRetries;
    if(earnedPressTrial(s,r.key)){
      this.show(panel('retry','试印',[
        left?option('again','再试一次','恢复入场资源，还可再试 '+left+' 次。'):
          option('rallyHome','在印台整备','补满体力和药，准备好再叩印。'),
        option('settle','暂退','保留归信，走到印台中央可再试。'),
      ],'合印不能弹反。双印张开时向侧面走，落空后再还击。','本场受伤 '+r.hurt));
      return;
    }
    this.show(panel('retry',battleName(r.key),[
      left?option('again','快速再战','从第一波重开，恢复入场资源。剩 '+left+' 次。'):
        option('rallyHome','回灯下整备','回'+lodgeName(s,r.key)+'补给，再回来。'),
      option('settle','暂退','保留探索、剧情和已获胜的战斗。不结算本场。'),
    ],wordOf[r.key]?.[r.wave]||guardTips[r.key]||'留意敌人的动作。','灯灭   /   重开余量 '+left+
      ' / '+quickRetries+'   ·   本场受伤 '+r.hurt,null));
  }
  close(){
    if(this.s.panel?.type==='retry'&&this.s.tide?.arc?.fallen)return;
    if(closeIndex(this))return;
    return super.close();
  }
  rejoin(key){
    const s=this.s,row=rally(s,key);
    if(!row?.held||!row.left||s.id!==roomAt[key]||key.startsWith('encore')&&!canEncore(s,key))return false;
    const prior={...row};
    if(!row.fresh)row.left--;
    row.held=row.fresh=false;
    this.show(null);this.handlers.flush?.();
    if(!this.encounter(key)){Object.assign(row,prior);return false;}
    this.sound('rise',.62,1.1);return true;
  }
  regroup(key){
    const s=this.s,row=rally(s,key);
    if(!row?.held||row.left||s.id!==roomAt[key])return false;
    const id=restSite(s,key);
    this.show(null);this.handlers.flush?.();
    if(earnedPressTrial(s,key)){
      this.restock();
      Object.assign(row,{left:quickRetries,fresh:true});
      hint(s,'印台已整备。到台中央，再按一次互动即可试印。',4.55);
      this.save(true);return true;
    }
    if(id===heart){
      if(!this.travel(heart))return false;
    }else{
      const point=nearestSafe(id,id==='Docks'?{x:0,y:61.25}:stops.Haven,.49);
      Object.assign(s.p,point,{floor:0,focus:Math.max(34,s.p.focus),shield:0});
      quiesce(s);this.arrive(id);this.restock();s.transition=.62;
    }
    Object.assign(row,{left:quickRetries,fresh:true});
    hint(s,'已在'+areas[id].zh+'整备。回'+areas[roomAt[key]].zh+'，到灯下再战。',4.55);
    if(roomAt[key]!==s.id)s.pin=roomAt[key];
    this.save(true);return true;
  }
  select(index){
    const s=this.s,a=s.tide?.arc,m=s.panel,item=m?.items[index??m.index],key=item?.key;
    if(item?.disabled)return;
    if(key&&['pause','talk'].includes(m?.type)&&(m.chronicle||key==='chronicle')&&key.startsWith('chronicle')&&getLeaf(this,key))return;
    if(a?.fallen&&['again','settle','rallyHome'].includes(key)){
      const r=a.fallen,row=rally(s,r.key);
      if(!row||key==='again'&&!row.left||key==='rallyHome'&&row.left)return;
      a.fallen=null;
      if(key==='again')return this.rejoin(r.key);
      if(key==='rallyHome')return this.regroup(r.key);
      this.show(null);this.handlers.flush?.();
      hint(s,earnedPressTrial(s,r.key)?'试印已暂停。可到印台中央再试。':'本场暂退。回到原处，点「'+(row.left?'再战':'回灯下整备')+'」。',3.7);
      this.save(true);return;
    }
    if(key==='putOff'&&s.fight&&a?.start){
      const k=s.fight.key;park(s,k,this.rollback());
      this.show(null);this.handlers.flush?.();
      hint(s,'本场暂退，原有探索仍在。',3.89);this.save(true);return;
    }
    if(m?.type==='confirm'&&m.rally&&(key==='rejoin'||key==='rallyHome')){
      const q=signals(s);
      if(q?.target!==m.rally||q.id!=='rally')return;
      return key==='rejoin'?this.rejoin(m.rally):this.regroup(m.rally);
    }
    return super.select(index);
  }
  interact(){
    const s=this.s,mark=signals(s);
    if(!s.panel&&mark?.id==='rally'){
      const home=lodgeName(s,mark.target);
      const m=earnedPressTrial(s,mark.target)?panel('confirm','试印',[
        mark.retry?option('rejoin','再战','从头试印，保留归信。'):option('rallyHome','在印台整备','补满体力和药，再叩印。'),
        ...(!finished(s,'Landscape')?[option('nextRoad','沿卷桥去无边卷','试印留在这里，随时都能回来。')]:[]),
        option('cancel','先走一步'),
      ],'朱批使收起双印，等阿缺先出手。',areas[s.id].zh):panel('confirm',mark.name,[
        mark.retry?option('rejoin','再战','从第一波打起，不改探索记录。'):
          option('rallyHome','回灯下整备','去'+home+'补给，再走回来。'),
        option('cancel','先走一步'),
      ],mark.retry?'只会主动再战。路过不触发。':'本轮快速再战已用完。回'+home+'整备后还能再打。',areas[s.id].zh);
      m.rally=mark.target;this.show(m);return;
    }
    if(canAsk(s)&&!mark){
      watchWake(s,true);
      const {tide:t,id}=s,g=guide(s);
      const query=!s.pin&&id==='Docks'&&!t.ledger.hunt&&g?.signal!=='freightIn'?(t.letter?'纸船朝北。到摊上，记得拿货签对收据。':'先看东边的货签，或跟着纸船过桥。'):
        !s.pin&&id==='Steps'&&!t.route&&!t.ledger.hunt&&s.p.floor>=0?'跟着纸船   ·   沿西阶下桥':
        g?.clue||(g?.label?'纸船引路   ·   '+g.label:task(s));
      hint(s,query,3.492);
      if(s.toast)s.toast.pilot=true;
      this.sound('pipe',.299,1.18);return;
    }
    super.interact();
  }
}

