import {Crossing} from './crossing.js';
import {islands} from './delta.js';
import {option,panel} from '../libretto.js';
import {initial} from '../journey.js';
import {newTide} from '../tide/story.js';
import {startWick,walkWick,wickInput,recallWick} from './spring-wick.js';
import {pressSpringTrail} from './spring-atlas-trail.js';
import {stepKite} from './spring-kite.js';
import {stepDrift,touchDrift} from './spring-petal-drift.js';
import {hint} from '../contact.js';
import {recordMartenMotion} from './marten-motion.js';
import {watchSeason,callSpring} from './spring-season.js';
import {useSpringFoot} from './spring-paths.js';
import {useScrollFoot,scrollState} from './spring-scroll-foot.js';
import {walkScroll,foldScroll,callScroll,skipSeal,signing,setScrollFocus,scrollFrame} from './spring-scroll-space.js';
import {scrollSignal,touchScroll,paintedRoom} from './spring-scroll-path.js';
import {releaseMartenPage} from './spring-marten-interact-cue.js';
import {scrollPlaces,chooseScrollPlace,scrollSelection} from './spring-scroll-compass.js';
import {rally,quickRetries} from './rally.js';

// This short visit has its own director and memory. No imported checkpoint,
// output slot, backup, chronicle or advance in the main journey is shared.
export class Campaign extends Crossing {
  title(){
    super.title();
    const items=this.s.panel.items;
    items.splice(items[0].key==='load'?2:1,0,option('garden','朝颜园试行'));
  }
  select(index){
    const m=this.s.panel;
    if(m?.type==='title'&&m.items[index??m.index]?.key==='garden')return this.handlers.garden?.();
    return super.select(index);
  }
}

class GardenVisit extends Crossing {
  canVisitWick(){
    const s=this.s,t=s.tide;
    return this.spring&&this.temporary&&s.spring&&s.run&&s.panel?.type==='pause'&&
      !this.wickHome&&!this.retry&&!s.fight&&!s.cut&&!s.death&&!s.ending&&!s.countdown&&
      s.p.hp>0&&!signing(s)&&!t.arc?.start&&!t.arc?.fallen&&!t.relaying&&!t.pressure&&
      !t.turn&&!t.reward&&!t.stopped&&!t.city?.trial;
  }
  visitWick(){
    if(!this.wickHome){
      if(!this.canVisitWick())return;
      this.wickHome={s:this.s,elapsed:this.elapsed,roomReply:this.roomReply};
    }
    // The suspended visit owns its live state, clock, pending reply and
    // WeakMap bindings. Never reconstruct it from a rehearsal checkpoint.
    this.elapsed=0;this.roomReply=null;
    const home=this.wickHome.s,s=this.s=newTide(initial(home.seed));
    Object.assign(s,{spring:true,run:true,assist:home.assist,aimHelp:home.aimHelp});
    super.opening();
    s.cut=null;
    startWick(s);
    useSpringFoot(s.p);
    recordMartenMotion(s.p,s.now,s);
    this.show(null);
  }
  leaveWick(){
    if(!this.wickHome)return;
    const {s,elapsed,roomReply}=this.wickHome;
    this.wickHome=null;
    this.s=s;this.elapsed=elapsed;this.roomReply=roomReply;
    this.show(null);
  }
  save(...args){
    // Includes background saves, manual pause and the ordinary autosave tick.
    if(this.wickHome){this.elapsed=0;return false;}
    return super.save(...args);
  }
  resume(...args){
    if(this.wickHome)return;
    const before=this.s;
    const result=super.resume(...args);
    // A checkpoint is resumable within this visit only. Don't show it
    // as a persisted campaign save when the player retries.
    if(this.temporary)this.s.saved=false;
    if(this.spring&&this.s.spring){
      useSpringFoot(this.s.p);
      if(this.s!==before)useScrollFoot(this.s.p,this.s.tide.arc?.scroll);
    }
    return result;
  }
  rollback(){
    const a=scrollState(this.s);
    const spot=super.rollback();
    if(this.spring)useSpringFoot(this.s.p);
    if(a)useScrollFoot(this.s.p,a);
    return spot;
  }
  regroup(key){
    const s=this.s;
    if(!scrollState(s))return super.regroup(key);
    const row=rally(s,key);
    if(key!=='undertowLandscape'||!row?.held||row.left||s.fight)return false;
    this.show(null);this.handlers.flush?.();this.restock();
    Object.assign(row,{left:quickRetries,fresh:true});
    hint(s,'墨岸已经备好药。等你准备好，再去找画师。',4.6);
    this.save(true);return true;
  }
  present(){
    super.present();
    const m=this.s.panel;
    if(m?.type==='retry'&&scrollState(this.s)){
      m.title='画师搁了笔';
      m.text='迎向墨线挥刀，借墨蓄力。也可以只沿白处绕开。';
      const item=m.items.find(q=>q.key==='rallyHome');
      if(item)Object.assign(item,{title:'在墨岸整备',text:'补足药和体力，回来再战。'});
    }
  }
  travel(id){
    if(this.wickHome)return false;
    const s=this.s,a=scrollState(s);
    if(!a)return super.travel(id);
    if(s.fight||s.cut||s.death||signing(s)||!s.tide.arc.inkFerry||
       scrollSignal(s)?.id!=='inkboat'||id!=='Sounding')return false;
    a.inside=false;useScrollFoot(s.p,null);
    if(super.travel(id))return true;
    a.inside=true;useScrollFoot(s.p,a);return false;
  }
  explore(...args){
    if(this.wickHome)return walkWick(this.s,...args);
    if(scrollState(this.s)){
      if(walkScroll(this.s))this.save(true);
      return;
    }
    return super.explore(...args);
  }
  interact(){
    const s=this.s;
    if(this.wickHome){
      if(!s.panel&&s.wick.done)return this.leaveWick();
      if(!s.panel&&s.wick.phase==='miss'&&!recallWick(s))return this.visitWick();
      return;
    }
    if(this.spring&&touchDrift(s))return;
    if(!paintedRoom(s)||s.fight||s.cut||s.panel)return super.interact();
    const q=scrollSignal(s);
    // Use the same bearing on a pad or a remapped keyboard, but never
    // let a call override a nearby object, the boat or the way home.
    if(!q)return scrollState(s)?callScroll(s):undefined;
    if(touchScroll(s,q)){
      this.handlers.flush?.();
      if(!signing(s))this.save(true);
      return;
    }
    super.interact();
    if(!scrollState(s)||!s.panel)return;
    if(q.id==='challenge'){
      setScrollFocus(s,null);
      s.panel.items=s.panel.items.map(o=>o.key==='hub'?
        option('foldScroll','折回白渡','暂别画师，沿纸背回到入口。'):o);
    }
    if(q.id==='rally'&&!q.retry){
      s.panel.text='可以先把药和体力补足。';
      s.panel.items[0]=option('rallyHome','在墨岸整备','补齐后随时再来。');
    }
  }
  navigate(dx,dy){
    const s=this.s,m=s.panel;
    if(scrollState(s)&&m?.type==='folio'&&!m.page&&dy){
      const rows=scrollPlaces(s);
      const current=scrollSelection(rows,m,scrollFrame(s));
      m.scrollId=rows[(rows.indexOf(current)+dy+rows.length)%rows.length].id;
      this.sound('click',.27);return;
    }
    return super.navigate(dx,dy);
  }
  mark(id,warp=false){
    if(!scrollState(this.s))return super.mark(id,warp);
    if(!warp&&this.s.panel?.type==='folio'&&!this.s.panel.page)
      return chooseScrollPlace(this);
  }
  springQuiet(){
    return this.settings.sound<=0||!!this.handlers.springQuiet?.();
  }
  opening(){
    super.opening();
    const s=this.s,{tide:t,p}=s,gate=islands.Mayfly;
    // Enter after landing. The ferry is safe and both exits are open. Neither
    // the nursery, the low bank nor the boss is completed by this prologue.
    s.cut=null;
    t.route='rush';
    t.relayResult='won';
    p.sluice=true;
    s.seals=['hound'];
    for(const key of ['pier','tow','shoal','watch','hunt',gate.key]){
      t.ledger[key]='won';
      t.history[key]={seconds:0,best:0,hurt:0,guards:0};
      t.arc.cleared.push(key);
    }
    s.id=t.arc.chapter=gate.id;
    s.seen[gate.id]=s.done[gate.id]=true;
    Object.assign(p,{x:gate.x,y:gate.y,a:-Math.PI*.5,drift:-Math.PI*.5,focus:45});
    s.banner={id:gate.id,t:0,duration:2.47};
    if(this.spring){
      s.spring=true;
      useSpringFoot(p);
      watchSeason(s,this.springQuiet());
      recordMartenMotion(p,s.now);
      hint(s,'今年老树没开花，阿缺从倒影里偷了一朵。\n北去七瓣圃，东去垂露亭。',8.6);
    }else hint(s,'向北走七瓣圃，向东走垂露亭。两路都能找到折枝人。',7.6);
  }
  step(input={}){
    if(this.spring&&this.s.spring)useSpringFoot(this.s.p);
    if(this.wickHome&&!this.s.panel)input=wickInput(this.s,input);
    const seal=signing(this.s);
    super.step(seal?{}:input);
    if(seal&&!signing(this.s))this.save(true);
    // Capture the accepted position, after collision and any combat shove.
    if(this.spring&&this.s.spring){
      stepDrift(this.s);
      stepKite(this.s);
      watchSeason(this.s,this.springQuiet());
      recordMartenMotion(this.s.p,this.s.now,this.s);
    }
  }
  press(key,...args){
    const s=this.s,m=s.panel;
    if(this.wickHome){
      if(key==='pause'||key==='interact'||key==='accept'||
          (m?key==='back'||key.startsWith('#'):key==='dash'))return super.press(key,...args);
      return;
    }
    if(this.spring&&pressSpringTrail(this,key))return;
    if(scrollState(s)){
      if(!m&&signing(s)){
        if(['skip','interact','accept'].includes(key)){skipSeal(s);this.save(true);}
        else if(key==='pause')this.pause();
        return;
      }
      if(key==='springSight')return callScroll(s);
      if(m?.type==='folio'&&!m.page){
        if(key.startsWith('scroll/')){
          m.scrollId=key.slice(7);this.sound('click',.26);return;
        }
        if(key==='accept'||key==='interact'||key==='scrollRoute')return chooseScrollPlace(this);
        if(key==='scrollReturn')return this.fold();
        if(key==='springWorld'||key.startsWith('loc/')||key==='warp')return;
      }
    }
    if(this.spring&&key==='springSight')return callSpring(this.s,this.springQuiet());
    const result=super.press(key,...args);
    if(s.spring&&m&&this.s===s&&!s.panel)releaseMartenPage(s,m);
    return result;
  }
  fold(){
    if(!foldScroll(this.s))return false;
    this.show(null);this.handlers.flush?.();this.save(true);return true;
  }
  pause(){
    if(this.wickHome)return this.show(panel('pause','借影 · 灯芯巷',[
      option('resume','继续'),option('wickRetry','重试本巷'),option('wickReturn','回到偷春'),
    ],'原路上那一步，阿缺还替你留着。','借影'));
    super.pause();
    const m=this.s.panel;
    if(m?.type!=='pause')return;
    if(this.spring)watchSeason(this.s,true);
    m.text=(this.spring?'偷春 · 阿缺':'朝颜园试行')+'　·　退出后不保留本次进度';
    m.items=m.items.filter(item=>item.key!=='backup');
    const map=m.items.find(q=>q.key==='map');
    if(this.spring&&map)map.title='山图与行囊';
    if(scrollState(this.s)){
      if(map)map.title='无边卷与行囊';
      const wait=m.items.find(q=>q.key==='putOff');
      if(wait)wait.text='保留归信和墨岸的脚印，回到画师身边可以再战。';
      if(!this.s.fight&&!signing(this.s))
        m.items.splice(1,0,option('foldScroll','折回白渡','保留脚印里的故事，回到入画处。'));
    }
    const exit=m.items.find(item=>item.key==='title');
    if(exit)exit.title='结束试行';
    if(exit&&this.canVisitWick())m.items.splice(m.items.indexOf(exit),0,
      option('wick','借影 · 灯芯巷','让慢半拍的影子托住幕，趁机穿过。'));
  }
  select(index){
    const m=this.s.panel,key=m?.items[index??m.index]?.key;
    if(this.wickHome){
      if(m?.type!=='pause')return;
      if(key==='wickReturn')return this.leaveWick();
      if(key==='wickRetry')return this.visitWick();
      if(key==='resume')return this.show(null);
      return;
    }
    if(key==='wick')return this.visitWick();
    if(key==='title')return this.handlers.leave?.();
    if(key==='foldScroll'&&scrollState(this.s))return this.fold();
    if(key==='settle'&&m?.type==='retry'&&scrollState(this.s)){
      const value=super.select(index);
      hint(this.s,'画师留了墨。回到墨岸可以继续，或按 M 折回白渡。',4.7);
      return value;
    }
    return super.select(index);
  }
}

export function visitGarden(seed,settings={},handlers={}){
  const {flush,releaseCountdown,device,leave,remap,springQuiet}=handlers;
  const visit=new GardenVisit(seed,null,settings,{flush,releaseCountdown,device,leave,remap,springQuiet});
  visit.temporary=true;
  visit.spring=handlers.spring===true;
  visit.fresh();
  return visit;
}

// Live title diorama. Use the same geometry and lighting as play, while the
// title director stays untouched. Never advance the combat simulation here.
export function gardenFront(){
  const s=visitGarden(214).s;
  const o=islands.Aurora;
  s.id=s.tide.arc.chapter=o.id;
  s.seen[o.id]=true;
  s.banner=s.toast=null;
  Object.assign(s.p,{x:o.x+1.35,y:o.y+3.28,a:-1.88,drift:-1.88});
  return s;
}
