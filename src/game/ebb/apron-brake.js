import {areas,dist,direction,wrap,lineFree} from '../land.js';
import {inSwing,onScreenLine,effect,voice} from '../contact.js';
import {pullCurtain} from './duet.js';
import {moves} from '../catalog.js';

// The court builder may move either prop to clear a crossing. Use the
// actual skid on the floor, not the symmetrical plan in the court file.
export function apronBrake(o,beat){
 if(o?.id!=='Apron'||(beat!==1&&beat!==2))return null;
 const side=beat===1?-1:1;
 const q=o.props?.find(([x,y])=>y>0&&x*side>0);
 if(!q)return null;
 const [x,y,r]=q;
 return {beat,side,x,y,r,at:{x:o.x+x-side*(r+.18),y:o.y+y,floor:0}};
}

export function brakeRehearsal(s){
 return s.id==='Apron'&&!s.fight&&!s.cut&&!s.death&&!s.panel&&!!s.tide?.arc&&
   !s.done?.Apron&&!s.tide.ledger?.undertowApron;
}

// A bell rope belongs to its beat, never to a presumed left/right half
// of the player's view. A missing panel at a pillar leaves its brake flat.
// The standalone tripwire after silkTwist has no reciprocal hanger.
export function brakePair(s,beat){
 const b=s.fight;
 if(s.id!=='Apron'||b?.id!=='Apron'||b.waiting||s.cut||s.death||!b.strokes||
    (beat!==1&&beat!==2))return null;
 const owner=s.enemies?.find(e=>e.model==='Strings'&&e.hp>0&&!e.phaseTime&&!e.transform);
 if(!owner)return null;
 const open=z=>z.owner===owner.id&&z.beat===beat&&z.shape==='lane'&&
   !z.cut&&!z.hit&&z.t>=0&&z.t<z.wind&&z.wind<z.life;
 const wire=b.strokes.find(z=>z.kind==='wire'&&z.cuttable&&z.curtain&&open(z));
 if(!wire)return null;
 const panel=b.strokes.find(z=>z.id===wire.curtain);
 if(panel?.kind!=='curtain'||panel.hanger!==wire.id||panel.side!==wire.side||
    panel.measure!==wire.measure||!open(panel))return null;
 return {wire,panel};
}

export function besideBrake(s,q,approach=false){
 const p=s.p;
 // The arming cue may anticipate the opening step of a standard tap.
 // Only the actual position at contact can release the brake.
 const near=1.73+(approach?moves.cleave.slide*.57:0);
 if(!p||!q||Math.abs(p.floor||0)>.18||dist(p,q.at)>near||
    (q.at.x-p.x)*q.side<.04)return false;
 return s.fight?onScreenLine(s,p,q.at,.12):lineFree('Apron',p,q.at,.12,true);
}

// Lifting a handle is a commitment. Retire its fresh-input cue before
// the gear stops accepting a blade already on the way down.
export function brakeReady(s,pair){
 const p=s.p;
 return !!pair&&pair.wire.wind-pair.wire.t>moves.cleave.beats[0]+1/60&&
  !p.swing&&!p.stun&&!p.charge&&!p.dodge&&!p.guard&&!p.counter&&!p.airFollow&&!(p.join&&p.seq);
}
export function curtainCue(s){
 const strokes=s.fight?.strokes;
 if(!strokes?.some(z=>z.kind==='curtain'&&!z.hit&&!z.cut&&z.t<z.life))return '';
 for(const beat of [1,2]){
  const pair=brakePair(s,beat);
  if(!pair||!brakeReady(s,pair))continue;
  if(besideBrake(s,apronBrake(areas.Apron,beat),true))return beat===1?'朝绞盘短按重击，抬头幕':'朝铅匣短按重击，抬二幕';
 }
 return strokes.some(z=>z.curtain&&z.cuttable&&!z.cut&&z.t<z.wind+.159)?
  '横冲青线，掀开一侧':'幕已落，退开亮边';
}

export function rehearsalCue(d,s,project){
 if(!brakeRehearsal(s)||s.p.swing||s.p.charge)return;
 for(const beat of [1,2]){
  const gear=apronBrake(areas.Apron,beat);
  if(!besideBrake(s,gear,true))continue;
  const [x,y]=project({x:areas.Apron.x+gear.x,y:areas.Apron.y+gear.y},1.42);
  d.text(beat===1?'短按重击试头幕':'短按重击试二幕',x,y-13,13,'#f4ddb4','center');
 }
}

// One downward tap at the foot of the gear. A wheel, a held quake and
// light chains stay combat moves, even when their arcs cover the brake.
export function brakeStroke(s,g,d,at){
 return g?.key==='cleave'&&g.beat===0&&!d?.art&&!!d?.heavy&&s.p?.hp>0&&
  !s.death&&!s.cut&&!s.panel&&Number.isFinite(g.a)&&
  Math.abs(wrap(direction(s.p,at)-g.a))<=.78&&inSwing(s.p,g.a,d.reach,d.spread,at,.21);
}
export function tripApronBrake(s,g,d){
 if(s.id!=='Apron')return false;
 const dry=brakeRehearsal(s);
 for(const beat of [1,2]){
  const gear=apronBrake(areas.Apron,beat);
  if(!besideBrake(s,gear))continue;
  const {at}=gear;
  if(!brakeStroke(s,g,d,at))return false;
  const pair=brakePair(s,beat);
  if(!pair&&!dry)return false;
  if(pair){
   pair.wire.cut=true;
   // Only the crossed-line dodge calls reply(), impact() and stuns the
   // puppeteer. Lever play buys ground but leaves her own attack intact.
   pullCurtain(s,pair.wire);
  }
  voice(s,'peg',.51,beat===1?.78:1.13,at);
  effect(s,'smash',at,.52,{tone:dry?'gold':'mint',r:.73,a:g.a,apronBrake:beat,dry});
  return true;
 }
 return false;
}
