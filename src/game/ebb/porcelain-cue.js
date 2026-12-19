import {dist} from '../land.js';
import {glazeTracks,onGlaze} from './glaze-court.js';
import {glazeDrawKind,glazeRadius} from './glaze-draw.js';
import {glazeRunKind} from './glaze-run.js';
import {snaredOx} from './flue-floor.js';

// The potter's stagger ends independently of the two firings. Keep a
// window to counterattack from being read as an all-clear on the floor.
const pending=z=>!z.hit&&!z.cut&&z.t<z.life&&z.t>=(z.veiled||0);
export function porcelainCue(s){
 if(s.id==='Flue'&&!s.panel&&snaredOx(s))return '牛角卡住了，趁现在回击';
 if(s.id!=='Vitrify'||!onGlaze(s)||s.death||s.cut||s.panel)return null;
 const strokes=s.fight.strokes||[];
 const draw=strokes.find(z=>z.kind===glazeDrawKind&&pending(z));
 if(draw){
  if(dist(s.p,draw)>glazeRadius(draw)+draw.r+.12)return '已在釉圈外，等它收拢';
  return draw.t<draw.wind?'釉圈将收，对准一侧缺口':'釉圈内收，从缺口穿出';
 }
 if(strokes.some(z=>z.kind===glazeRunKind&&pending(z)))return '双釉分流，两股之间可走';
 const live=strokes.filter(z=>z.glazeTrack!=null&&pending(z));
 if(!live.length)return null;
 const hot=live.find(z=>z.t>=z.wind),first=hot||live[0];
 const name=glazeTracks[first.glazeTrack].name;
 const other=live.find(z=>z.glazeTrack!==first.glazeTrack);
 // A dry break interrupts this channel alone. A crack or the other
 // channel may already reach the far side of that piece of porcelain.
 if(strokes.some(z=>z.kind==='crack'&&pending(z)))return name+(hot?'还烫':'将烧')+'，还要避开金裂';
 if(other){
  const next=glazeTracks[other.glazeTrack].name;
  if(!hot)return name+'先烧，'+next+'随后，找白瓷缺口';
  return live.some(z=>z.glazeTrack!==first.glazeTrack&&z.t>=z.wind)?
   '两沟都烫，踩白瓷横过':name+'还烫，'+next+'将烧';
 }
 return name+(hot?'还烫，踩白瓷横过':'将烧，先找白瓷缺口');
}
