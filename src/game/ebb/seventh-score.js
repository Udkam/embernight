// The last performance has one physical cue at a time. The original bell fight
// remains readable from previous mid-fight journals; only a fresh challenge opts in.
import {areas,ahead,clamp,clear,copy,direction,dist,lineFree,nearestSafe,pathAround,wrap,PI} from '../land.js';
import { books,cache } from './delta.js';
import { bellPlan, finalKey } from './courts.js';
import {refugeAt} from './belltower.js';
import {openEar,validEar,chooseReply,replies} from './seventh-listening.js';
import {newChain,runningChain,nextClockBeat,stopChain,chainNote,validChain} from './clock-chain.js';
import {placeLantern} from './lamplight.js';
import {cable,drawStroke,halo,lineAcross,warm} from './strokes.js';
import {effect,hint,impact,inSwing,meter,onScreenLine,ring,voice,word} from '../contact.js';

const {max,min,abs}=Math, room='DryHeart';
const wards=books.map(q=>'undertow'+q.rows[5][0]);
const echoes=['wet','stamp','bridge','kiln','lens','mirror','bloom'];
export const ringOrder=s=>s.tide.arc.cleared.map(k=>wards.indexOf(k)).filter(i=>i>=0);
export const bellScenes=[
 ['墨印','用刀切湿墨；不追时绕开朱印','#b7e4cd','cut'],
 ['丝印','横穿青丝，可用冲步斩线','#70ebd8','slip'],
 ['窑印','到白釉阀旁互动，冷却裂火','#ffb375','vent'],
 ['霜印','对冰灯蓄重击，推出暖地','#bcefff','shove'],
 ['铜印','到齿轮后有缺口的一侧出刀','#ffe285','back'],
 ['星印','贴近棱镜互动，把光折向空地','#e2c5ff','bend'],
];
const borrowedNames={wet:'压住纸翼',stamp:'拓回旧印',bridge:'铺过墨河',kiln:'拨开窑轮',lens:'拨转镜光',mirror:'借影断线',bloom:'借花回缝'};
// One onset at the physical answer point. Keep the higher pipe for a
// successful answer and let the attack itself keep its existing sound.
const sealSound={cut:['hatch',.78],slip:['glide',1.16],vent:['crock',.94],
 shove:['keel',.76],back:['stave',.87],bend:['plate',1.34]};
export const activeBell=s=>s.fight?.key===finalKey?s.fight.bellScore:null;
const fields=s=>s.fight.strokes??=[];
const field=(s,u)=>fields(s).find(q=>q.id===u.mark);
const owner=s=>s.enemies.find(q=>q.model==='Anchorite'&&q.hp);
const spot=(s,q,pad=.52)=>clear(q,pad,s.id)&&dist(q,bellPlan)<bellPlan.inner-pad;
export function recordBellBorrow(s,kind){
  if(s.tide?.arc&&echoes.includes(kind)&&s.fight?.key!==finalKey&&!s.fight?.key?.startsWith('encore'))
    s.tide.arc.bellBorrow=kind;
}
export function beginBell(s){
  const b=s.fight,order=ringOrder(s);
  if(b?.key!==finalKey||b.heirs<4||order.length!==b.heirs)return false;
  b.recalled=[];b.bellScore={order,answers:[],live:null,next:b.timer+.93,cashIn:false,
    borrow:s.tide.arc.bellBorrow||(s.tide.arc.inkFerry?'bridge':null),echo:0,short:false,credit:0,
    ...(b.heirs===4?{ear:openEar(),chain:newChain()}:{}),
  };
  return true;
}
export function bellPhase(s){
  const u=activeBell(s);
  if(!u)return false;
  u.live=null;u.next=s.fight.timer+.82;
  return true;
}
export function bellBeforeBrain(s){
  const u=activeBell(s),e=u&&owner(s);
  if(!e||!u.live&&!runningChain(u.chain)||e.phaseTime)return;
  e.attack=null;e.next=null;e.windCD=max(e.windCD,.154);
  if(runningChain(u.chain))e.stun=max(e.stun,.045);
}
function anchor(s,a,length=2.9){
  const p=s.p;
  for(const turn of [0,-.479,.479,-1.02,1.02,PI])for(const l of [length,length*.744,1.8]){
    const q=ahead(p,a+turn,l);
    if((s.p.courtInner?spot(s,q,.684):clear(q,.684,s.id))&&lineFree(s.id,p,q,.419))return q;
  }
  return nearestSafe(s.id,p,.684);
}
function relief(s,e,u,t,second=false){
  const b=s.fight,q=u.live;
  if(!q||q.reply)return false;
  q.reply=true;
  if(!second)u.next=min(u.next,b.timer+.57);
  e.poise=max(0,e.poise-14);e.poiseCD=1.88;
  // Do not let half a drumbeat erase a health threshold or teleport the player.
  // A cut thread sounds where the foot crosses it. An earned return tone
  // already plays there; only use the plain answer when both notes are full.
  const thread=q.name==='slip',at=thread?s.p:q.p;
  ring(s,at,1.67,'mint',.38);
  if(!thread||s.tide.arc.ring>=2)voice(s,'pipe',.447,1.206,at);
  if(t)word(s,at,t,'mint',1.489,.43);
  meter(s,5);
  return true;
}
function markSeal(s,e,u,i,touch){
  const p=s.p,root=areas[room],a=dist(root,p)>5.8?direction(p,root):direction(p,e), q=anchor(s,a);
  const clock=bellScenes[i][3], face=direction(p,q),n=copy(p);
  let z;
  switch(clock){
    case 'cut': z=drawStroke(s,e,'seal',n,2.02,1.62,.24,17,{a:face,shape:'box'});break;
    case 'slip': z=cable(s,e,q,face+PI/2,1.795,5.612);break;
    case 'vent': z=lineAcross(s,e,'crack',n,face+PI/2,5.726,.81,2.08,.25,17);break;
    case 'shove':z=drawStroke(s,e,'frost',n,2.03,1.945,.24,16);break;
    case 'back': z=lineAcross(s,e,'rail',q,face,5.624,.74,2.12,.224,17);break;
    default:z=lineAcross(s,e,'ray',q,face,5.621,.722,2.01,.245,16);break;
  }
  if(!z)return;
  e.attack=null;e.next=null;e.windCD=max(e.windCD,.175);
  const side=clock==='back'?[-.64,.64,.985,-.985].map(t=>ahead(q,face+PI+t,1.63))
    .find(v=>spot(s,v,.583)&&lineFree(s.id,p,v,.405)&&lineFree(s.id,v,q,.24))||ahead(q,face+PI,1.45):null;
  u.live={name:clock,i,mark:z.id,p:q,side,a:face,reply:false,expires:s.fight.timer+z.life+.026};
  z.bellMark=i;z.book=i;
  u.next=u.live.expires+.37;
  const b=s.fight;
  b.memory=i;b.domain++;
  // A genuine delivered letter still offers one reachable safe sidestep.
  if(touch){
    b.rule=(b.rule||0)+1;
    b.verse={owner:e.id,number:b.rule,face:i,age:0,opening:z.wind,next:z.life+.14,opened:false,bellLantern:true};
    placeLantern(s,[z],touch);
    if(!b.verse.crane)b.verse=null;
  }
  const [clip,pitch]=sealSound[clock];
  voice(s,clip,.295,pitch,side||q);
}
function finishSeals(s,e,u){
  if(u.answers.length<u.order.length)return;
  if(e.phase===1&&e.hp<=Math.ceil(e.maxHp*e.threshold))e.transform=true;
}
function echoIn(s,e,u){
  const a=direction(s.p,areas[room]),q=anchor(s,a,2.863);
  // No fabricated ability on an old/straight playthrough. The bare stone gives
  // the player a longer physical route and leaves the last borrowed thing alone.
  if(!u.borrow){
    u.echo=2;u.next=s.fight.timer+.82;
    voice(s,'pipe',.377,.728,q);
    return;
  }
  const kind=u.borrow;
  const n=copy(s.p),z=kind==='bridge'||kind==='lens'?
    lineAcross(s,e,kind==='bridge'?'ink':'ray',n,a+PI/2,5.673,.61,2.164,.268,18,
      kind==='bridge'?{brush:2,margin:5.673,aperture:1.26}:{}):
    kind==='kiln'?halo(s,e,'porcelain',e,4.681,2.146,.266,18,direction(e,q),0,.922):
    kind==='bloom'?drawStroke(s,e,'flower',n,2.635,2.19,.24,17):
    drawStroke(s,e,'shadow',n,2.138,2.09,.226,17,{a,shape:kind==='stamp'?'box':'disc'});
  if(!z)return;
  e.attack=null;e.next=null;e.windCD=max(e.windCD,.18);
  u.live={name:'echo',i:-1,mark:z.id,p:q,side:null,a,reply:false,expires:s.fight.timer+z.life+.026};
  u.echo=1;u.next=u.live.expires+.73;
  s.fight.memory=6;s.fight.domain++;
  voice(s,'keel',.407,.827,q);
}
function shortStation(p,via){
  // The floor collision has not changed. A borrowed motif opens a short
  // safe station along a measured walk; never selects a point behind a wall.
  const a=direction(bellPlan,via||p), candidates=[];
  for(const turn of [0,-.39,.39,-.79,.79,1.21,-1.21]){
    const q=ahead(bellPlan,a+turn,9.73);
    if(!clear(q,2.43,room))continue;
    const path=pathAround(room,p,q);
    if(!path.length||dist(q,path.at(-1))>.05)continue;
    const distance=[p,...path].reduce((k,x,i,xs)=>k+(i?dist(x,xs[i-1]):0),0);
    if(distance<3||distance>12.8)continue;
    candidates.push({q,index:-1,distance,path,gap:direction(bellPlan,q)});
  }
  return candidates.sort((a,b)=>a.distance-b.distance)[0];
}
function seventh(s,e,u){
  const b=s.fight;
  const refuge=(u.short&&shortStation(s.p,u.via))||refugeAt(s.p,b.domain,e.flank);
  const wind=clamp(refuge.distance/4.7+1.57,2.75,6.05);
  b.coda={start:b.timer,notes:u.order.length,station:refuge.index};
  const z=warm(s,e,refuge.q,2.677,wind,.287,24);
  if(!z)return;
  z.coda=true;b.memory=6;b.domain++;
  u.live={name:'coda',i:-1,mark:z.id,p:copy(z),side:null,a:refuge.gap,reply:false,expires:b.timer+z.life+.033};
  // Do not pin an already empty body to a second coda. The hit settles
  // once, on the step after the final pulse has affected the player's body.
  e.attack=null;e.next=null;e.windCD=max(e.windCD,.21);
  voice(s,'crock',.294,.785,e);voice(s,'pipe',.468,.782,refuge.q,.224);
}
function adjustCadence(s,e,u,mode){
  const b=s.fight,p=s.p,n=copy(p),a=direction(e,p);
  const id={approach:'near',dodge:'double',parry:'cross'}[mode];
  const first=id==='cross'?lineAcross(s,e,'bellAnswer',n,a,4.72,.96,.755,.12,22,{listen:id}):
    drawStroke(s,e,'bellAnswer',id==='near'?e:n,id==='near'?3.44:2.22,.75,.11,21,{listen:id});
  if(!first)return false;
  const late=id==='double'?drawStroke(s,e,'bellAnswer',n,2.85,1.35,.11,22,{listen:id,second:true}):null;
  const expires=b.timer+(late||first).life+.022;
  u.ear.used=true;u.live={name:'listen',i:-1,mark:first.id,p:n,side:null,a,reply:false,expires,mode,hit:false};
  u.next=expires+.89;
  e.attack=null;e.next=null;e.windCD=max(e.windCD,.215);
  if(id==='double'){
    voice(s,'peg',.315,.86,n);
    if(late)voice(s,'peg',.258,1.19,n,.149);
  }else if(id==='near')voice(s,'hatch',.315,.66,e);
  else voice(s,'stave',.335,1.12,n);
  return true;
}
export function bellCadenceHit(s,z,result){
  const q=activeBell(s)?.live;
  if(z.listen&&q?.name==='listen'&&result!=='miss'&&result!=='evade')q.hit=true;
}
export function bellTick(s,e,touch){
  const b=s.fight,u=activeBell(s);
  if(!u||!e?.hp||e.phaseTime||e.gather||e.transform||s.death)return;
  let q=u.live;
  if(q&&b.timer>=q.expires){
    if(q.i>=0){
      b.recalled.push(q.i);u.answers.push(q.reply?'answer':'heard');
      if(b.verse?.bellLantern)b.verse=null;
      u.live=null;finishSeals(s,e,u);
      if(e.transform)return;
    }
    if(q.name==='echo'){
      u.echo=2;
      if(q.reply){u.short=true;u.via=copy(q.p);}
    }
    if(q.name==='coda'&&b.coda?.done)u.next=b.timer+.47;
    if(q.name==='listen'&&!q.hit){
      e.stun=max(e.stun,.72);e.windCD=max(e.windCD,.82);
      ring(s,e,1.61,'mint',.51);
      word(s,e,'空响','mint',1.89,.64);
    }
    if(q.name==='chain'&&q.beat===4){
      stopChain(s,e,u,'recover');return;
    }
    u.live=null;q=null;
  }
  if(b.coda?.done&&u.cashIn&&!s.death&&s.p.hp>0){
    // Standard close/death/reward, not a special score grant.
    u.cashIn=false;
    impact(s,e,{damage:4,stagger:0,push:0,bypass:true,cast:true,quiet:true,dir:direction(s.p,e)});
  }
  if(q||b.timer<u.next||e.transform||!e.hp||b.coda)return;
  if(e.phase===1){
    const i=u.order[b.recalled.length];
    if(i==null)return;
    if(e.attack&&e.attack.stage!=='recover')return;
    markSeal(s,e,u,i,touch);return;
  }
  if(u.echo<2){
    if(e.attack&&e.attack.stage!=='recover')return;
    echoIn(s,e,u);return;
  }
  const mode=chooseReply(u.ear,b.timer);
  if(mode&&(!e.attack||e.attack.stage==='recover')&&adjustCadence(s,e,u,mode))return;
  if(u.chain&&u.chain.step<5&&(!e.attack||e.attack.stage==='recover')&&nextClockBeat(s,e,u))return;
  if(!e.attack||e.attack.stage==='recover')seventh(s,e,u);
}
export function bellClamp(s,e,amount){
  const u=activeBell(s);
  if(!u||e.model!=='Anchorite')return null;
  const b=s.fight,threshold=Math.ceil(e.maxHp*e.threshold);
  if(e.phase===1&&u.answers.length<u.order.length&&e.hp<=threshold){
    const extra=min(amount,max(0,threshold-e.hp));
    if(extra>0&&!u.credit)word(s,e,'劲势已蓄','gold',1.637,.63);
    u.credit=min(Math.ceil(e.maxHp*.29),u.credit+extra);
    e.hp=threshold;return 'wait';
  }
  if(e.phase>1&&!e.hp&&!b.coda?.done){
    e.hp=1;u.cashIn=true;
    // Once an actual lethal hit occurred, the next scored cues carry it.
    if(!u.live&&!b.coda)u.next=min(u.next,b.timer+.33);
    if(!b.heldNote){b.heldNote=true;word(s,e,'还剩最后一响','gold',2.09,.77);}
    return 'wait';
  }
  return 'open';
}
export function bellPayCredit(s,e){
  const u=activeBell(s);
  if(!u?.credit||e.phase<2||e.phaseTime)return;
  const x=u.credit;u.credit=0;
  // Convert previously defended damage once, after the real moving phase.
  // It cannot kill phase two or bypass the actual last pulse.
  const amount=min(x,e.hp-1);
  if(amount>0){e.hp-=amount;s.stats.damage+=amount;}
}
export function bellWire(s,z){
  const u=activeBell(s),q=u?.live,e=owner(s);
  return q?.name==='slip'&&e&&q.mark===z.id&&relief(s,e,u,'丝断');
}
export function bellSwing(s,g,d){
  const u=activeBell(s),q=u?.live,e=owner(s),z=q&&field(s,q);
  if(!e||!z||q.reply||z.t<.146||z.t>=z.wind||['slip','vent','bend','coda','chain'].includes(q.name))return false;
  if(['shove','echo'].includes(q.name)&&!(g.key==='quake'||d.heavy&&!d.art))return false;
  if(!inSwing(s.p,g.a,d.reach,d.spread,q.p,.71)||!onScreenLine(s,s.p,q.p,.19))return false;
  if(q.name==='back'&&min(dist(s.p,q.side),dist(g.started||s.p,q.side))>1.04)return false;
  if(q.name==='shove'){
    const tail=anchor(s,g.a,2.13);
    z.x=tail.x;z.y=tail.y;z.paperSafe=true;q.p=copy(tail);
  }else z.cut=true;
  if(q.name==='listen'){
    // A return cut takes the first beat only. The second still occupies the
    // old footprint: keep its original clock and do not start the chain early.
    const second=fields(s).some(x=>x.listen==='double'&&x.second&&!x.cut&&x.owner===z.owner);
    if(!second)q.expires=min(q.expires,s.fight.timer+.32);
    return relief(s,e,u,second?'截住头响':'回刀截响',second);
  }
  q.expires=min(q.expires,s.fight.timer+(q.name==='shove'?.7:.32));
  return relief(s,e,u,q.name==='echo'?'借招还响':q.name==='shove'?'暖灯挪开':q.name==='back'?'齿倒转':'切断湿印');
}
export function bellReach(s){
  const u=activeBell(s),q=u?.live,z=q&&field(s,q);
  if(s.countdown||s.death||s.panel||!z||q.reply||z.t<.136||z.t>=z.wind||!['vent','bend'].includes(q.name)||
    dist(s.p,q.p)>1.2||!onScreenLine(s,s.p,q.p,.18))return null;
  return q.name==='vent'?'冷却':'折光';
}
export function bellInteract(s){
  if(!bellReach(s))return false;
  const u=activeBell(s),q=u.live,e=owner(s),z=field(s,q);
  if(!e)return false;
  if(q.name==='bend'){
    z.x=q.p.x;z.y=q.p.y;z.a=wrap(z.a+PI*.5);
    // The bent beam stays onstage, now with a safe gap at the actual prism.
    const q0=ahead(q.p,z.a,1.43);z.x=q0.x;z.y=q0.y;z.reach=5.85;
  }else z.cut=true;
  q.expires=min(q.expires,s.fight.timer+(q.name==='bend'?z.wind-z.t+.25:.31));
  return relief(s,e,u,q.name==='bend'?'光已折向空处':'冷釉封火');
}
// A guard can open the keeper to an execution without stopping his clock.
// Share the same physical clearance through the return and the next windup,
// but only the score knows if the second beat was actually interrupted.
const spentBeat=(s,z)=>!s.fight.strokes?.some(q=>q.id===z.mark&&!q.hit&&!q.cut);
export function clockReply(s){
  const u=activeBell(s),c=u?.chain;
  if(!c||s.fight.coda)return null;
  const e=owner(s);
  if(!e)return null;
  if(c.ended==='parry'&&!u.live)return e.stagger>0||s.fight.timer<u.next?e:null;
  if(c.ended||c.step<2||c.step>3)return null;
  return e.stagger>0||c.step===3||!u.live||spentBeat(s,u.live)?e:null;
}
export function bellCue(s){
  const u=activeBell(s),z=u?.live;
  if(!u)return '';
  if(z?.name==='coda'){
    if(!s.fight.coda.done)return u.short&&s.fight.coda.station===-1?'踏入借招开出的近灯白圈':'穿过铜轨，进白边';
    return '第七响已落';
  }
  if(z?.name==='echo')return z.reply?'借来的笔已经答了':'还响：'+borrowedNames[u.borrow]+' · 朝印蓄重击，或去外廊';
  if(z?.name==='listen'){
    const first=field(s,z);
    if(z.mode==='dodge'&&(z.reply||!first||first.fired)){
      const second=fields(s).find(k=>k.listen==='double'&&k.second&&!k.cut);
      if(second&&!second.hit)return '第二响还在 · 离开旧脚印';
      if(z.hit)return '双响已落 · 稳住脚步';
    }
    if(z.reply)return '钟腕已松 · 趁收势出刀';
    return {approach:'收钟横压 · 退到圈外，或回刀截响',dodge:'脚印落两响 · 回刀只截头响',parry:'横钟不可挡 · 侧移或回刀截响'}[z.mode];
  }
  if(z?.name==='chain'){
    // The score holds the last note for a few ticks after its hit shape
    // has left the field. Never invite a second guard in that gap.
    if(z.beat===2&&spentBeat(s,z))return '下一拍还在 · 离开旧脚印';
    if(z.beat===3&&spentBeat(s,z))return '钟舌将落 · 留意新脚印';
    return chainNote(z.beat);
  }
  // The clock keeps running in the short gaps between the four strokes.
  // Keep the last footprint in mind until the keeper commits to a new one.
  if(!z&&runningChain(u.chain))
    return ['','下一落有金缺口 · 可弹开','慢一拍 · 离开旧落点','钟舌将落 · 留意新脚印'][u.chain.step];
  if(z?.name==='back'){
    const title='铜印 '+(s.fight.recalled.length+1)+'/'+u.order.length+' · ';
    if(z.reply)return title+'已在缺齿侧答响';
    const track=field(s,z);
    if(!track)return title+'铜轨已收，钟声未落';
    if(cache(s,4)&&s.tide.arc.ring===2)return title+'重击命中可用逆轮收轨，或走缺齿侧';
  }
  if(z){
    const [title,hint]=bellScenes[z.i];
    const heard={cut:'湿印已断',slip:'青丝已断',vent:'裂火已封',shove:'冰灯已推开',bend:'光已折开 · 留意新光路'};
    return title+' '+(s.fight.recalled.length+1)+'/'+u.order.length+' · '+(z.reply?heard[z.name]:hint);
  }
  const boss=owner(s);
  if(boss?.stun>0&&!s.fight.coda){
    if(u.chain?.ended==='parry')return boss.stagger>0||s.p.swing?.key==='execute'?
      '半声折断 · 钟腕已松':'钟腕已松 · 趁收势出刀';
    if(u.chain?.ended==='recover')return '钟舌已沉 · 现在反击';
    if(u.ear?.used&&u.chain?.step===0)return '空响 · 现在反击';
  }
  if(boss?.phase>=2&&!u.borrow&&!s.fight.coda&&!boss.attack&&!u.ear?.used)return '绕过铜轨 · 走外廊';
  if(boss?.phase===1&&u.answers.length===u.order.length)
    return boss.stun||boss.stagger||boss.attack?.stage==='recover'?'河印已还 · 趁收势出刀':'河印已还 · 留意下一击';
  return '';
}
export function bellVerdict(s){
  const q=s.tide.arc.bellClose;
  if(!q)return '';
  const last=books[q.order.at(-1)].scion;
  const from=q.echo?'还没凉透的旧招在铜沿留下一道痕。':q.inside?'铜轨停住了，你脚下的水才继续走。':'钟响掠过去，水还贴着你的鞋。';
  if(q.order.length===4)return from+'四道回声停在半空，'+last+'替未归的两个人留了座。你要怎么答？';
  if(q.order.length===5)return from+'第五声落下，'+last+'把身边的凳子往外挪了挪，留给还没回来的人。你要怎么答？';
  return from+'六个孩子先后应声。最后是'+last+'。第七个位置没有名字，只有一只等人捧走的空碗。';
}
export function validBell(s){
  const b=s.fight,u=b?.bellScore,a=s.tide?.arc;
  if(a?.bellBorrow!=null&&!echoes.includes(a.bellBorrow))return false;
  const q=a?.bellClose;
  if(q&&(!s.done.DryHeart||!Array.isArray(q.order)||q.order.length<4||q.order.length>6||
    new Set(q.order).size!==q.order.length||JSON.stringify(q.order)!==JSON.stringify(ringOrder(s).slice(0,q.order.length))||
    !Number.isSafeInteger(q.answered)||q.answered<0||q.answered>q.order.length||
    q.echo!=null&&!echoes.includes(q.echo)||typeof q.inside!=='boolean'))return false;
  if(!u)return b?.bellScore==null;
  const safe=x=>Number.isFinite(x)&&x>=0,where=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&dist(q,bellPlan)<23.45;
  const v=u.live;
  return b.key===finalKey&&Array.isArray(u.order)&&u.order.length===b.heirs&&
    JSON.stringify(u.order)===JSON.stringify(ringOrder(s))&&new Set(u.order).size===u.order.length&&u.order.length>=4&&u.order.length<=6&&
    Array.isArray(u.answers)&&u.answers.length<=u.order.length&&u.answers.every(k=>k==='heard'||k==='answer')&&
    Array.isArray(b.recalled)&&JSON.stringify(b.recalled)===JSON.stringify(u.order.slice(0,u.answers.length))&&
    [0,1,2].includes(u.echo)&&(!u.borrow?u.echo!==1:echoes.includes(u.borrow))&&typeof u.short==='boolean'&&
    (!u.short||where(u.via)&&!!u.borrow&&u.echo===2)&&typeof u.cashIn==='boolean'&&
    safe(u.credit)&&u.credit<=Math.ceil((s.enemies.find(q=>q.model==='Anchorite')?.maxHp||1)*.29)&&safe(u.next)&&u.next<=b.timer+13.02&&
    (u.ear==null||b.heirs===4&&validEar(u.ear,b.timer))&&
    (u.chain==null||b.heirs===4&&u.ear&&validChain(u.chain))&&
    (!v||where(v.p)&&(!v.side||where(v.side))&&safe(v.mark)&&v.mark<=s.serial&&Number.isFinite(v.a)&&
      safe(v.expires)&&v.expires<=b.timer+13.02&&typeof v.reply==='boolean'&&
      (v.i===-1?['echo','coda'].includes(v.name)||
        v.name==='chain'&&runningChain(u.chain)&&v.beat===u.chain.step&&s.enemies.some(e=>e.model==='Anchorite'&&e.phase===2)||
        v.name==='listen'&&u.ear?.used===true&&replies.includes(v.mode)&&
        typeof v.hit==='boolean'&&s.enemies.some(e=>e.model==='Anchorite'&&e.phase===2):
        v.i===u.order[b.recalled.length]&&bellScenes[v.i]?.[3]===v.name));
}
