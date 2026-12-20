import {chargeReady,moves} from '../catalog.js';
import {direction,dist} from '../land.js';
import {canLoadInk,inkLiftTarget,inkResidue} from './ink-borrow.js';
import {squadWitness} from './squad.js';

// Follow the actors, not the wave clock. A wet cut can outlive both waves.
export function washTactic(s){
 const b=s.fight,p=s.p,pair=squadWitness(s);
 if(pair?.draft&&pair.done>=.085)return '轻击横切游墨之间的细线';
 const rush=b.strokes?.find(z=>z.kind==='fold'&&z.power===21&&!z.hit&&!z.cut&&z.t<z.life);
 if(rush)return '墨已合，横移避开旧脚印';
 const kite=s.enemies.find(q=>q.model==='Kite'&&q.hp>0&&(q.gather||0)<.14);
 if(kite?.paperGrounded>b.timer)return '纸鸢落地，贴近追击';
 const wet=inkResidue(s);
 if(wet?.kind==='wet'){
   const recovery=Math.max(p.stun||0,p.lag||0,p.swing?p.swing.duration-p.swing.t:0);
   const lead=recovery+Math.max(0,chargeReady-(p.charge||0))+moves.quake.beats[0]+2/120;
   if(wet.ends-b.timer>lead&&!p.dodge&&p.swing?.key!=='quake'){
     const bird=inkLiftTarget(s,wet);
     if(bird&&canLoadInk(s,direction(wet,bird),moves.quake))
       return p.charge>=chargeReady?'朝纸鸢松开重击':'在湿墨上朝纸鸢蓄满重击';
     if(bird&&wet.ends-b.timer>lead+dist(p,wet)/5)return '靠近湿墨，面向纸鸢';
     if(!kite&&!b.inkSet?.arrivals)return '湿墨留给下一阵的纸鸢';
   }
 }
 if(kite)return '绕到折翼一侧';
 return b.inkSet?.arrivals?'贴近剩下的游墨':'看墨尾，横切细线';
}

// A split line leaves the fixed attack footprint visible under the moving actor.
export function washFoot(d,s,pair,project){
 const foot=s.fight.squad?.foot;
 if(!foot||!pair.draft)return;
 const from=pair.target,span=Math.hypot(foot.x-from.x,foot.y-from.y);
 if(span<.32)return;
 const [ax,ay]=project(from,.061),[x,y]=project(foot,.06);
 for(let i=1;i<=4;i++){
   const r=i/5,t=r-.075;
   d.segment(ax+(x-ax)*t,ay+(y-ay)*t,ax+(x-ax)*r,ay+(y-ay)*r,'#f7b275c4',1.7);
 }
 for(const sign of [1,-1]){
   const a=Math.atan2(y-ay,x-ax)+sign*Math.PI/2;
   d.arc(x,y,10.5,a-.56,a+.56,'#291f1c',4);
   d.arc(x,y,10.5,a-.56,a+.56,'#ffbf82',2.1);
 }
}
