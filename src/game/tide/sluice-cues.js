import {areas,ahead,direction,dist,inside,PI,wrap} from '../land.js';
import {inArc,onScreenLine} from '../contact.js';
import {patterns} from '../catalog.js';
import {charged,tipLine,touches} from './traces.js';
import {counterTarget} from './undertow.js';
import {lockedFoe,selectMark} from '../intent.js';

export const atSluice=s=>s.id==='Hunt'&&s.fight?.key==='watch';
const active=a=>a&&!a.contact&&(a.stage==='wind'||a.stage==='live');
const {abs,max,asin,sin,cos}=Math;

// The cord is laid at the traveller's old feet. Its narrow, still
// severable centre and its much wider discharge have different widths.
export function cordAtSluice(s,a){
 if(!atSluice(s)||a?.id!=='crossing'||!active(a))return null;
 const l=a.lines?.find(q=>!q.cut);
 if(!l)return null;
 // The next press is applied after the attack clock has advanced.
 // At the one remaining boundary frame the string is already too late.
 const tick=(s.slow>0?.451:1)*(s.chill>1/120?.416:1)/120;
 const clear=!charged({...a,left:a.left-tick});
 return {l,clear,radius:s.p.r+.534,cut:clear?s.p.r+.162:0,inside:touches(s.p,l,.534)};
}

// Each ray ends either at the padded damaging arc or on the same side
// of a real wall as the thrower. The field behind a pillar stays open.
function clip(s,o,a,r){
 const sees=p=>inside(areas.Hunt,p)&&onScreenLine(s,o,p);
 const p=ahead(o,a,r);
 if(sees(p))return p;
 let lo=0,hi=r;
 for(let i=0;i<13;i++){
  const m=(lo+hi)/2;
  if(sees(ahead(o,a,m)))lo=m;else hi=m;
 }
 return ahead(o,a,lo);
}

// Extra rays at the tangent of each post stop a long triangle jumping
// from one side of a narrow shadow to the other. Both the fish and the
// hands test a clear sightline. A charged cord deliberately does not.
function silhouette(s,o,heading,angles,reach){
 for(const w of areas.Hunt.walls){
  const d=dist(o,w),r=w.r+.07;
  if(d<=r||d-r>reach(0))continue;
  const angle=direction(o,w)-heading;
  for(const k of [-1,1]){
   const a=angle+k*asin(r/d);
   angles.push(wrap(a-.0002),wrap(a+.0002));
  }
 }
 return angles.sort((a,b)=>a-b).map(a=>clip(s,o,heading+a,reach(a)));
}

// The needle is a segment with round caps. A point level with the
// shoulder can still be touched. Reuse the live collision's radius.
export function fishAtSluice(s,a){
 if(!atSluice(s)||a?.id!=='spindle'||!active(a))return null;
 const {origin:o,reach:l}=a,r=s.p.r+.407;
 const angles=[],joint=Math.atan2(r,l);
 for(let i=0;i<=12;i++)angles.push(PI*(i/12-.5)+PI);
 for(const k of [-1,1]){
  for(let i=0;i<12;i++)angles.push(k*Math.atan2(r,l*(1-i/12)));
  for(let i=0;i<=8;i++)angles.push(k*Math.atan2(r*sin(i*PI/16),l+r*cos(i*PI/16)));
 }
 const reach=x=>abs(x)>=PI/2?r:abs(x)>=joint?r/abs(sin(x)):
   l*cos(x)+Math.sqrt(max(0,r*r-(l*sin(x))**2));
 const outline=silhouette(s,o,a.a,angles.map(wrap),reach);
 return {o,outline,tip:clip(s,o,a.a,l),r,inside:tipLine(a,s.p)&&onScreenLine(s,o,s.p)};
}

// inArc expands the sides as a function of distance, and has a short
// close-contact disc behind the shoulders. A fixed angle cannot model it.
export function palmAtSluice(s,a){
 if(!atSluice(s)||!active(a)||!a.locked||
    !['twinLeft','twinRight','floodgate'].includes(a.id))return null;
 const {origin:o}=a,{spread,reach}=patterns[a.id];
 const pad=s.p.r*.891,maxR=reach+pad,back=pad+.44;
 const edge=spread+asin(pad/maxR),heel=spread+asin(pad/back);
 const length=x=>abs(x)<=edge?maxR:abs(x)>=heel?back:pad/sin(abs(x)-spread);
 const angles=[];
 for(let i=0;i<=36;i++)angles.push(edge*(2*i/36-1));
 for(const k of [-1,1])for(let j=1;j<=12;j++){
  angles.push(k*(spread+asin(pad/(maxR+(back-maxR)*j/12))));
  angles.push(k*(heel+(PI-heel)*j/12));
 }
 const outline=silhouette(s,o,a.a,angles,length);
 return {o,outline,back,inside:inArc(o,a.a,reach,spread,s.p,pad)&&onScreenLine(s,o,s.p)};
}

// Use the actual neutral heavy selection. An unbroken guard under lock
// blocks a rear execution just as surely as being out of reach.
const committed=s=>s.p.swing?.key==='execute'&&s.p.swing.t<s.p.swing.link;
export const sluiceMark=s=>committed(s)?null:
 selectMark(s,s.p.a,6.33,'free',{broken:true});
function brokenWatch(s,b,k){
 if(!b?.stagger&&!k?.stagger)return null;
 const mark=sluiceMark(s);
 if(mark&&b?.stagger&&k?.stagger)return mark===k?'双双破势，先取鱼':'双双破势，先取伞';
 if(mark)return (mark===k?'鱼':'伞')+'已破势，趁现在还手';
 const foe=lockedFoe(s),open=b?.stagger&&k?.stagger?'双双':b?.stagger?'伞已':'鱼已';
 if(foe&&!foe.stagger)return open+'破势，换锁再出手';
 if(committed(s))return open+'破势';
 const near=[b,k].some(e=>e?.stagger&&dist(s.p,e)-e.r<=6.33);
 return open+(near?'破势，转身再出手':'破势，靠近再出手');
}
export function sluiceHint(s){
 if(!atSluice(s)||s.fight.waiting||s.death||s.cut)return null;
 const alive=key=>s.enemies.find(e=>e.model===key&&e.hp);
 const b=alive('Brolly'),k=alive('Koi'),t=alive('Twins'),a=t?.attack;
 if(counterTarget(s))return '弹反成功   ·   可用回澜';
 if(t){
  if(a?.id==='floodgate'){
   if(a.stage==='recover')return '双掌落地，趁它收手';
   if(!a.contact)return a.locked?'掌心朝前，往侧面冲':'双手抬起，等转身停住再闪';
  }
  if(a?.id==='twinLeft'&&a.stage==='recover')return '还有第二掌';
  if(a?.id==='twinRight'&&active(a))return '反手第二掌，闪金再弹';
  if(a?.id==='twinLeft'&&active(a))return '单掌闪金，接连两下';
  return null;
 }
 const cord=cordAtSluice(s,b?.attack),needle=k?.attack;
 if(cord?.inside){
  if(!cord.clear)return '索已绷死，离开宽带';
  if(!s.p.steps&&!s.p.dodge)return '冲刺未回，横走离开伞索';
  return '冲断伞索，伞会收拢';
 }
 if(active(needle)&&needle.id==='spindle'&&needle.locked&&tipLine(needle,s.p)&&onScreenLine(s,needle.origin,s.p))
  return '鱼刺逼近，弹反或横移';
 if(cord?.clear&&s.p.steps)return '冲过伞索，打断引雷';
 const broken=brokenWatch(s,b,k);
 if(broken)return broken;
 if(s.fight.bells?.some(q=>q.hp&&q.answer))return null;
 if(b)return '绕到伞背，避开伞面';
 if(k)return '鱼刺能弹反，近身当心摆尾';
 return null;
}
