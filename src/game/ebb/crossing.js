import {reel,islands,last,finished} from './delta.js';
import { canAsk, watchWake } from './skiff.js';
import { task, signals, guide } from '../tide/story.js';
import { LowJourney } from './low.js';
import { quiesce } from '../tide/route.js';
import { newArc, wordOf, adoptVoyage } from './oath.js';
import { roomAt, clutch, guardTips } from '../tide/script.js';
import { option, panel } from '../libretto.js';
import { hint, player, maxSteps, voice, effect, ring, word, addBell, shards, reaction } from '../contact.js';
import { nearestSafe, areas, dist } from '../land.js';

// The lamp stakes are real, hittable resonators. A player can rush the
// stake, time the returning wave, or take the longer flanking route.
const shrines={
  pier: [1,0,53.7], shoal:[1,-37.2,17.9], watch:[0,-43.4,-12.8],
};
export class Crossing extends LowJourney {
  resume(){
    super.resume();
    // First playtest builds of this isolated edition predate the lower river.
    // The source save and checksum are immutable; add defaults only to our copy.
    const t=this.s?.tide;
    if(this.s.run&&t?.arc)t.arc={...newArc(),...t.arc};
    else if(adoptVoyage(this.s)&&t.stopped)this.present();
  }
  opening() {
    super.opening();
    this.s.tide.arc=newArc();
    this.s.p.focus=27;
  }
  closeCut(single=false) {
    const s=this.s, key=s.cut?.name;
    super.closeCut(single);
    if (!s.tide?.arc || s.cut) return;
    if (key==='kindle') {
      hint(s,'阿釜在桥下。先听，再还一声。',6);
      s.toast.tip='draw';
    }
  }
  encounter(key) {
    const s=this.s,a=s.tide?.arc;
    if (key===reel&&(!a?.epilogue||!finished(s,last)||a.verdictPending))return false;
    if (a && (a.fallen || a.defers===key)) return false;
    const ok=super.encounter(key);
    if(ok&&a) this.stageWave();
    return ok;
  }
  stageWave(){
    const s=this.s,b=s.fight,a=s.tide.arc;
    if(!b||!a||b.bellWave===b.index||b.waiting)return;
    b.bellWave=b.index;
    const id=b.key,pillar=shrines[id];
    if(id===reel&&s.toast?.msg===guardTips[id])s.toast=null;
    if(id===islands[last].key&&!b.heirs){
      b.heirs=s.tide.arc.cleared.filter(key=>key.startsWith('undertow')&&areas[key.slice(8)]?.slot===5).length;
      hint(s,'每响一次少一层河印，弹反和反击直入钟心。',5.28);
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
    if(s.fight){this.stageWave();return;}
    if (a.defers && roomAt[a.defers]!==s.id) a.defers=null;
  }
  afterBattle(b,won){
    const s=this.s,a=s.tide.arc;
    if(a){
      if(won&&b.key.startsWith('encore')&&a.start){
        s.stats.coins=a.start.coins;s.stats.kills=a.start.kills;
        s.results.gain=0;
      }
      a.start=null;
      if(won&&!a.cleared.includes(b.key))a.cleared.push(b.key);
    }
    super.afterBattle(b,won);
    if(!a)adoptVoyage(s);
    if(!a||!won) return;
    if(b.key==='pier')hint(s,'两个孩子困在桥下。西边手轮能让船过。',5.1);
    if(b.key==='tow')hint(s,'青树下藏着哑钟。桥下回过声，试着敲它。',5.1);
  }
  // A death is never a cleared room. A partial wave cannot be farmed for
  // coins, summoned charges or a victory flag. Keep a retry available on disk.
  defeat(){
    const s=this.s,b=s.fight,t=s.tide,a=t?.arc;
    if(!a||!b||!a.start)return super.defeat();
    const entry=a.start,p=s.p,foe=s.enemies.find(e=>e.hp>0);
    a.fallen={key:b.key,wave:b.index,finish:foe?.attack?.id||'',hp:foe?.hp||0,
      best:b.best,hurt:b.hurt};
    a.ring=entry.ring;a.peals=entry.peals;a.start=null;
    s.stats.coins=entry.coins;s.stats.kills=entry.kills;
    s.cash=entry.cash;s.stream=entry.stream;
    const spot=nearestSafe(s.id,{x:entry.x,y:entry.y},.436);
    s.p=Object.assign(player({x:spot.x,y:spot.y}),{
      bridge:p.bridge,floor:0,sluice:p.sluice,maxHp:p.maxHp,maxFlasks:p.maxFlasks,
      hp:Math.max(entry.hp,Math.ceil(p.maxHp*.8)),focus:entry.focus,
      flasks:Math.max(entry.flasks,1),steps:maxSteps(s),shield:entry.shield,
    });
    s.fight=null;s.enemies=[];s.shots=[];s.fields=[];s.fx=[];s.death=0;
    s.banner=s.toast=null;s.transition=.26;
    quiesce(s);
    this.present();
    this.save(true);
  }
  present(){
    const s=this.s, a=s?.tide?.arc, r=a?.fallen;
    if(!r)return super.present();
    this.show(panel('retry',clutch[r.key]||'灯灭之前',[
      option('again','再战','从这场交锋开始，不跑图。'),
      option('settle','暂退','本场未通过。换好武技后再来。'),
    ],wordOf[r.key]?.[r.wave]||guardTips[r.key]||'留意敌人的动作。', 
      '灯灭   /   第 '+a.attempts[r.key]+' 次   ·   本场受伤 '+r.hurt,null));
  }
  close(){
    if(this.s.panel?.type==='retry'&&this.s.tide?.arc?.fallen)return;
    return super.close();
  }
  select(index){
    const s=this.s,a=s.tide?.arc,m=s.panel;
    const key=m?.items[index??m.index]?.key;
    if(a?.fallen&&(key==='again'||key==='settle')){
      const r=a.fallen;a.fallen=null;
      this.show(null);this.handlers.flush?.();
      if(key==='again'){
        this.encounter(r.key);
        this.sound('rise',.62,1.1);
      }else{
        a.defers=r.key;
        hint(s,'暂留一盏。交互可再战，也可以离开整备。',5);
        this.save(true);
      }
      return;
    }
    return super.select(index);
  }
  interact(){
    const s=this.s,a=s.tide?.arc;
    if(a?.defers&&roomAt[a.defers]===s.id&&!s.fight&&!s.cut&&!s.panel){
      const key=a.defers;
      a.defers=null;
      this.encounter(key);
      return;
    }
    if(canAsk(s)&&!signals(s)){
      watchWake(s,true);
      const {tide:t,id}=s,g=guide(s);
      const query=!s.pin&&id==='Docks'?(t.letter?'纸船朝北。到摊上，记得拿货签对收据。':'先看东边的货签，或跟着纸船过桥。'):
        !s.pin&&id==='Steps'&&!t.route?'跟着纸船   ·   沿西阶下桥':
        g?.label?'纸船引路   ·   '+g.label:task(s);
      hint(s,query,3.492);
      if(s.toast)s.toast.pilot=true;
      this.sound('pipe',.299,1.18);
      return;
    }
    super.interact();
  }
}

