import {martenMotion} from './marten-motion.js';
import {scrollState} from './spring-scroll-foot.js';
import {pawNote,removeWalkBeats} from './spring-foley-paws.js';
import {handContact} from './spring-foley-hands.js';
import {castContact,seatContact} from './spring-foley-cast.js';
import {passReflection} from './spring-scroll-pass-audio.js';

const visits=new WeakMap();
const priority=new Set(['perfect','glint','uncross','break','finish','fracture','loss','alarm']);

// Read only the simulation's accepted motion. One conductor owns the
// crossings. Even a silent paint consumes a contact, never a saved visit.
export function actorFoley(mixer,s,events,opts,tell){
  if(!s.spring||!s.p||!s.run||!Number.isFinite(s.now))return;
  const p=s.p,m=martenMotion(p,0,s.now);
  let h=visits.get(mixer);
  if(!h||h.p!==p||h.now>s.now){
    h={p,now:s.now,t:m.t-.01,idle:m.idle,seen:new WeakMap(),paw:-100,run:-100,brake:-100};
    visits.set(mixer,h);
  }
  const stale=s.now-h.now>.14;
  const beat=m.tracked&&removeWalkBeats(events);
  const sheet=scrollState(s);
  const reduced=opts.reduced??mixer.motionPreference?.matches??false;
  const boss=s.fight&&castContact(s,h,reduced);
  const waiting=s.fight?.waiting&&boss?.clip!=='branchRest';
  const blocked=s.cut||s.death||s.ending||s.countdown||waiting||s.tide?.turn||
    s.tide?.relaying||p.hp<=0||s.panel&&(s.panel.type!=='talk'||s.fight);
  const muted=blocked||stale||!mixer.ctx||!mixer.enabled||mixer.muted||
    mixer.ctx.state==='suspended'||!(opts.sound>0);
  // Leave the final voices for cues that have already been accepted.
  const focus=tell||events.some(n=>priority.has(n.clip))||mixer.fx.size+events.length>=29;
  const echo=(sheet||h.reflection)&&passReflection(s,sheet,h,events,muted||focus||reduced);
  const hand=!blocked&&handContact(s,sheet,h,m,events,reduced);
  if(!muted&&!focus){
    if(boss&&mixer.banks?.has(boss.sample==='peg'?'earmarks':'ironwork'))seatContact(events,boss);
    const next=boss||hand||(!s.panel&&pawNote(s,sheet,h,m,beat));
    if(next)events.push(next);
    if(echo&&!boss&&!hand)events.push(echo);
  }
  if(blocked||s.fight||stale)h.run=-100;
  h.idle=m.idle;h.t=m.t;h.now=s.now;
}
