// Read the ordinary encounter clocks without introducing tutorial progress.
import {clamp,dist} from '../land.js';
import {pierMeet,pierBell} from './pier-watch-layout.js';

export function pierPressure(s,bell=pierBell(s)){
  if(!bell?.hp)return {phase:'rest',draw:0,front:0};
  const q=s.fields.find(x=>x.sourceBell===bell.id&&!x.hit);
  if(!q)return {phase:'draw',draw:clamp(1-bell.charge/1.38),front:0};
  if(q.t<q.delay)return {phase:'hold',draw:clamp(.55+.45*q.t/q.delay),front:0};
  return {phase:'sound',draw:0,front:clamp((q.t-q.delay)*q.speed/5.816)};
}

export function pierTip(s){
  const b=s.fight;
  if(!pierMeet(s)||b?.key!=='pier'||s.countdown||s.p.stun||b.waiting||s.p.parryGlow>0||s.p.swing)return null;
  if(!b.index){
    const e=s.enemies.find(x=>x.model==='Moth'&&x.hp);
    const a=e?.attack;
    return a?.stage==='wind'&&a.id==='stoop'&&a.left<.59&&a.left>.079&&dist(s.p,e)<8.95?'pierGuard':null;
  }
  const bell=pierBell(s);
  if(!bell?.hp)return null;
  const q=s.fields.find(x=>x.sourceBell===bell.id&&!x.hit);
  if(q){
    const contact=q.delay-q.t+Math.max(0,dist(s.p,q)-q.width-s.p.r*.714)/q.speed;
    if(contact>.018&&contact<.57)return 'pierAnswer';
  }
  if(dist(s.p,bell)<3.217&&!q&&bell.charge>0.28)return 'pierBell';
  return null;
}
