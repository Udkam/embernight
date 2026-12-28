import {voice} from '../contact.js';
import {scrollAt} from './spring-scroll-terrain.js';

// Logical metres in the first channel, off the straight path to the painter.
const shoal={x:2.48,z:5.16,r:1};
const waiting={phase:'idle',at:-100,hit:-100,close:-100,caught:-100,miss:-100,until:-100,a:0};
const distance=(x,z)=>Math.hypot(x-shoal.x,z-shoal.z);

// Only the live visit owns this beat. A render, a map preview or an input
// waiting in the combat queue must never start or finish it.
export function walkFish(s,state,live,x,z){
  const {p,now}=s,f=live.fish;
  if(!f){
    const dash=p.dodge;
    if(!dash||distance(x,z)>shoal.r)return;
    // dodge.walked includes movement rejected by the terrain.
    if(Math.hypot(p.x-dash.start.x,p.y-dash.start.y)<.45||scrollAt(state,x,z).water<.47)return;
    live.fish={...waiting,phase:'leap',at:now,hit:now+.48,close:now+.84,a:dash.a,cd:p.guardCD};
    voice(s,'keel',.36,1.24);
    return;
  }
  if(f.phase==='follow'||f.phase==='miss'){
    if(now>=f.until)delete live.fish;
    return;
  }
  // A brace accepted by swordsman starts its cooldown. Holding guard,
  // casting a veil or buffering a rejected action cannot produce this edge.
  const brace=p.guard>0&&p.guardCD>f.cd;
  f.cd=p.guardCD;
  if(now>f.close||brace&&now<f.hit){
    f.phase='miss';f.miss=now;f.until=now+1.2;
    f.spill={x,z,a:p.a};
    voice(s,'keel',.21,.83);
  }else if(brace){
    f.phase='follow';f.caught=now;f.until=now+4.5;
    voice(s,'plume',.42,1.32);
    voice(s,'keel',.4,1.08,p,.24);
  }else if(f.phase==='leap'&&now>=f.hit){
    f.phase='catch';
    voice(s,'plume',.3,1.13);
  }
}

export function fishFrame(s,live,x,z){
  if(s.fight||s.cut||s.death||live.from)return null;
  const f=live.fish||waiting;
  if(f.phase==='idle'&&distance(x,z)>12)return null;
  return {...shoal,phase:f.phase,t:s.now,at:f.at,hit:f.hit,close:f.close,
    caught:f.caught,miss:f.miss,until:f.until,a:f.a,spill:f.spill};
}
