// Four authored casts share admission, blade contact, collision and residue,
// but not their main hazard. A warning samples the same geometry as its hit.
import {areas,dist,direction,ahead,nearestSafe,clear,lineFree,lineDist,copy,move,local,PI} from '../land.js';
import {effect,voice,onScreenLine,inSwing} from '../contact.js';
import {drawStroke,lane} from './strokes.js';
import {crossingKind,bankExit,bankWind as beats} from './bank-layout.js';
import {betweenCut,leaveInk,inkResidue,takeInk} from './ink-borrow.js';
import {dewPair,acceptsDew,dewTransfer} from './dew-bloom.js';
import {inkRun} from './ink-run.js';
import {chargeReady,moves} from '../catalog.js';

const residues={kiln:'axle',lens:'prism',mirror:'reflection',bloom:'petal'};
const alive=s=>s.enemies.filter(e=>e.hp>0&&e.gather<.18);
const actor=(s,id)=>alive(s).find(e=>e.id===id);
const role=(s,model,except=null,busy=false)=>alive(s).find(e=>e.model===model&&e!==except&&!e.stagger&&!e.stun&&(busy||!e.attack));
const finite=Number.isFinite;
const ease=x=>x*x*(3-2*x);
const unit=x=>Math.max(0,Math.min(1,x));
const safe=(s,p,r=.56)=>nearestSafe(s.id,p,r);
export const cachePoint=(id,kind)=>nearestSafe(id,local(id,bankExit[kind]),.68);
export const bankReceiver=s=>{const kind=crossingKind(s);return kind?cachePoint(s.id,kind):null;};
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const rail=(s,start,end,eps=.33)=>dist(start,end)>1.2&&lineFree(s.id,start,end,eps);
const ledger=s=>s.fight.inkSet.bank??={calls:0,finished:0,broken:0,borrowed:0,turns:0,next:.72,scene:null,play:null,
  pending:null,opening:false,loose:null,carrier:0};
const laneBetween=(s,e,a,b,kind,width,delay,power,opts={})=>rail(s,a,b,width*.34)?
  lane(s,e,kind,a,direction(a,b),dist(a,b),width,delay,.2,power,{bankCast:true,...opts}):null;

function choosePass(s,kind,q,view,busy=false){
  const visible=e=>!!e&&(!view||view(e)),
    model=(a,b)=>[role(s,a,null,busy),role(s,b,null,busy)],
    parts=kind==='kiln'?model('Bellow','Wheel'):kind==='lens'?model('Lens','Prism'):
      kind==='mirror'?model(q.turns?'Gecko':'Bead',q.turns?'Bead':'Gecko'):model('Radical','Seedling');
  let [a,b]=parts;
  if(kind==='mirror'&&q.carrier){
    a=actor(s,q.carrier)||a;b=role(s,a?.model==='Bead'?'Gecko':'Bead',a)||role(s,'Gecko',a);
  }
  if(!visible(a)||!visible(b)||a===b||dist(a,b)>15.4||dist(s.p,b)>15.2)return null;
  if(kind==='lens'&&(!rail(s,a,b)||!onScreenLine(s,b,s.p,.3)))return null;
  if(kind!=='lens'&&!onScreenLine(s,b,s.p,.33)&&!onScreenLine(s,a,s.p,.27))return null;
  return {a:a.id,b:b.id,at:s.fight.timer,front:kind==='bloom'?copy(q.pending||s.p):null,
    source:copy(a),bend:copy(b),foot:copy(s.p)};
}

function formTrack(s,from,to,weight=.3){
  const dir=direction(from,to),p=lerp(from,to,.54);
  for(const bend of [2.71,-2.71,1.47,-1.47,0]){
    const t=safe(s,ahead(p,dir+PI/2,bend*weight/.3),.76);
    if(rail(s,from,t,.65)&&rail(s,t,to,.65))return [copy(from),copy(t),copy(to)];
  }
  return null;
}
function wheelRun(s,e,trip,speed,redirect=false){
  const b=s.fight,q=ledger(s);
  if(!trip)return false;
  const [a,m,z]=trip;
  const d1=dist(a,m),d2=dist(m,z);
  const time=Math.min(.98,(d1+d2)/speed), split=d1/(d1+d2);
  q.play={id:e.id,at:b.timer,ends:b.timer+time,points:trip,ratio:split,redirect};
  // A borrowed cart has changed its line of travel. Resuming its old
  // lunge after rounding the bend would strike from the abandoned origin.
  if(redirect){e.attack=null;e.next=null;}
  e.a=direction(a,m);e.windCD=Math.max(e.windCD,1.17);
  b.attacker=Math.max(b.attacker,time+.22);
  if(!redirect){
    laneBetween(s,e,a,m,'kiln',.751,.345,18);
    laneBetween(s,e,m,z,'kiln',.733,.612,18);
  }
  voice(s,'crock',.509,redirect?.721:.917,e);
  return true;
}
function drive(s,q,dt){
  const p=q.play,e=p&&actor(s,p.id),t=s.fight.timer;
  if(!p||!e||e.stun||e.stagger){q.play=null;return null;}
  const k=unit((t-p.at)/(p.ends-p.at)),n=unit(k<=p.ratio?k/p.ratio:(k-p.ratio)/(1-p.ratio));
  const [a,b,c]=p.points,segment=k<=p.ratio?[a,b]:[b,c],aim=lerp(...segment,n);
  move(e,aim.x-e.x,aim.y-e.y,s.id);
  e.a=direction(...segment);e.speedNow=7.45;
  s.fight.attacker=Math.max(.25,s.fight.attacker);
  if(k>=1){
    if(p.redirect&&dist(e,c)<.733){
      if(!q.opening)q.doorAt=t;
      q.opening=true;effect(s,'smash',c,.719,{tone:'gold',r:2.17});voice(s,'hatch',.491,.769,c);
    }
    q.play=null;return null;
  }
  return e.id;
}
function complete(s,kind,f,q,a,b){
  if(kind==='kiln'){
    return wheelRun(s,b,formTrack(s,b,safe(s,f.foot,.83)),9.57);
  }
  if(kind==='lens'){
    const p=safe(s,q.pending||f.front||f.foot,.49),bend=copy(b);
    if(!rail(s,a,bend)||!rail(s,bend,p))return false;
    laneBetween(s,a,a,bend,'ray',.42,.31,15);
    laneBetween(s,b,bend,p,'ray',.73,.69,23);
    voice(s,'plate',.502,1.45,bend);
    if(q.pending){q.pending=null;if(lineDist(bankReceiver(s),bend,p)<1.575)q.opening=true;}
    return true;
  }
  if(kind==='mirror'){
    q.carrier=b.id;q.turns++;
    b.pearlWeight=true;a.pearlWeight=false;
    voice(s,'crock',.453,1.19,b);
    const aim=q.pending||f.foot;
    if(rail(s,b,aim)&&q.turns>=2){
      laneBetween(s,b,b,aim,'ray',.65,.523,26);
      if(q.pending){q.pending=null;if(lineDist(bankReceiver(s),b,aim)<1.45)q.opening=true;}
    }
    return true;
  }
  if(kind==='bloom'){
    const petals=dewPair(s,f,q.pending);
    for(const z of s.fight.strokes||[])if(z.bankPetal)z.cut=true;
    for(const [i,p] of petals.entries())
      drawStroke(s,i?b:a,'flower',p,p.r,p.wind,p.hold,p.power,{bankPetal:true,a:p.a});
    const ordered=q.pending&&(!f.front||dist(f.front,q.pending)<1e-6);
    if(ordered){q.pending=null;if(acceptsDew(bankReceiver(s),petals[0]))q.opening=true;}
    return true;
  }
  return false;
}

export function sightOfBank(s){return s.fight?.inkSet?.bank;}
// The closest active cart owns the tow. A stunned cart, a blocked turn
// or an expired axle is not an invitation to spend a charge.
function cartTow(s,m,recovery=0){
  const carts=alive(s).filter(e=>e.model==='Wheel'&&Math.max(e.stun||0,e.stagger||0)<=recovery&&dist(m,e)<7.8)
    .sort((a,b)=>dist(m,a)-dist(m,b));
  for(const e of carts){
    const trip=formTrack(s,e,bankReceiver(s));
    if(trip)return {e,trip};
  }
  return null;
}
const bearsAxle=(s,g,d,m)=>onScreenLine(s,s.p,m,.23)&&(
  inSwing(s.p,g.a,d.reach,d.spread,m,.83)||dist(s.p,m)<=.923||lineDist(m,g.started,s.p)<=.677);
export function axleOffer(s){
  if(crossingKind(s)!=='kiln'||s.cut||s.panel||s.death||s.fight.waiting)return null;
  const q=sightOfBank(s),m=inkResidue(s);
  if(q?.play?.redirect)return {state:'rolling',points:q.play.points,wheel:actor(s,q.play.id)};
  if(m?.kind!=='axle'||q?.opening||s.tide?.arc?.openedBanks?.includes('Spin'))return null;
  const p=s.p,charge=p.charge||0;
  if(p.dodge)return null;
  if(p.swing?.key==='quake'){
    const d=moves.quake,delay=d.beats[0]-p.swing.t;
    if(delay<0||m.ends<=s.fight.timer+delay||!bearsAxle(s,p.swing,d,m))return null;
    const tow=cartTow(s,m,delay);
    return tow?{state:'strike',m,points:tow.trip,wheel:tow.e}:null;
  }
  const busy=Math.max(p.stun||0,p.lag||0,p.swing?p.swing.duration-p.swing.t:0);
  const until=m.ends-s.fight.timer-busy-Math.max(0,chargeReady-charge)-moves.quake.beats[0]-2/120;
  if(until<=0)return null;
  const take=charge>=chargeReady;
  // The second light strike can briefly knock the cart back. If it
  // recovers before the earliest possible quake, keep the charge cue.
  const tow=cartTow(s,m)||cartTow(s,m,Math.min(.137,Math.max(0,chargeReady-charge)));
  if(!tow){
    const carts=alive(s).filter(e=>e.model==='Wheel');
    return {state:!carts.length?'empty':carts.every(e=>dist(m,e)>=7.8)?'far':
      carts.some(e=>dist(m,e)<7.8&&!e.stun&&!e.stagger)?'blocked':'dazed',m};
  }
  const angle=charge>0?p.chargeAim??p.a:direction(p,m);
  const ready=bearsAxle(s,{a:angle,started:p},moves.quake,m);
  if(!ready)return {state:take?'turn':'near',m};
  return {state:take?'release':'charge',m,points:tow.trip,wheel:tow.e};
}
export function bankLine(s){
  const kind=crossingKind(s),q=kind&&sightOfBank(s),f=q?.scene,m=inkResidue(s);
  if(!kind)return null;
  if(kind==='kiln'){
    const offer=axleOffer(s);
    if(offer)return {
      rolling:'让陶车滚过弯，别在半路打停',
      strike:'轮轴已咬合，准备让车过弯',
      dazed:'车轮还没转起来，等它恢复',
      far:'等陶车靠近轮轴',
      blocked:'坯架挡住转弯，等车绕开',
      empty:'陶车已碎，先躲开碎瓷',
      near:'靠近地上的轮轴',
      turn:'蓄力已满，转向轮轴',
      release:'松开重击，让陶车撞坯门',
      charge:'在轮轴旁蓄满重击，借车撞坯门',
    }[offer.state];
    if(q?.opening&&s.fight.timer-q.doorAt<1.55)return '坯门开了，战后去翻围裙';
    if(f&&bankPreview(s)?.trace)return '斩断内弯轮迹，或侧身躲车';
    return null;
  }
  if(kind==='mirror'&&q?.loose)return '真珠落地。先截住去拾珠的守宫';
  if(kind==='lens'){
    if(f){
      if(f.front)return '折光已定 · 横移离开两段光线';
      if(q.pending)return '留住光丝 · 等折光照匣';
      return inkRun(s)?.key==='intercept'?'顺墨抢步，挥刀截光':'可斩光丝，或等定向再横移';
    }
    const shines=s.fight.strokes?.filter(z=>z.bankCast&&z.kind==='ray'&&!z.cut&&!z.hit&&z.t<z.life);
    if(shines?.length)return shines.length===2?'先避直光，再避双刻线':'离开剩下的光带';
    if(q?.opening)return null;
    if(q?.pending)return '已借棱光 · 等下次折射';
    if(m?.kind==='prism'&&q?.calls<4)return '靠近棱片，朝双菱蓄重击';
    return null;
  }
  if(kind==='bloom'){
    const pair=f&&dewPair(s,f,q.pending).length===2?'双芽先后绽开':'白芽将开';
    if(q?.pending&&!q.opening){
      const order=dewTransfer(s,q,bankReceiver(s));
      if(order.queued)return pair+' · 借花在下一轮';
      if(!order.inside)return f?pair+' · 首芽落在匣外':'首芽落偏 · 避开花圈';
      return f?pair+' · 避开，留它开匣':'对准花匣了 · 等首芽绽开';
    }
    if(m?.kind==='petal'&&!q?.opening&&q?.calls<4)return '靠近余墨，朝双菱蓄重击借花';
    if(f)return pair+' · 走空处，或断花茎';
    const live=s.fight.strokes?.filter(z=>z.bankPetal&&!z.cut&&!z.hit&&z.t<z.life);
    if(live?.length){
      if(q?.opening)return '花匣已松 · 躲开花圈，胜后取';
      if(live.length===1)return '避开花圈';
      return live.every(z=>z.t>=z.wind)?'两朵都开了，离开花圈':'先走出实圈，别踩虚圈';
    }
    if(m?.kind==='petal')return q?.opening?'胜后到花匣收取碎金':'花茎已断';
    return null;
  }
  if(m&&m.kind===residues[kind])return {
    mirror:'朝双菱标记蓄重击，引真珠击碎底座',
  }[kind];
  if(!f)return null;
  return {
    mirror:'只追有影子、能压低手腕的真珠',
  }[kind];
}
export function bankPreview(s){
  const kind=crossingKind(s),q=kind&&s.fight.inkSet.bank,f=q?.scene;
  if(!f)return null;
  const a=actor(s,f.a),b=actor(s,f.b);
  if(!a||!b)return null;
  const progress=unit((s.fight.timer-f.at)/beats[kind]);
  const petals=kind==='bloom'?dewPair(s,f,q.pending):null;
  const target=petals?.[0]||f.front||f.foot;
  const trace=kind==='kiln'?formTrack(s,b,safe(s,target,.83)):
    kind==='lens'?[a,b,target]:kind==='mirror'?[a,lerp(a,b,progress),b]:[b,target];
  return {kind,a,b,progress,trace,target,petals,locked:!!(petals||f.front),pearl:kind==='mirror'?lerp(a,b,ease(progress)):null};
}
export function stepBank(s,dt,view){
  const kind=crossingKind(s),b=s.fight;
  if(!kind||b.waiting||s.death)return null;
  const q=ledger(s), running=drive(s,q,dt);
  if(running)return [running];
  let f=q.scene;
  if(kind==='mirror'&&!f){
    const held=q.carrier&&s.enemies.find(e=>e.id===q.carrier);
    if(held&&held.hp<=0){q.loose=copy(held);q.carrier=0;}
    if(q.loose){
      // The player can take the real pearl first. The mirrors never offer a
      // second gameplay pickup or something that could attract the lock.
      if(dist(s.p,q.loose)<1.15){
        leaveInk(s,'reflection',q.loose,s.p.a);q.loose=null;q.broken++;
      }else{
        const seeker=alive(s).filter(e=>e.model==='Gecko'&&!e.stun&&!e.attack)
          .sort((a,b)=>dist(a,q.loose)-dist(b,q.loose))[0];
        if(seeker&&rail(s,seeker,q.loose,.24)){
          if(dist(seeker,q.loose)<1.375){
            q.carrier=seeker.id;seeker.pearlWeight=true;q.loose=null;voice(s,'crock',.382,1.129,seeker);
          }else{
            const a=direction(seeker,q.loose);move(seeker,Math.cos(a)*dt*3.18,Math.sin(a)*dt*3.18,s.id);
            seeker.a=a;return [seeker.id];
          }
        }
        if(q.loose)return null;
      }
    }
  }
  if(!f){
    if(b.timer<q.next||q.calls>=(q.pending?4:3))return null;
    const ready=kind==='bloom'&&q.pending&&b.timer<q.next+1.89&&choosePass(s,kind,q,view,true);
    if(ready&&alive(s).some(e=>e.attack)){
      // Let existing wind-ups and recovery finish before giving the earned
      // borrowed cast a slot. Never cancel an active strike, hold ground, or
      // reserve the slot without two living, visible participants.
      b.attacker=Math.max(b.attacker,.267);return null;
    }
    if(b.attacker>.294)return null;
    f=choosePass(s,kind,q,view);
    if(!f)return null;
    q.scene=f;q.calls++;
    if(kind==='mirror'){q.carrier=f.a;const leader=actor(s,f.a);if(leader)leader.pearlWeight=true;}
    voice(s,kind==='bloom'?'pipe':kind==='lens'?'plate':'crock',.276,.83+q.calls*.059,actor(s,f.a));
  }
  const a=actor(s,f.a),e=actor(s,f.b);
  const elapsed=b.timer-f.at;
  if(!a||!e||a.stagger||a.stun||e.stagger||e.stun){
    const point=safe(s,a||e||f.bend);
    leaveInk(s,residues[kind],point,direction(f.source,f.bend));
    q.broken++;q.scene=null;q.next=b.timer+2.71;
    if(kind==='mirror'){q.carrier=0;for(const body of alive(s))body.pearlWeight=false;}
    return null;
  }
  if(kind==='lens'&&!f.front&&elapsed>=beats[kind]-.35){
    // A cropped ray is not a threat on a phone: both real bodies and the
    // locked landing point must be visible when the last part is committed.
    const target=q.pending||s.p;
    if((view&&!view({x:target.x,y:target.y,r:.52,z:0}))||!rail(s,e,target)) {
      q.scene=null;q.next=b.timer+1.39;return null;
    }
    f.front=copy(target);voice(s,'peg',.24,1.25,e);
  }
  if(elapsed>=beats[kind]){
    if(complete(s,kind,f,q,a,e))q.finished++;
    q.scene=null;q.next=b.timer+(kind==='mirror'&&q.turns<2?.71:kind==='bloom'&&q.pending?1.07:3.63);
    return null;
  }
  a.a=direction(a,e);
  e.a=direction(e,f.front||f.foot);
  b.attacker=Math.max(b.attacker,.31);
  return [a.id,e.id];
}
export function cutBankSwing(s,g,d){
  const b=s.fight,kind=crossingKind(s),q=b?.inkSet?.bank,f=q?.scene;
  if(!kind||!q||!f||d.art||g.key==='quake')return false;
  const live=bankPreview(s);
  if(!live?.trace)return false;
  let cut;
  if(live.kind==='mirror'){
    const p=live.pearl;
    if(inSwing(s.p,g.a,d.reach,d.spread,p,.488)&&onScreenLine(s,s.p,p,.23))cut=p;
  }else{
    for(let k=1;k<live.trace.length&&!cut;k++)cut=betweenCut(s,g,d,live.trace[k-1],live.trace[k]);
  }
  if(!cut)return false;
  const m=leaveInk(s,residues[kind],cut,g.a);
  if(!m)return false;
  const owner=actor(s,f.a);
  if(owner)owner.stun=Math.max(owner.stun,.548);
  q.scene=null;q.broken++;q.next=b.timer+2.72;
  if(kind==='mirror'){q.carrier=0;for(const body of alive(s))body.pearlWeight=false;}
  voice(s,'peg',.433,1.17,m);
  return true;
}
export function borrowBank(s,g,d){
  const kind=crossingKind(s),m=inkResidue(s),b=s.fight;
  if(!kind||g.key!=='quake'||m?.kind!==residues[kind]||b.timer-m.at<.019||!bearsAxle(s,g,d,m))return false;
  const q=ledger(s);
  if(kind==='kiln'){
    const tow=cartTow(s,m);
    if(!tow||!wheelRun(s,tow.e,tow.trip,10.18,true))return false;
  }else{
    const aim=safe(s,ahead(m,g.a,kind==='lens'?7.8:6.9));
    if(dist(aim,m)<1.5||!rail(s,m,aim))return false;
    if(q.calls>=4||q.pending)return false;
    q.pending=copy(aim);q.next=Math.min(q.next,b.timer+.58);
  }
  takeInk(s);
  q.borrowed++;effect(s,'smash',m,.631,{r:1.95,tone:'mint'});voice(s,'pipe',.378,.866,m);
  return true;
}
export function clearBank(s){
  const q=s.fight?.inkSet?.bank;
  if(q){q.scene=null;q.play=null;}
}
export const outerCaches={
  Spin:{kind:'kiln',name:'坯门工具柜',story:'窑工把没用完的碎金夹在皮围裙里。轮子终于停止空转。',coin:18},
  Sight:{kind:'lens',name:'镜背检修匣',story:'镜背照亮了夹在两岸间的星灯，缺月池清净后，可从窥管室走到星轨廊。',coin:13},
  Frit:{kind:'mirror',name:'碎镜底座',story:'碎银后只有一张原稿。守宫指给另外两个自己看，它们没有伸手。',coin:22},
  Dewfall:{kind:'bloom',name:'垂露花匣',story:'借来的花在这里合起，露出先前被枝叶埋住的归路。',coin:17},
};
export function bankCache(s){
  const row=outerCaches[s.id],a=s.tide.arc;
  return row&&a?.openedBanks?.includes(s.id)&&!a.bankFinds?.includes(s.id)?
    {...row,pos:cachePoint(s.id,row.kind)}:null;
}
export function validBank(s){
  const b=s.fight,kind=crossingKind(s),q=b?.inkSet?.bank;
  if(!q)return true;
  if(!kind)return false;
  const nat=(v,bound)=>Number.isSafeInteger(v)&&v>=0&&v<=bound;
  const near=q=>q&&finite(q.x)&&finite(q.y)&&dist(areas[s.id],q)<27.5;
  const f=q.scene,p=q.play;
  return nat(q.calls,4)&&nat(q.finished,12)&&nat(q.broken,12)&&nat(q.borrowed,12)&&nat(q.turns,12)&&
    finite(q.next)&&q.next>=0&&q.next<=b.timer+3.65&&typeof q.opening==='boolean'&&
    (q.doorAt===undefined||kind==='kiln'&&q.opening&&finite(q.doorAt)&&q.doorAt>=0&&q.doorAt<=b.timer)&&
    (!q.carrier||nat(q.carrier,s.next))&&(!q.pending||near(q.pending))&&(!q.loose||near(q.loose))&&
    (!f||nat(f.a,s.next)&&nat(f.b,s.next)&&f.a!==f.b&&finite(f.at)&&f.at>=0&&f.at<=b.timer&&
      b.timer-f.at<1.21&&near(f.source)&&near(f.bend)&&near(f.foot)&&(!f.front||near(f.front)))&&
    (!p||kind==='kiln'&&nat(p.id,s.next)&&finite(p.at)&&finite(p.ends)&&p.at>=0&&p.at<=b.timer&&
      p.ends>=p.at&&p.ends<= b.timer+.984&&finite(p.ratio)&&p.ratio>0&&p.ratio<1&&
      typeof p.redirect==='boolean'&&p.points?.length===3&&p.points.every(near));
}
