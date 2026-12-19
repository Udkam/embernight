import {ahead,clamp,dist,direction,wrap,groundWalkSpeed} from '../land.js';
import {onSkyPath,skyRing,spent} from './sky-strike.js';

// The first sheet still owns the pool while receding after a dodge. A
// distant forecast must not flood the still open face of the mirror.
export function lunarFront(room,layers){
 if(room!=='Umbra')return null;
 let first=null;
 for(const q of layers){
  if(q.kind!=='umbra'||q.shape!=='wedge'||q.cut||q.t>=q.life||q.veiled>q.t)continue;
  if(first===null||q.wind-q.t<first.wind-first.t)first=q;
 }
 return first;
}

export function eclipseHint(s,e){
 if(s.id!=='Umbra'||e?.model!=='Eclipse'||!e.hp||e.phaseTime)return;
 const a=e.attack,marks=(s.fight.strokes||[]).filter(z=>z.owner===e.id&&!spent(z));
 const shadow=lunarFront(s.id,marks),moon=marks.find(z=>z.kind==='moon');
 const due=z=>z?Math.max(0,z.wind-z.t):Infinity;
 const body=a&&!a.contact&&a.stage!=='recover';
 if(body&&a.id==='cornerMoon'&&a.cue)return '月刃泛金，可弹反';
 if(body&&a.id==='lunarRush'&&(a.stage==='live'||a.left<=due(shadow)+.06)){
  if(!a.locked)return '合刃追身，留一步横闪';
  if(onSkyPath(s))return shadow?'横闪红月，再看池中倒影':'红月已定，横闪避开';
  if(!shadow&&!moon)return '别踏回双刃的冲路';
 }
 if(body&&a.id==='lunarBlast'&&(a.stage==='live'||a.left<=due(shadow)))
  return moon?'先退开，再穿月环缺口':'双刃合拢，退离脚下';
 if(moon&&due(moon)<due(shadow))return '月环还在，认准缺口';
 if(shadow){
  const across=marks.some(z=>z!==shadow&&z.kind==='umbra');
  const p=s.p,d=dist(shadow,p),radial=shadow.r+p.r*.226-d;
  const angle=shadow.reach-Math.abs(wrap(direction(shadow,p)-shadow.a));
  if(radial>0&&angle>0){
   // Near the far wall the diameter and rim can both be several
   // strides away. A late dash dodges the blow on either side.
   const exit=Math.min(radial,d*Math.sin(Math.min(angle,Math.PI/2)));
   const g=p.swing,step=p.steps>0&&!p.dashCD&&!p.dodge&&!p.stun&&
    !(g?.stiff&&g.t<g.link&&!(g.beat>0&&g.t>=.197));
   if(step&&due(shadow)<.57&&exit>groundWalkSpeed*due(shadow))return due(shadow)>.174?'等月影落下再闪':'迎着月影闪过';
   return across?'先出暗面，等水退再回身':'离开暗面，往亮面走';
  }
  return across?'等暗面退去，再换边':body&&a.id==='lunarRush'?'守住亮面，别踏回冲路':'留在亮面，留心月刃';
 }
 if(e.stagger>0)return '月刃失势，近身追击';
 if(e.stun>0&&s.p.who===e.id&&s.p.parryGlow>0)return '月刃弹开，趁势还击';
 if(body&&a.id==='cornerMoon')return a.stage==='wind'?'侧身避刃，或等金光弹反':'避开月刃的横扫';
 if(a?.id==='cornerMoon')return a.contact?'月刃已过，留心另一手':'月刃挥空，趁势还击';
 if(s.fight.verse&&!s.fight.verse.opened)return '月影已退，留心双刃';
}

const ink='#0c1225e3';
export function paintEclipse(d,z,front,project,circular,reduced,pad){
 if(z.kind==='moon'&&z.shape==='ring'){
  skyRing(d,z,z.a,circular,project,pad);
  return true;
 }
 if(z.kind!=='umbra'||z.shape!=='wedge')return false;
 if(spent(z))return true;
 const r=z.r+pad,start=z.a-z.reach,span=2*z.reach;
 const at=(theta,u)=>project(ahead(z,theta,u));
 const arc=circular(r,start,span,72);
 if(front&&front!==z){
  // A faint, broken reflection remains legible close to the pivot when
  // both ends of the pool have left a portrait viewport.
  for(const k of [.19,.38,.5,.62,.81]){
   const a=start+span*k;
   d.segment(...at(a,1.74),...at(a,k===.5?2.86:2.27),'#9dafc3ba',1.91);
  }
  for(let i=1;i<arc.length-1;i+=4)d.segment(...arc[i],...arc[i+1],'#a3b4d8a5',1.6);
  return true;
 }
 const ready=z.t>=z.wind,left=z.wind-z.t;
 const crest=ready?'#fff1ca':left<.39?'#ffc38f':'#d6e4fb';
 const outline=[project(z),...arc];
 d.shape(outline,ready?'#080e26b3':'#0c173580',ink,5.23);
 d.shape(outline,null,crest,ready?3.24:2.08);
 // Small scallops stay on the wet side of each locked tangent. Both
 // sides of the diameter read correctly without relying on blue or red.
 for(const i of [-1,1]){
  const angle=z.a+i*z.reach;
  for(let u=1.47;u<r-.8;u+=1.91){
   const toe=at(angle,u),curl=at(angle-i*.296/u,u+.27),lip=at(angle,u+.71);
   d.shape([toe,curl,lip],null,ready?'#fcd5abbd':'#a1c8e0a8',1.39,false);
  }
 }
 const t=clamp(z.t/z.wind),h=r*(reduced?.63:.84-.71*t*t);
 if(!ready)d.shape(circular(h,start+.025,span-.05,44),null,'#98cce286',1.59,false);
 for(const k of [.22,.5,.78]){
  const a=start+k*span;
  d.segment(...at(a,1.94),...at(a,3.64),ready?'#f7b098':'#adc7e09e',1.75);
 }
 return true;
}
