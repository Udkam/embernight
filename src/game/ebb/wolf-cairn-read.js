import {ahead,dist} from '../land.js';
import {lowerMoves} from './cast.js';

export const wolfRoom='Muzzle',wolfName='WhiteWolf';
export const oldWolfRule='见爪印离开连线，等二扑再追';
export const isWolfMark=z=>z.kind==='paw'||z.kind==='pawline';
export const waitingPrint=z=>isWolfMark(z)&&!z.cut&&!z.hit&&z.t<z.life;

// The wolf follows its snout. The separate fissure follows the player's
// earlier steps and remains live even when the body has already landed.
export function wolfCue(s,e){
 if(s.id!==wolfRoom||!s.fight||e?.model!==wolfName||!e.hp)return '';
 const marks=(s.fight.strokes||[]).filter(z=>waitingPrint(z)&&z.owner===e.id);
 const cracks=marks.filter(z=>z.kind==='pawline').length;
 const a=e.attack,active=a&&a.stage!=='recover'&&!a.contact;
 if(active&&a.id==='wolfTwo'){
  if(cracks>1)return '侧闪红扑，两线连裂';
  return cracks?'侧闪红扑，避开爪线':'红扑不可弹，侧闪';
 }
 if(cracks)return cracks>1?'两道爪线，先后裂开':'爪线未退，先绕开';
 if(active&&a.id==='wolfOne'&&a.cue)return marks.length?'弹开金牙，避开爪印':'金牙亮，弹开头扑';
 if(marks.length&&(e.stagger||e.stun>0))return '狼已失衡，爪印仍在';
 if(marks.length)return marks.length>2?'爪印连落，别走回头路':'移开脚步，避开爪印';
 if(active&&a.id==='wolfClaws')return a.cue?'金爪亮，可弹反或绕后':'扫爪，绕到身后';
 if(active&&a.id==='wolfHowl')return '长嗥穿冰，退到圈外';
 if(a?.stage==='live'&&a.contact){
  if(a.id==='wolfClaws')return s.p.stun>0?'扫爪已过，站稳再追':'扫爪已过，贴身还击';
  if(a.id==='wolfHowl')return '长嗥已过，站稳再追';
 }
 if(e.stagger||e.stun>0)return '狼脚不稳，趁机还击';
 if(e.next==='wolfTwo'||a?.id==='wolfOne'&&!active)return '还会回扑，先别追';
 if(active&&a.id==='wolfOne')return '头扑可弹，留步避回扑';
 if(a?.stage==='recover'&&a.left>.21)return s.p.stun>0?'站稳再反击':'狼已停步，近身还击';
 if(e.pivot)return '狼在侧跳，跟住它';
 // A spent or evaded mark can outlive the common verse. Never fall
 // through to the snow bride's refuge instruction during this verse.
 if(s.fight.verse&&!s.fight.verse.opened)return '绕到狼侧，留步避扑';
 return '';
}

export function wolfRush(e,p){
 const a=e?.attack;
 if(e?.model!==wolfName||!e.hp||!a?.locked||a.contact||
  (a.id!=='wolfOne'&&a.id!=='wolfTwo')||(a.stage!=='wind'&&a.stage!=='live'))return null;
 const spec=lowerMoves[a.id];
 const end=ahead(a.origin,a.a,a.reach);
 const start=a.stage==='live'?e:a.origin;
 return {start,end,heading:a.a,reach:dist(start,end),radius:spec.width+p.r*.891,red:!!a.red};
}

// The last unobstructed charge sample is a full step before the first
// blocked one. Only a stop against the actual prop may move the tackle.
export function wolfSnag(o,e){
 const a=e?.attack;
 if(e?.model!==wolfName||!e.hp||!a?.locked||(a.id!=='wolfOne'&&a.id!=='wolfTwo')||
    !(a.reach<lowerMoves[a.id].reach))return null;
 const nose=ahead(a.origin,a.a,a.reach+.08);
 const index=o.props.findIndex(([x,y,r])=>Math.hypot(nose.x-o.x-x,nose.y-o.y-y)<e.r+r-.00005);
 if(index<0)return null;
 const age=a.recovery-a.left;
 if(a.stage!=='recover'||!(age>=0&&age<.357)||dist(e,ahead(a.origin,a.a,a.reach))>.144)return null;
 return {index,age,heading:a.a};
}
