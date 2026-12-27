import {ahead,clear,dist} from '../land.js';
import {islands} from './delta.js';
import {lowerMoves} from './cast.js';

export const summitFight=s=>s.id==='Moraine'&&
 (s.fight?.key===islands.Moraine.key||s.fight?.key==='encoreMoraine');
export const oldSummitTip=s=>summitFight(s)&&
 (s.toast?.msg===islands.Moraine.rule||s.toast?.msg==='等鹿刨冰，向角外躲');

// The first living neighbour in the landing radius takes the impact.
// This is also the original rule for the kiln's brick carrier.
export const landingNeighbour=(s,e,at=e)=>
 s.enemies.find(q=>q.hp&&q!==e&&dist(q,at)<q.r+e.r+1.423);

const own={muskRam:'Musk',muskHook:'Musk',frostBeak:'Icicle'};
export function summitAction(e){
 const a=e?.attack;
 if(!a||own[a.id]!==e.model||!e.hp||e.stagger||e.stun||e.gather>0)return;
 if(a.stage==='wind'||a.stage==='live'||a.stage==='recover')return a;
}

export function antlerLanding(s,e){
 if(!summitFight(s))return;
 const a=summitAction(e);
 if(a?.id!=='muskRam'||!a.locked||a.stage==='recover')return;
 const end=ahead(a.origin,a.a,a.reach);
 if(!clear(end,e.r,s.id))return;
 const other=landingNeighbour(s,e,end);
 // A bird being pushed, or still moving to a firing position, can be
 // outside the circle by the time the hooves arrive. Do not promise a hit.
 const bird=other?.model==='Icicle'&&other.attack?.stage==='wind'&&
  other.attack.id==='frostBeak'&&!other.kx&&!other.ky&&!other.stun&&!other.stagger&&
  other.attack.left>=(a.stage==='wind'?a.left:0)+(a.duration||lowerMoves.muskRam.release)-a.live?other:null;
 return {end,bird};
}

export function summitField(s,z){
 if(!summitFight(s)||z.kind!=='frost'||z.shape!=='disc')return;
 const owner=s.enemies.find(e=>e.id===z.owner);
 if(!owner?.hp||z.hit||z.cut||z.t>=z.life)return 'spent';
 if(owner.model==='Icicle'||owner.model==='Musk')return owner.model;
}

export function summitCue(s){
 if(!summitFight(s))return;
 const living=s.enemies.filter(e=>e.hp>0);
 const deer=living.find(e=>e.model==='Musk'),bird=living.find(e=>e.model==='Icicle');
 const horns=summitAction(deer),beak=summitAction(bird);
 if(!living.length)return;
 if(horns?.id==='muskRam'&&horns.stage!=='recover'&&!horns.contact){
  if(!horns.locked)return bird?'把鹿引向冰鸟，角低再闪':'角低再闪，避开两枚蹄印';
  if(antlerLanding(s,deer)?.bird)return '鹿角已对准鸟，闪出蹄印';
  return '横闪避角，别落进蹄印';
 }
 if(horns?.id==='muskHook'&&horns.stage!=='recover'&&!horns.contact)return '挑角可弹，也能绕到背后';
 const frost=s.fight.strokes?.some(z=>['Musk','Icicle'].includes(summitField(s,z)));
 if(bird?.stun&&bird.attack?.id==='frostBeak'&&bird.attack.stage==='wind')
  return frost?'落冰还在，鸟醒再射':'冰鸟醒来仍会发针';
 // A hard lock lasts only .138s. Keep one readable line through the
 // resumed wind-up and the flight of the three real needles.
 if(beak?.stage==='wind'||bird&&s.shots?.some(z=>z.owner===bird.id&&!z.ally))
  return '三针借岩挡，冰印要躲';
 if(frost)return '走出冰印，别留在原处';
 if(living.some(e=>e.model==='Fox'))return '爪印要躲，狐扑可弹';
 if(deer&&bird)return islands.Moraine.rule;
 if(deer)return '挑角可弹，俯冲要闪';
 if(bird)return '借岩挡针，脚下冰印要躲';
}
