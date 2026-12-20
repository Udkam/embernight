import {mooringId,driftId,turtleKey,mooringPos,driftPos,cables,axle,roofLocal,roofUnder,turtleLoad,unforcedRoll,crankLocal,driftNoteLocal} from './drift-layout.js';
import {areas,inside,copy,dist,lineFree,lineDist,sin,cos,PI} from '../land.js';
import {effect,voice,ring,word,inSwing,hint,strikePlayer,impact} from '../contact.js';
import {drawStroke,lane} from './strokes.js';
import {beginJaw,tickJaw,validJaw} from './drift-jaw.js';
import {crestContact,crestWalk} from './drift-refuge.js';

const [dx,dy]=driftPos;
const pole=q=>({x:dx+q.x,y:dy+q.y});
const slot=(s)=>s.fight?.drift;
const households=['灯房','米铺','纸窗'];
const houseNames=mask=>households.filter((_,i)=>mask&(1<<i)).join('和');
export const houseLights=mask=>houseNames(mask)+'还亮着。';
// During a retake the deck starts empty, even before its first simulation
// step. Outside it the first landing owns the windows. Three needs no bitset.
export function releasedHouses(s){
 if(s.id===driftId&&s.fight)return slot(s)?.cords??0;
 const arc=s.tide?.arc;
 return arc?.driftResult==='lights'?7:arc?.driftReleased??0;
}
export function houseLetter(arc){
 const notes=['灯房添了油，给晚归的人留一盏。','米铺的第一锅粥开了。','纸窗后又晾起了新纸。'];
 return notes.filter((_,i)=>arc.driftReleased&(1<<i)).join('')+
   (arc.driftResult==='fast'?'断轴沉了底，低舷接上了百汤井。':'船还在原岸，等你回来。');
}
// Store only the time of the actual pull, never a new save flag. A fresh
// import observes the resolved state and cannot wind the winch a second time.
const pulls=new WeakMap();
export function recordHaulIn(s){
 pulls.set(s,s.now);
}
export function quayAction(s,open,reduced){
 const aboard=s.id===driftId&&!!s.fight;
 const stage=aboard?null:s.tide?.arc?.driftResult||null;
 const at=pulls.get(s);
 const moving=open&&!stage&&s.id===mooringId&&!reduced&&Number.isFinite(at)&&s.now>=at;
 const time=moving?Math.min(3,s.now-at):3;
 const u=Math.min(1,time/1.294);
 const pull=!open?0:u*u*(3-2*u);
 return {open,pull,time,stage,released:releasedHouses(s),aboard};
}
export function readMooring(s){
 const stage=s.tide.arc.driftResult;
 const mask=s.tide.arc.driftReleased;
 if(mask)return houseLights(mask)+(stage==='fast'?'从低舷去百汤井。':'船仍停在原岸。');
 if(stage==='fast')return '三窗都糊上了新纸。往船的低舷走，赶得上百汤井的早市。';
 if(stage==='lights')return '三扇窗都开了。沿着水上的屋脊，能走到葬雪礼堂。';
 if(stage==='still')return '船还停在岸边。有人把茶端到了窗前。';
 return '船身低下来，灯绳才松。趁那一刻解开它。';
}
export const trestleCrank=s=>s.id===mooringId?{x:mooringPos[0]+crankLocal.x,y:mooringPos[1]+crankLocal.y}:null;
export const driftStory=s=>s.id===driftId?pole(driftNoteLocal):null;
const enabled=s=>s.id===driftId&&[turtleKey,'encore'+driftId].includes(s.fight?.key);
const shell=s=>s.enemies.find(e=>e.model==='BackCityTurtle'&&e.hp>0);
const start=s=>s.fight.drift??={roll:0,lift:0,phase:1,side:-1,tilt:0,casts:0,cords:0,axle:false,water:-1.7,floodMark:0,cool:0,steps:0,keel:true};
const relay=q=>q.cords===7?'lights':q.axle?'fast':null;
export const driftOutcome=s=>slot(s)?relay(slot(s)):null;
export function roofHeight(s,p){
  if(s?.id!==driftId)return 0;
  const x=p.x-dx,y=p.y-dy,q=slot(s);
  return q?.keel?roofUnder(x,y,q.roll):roofLocal(x,y);
}
export function deckIncline(s,p){
  if(s?.id!==driftId)return 0;
  const x=p.x-dx,q=slot(s);
  if(!q||!inside(areas[driftId],p,0))return 0;
  return q.lift+q.roll*x;
}
export const driftHeight=(s,p)=>deckIncline(s,p)+roofHeight(s,p);
export const driftRefuge=s=>crestWalk(s,p=>driftHeight(s,p));
export function deckPose(s){
  const q=slot(s);
  return s?.id===driftId&&q?{lift:q.lift,angle:Math.atan(q.roll),water:q.water,phase:q.phase}:null;
}
export function driftActions(s){
  const q=slot(s);
  if(!q||!enabled(s)||s.death||s.panel||s.countdown)return [];
  const posts=q.axle?[]:cables.flatMap((c,n)=>q.cords&(1<<n)?[]:[{
    id:'driftCord',...c,n,pos:pole(c),on:q.side===c.side&&q.roll*c.side<-.049&&q.cool<=0,
  }]);
  if(!q.axle&&q.cords!==7)posts.push({id:'driftAxle',name:'压水转轴',pos:pole(axle),on:false});
  return posts;
}
export const driftReach=s=>driftActions(s).filter(a=>a.id==='driftCord'&&dist(a.pos,s.p)<1.79)
  .sort((a,b)=>dist(a.pos,s.p)-dist(b.pos,s.p))[0]??null;
export function driftAct(s){
  const q=slot(s),a=driftReach(s),boss=shell(s);
  if(!q||!a||!boss)return false;
  if(!a.on){voice(s,'crock',.318,.731,a.pos);return true;}
  q.cords|=1<<a.n;q.cool=1.12;q.side=-a.side;q.tilt=Math.max(q.tilt,.95);
  boss.stun=Math.max(boss.stun,.53);
  voice(s,'hatch',.535,.813+a.n*.119,a.pos);ring(s,a.pos,1.273,'gold',.48);
  word(s,a.pos,'松缆','mint',1.83);
  if(q.cords===7){hint(s,'三家窗灯都浮上来了。守住最后一程，船稳再靠岸。',4.71);q.water=-1.55;}
  return true;
}
export function driftCut(s,g,d){
  if(!enabled(s)||g.key!=='quake')return false;
  const q=slot(s),e=shell(s),a=pole(axle);
  const forward=inSwing(s.p,g.a,d.reach,d.spread,a,.52)&&lineFree(s.id,s.p,a,.32);
  const crossed=g.started&&lineDist(a,g.started,s.p)<.59&&lineFree(s.id,g.started,a,.32);
  if(!q||!e||q.axle||q.cords===7||!forward&&!crossed)return false;
  q.axle=true;q.cool=1.212;q.side=0;q.tilt=.318;
  e.stun=Math.max(e.stun,1.442);
  impact(s,e,{damage:103,stagger:74,push:.12,cast:true,dir:g.a,bypass:true});
  effect(s,'smash',a,.513,{tone:'gold',r:2.15});voice(s,'crock',.58,.726,a);
  hint(s,q.cords?houseNames(q.cords)+'已脱缆。':'三家都没能浮起。',4.15);
  return true;
}
export function driftAttack(s,dt){
  if(!enabled(s))return;
  const e=shell(s);if(!e)return;
  const b=s.fight,q=start(s);q.cool=Math.max(0,q.cool-dt);
  if(e.phase>1&&q.phase===1){q.phase=2;q.floodMark=Math.max(q.floodMark,.92);hint(s,'低街进水。上屋顶听清下一浪；也能等浪过再下。',4.39);}
  q.tilt=Math.max(0,q.tilt-dt);
  const load=q.keel?unforcedRoll(b.timer,turtleLoad(e.x)):.082*sin(b.timer*.94);
  if(!q.tilt&&!q.axle)q.side=load>=0?1:-1;
  const aim=q.axle?0:(q.tilt?-.104*q.side:-load);
  q.roll+=(aim-q.roll)*Math.min(1,dt*4.7);
  const lift=q.phase===2?.19+.079*cos(b.timer*1.14):.064*sin(b.timer*.78);
  q.lift+=(lift-q.lift)*Math.min(1,dt*3.14);
  tickJaw(s,q,e,p=>roofHeight(s,p),dt);
  const old=q.floodMark;q.floodMark=Math.max(0,old-dt);
  const water=q.cords===7?-1.37:q.phase===2?.65:-1.16;
  q.water+=(water-q.water)*Math.min(1,dt*.99);
  // A crest injures no more than once. Feet on a lifted roof share the same
  // transform as its mesh; rolling or jumping still obeys ordinary defence.
  if(old>crestContact&&q.floodMark<=crestContact){
    q.steps++;
    if(q.phase===2&&q.cords!==7&&driftHeight(s,s.p)<q.water+.163)
      strikePlayer(s,{source:e,power:23,red:true,field:true,dir:e.a});
    else effect(s,'smash',s.p,.334,{r:1.088,tone:'mint'});
  }
}
export function primeDriftJaw(s,e){
  if(e.model!=='BackCityTurtle'||!enabled(s))return;
  const q=slot(s);
  if(q&&
     !(s.fight.strokes||[]).some(z=>!z.cut&&z.owner===e.id)&&beginJaw(s,q,e,p=>roofHeight(s,p))){
    s.fight.special=Math.max(3,s.fight.special);
  }
}
export function turtleCast(s,e,n){
  const q=start(s);
  q.casts++;q.side=q.axle?0:(n%2?1:-1);q.tilt=q.axle?0:1.76;
  if(q.phase===2&&q.cords!==7){
    q.floodMark=1.319;
    voice(s,'keel',.511,.731,driftRefuge(s)?.goal?.z||s.p);
  }else{
    const z={x:dx+q.side*5.63,y:dy-9.51};
    lane(s,e,'tidePush',z,PI/2,19.1,1.1,1.148,.335,21,{driftWake:true});
    voice(s,'hatch',.49,.803,z);
  }
  if(q.axle){
    const target=copy(s.p);
    drawStroke(s,e,'iron',target,1.57,.948,.379,22);
  }
  return q.phase===2?4.17:4.96;
}
export function driftClue(s){
  const q=slot(s);if(!q)return '';
  const a=driftReach(s);
  const refuge=driftRefuge(s);
  if(refuge){
    if(refuge.alreadyDry)return '水墙将到 · 保持在干屋脊';
    if(refuge.goal)return '白檐还有落脚处 · 现在走';
    const p=s.p;
    const canStep=p.steps&&!p.dashCD&&!p.stun&&!p.dodge&&(!p.swing?.stiff||p.swing.t>=p.swing.link);
    return canStep?'水墙将到 · 留意白沫，掐准再冲':'水墙将到 · 低街有冲击';
  }
  if(a)return a.on?'按交互松开这根缆':'等绳桩压低，再松缆';
  if(q.axle)return '转轴已断，靠岸前先避开飞溅的铁水';
  if(q.cords===7)return '三盏灯已救下，守住最后一程';
  return q.phase===2?'木街进水。只看屋顶的白边':'走上压低的负重侧；也可蓄重击拆转轴';
}
export function validDrift(s){
  const t=s.tide.arc,q=slot(s);
  const good=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
  if(t?.driftRig!=null&&(t.driftRig!==true||!s.done.Keelbone||!s.seen[mooringId]))return false;
  if(t?.driftResult!=null&&(!['lights','fast','still'].includes(t.driftResult)||!s.done[driftId]))return false;
  if(t?.driftReleased!==undefined&&(!['fast','still'].includes(t.driftResult)||
    !Number.isSafeInteger(t.driftReleased)||!good(t.driftReleased,1,6)))return false;
  if(t?.driftMail!=null&&(t.driftMail!==true||!t.driftResult||!s.done[driftId]))return false;
  if(s.fight&&!validJaw(s.fight,q))return false;
  return q==null||enabled(s)&&good(q.roll,-.13,.13)&&good(q.lift,-.091,.285)&&good(q.water,-1.7,.653)&&
    [1,2].includes(q.phase)&&[-1,0,1].includes(q.side)&&good(q.tilt,0,1.8)&&good(q.cool,0,1.3)&&
    good(q.floodMark,0,1.4)&&Number.isSafeInteger(q.cords)&&good(q.cords,0,7)&&
    Number.isSafeInteger(q.casts)&&good(q.casts,0,1600)&&Number.isSafeInteger(q.steps)&&good(q.steps,0,1600)&&
    (q.keel==null||q.keel===true)&&typeof q.axle==='boolean'&&!(q.axle&&q.cords===7);
}
