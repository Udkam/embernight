import {chargeReady,moves} from '../catalog.js';
import {frontHalfAngle} from '../contact.js';
import {direction,dist,wrap,ahead,areas,inside,lineDist,pathAround} from '../land.js';
import {crossings,roadAllowed} from './delta.js';
import {inkCover,bracedInk,coverHalfAngle,squadWitness} from './squad.js';
import {fanCue} from './ink-formation.js';
import {inkResidue,inkLiftTarget,canLoadInk} from './ink-borrow.js';

export function stoneGuard(s){
 if(s.id!=='Blotter'||!s.fight)return null;
 const guard=s.enemies.find(e=>e.model==='Inkstone'&&e.hp>0&&e.gather<.14);
 if(!guard)return null;
 // Cover screens a particular line to an ally. The shell itself has a
 // different half-angle, and ordinary armour opens during an attack.
 const screen=s.enemies.some(e=>e.hp>0&&e!==guard&&inkCover(s,s.p,e)===guard);
 const braced=bracedInk(s,guard);
 const shield=guard.armor&&!guard.attack&&!guard.stun&&!guard.stagger;
 if(!screen&&!shield&&!braced)return null;
 return {guard,screen,shield,braced,half:screen?coverHalfAngle:frontHalfAngle};
}
// The room label remains on the near bank until the player steps onto
// the other one. A local letter must not cut the corner across open water.
export function paperReturn(s,g){
 if(!g?.line?.length||g.road||s.id!=='Album'&&s.id!=='Eaves')return g;
 const w=crossings.PaperBackWalk,p=s.p,from=s.id===w.street;
 if(Math.abs(p.floor)>.044)return g;
 // Leave steering room on the last tangent to the pressing table.
 // The generic path trimmer accepts a 4 cm overlap at a goal.
 const margin=.059;
 if(inside(areas[s.id],p,.04)){
   if(s.id!=='Album'||g.signal!=='letter')return g;
   const line=pathAround(s.id,{...p,r:p.r+margin},g.line.at(-1),false);
   return {...g,pos:line[0],line};
 }
 if(g.to===(from?w.end:w.street)||!roadAllowed(s,w))return g;
 const spine=w.points.map(([x,y])=>({x,y}));
 if(!from)spine.reverse();
 const [near,bend,far]=spine,a=lineDist(p,near,bend),b=lineDist(p,bend,far);
 if(Math.min(a,b)>w.width*.5+.001)return g;
 const line=b<a&&dist(p,bend)>.48?[bend,near]:[near];
 const start={...near,r:p.r+margin},destination=g.local?g.line.at(-1):g.line[0];
 line.push(...pathAround(s.id,start,destination,false));
 if(!g.local)line.push(...g.line.slice(1));
 return {...g,pos:line[0],line};
}
export function residualWing(s){
 if(s.id!=='Album'||!s.fight?.inkSet)return null;
 const b=s.fight,p=s.p,m=inkResidue(s);
 if(m?.kind!=='stamp'||b.waiting)return null;
 const ready=inkLiftTarget(s,m);
 if(!ready)return {m};
 // The blade has to touch both the remnant and an airborne sheet. Test
 // the direct aim and the bisector before inviting a charged strike.
 const from=direction(p,m),to=direction(m,ready);
 const available=angle=>inkLiftTarget(s,m,angle)&&canLoadInk(s,angle,moves.quake);
 const angle=[from,to,from+wrap(to-from)*.5].find(available);
 const recovery=Math.max(p.stun||0,p.lag||0,p.swing?p.swing.duration-p.swing.t:0);
 const reserve=recovery+Math.max(0,chargeReady-(p.charge||0))+moves.quake.beats[0]+2/120;
 const left=m.ends-b.timer-reserve;
 if(left<=0||p.swing?.key==='quake'||p.dodge)return {m};
 if(angle==null){
   if(dist(p,m)<left*5)return {m,near:true};
   return {m};
 }
 return {m,bird:inkLiftTarget(s,m,angle),release:p.charge>=chargeReady};
}
export function quayHint(s){
 if(s.id==='Blotter'){
   const pair=squadWitness(s);
   if(pair)return pair.source.model==='Stamp'?'重击朱印童，打断续墨':'重击游墨，打断续墨';
   const shield=stoneGuard(s);
   if(shield?.screen)return '抱砚龟挡在前面，绕侧翼打供墨者';
   if(shield?.braced&&shield.guard.stagger)return '龟甲已续墨，处决仍可穿甲';
   if(shield?.braced)return '龟甲已续墨，绕背避开正面';
   return '';
 }
 if(s.id!=='Album'||!s.fight?.inkSet)return '';
 const fan=fanCue(s);
 if(fan){
   if(fan.locked)return fan.wings.length===1?'窄印已定，移出框外':'双翼印已定，移出框外';
   return fan.wings.length===1?'还剩一翼，等印定再闪':'击晕朱印童，或等印定再闪';
 }
 const b=s.fight;
 const impression=b.strokes?.find(z=>z.fanPrint&&!z.hit&&!z.slipped&&z.t<z.life);
 if(impression)return '印还未退，留在框外';
 const wing=residualWing(s);
 if(wing?.bird)return wing.release?'朝纸鸢松开重击':'朝残印和纸鸢蓄满重击';
 if(wing?.near)return '靠近残印，找准纸鸢';
 const birds=s.enemies.filter(e=>e.hp>0&&e.model==='Kite'&&e.gather<.14);
 if(birds.some(e=>e.paperGrounded>b.timer))return b.inkArt?.imprint?'已拓印，趁纸鸢落地追击':'纸鸢落地，贴近追击';
 if(wing)return birds.length?'把纸鸢引到残印附近':'纸鸢已退，转攻地面';
 return '';
}
export function drawStoneGuard(s,d,project){
 const q=stoneGuard(s);
 if(!q)return;
 const {guard,half,screen,braced}=q,r=guard.r+.358;
 const arc=radius=>Array.from({length:23},(_,i)=>project(ahead(guard,guard.a+half*(i/11-1),radius),.091));
 const rim=arc(r);
 d.shape(rim,null,'#101c28d3',5.51,false);
 d.shape(rim,null,screen?'#ffcd81':braced?'#bbe2cd':'#ddd5bf',2.04,false);
 for(const sign of [-1,1]){
   const angle=guard.a+sign*half;
   d.segment(...project(ahead(guard,angle,r-.15),.096),...project(ahead(guard,angle,r+.093),.096),'#edcb93',2.18);
 }
}
