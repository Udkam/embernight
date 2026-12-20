// Residue is a piece of terrain, never an enemy or a lock candidate. One
// live mark per encounter; hit/collision, paper visuals and return all use it.
import {areas,dist,ahead,clear,copy,lineFree,lineDist,PI,nearestSafe,direction} from '../land.js';
import {effect,voice,inSwing,onScreenLine} from '../contact.js';
import {profile} from './quill.js';
import {staleMarkNames,crossingKind} from './bank-layout.js';

const four=4.05,near=.83;
const actions=new Set(['cut','draw','cross','finish','spiral','chase','return','cleave','quake','lift']);
const markTypes=new Set(['wet','stamp','bridge',...staleMarkNames]);
const art=s=>s.fight.inkArt??={left:0,used:0,grounded:0,bridges:0,crossed:false,mark:null,point:null,reading:null};
export const inkResidue=s=>{
  const b=s.fight,m=b?.inkArt?.mark;
  return m&&b.timer<m.ends?m:null;
};
// A view of real ink. No extra AI timers, rewards or serialized flags.
export function ferryBeat(s){
 const b=s.fight,q=b?.inkArt;
 if(!b?.brushFerry||b.waiting||!q||q.crossed)return null;
 const bridge=b.strokes?.find(z=>z.bridgeAt!=null&&!z.hit&&!z.cut&&z.t<z.life-.075);
 if(bridge)return {stage:bridge.t<bridge.wind?'laying':'walk',bridge};
 if(q.point)return {stage:'held',point:q.point};
 const mark=inkResidue(s);
 return mark?.kind==='bridge'?{stage:'borrow',mark}:null;
}
export function takeInk(s){
  const k=s.fight?.inkArt;
  if(!k||!inkResidue(s))return false;
  k.mark=null;k.used++;return true;
}
export function canLoadInk(s,a,move){
  const m=inkResidue(s);
  return !!m&&onScreenLine(s,s.p,m,.19)&&(dist(s.p,m)<1.14||
    inSwing(s.p,a,move.reach+move.slide,move.spread,m,.671));
}
export function leaveInk(s,kind,point,a=0){
  const b=s.fight;
  if(!b||!markTypes.has(kind)||!clear(point,.25,s.id))return null;
  const k=art(s);
  k.mark={...copy(point),kind,a,at:b.timer,ends:b.timer+four};
  k.left++;
  voice(s,'plume',.33,kind==='stamp'?1.11:.81,point);
  return k.mark;
}
export function groundPaper(s,e,duration=.92,arrival=false,pressed=false){
  const b=s.fight;
  if(!b||!e?.hp)return false;
  e.paperGrounded=Math.max(e.paperGrounded||0,b.timer+duration);
  e.z=Math.min(.16,e.z);e.air=0;e.attack=null;e.loping=null;
  e.windCD=Math.max(e.windCD,duration);
  if(pressed)e.paperPressed=true;
  if(!arrival){
    e.stun=Math.max(e.stun,duration*.51);
    effect(s,'smash',e,.36,{tone:'mint',r:1.117});
    voice(s,'peg',.424,.86,e);
  }
  return true;
}

export function betweenCut(s,g,d,lo,hi,shape=null){
  const dr=dist(lo,hi),n=Math.min(78,Math.max(1,Math.ceil(dr/.173)));
  let best=null,gap=Infinity;
  for(let i=0;i<=n;i++){
    const t=i/n, q=shape?.(t)||{x:lo.x+(hi.x-lo.x)*t,y:lo.y+(hi.y-lo.y)*t};
    const px=dist(q,s.p);
    if(px>=gap||px<.31||!inSwing(s.p,g.a,d.reach,d.spread,q,.07)||!onScreenLine(s,s.p,q,.19)||!clear(q,.25,s.id))continue;
    best=q;gap=px;
  }
  return best;
}

function writeBridge(s,z,a,at){
  const along=(at.x-z.x)*Math.cos(z.a)+(at.y-z.y)*Math.sin(z.a);
  if(along<1.1||along>z.reach-1.1||Math.abs(along-z.margin)<3.22)return false;
  const offset=profile(z,along).c,mid=ahead(ahead(z,z.a,along),z.a+PI/2,offset);
  const side1=ahead(mid,z.a+PI/2,2.19),side2=ahead(mid,z.a-PI/2,2.19);
  if(Math.abs(Math.sin(a-z.a))<.339||![mid,side1,side2].every(q=>clear(q,.57,s.id))||
     !lineFree(s.id,side1,side2,.49))return false;
  z.bridgeAt=along;z.bridgeW=1.326;art(s).bridges++;
  voice(s,'keel',.411,1.04,mid);
  return true;
}
export function carryBridge(s,z){
  const k=s.fight?.inkArt,q=k?.point;
  if(!q||!z.aperture||z.bridgeAt!=null)return false;
  const nudge=ahead(q,q.a,1.64);
  if(!writeBridge(s,z,q.a,nudge)&&!writeBridge(s,z,q.a,q))return false;
  k.point=null;return true;
}

export function observeBridge(s,z){
  if(z.bridgeAt==null||z.t<z.wind||z.hit||s.p.dodge||s.p.stun)return;
  const b=s.fight,k=art(s),p=s.p,cos=Math.cos(z.a),sin=Math.sin(z.a);
  const dx=p.x-z.x,dy=p.y-z.y,x=dx*cos+dy*sin;
  if(Math.abs(x-z.bridgeAt)>z.bridgeW-p.r*.32){
    if(k.reading?.id===z.id)k.reading=null;
    return;
  }
  const y=dy*cos-dx*sin-profile(z,x).c;
  if(Math.abs(y)>2.635){
    if(k.reading?.id===z.id)k.reading=null;
    return;
  }
  if(Math.abs(y)<.53)return;
  const side=Math.sign(y);
  if(k.reading?.id!==z.id)k.reading={id:z.id,side};
  else if(k.reading.side!==side&&!k.crossed){
    k.crossed=true;k.reading=null;
    effect(s,'smash',p,.43,{tone:'mint',r:1.311});voice(s,'pipe',.41,1.31,p);
  }
}

function cutPaint(s,g,d){
  const b=s.fight;
  if(!b.brushFerry||!actions.has(g.key)||inkResidue(s)||b.inkArt?.bridges>=2)return;
  for(const z of b.strokes||[]){
    if(z.kind!=='ink'||!z.aperture||z.cut||z.paperCut||z.t<.138||z.t>=z.wind+.34)continue;
    const used=Math.min(z.reach,z.reach*z.t/z.wind*1.48);
    const tip=ahead(z,z.a,used);
    const point=betweenCut(s,g,d,z,tip,t=>{
      const span=t*used;
      if(Math.abs(span-z.margin)<z.aperture+.54)return {x:1000,y:1000};
      return ahead(ahead(z,z.a,span),z.a+PI/2,profile(z,span).c);
    });
    if(!point)continue;
    if(leaveInk(s,'bridge',point,z.a)){z.paperCut=true;break;}
  }
}

// Without a facing the player can still turn towards a legal target.
export function inkLiftTarget(s,m,facing){
  return s.enemies.filter(e=>e.hp>0&&e.gather<.14&&e.paperRole!=null&&e.z>.55&&
    (m.kind!=='wet'||e.model==='Kite')&&inSwing(m,facing??direction(m,e),5.25,1.51,e,e.r*.3)&&onScreenLine(s,m,e,.26))
    .sort((a,b)=>dist(m,a)-dist(m,b)||a.id-b.id)[0];
}

export function brushMove(s,g,d){
  const b=s.fight;
  if(!b||b.waiting||crossingKind(s)||!b.inkSet&&!b.brushFerry)return null;
  if(b.brushFerry&&g.key==='quake')art(s).lastQuake=g.a;
  const m=inkResidue(s);
  const contact=m&&(dist(s.p,m)<.923||lineDist(m,g.started,s.p)<.67||
    inSwing(s.p,g.a,d.reach,d.spread,m,near));
  if(g.key!=='quake'||!m||b.timer-m.at<.018||!contact||!onScreenLine(s,s.p,m,.19)){
    cutPaint(s,g,d);
    return null;
  }
  const k=art(s);
  if(m.kind==='bridge'){
    k.point={...copy(m),a:g.a,at:b.timer};
    // First try the current brush. If the orientation doesn't cut across,
    // the master can complete the next stroke across the offered sheet.
    for(const z of b.strokes||[])if(z.kind==='ink'&&z.aperture&&!z.cut&&z.t<z.wind+.62&&carryBridge(s,z))break;
  }else{
    const isWet=m.kind==='wet';
    const e=inkLiftTarget(s,m,g.a);
    if(!e)return null; // Don't consume a useful opportunity off screen or on a shortfall.
    groundPaper(s,e,isWet?1.469:1.121,false,!isWet);k.grounded++;
    if(!isWet&&b.key==='undertowAlbum')k.imprint=true;
  }
  takeInk(s);
  effect(s,'smash',m,.396,{tone:m.kind==='stamp'?'gold':'mint',r:2.037});
  voice(s,'plume',.529,1.126,m);
  return m.kind;
}

export function validateInk(s){
  const b=s.fight,k=b?.inkArt;
  if(b?.brushFerry!=null&&(b.key!=='undertowLandscape'||b.brushFerry!==true))return false;
  const numeric=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max,finite=Number.isFinite;
  if(s.tide.arc?.inkFerry!=null&&(s.tide.arc.inkFerry!==true||!s.done.Landscape))return false;
  if(!s.enemies.every(e=>e.paperGrounded==null||b?.inkSet&&e.paperRole!=null&&
    finite(e.paperGrounded)&&e.paperGrounded>=0&&e.paperGrounded<=b.timer+2&&
    (e.paperPressed==null||typeof e.paperPressed==='boolean')))return false;
  if(!k)return true;
  if(!b.inkSet&&!b.brushFerry)return false;
  const spot=q=>q&&finite(q.x)&&finite(q.y)&&dist(areas[s.id],q)<26;
  const m=k.mark,p=k.point,r=k.reading;
  return numeric(k.left,9999)&&numeric(k.used,k.left)&&numeric(k.grounded,k.used)&&numeric(k.bridges,k.used)&&
    typeof k.crossed==='boolean'&&(!k.crossed||k.bridges>0)&&(k.lastQuake==null||finite(k.lastQuake))&&
    (!m||spot(m)&&markTypes.has(m.kind)&&(m.kind==='bridge')===!!b.brushFerry&&
      staleMarkNames.includes(m.kind)===!!crossingKind(s)&&
      finite(m.a)&&finite(m.at)&&m.at>=0&&m.at<=b.timer+.001&&finite(m.ends)&&Math.abs(m.ends-m.at-four)<.002)&&
    (!p||b.brushFerry&&spot(p)&&finite(p.a)&&finite(p.at)&&p.at>=0&&p.at<=b.timer+.001)&&
    (!r||numeric(r.id,s.serial)&&[-1,1].includes(r.side))&&
    (b.strokes||[]).every(z=>z.bridgeAt==null||b.brushFerry&&z.aperture&&z.kind==='ink'&&finite(z.bridgeAt)&&
      z.bridgeAt>1&&z.bridgeAt<z.reach-1&&z.bridgeW===1.326);
}
export const inkLanding=s=>s.id==='Landscape'&&s.tide.arc?.inkFerry?
  nearestSafe(s.id,{x:areas.Landscape.x+4.23,y:areas.Landscape.y+6.41},.63):null;
