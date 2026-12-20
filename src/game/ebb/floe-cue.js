import {dist,nearestSafe} from '../land.js';
import {islands} from './delta.js';

export const lakeFight=s=>s.id==='Float'&&
 (s.fight?.key===islands.Float.key||s.fight?.key==='encoreFloat');
export const oldFloeTip=s=>lakeFight(s)&&
 (s.toast?.msg===islands.Float.rule||s.toast?.msg==='狐影会扑向旧脚印，逆着它走');

export function floeField(s,z){
 if(!lakeFight(s)||z.shape!=='disc'||z.kind!=='paw'&&z.kind!=='frost')return;
 const owner=s.enemies.find(e=>e.id===z.owner);
 if(!owner?.hp||z.hit||z.cut||z.t>=z.life)return 'spent';
 if(owner.model===(z.kind==='paw'?'Fox':'Otter'))return z.kind;
}

// A reappearance is a move, never a third strike. The first launch
// does not yet have five old positions. Neither does every missed lunge
// travel far enough to put the fox back at a different footprint.
export function foxReturn(s,e){
 const a=e.attack;
 if(!lakeFight(s)||e.model!=='Fox'||!e.hp||!e.snap||e.next||e.stun||e.stagger||e.gather>0||
    a&&(a.id!=='foxStep'||a.stage!=='recover'))return;
 const q=nearestSafe(s.id,e.snap,e.r+.154);
 if(dist(q,e)>2.774)return q;
}

export function floeCue(s){
 if(!lakeFight(s))return;
 const living=s.enemies.filter(e=>e.hp>0);
 if(!living.length)return;
 const active=id=>living.find(e=>e.attack?.id===id&&!e.attack.contact&&e.attack.stage!=='recover');
 const marks=s.fight.strokes||[];
 const paws=marks.filter(z=>z.kind==='paw'&&floeField(s,z)==='paw');
 // Getting a perfect guard on a body can leave the other print intact.
 // Give the non-guardable sweep and the two old prints first refusal.
 if(active('foxFeint'))return '双尾卷红，闪到狐身后';
 const rush=active('foxStep');
 if(paws.length&&rush)return paws.length>1?islands.Float.rule:'还有一道爪印，狐扑可弹';
 if(paws.length)return '旧脚印还会裂开，别折返';
 if(rush)return '横让狐扑，也能迎面弹反';
 if(active('slideOtter'))return '横让滑扑，别踩起跳处';
 if(active('biteOtter'))return '水獭抬爪，绕侧或弹反';
 if(marks.some(z=>z.kind==='frost'&&dist(s.p,z)<z.r+1.65&&floeField(s,z)==='frost'))return '绕开水獭留下的霜痕';
 if(living.some(e=>foxReturn(s,e)))return '看准旧脚印，等狐狸折回';
 if(living.some(e=>e.model==='Fox'))return islands.Float.rule;
 return '水獭滑来，留意身后冰爪';
}
