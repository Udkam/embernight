import {PI,clear,copy,direction,dist,lineFree,ahead} from '../land.js';
import {drawStroke,lineAcross} from './strokes.js';
import {ring,voice,word} from '../contact.js';

const beats=Object.freeze([
 ['封轨',.76,.134,19],
 ['第一落',.71,.136,18],
 ['慢一拍',.92,.135,23],
 ['钟舌',1.04,.194,25],
]);
export const newChain=()=>({step:0,anchor:null,ended:null});
export const runningChain=q=>q?.step>0&&q.step<5;
export const chainNote=i=>['锁横轨 · 向侧面离线','第一落有金缺口 · 可弹开','慢一拍 · 离开旧落点','钟舌已定 · 出圈再反击'][i-1]||'';
const safeSide=(s,p,a)=>[a+PI*.5,a-PI*.5].some(d=>{
  const q=ahead(p,d,2.05);return clear(q,.48,s.id)&&lineFree(s.id,p,q,.435);
});
export function stopChain(s,e,u,why){
 const q=u.chain,b=s.fight;
 q.step=5;q.ended=why;
 b.strokes=(b.strokes||[]).filter(z=>!z.clockBeat);
 u.live=null;u.next=b.timer+(why==='withdraw'?.44:1.035);
 if(why!=='withdraw'){
   e.stun=Math.max(e.stun,.89);e.windCD=Math.max(e.windCD,1.02);
   ring(s,e,2.24,'mint',.49);voice(s,'bell',.42,1.27,e);
   word(s,e,why==='parry'?'半声折断':'钟舌已沉','mint',2,.69);
 }
}
export function nextClockBeat(s,e,u){
 const b=s.fight,p=s.p,c=u.chain;
 if(!c||c.step>=5)return false;
 if(!c.step&&(!u.ear?.used||u.cashIn||e.hp<e.maxHp*.18||dist(p,e)>9.4)){stopChain(s,e,u,'withdraw');return false;}
 const beat=c.step+1;
 const [,wind,hold,power]=beats[beat-1];
 const a=direction(e,p);
 if(beat>=3&&dist(p,e)>8.83){stopChain(s,e,u,'withdraw');return true;}
 let z;
 if(beat===1){
   const line=[a,a+PI*.5,a+PI*.25].find(d=>safeSide(s,p,d));
   if(line==null){stopChain(s,e,u,'withdraw');return false;}
   z=lineAcross(s,e,'clockChain',p,line,5.21,.80,wind,hold,power,{clockBeat:beat});
 }else{
   if(beat===2)c.anchor=copy(p);
   const center=beat===4?p:c.anchor;
   z=drawStroke(s,e,'clockChain',center,[0,0,2.15,2.63,3.01][beat],wind,hold,power,
     {clockBeat:beat,...(beat===2?{foilVerb:'brace'}:{})});
 }
 if(!z)return false;
 c.step=beat;
 u.live={name:'chain',i:-1,beat,mark:z.id,p:copy(z),side:null,a:z.a,reply:false,expires:b.timer+z.life+.02};
 u.next=u.live.expires+.30;
 e.a=a;e.attack=null;e.next=null;e.windCD=Math.max(e.windCD,.22);
 // The first rail runs through the feet. Its far end is not the source.
 voice(s,'peg',.32,.78+beat*.106,beat===1?p:z);
 return true;
}
export function resolveClockBeat(s,e,u,z,perfect){
 if(!perfect||z.clockBeat!==2||u.live?.name!=='chain'||u.live.mark!==z.id)return;
 stopChain(s,e,u,'parry');
 z.cut=true;
}
export function validChain(c){
 return c==null||c&&Number.isSafeInteger(c.step)&&c.step>=0&&c.step<=5&&
  (c.anchor==null||Number.isFinite(c.anchor?.x)&&Number.isFinite(c.anchor?.y))&&
  (c.step<5?c.ended===null:['parry','withdraw','recover'].includes(c.ended));
}
