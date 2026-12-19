// Read the ordinary encounter clocks without introducing tutorial progress.
import {clamp,dist} from '../land.js';
import {pierMeet,pierBell} from './pier-watch-layout.js';
import {counterTarget} from './undertow.js';

export function pierPressure(s,bell=pierBell(s)){
  if(!bell?.hp)return {phase:'rest',draw:0,front:0};
  const q=s.fields.find(x=>x.sourceBell===bell.id&&!x.hit);
  if(!q)return {phase:'draw',draw:clamp(1-bell.charge/1.38),front:0};
  if(q.t<q.delay)return {phase:'hold',draw:clamp(.55+.45*q.t/q.delay),front:0};
  return {phase:'sound',draw:0,front:clamp((q.t-q.delay)*q.speed/5.816)};
}

export function pierTip(s){
  const b=s.fight,p=s.p;
  if(!pierMeet(s)||b?.key!=='pier'||s.countdown||p.stun||b.waiting||p.dodge||p.guard)return null;
  const committed=p.swing?.stiff&&p.swing.t<p.swing.link;
  if(!b.index){
    if(counterTarget(s)&&(!p.swing||p.swing.key==='return'))return 'pierCounter';
    const e=s.enemies.find(x=>x.model==='Moth'&&x.hp);
    const a=e?.attack;
    if(a?.id!=='stoop'||a.contact||p.guardCD||committed||p.parryGlow)return null;
    // The attack's own cue includes travel to the player's current position,
    // assist and slow motion. The end of the wind-up is not the hit frame.
    if(a.cue)return 'pierDeflect';
    return a.stage==='wind'&&!a.chimed&&a.left<.59&&dist(p,e)<8.95?'pierGuard':null;
  }
  const bell=pierBell(s);
  if(!bell?.hp)return null;
  const q=s.fields.find(x=>x.sourceBell===bell.id&&!x.hit);
  if(q){
    if(p.guardCD||committed||p.parryGlow)return null;
    if(q.cue)return 'pierDeflect';
    const contact=q.delay-q.t+Math.max(0,dist(s.p,q)-q.width-s.p.r*.714)/q.speed;
    if(contact>.018&&contact<.57)return 'pierAnswer';
  }
  if(!p.swing&&!p.charge&&!p.lag&&!p.parryGlow&&dist(p,bell)<3.217&&!q&&bell.charge>0.28)return 'pierBell';
  return null;
}
