// The night handoff is a scheduled release, not two independent special
// attacks. One collision language is shared with the signs, props and saves.
import {lockAt,lockBeats,lockBounds,lockCourt,lockKey,lockSpawns,lockLedger,watch,lockLocal,onLockPad} from './lock-layout.js';
import {ahead,copy,clear,dist,direction,clamp,nearestSafe,lineFree,lineDist} from '../land.js';
import {ring,voice,word,inSwing,onScreenLine} from '../contact.js';
import {drawStroke} from './strokes.js';

const {abs,max,min}=Math, isAlive=e=>!!e&&e.hp>0;
const jamHold=1.136;
const actors=s=>watch.map(name=>s.enemies.find(e=>e.model===name));
const other=k=>1-k, isField=z=>!!z.nightField;
const lockBattle=k=>[lockKey,'encore'+lockCourt].includes(k);
const sceneLive=(s,q)=>s.fight.strokes?.some(z=>z.nightField===q.seq&&!z.cut&&!z.hit&&z.life-z.t>.004);
const [X,Y]=lockAt,origin=lockLocal([0,0]);
export const watchState=s=>s.fight?.lockWatch;
export const lockSpawn=(id,i,r)=>nearestSafe(id,lockLocal(lockSpawns[i]),r+.29);
export const shiftCard=s=>s.id===lockCourt?lockLocal(lockLedger):null;
export const lockEye=(p,margin=.2)=>abs(p.x-X)<lockBounds[0]+margin&&abs(p.y-Y)<lockBounds[1]+margin;
export function initWatch(s){
 const b=s.fight;
 if(!lockBattle(b?.key)||watchState(s))return;
 b.lockWatch={at:b.timer+2.3,swap:b.timer+1.71,lead:0,n:0,scene:null,last:null,
   seq:0,shots:0,first:null,braked:0,diverted:0,pads:0,cancels:0,solo:0,reverseCatch:1};
}
const ready=e=>isAlive(e)&&!e.attack&&!e.transform&&!e.phaseTime&&!e.stun&&!e.stagger&&e.gather<.16;
function pauseWind(actors,time=.305){
 for(const e of actors)if(isAlive(e)){e.windCD=max(e.windCD,time);e.next=null;}
}
function choose(s,q,view){
 const p=s.p,e=s.enemies;
 const candidate=(z,r)=>clear(z,r,s.id)&&lineFree(s.id,p,z,.29)&&dist(p,z)>1.65&&dist(p,z)<7.8&&(!view||view(z));
 for(const k of [0,.52,-.52,.98,-.98,1.67,-1.67]){
   const a=direction(p,origin)+k;
   const w=nearestSafe(s.id,ahead(p,a,2.716),.81);
   const vent=nearestSafe(s.id,ahead(p,a+(q.n%2?1.5:-1.5),3.55),.81);
   if(!candidate(w,.54)||!candidate(vent,.54)||dist(w,vent)<2.2||e.some(e=>isAlive(e)&&dist(w,e)<e.r+.7))continue;
   const d=p.y-Y;
   const lane=Math.abs(d)>1.2?Math.sign(d):q.n%2?-1:1;
   return {row:lane,p:copy(w),wheel:copy(vent),gate:copy(p),since:s.fight.timer,stage:0,counter:null,stepped:false,sample:null};
 }
 return null;
}
const mark=(b,z)=>{if(z)z.nightField=b.lockWatch.seq;return z;};
function takeFlow(s,q,w,e,g,weak){
 const pressure=weak?13:27;
 mark(s.fight,drawStroke(s,g,'riseWater',origin,0,weak?.926:1.13,.541,pressure,
   {shape:'sluice',flood:w.row,dry:weak?2.64:.59,current:q.seq}));
 w.sample=g.id;w.stage=2;q.shots++;
 voice(s,'keel',weak?.369:.581,weak?.908:.697,w.wheel);
 g.lockAct=.65;e.lockAct=.24;
}
function markSolo(s,q,e){
 if(!ready(e))return false;
 const v=s.p;
 if(q.first==='gauge'){
   const a=direction(e,v);
   mark(s.fight,drawStroke(s,e,'hingeSweep',e,9.09,1.126,.258,26,{a,shape:'wedge',reach:1.163}));
   voice(s,'gong',.44,.762,e);e.lockAct=.71;
 }else{
   const a=direction(e,v)+.564*(q.solo%2?1:-1);
   const z=drawStroke(s,e,'driftPin',ahead(v,a,-4.71),.61,1.039,1.891,20,
     {shape:'gaugerun',a,reach:10.26,span:2.934});
   mark(s.fight,z);voice(s,'pipe',.457,1.283,e);e.lockAct=.71;
 }
 q.solo++;
 return true;
}
// The reversed water catches hardware only if it actually reaches the
// dropped weight. A dry plummet or an unswamped salt block stays free.
export function catchesPlummet(s,q,m,e,z){
 return q.reverseCatch===1&&m.stage===2&&m.counter==='divert'&&m.jammedAt==null&&
  z?.kind==='riseWater'&&z.nightField===q.seq&&!z.cut&&z.t>=z.wind&&
  z.t<z.life&&dist(e,m.p)<=9.2&&
  (wetPoint(z,m.p,0)||wetPoint(z,{x:m.p.x,y:m.p.y+z.flood*.39},0));
}
function catchPlummet(s,q,m,e){
 if(m.counter!=='divert')return;
 const field=s.fight.strokes?.find(z=>z.nightField===q.seq&&z.kind==='riseWater');
 if(catchesPlummet(s,q,m,e,field)){
  m.jammedAt=s.fight.timer;
  e.stun=max(e.stun||0,jamHold);
  e.lockAct=.93;
  voice(s,'peg',.43,.66,m.p);
  word(s,m.p,'回潮锁砣','mint',1.38,.42);
 }
 if(m.jammedAt!=null&&s.fight.timer-m.jammedAt<.74)e.lockAct=max(e.lockAct,.56);
}
export function lockClock(s,view){
 const q=watchState(s),b=s.fight;
 if(!q||s.death||b.waiting)return;
 const [weight,gauge]=actors(s),pair=[weight,gauge],t=b.timer,m=q.scene;
 for(const e of pair)if(isAlive(e))e.lockAct=max(0,(e.lockAct||0)-.019);
 if(pair.some(e=>!isAlive(e))){
   const e=pair.find(isAlive);
   if(!q.first){
     q.first=!e?'both':e===weight?'gauge':'weight';
     q.scene=null;q.last=null;q.at=t+1.026;q.seq++;
     b.strokes=(b.strokes||[]).filter(z=>!isField(z));
     if(e){pauseWind([e],1.066);ring(s,e,2.46,'gold',.51);voice(s,'gong',.492,.811,e);}
   }
   if(e&&t>=q.at-.276)pauseWind([e],.322);
   if(e&&t>=q.at){q.at=t+(markSolo(s,q,e)?3.651:.178);}
   if(e&&sceneLive(s,q))pauseWind([e]);
   return;
 }
 if(m){
   pauseWind(pair);
   if(pair.some(e=>e.phaseTime||e.transform)){
     b.strokes=(b.strokes||[]).filter(z=>!isField(z));
     q.scene=null;q.at=t+1.092;q.cancels++;return;
   }
   const age=t-m.since;
   if(m.stage===0&&age>=lockBeats.drop){
     m.stage=1;
     if(m.counter!=='brake'){
       mark(b,drawStroke(s,weight,'fallWeight',m.p,lockBeats.radius,lockBeats.dropWind,.231,24,{shape:'disc'}));
       voice(s,'plate',.496,.824,m.p);weight.lockAct=1;
     }else voice(s,'hatch',.388,1.162,m.p);
   }
   if(m.stage===1&&age>=lockBeats.flow)takeFlow(s,q,m,weight,gauge,m.counter==='brake');
   if(m.stage===2)catchPlummet(s,q,m,weight);
   if(m.stage===2&&age>3.16&&!m.stepped&&onLockPad(s.p,.32)){
     m.stepped=true;q.pads++;ring(s,s.p,1.383,'mint',.3);
   }
   if(m.stage===2&&age>4.036&&!sceneLive(s,q)){
     q.last={counter:m.counter,row:m.row,shot:!m.stepped};
     // The water ends before its victim can stand. Keep only the original
     // physical recovery deadline, never the expired hazard or a new stun.
     const until=m.jammedAt==null?0:min(m.jammedAt+jamHold,t+weight.stun);
     if(until>t)q.last.exposedUntil=until;
     q.scene=null;
     q.at=t+3.3;q.lead=other(q.lead);q.swap=t+1.303;
   }
   return;
 }
 if(t>=q.swap&&!weight.attack&&!gauge.attack){q.lead=other(q.lead);q.swap=t+1.401;}
 const chilled=pair[other(q.lead)],lead=pair[q.lead];
 pauseWind([chilled],.317);
 if(chilled.attack)pauseWind([lead],.357);
 if(t<q.at)return;
 if(!pair.every(ready)||b.strokes?.some(z=>!isField(z)&&!z.cut&&z.life-z.t>.1)){
   pauseWind(pair,.227);q.at=t+.19;return;
 }
 const next=choose(s,q,view);
 if(!next){q.at=t+.25;return;}
 q.n++;q.seq++;q.scene=next; q.swap=t+3.03;
 weight.a=direction(weight,next.p);gauge.a=direction(gauge,next.wheel);
 weight.lockAct=.49;gauge.lockAct=.86;pauseWind(pair);
 voice(s,'pipe',.394,1.21,next.wheel);voice(s,'hatch',.422,.917,next.p,.16);
}
export const waterLine=z=>{
 const h=z.flood,lo=z.dry;
 return [lockLocal([-lockBounds[0],h*lo]),lockLocal([lockBounds[0],h*lo]),
   lockLocal([lockBounds[0],h*lockBounds[1]]),lockLocal([-lockBounds[0],h*lockBounds[1]])];
};
export const wetPoint=(z,p,pad)=>lockEye(p,pad)&&z.flood*(p.y-Y)>=z.dry-pad&&!onLockPad(p,pad+.045);
export const floatHead=z=>z.reach*clamp((z.t-z.wind)/(z.life-z.wind));
export const floatHits=(z,x,y,pad)=>abs(floatHead(z)-x)<=1.19+pad&&abs(y)<=z.r+pad;
function counter(s,m,type){
 const q=watchState(s);if(!q||m.counter||m.stage!==0)return false;
 m.counter=type;
 if(type==='divert'){m.row=-m.row;q.diverted++;voice(s,'keel',.503,1.057,m.wheel);}
 else{q.braked++;voice(s,'peg',.502,.981,m.p);}
 ring(s,type==='divert'?m.wheel:m.p,1.53,'mint',.414);
 word(s,type==='divert'?m.wheel:m.p,type==='divert'?'倒流':'制动','mint',1.61,.42);
 return true;
}
export function lockCrank(s){
 const w=watchState(s)?.scene;
 return w&&w.stage===0&&!w.counter&&s.fight.timer-w.since>.152&&dist(s.p,w.wheel)<1.187&&
   onScreenLine(s,s.p,w.wheel,.19)&&!s.countdown&&!s.panel&&!s.death?w:null;
}
export function lockInteract(s){
 const w=lockCrank(s);return !!w&&counter(s,w,'divert');
}
export function hitCounterweight(s,g,d){
 const w=watchState(s)?.scene;
 if(!w||w.stage!==0||w.counter||s.fight.timer-w.since<.153||!d.heavy||d.art)return false;
 const active=inSwing(s.p,g.a,d.reach,d.spread,w.p,.503)&&onScreenLine(s,s.p,w.p,.19);
 const passed=g.started&&lineDist(w.p,g.started,s.p)<.52&&lineFree(s.id,g.started,w.p,.22)&&
    lineFree(s.id,w.p,s.p,.22)&&dist(g.started,s.p)>.52;
 return (active||passed)&&counter(s,w,'brake');
}
export function lockExposed(s){
 const q=watchState(s),t=s.fight?.timer;
 if(!q||q.first||s.death||s.cut||s.countdown)return null;
 const m=q.scene,till=m?(m.jammedAt==null?0:m.jammedAt+jamHold):q.last?.exposedUntil;
 const e=s.enemies.find(e=>e.model===watch[0]);
 if(!isAlive(e)||e.phaseTime||e.transform||!(till>t)||!(e.stun>0))return null;
 return {e,remaining:min(e.stun,till-t)};
}
export function lockHint(s){
 const q=watchState(s);if(!q)return '';
 if(q.first==='gauge')return '测潮人已退 · 更夫用闸臂横扫，从枢后过';
 if(q.first==='weight')return '更夫已退 · 浮标沿一条航迹走，先离开尖端';
 if(lockExposed(s))return q.scene?.jammedAt!=null?'倒流水锁住了砣 · 砣声失衡':'水退了 · 砣声还没站稳';
 if(q.scene?.counter==='divert')return '闸水改道 · 踏白石，留意新水线';
 if(q.scene?.counter==='brake')return '砣已卡住 · 仍有低水，从白石上过';
 if(q.scene?.stage===0)return '砣先下，水后到：重击卡砣，或转白轮改流';
 if(q.scene)return '潮沟要涨；往白石上走';
 return q.lead?'测潮人挂浮标 · 留意细杆':'更夫收配重 · 留意沉肩';
}
export function validateWatch(s){
 const a=s.tide.arc,b=s.fight,q=watchState(s);
 if(a?.lockFirst!=null&&(!['weight','gauge','both'].includes(a.lockFirst)||!s.done[lockCourt]))return false;
 if(a?.lockSigned!=null&&(a.lockSigned!==true||!a.lockFirst||!s.done[lockCourt]))return false;
 if(!q)return !lockBattle(b?.key);
 const nat=(n,x)=>Number.isSafeInteger(n)&&n>=0&&n<=x,finite=Number.isFinite;
 const p=x=>x&&finite(x.x)&&finite(x.y)&&dist(x,origin)<18.4, m=q.scene;
 const branch=[null,'divert','brake'];
 return s.id===lockCourt&&lockBattle(b.key)&&(q.reverseCatch==null||q.reverseCatch===1)&&[0,1].includes(q.lead)&&
   [null,'weight','gauge','both'].includes(q.first)&&finite(q.at)&&q.at>=0&&q.at<=b.timer+4.15&&
   finite(q.swap)&&q.swap>=0&&q.swap<=b.timer+3.104&&nat(q.n,4096)&&nat(q.seq,q.n+1)&&nat(q.shots,q.n)&&
   nat(q.braked,q.n)&&nat(q.diverted,q.n)&&nat(q.cancels,q.n)&&nat(q.pads,q.n)&&nat(q.solo,4096)&&
   (!q.last||branch.includes(q.last.counter)&&[-1,1].includes(q.last.row)&&typeof q.last.shot==='boolean'&&(q.last.exposedUntil==null||q.last.counter==='divert'&&q.reverseCatch===1&&
     finite(q.last.exposedUntil)&&q.last.exposedUntil>=0&&q.last.exposedUntil<=b.timer+jamHold+.0001))&&
   (!m||!q.first&&p(m.p)&&p(m.wheel)&&p(m.gate)&&finite(m.since)&&m.since<=b.timer&&m.since>=0&&
     nat(m.stage,2)&&[-1,1].includes(m.row)&&branch.includes(m.counter)&&typeof m.stepped==='boolean'&&
     (m.sample==null||nat(m.sample,s.next))&&
     (m.jammedAt==null||q.reverseCatch===1&&m.counter==='divert'&&m.stage===2&&
       finite(m.jammedAt)&&m.jammedAt>=m.since+lockBeats.flow&&m.jammedAt<=b.timer))&&
   (b.strokes||[]).every(z=>!isField(z)||nat(z.nightField,q.seq)&&(['fallWeight','riseWater','hingeSweep','driftPin'].includes(z.kind)));
}
