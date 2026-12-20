// The score says 'extinguish in reverse'. Use the persisted pledge and
// keepsake as the only authority, including when a wrong pull restarts it.
import {cache,finished,islands} from './delta.js';
import {puzzle,ritePosts,patterns} from './lantern-rite.js';
import {propRoom} from './prop-room-set.js';

export function propLamps(s){
 if(s.id!==propRoom||s.fight||s.death||s.cut||s.countdown||!s.tide?.arc||
    !finished(s,propRoom))return null;
 const k=islands[propRoom].book;
 if(cache(s,k))return null;
 return puzzle(s);
}

export function propShade(s){
 const m=propLamps(s);
 if(m)return m.step;
 return s.tide?.arc&&finished(s,propRoom)&&cache(s,islands[propRoom].book)?3:0;
}
export function propFittings(){
 return ritePosts(propRoom);
}
export function propDark(k,step){
 return patterns[islands[propRoom].book].indexOf(k)<step;
}
export function propLights(s){
 const m=propLamps(s);
 if(!m)return [];
 return m.posts.filter(p=>!propDark(p.k,m.step)).map(p=>({
  x:p.x,y:p.y,z:.197,w:[-1.275,1.08,1.39][p.k],
 }));
}

// The centre recall action projects below the northern lamp. At the
// active lamp put the little caption to one side of the player's feet.
export function namePropLights(d,s,project,L){
 const m=propLamps(s);
 if(!m)return;
 const player=project(s.p,0);
 for(const p of m.posts){
  const [x,y]=project(p,.064),dark=propDark(p.k,m.step);
  const w=dark?74:46,pad=w*.5+4;
  const near=Math.abs(player[0]-x)<pad+17&&player[1]-y<61&&player[1]-y> -34;
  const label=p.name+(dark?' · 灭':''),alpha=dark?'#ddcfb8':p.colour;
  const a=near?(x+pad*2+32<L.w?1:-1):0;
  const py=y+(a?15:p.k===0?-30:24);
  const px=x+a*(pad+23);
  if(x<4||x>L.w-4||py<42||py>L.h-36)continue;
  const safeX=Math.max(pad,Math.min(L.w-pad,px));
  d.shade(safeX,py,w*.68,16,dark?.47:.57);
  d.text(label,safeX,py,dark?14.5:16,alpha,'center','serif',620,w,3.1);
 }
}
