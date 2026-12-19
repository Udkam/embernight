import {crossWays,finished} from './delta.js';
import {fairDoors,lineKnot,cargoSlack} from './festival-yard.js';
import {dist,tideLand} from '../land.js';
import {voice,hint} from '../contact.js';
import {moves} from '../catalog.js';
import {ropeCut,ropeBreak,paintRopeKnot} from './rope-cut.js';

// A single hauling line passes over the freight shutters. Either end can
// release the same latch. Do not call arrive, claim a room or mint a reward.
export function haulEnd(s){
 if(!s.tide?.arc||s.fight||s.death||s.cut||s.panel||fairDoors(s)||
    !s.seen?.Firetrail||!finished(s,'Firetrail'))return null;
 const at=s.p.y>3.55?lineKnot:cargoSlack;
 return dist(s.p,at)<6.34?at:null;
}
export function clearHaul(s,at){
 const p=s.p,n=Math.ceil(dist(p,at)/.19);
 if(Math.abs((p.floor||0)-at.floor)>.22)return false;
 const foot={...p};
 for(let j=1;j<=n;j++){
  const k=j/n,q={x:p.x+(at.x-p.x)*k,y:p.y+(at.y-p.y)*k};
  if(!tideLand.support(q,.12,foot)||Math.abs(q.floor-foot.floor)>.095)return false;
  foot.floor=q.floor;
 }
 return Math.abs(foot.floor-at.floor)<.14;
}
export function cutGoods(s,g,d){
 const at=haulEnd(s);
 if(!at||!ropeCut(s,g,d,at)||!clearHaul(s,at))return false;
 s.tide.arc.freightLoose=true;
 s.p.openRoutes=crossWays(s);
 const f=ropeBreak(s,at,0);f.shutter=true;
 voice(s,'pipe',.36,.79,at,.16);
 hint(s,at===lineKnot?'穿堂开了　·　沿车辙去十二时集':'货门松开了　·　车辙通到逐火巷',2.55);
 return true;
}
// Keep the actual twine nailed to the deck. If it projects behind the
// traveller, let the model hide it and set the hint beside their shoulder.
export function haulCue(s,at,project,width=Infinity){
 const {p}=s;
 const [x,y]=project(at,at.floor+.144),[px,py]=project(p,p.floor);
 const [,cap]=project(p,p.floor+2.42);
 const half=Math.max(18,Math.abs(cap-py)*.39);
 const covered=Math.abs(px-x)<half+21&&y<py+13&&y>cap-7;
 const close=dist(p,at)<=moves.cut.reach+.26&&clearHaul(s,at);
 const ready=close&&ropeCut(s,{key:'cut',beat:0,a:p.a},moves.cut,at);
 const edge=covered?half+11:28;
 const right=px<=x;
 const anchor=covered?px:x;
 const side=anchor-edge<71?1:anchor+edge>width-71?-1:right?1:-1;
 return {covered,close,ready,anchor:anchor+side*edge,side,y:covered?(cap+py)*.5:y-7};
}
export function drawGoodsKnot(d,s,project,width){
 const at=haulEnd(s);
 if(!at)return;
 const cue=haulCue(s,at,project,width);
 if(!cue.covered)paintRopeKnot(d,project,at,0,cue.ready);
 if(!cue.close||s.p.swing)return;
 d.text(cue.ready?'轻击挑绳':'转身对绳',cue.anchor,cue.y,13,
   cue.ready?'#ffefcb':'#c3c3b5',cue.side>0?'left':'right');
}
