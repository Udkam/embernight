import {primary} from '../layout.js';
import {scrollFish,scrollListening,scrollState,unfolded} from './spring-scroll-space.js';

// Use the existing objective line. Listening, the map and other story
// interactions retain their own labels. No fixed keyboard shortcuts.
export function fishHint(s,opts={},interaction){
 if(!s.spring||s.id!=='Landscape'||s.fight||s.panel||s.cut||s.death)return null;
 const w=scrollFish(s);
 if(!w||scrollListening(s)||interaction&&interaction.id!=='leaveScroll')return null;
 const key=(id,verb)=>opts.touch?verb:primary(id,!!opts.pad)+' '+verb;
 if(w.phase==='idle'){
  const a=scrollState(s),p=unfolded(a,s.p);
  if(Math.hypot(w.x-p.x,w.z-p.z)>4.42||p.z<w.z-2.13)return null;
  return key('dash','闪过青鱼')+'，珠亮时 '+key('guard','格挡');
 }
 if(w.phase==='leap')return '鱼跃起了，等水珠变金';
 if(w.phase==='catch')return key('guard','格挡，接住金珠');
 if(w.phase==='miss')return (w.miss<w.hit?'挡早了':'水珠落了')+'，再闪过鱼群试试';
 if(w.phase==='follow'&&w.t-w.caught<1.84)return '金珠回到水里，青鱼跟上来了';
 return null;
}
