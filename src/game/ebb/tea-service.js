import {keepsake,islands,finished,keyhole} from './delta.js';
import {steamCadence,steamRadius,secondLeafDelay} from './tea-steam.js';
import {hint,voice} from '../contact.js';
import {serveRunnel} from './simmer-service.js';

// A player's basket is for this walk only. It is never a key, an entry
// in the save ledger, a combat effect or an extra source of workshop loot.
const baskets=new WeakMap();
const cue={
 pick:'鲜叶怕捂。西南坡下有一排晒青匾。',
 north:'沿竹匾往北走到另一头，把鲜叶摊薄。',
 south:'沿竹匾往南走到另一头，把鲜叶摊薄。',
 dry:'新叶留在匾上。带一撮昨夜焙好的茶，去百汤井东灶。',
 brew:'试茶不烫脚。先踏东叶，等西边的候叶浮起。',
 four:'四合水，候叶早现。先踏东叶，再转向西。',
 both:'两阵汽都避开了。茶香正好。',
 enter:'两阵汽都避开了。场心可叩门。',
 missedEast:'头阵先踏东叶。灶边可再试。',
 missedWest:'后阵移到西边的候叶。灶边可再试。',
};
const notes=new Set(Object.values(cue));
// Older checkpoint formats restore the active toast. It must not ask
// someone to carry a basket that belongs only to the previous walk.
export function clearTeaNote(s){
 if(s.toast&&notes.has(s.toast.msg))s.toast=null;
}
export const teaBud={x:401.18,y:98.78};
export const dryingTray={x:371.89,y:119.88};
export const wellStove={x:387.724,y:146.099};
const {hypot,min,max}=Math;
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const free=s=>s.run&&!s.panel&&!s.fight&&!s.cut&&!s.countdown&&!s.death&&!!s.tide?.arc;
export function teaBasket(s){return baskets.get(s);}
export function teaSignal(s){
 if((s.id!=='TeaBarges'&&s.id!=='Wither'&&s.id!=='Simmer')||!free(s))return;
 const b=baskets.get(s);
 const offer=(pos,r,name,action)=>distance(s.p,pos)<r?{id:'teaWork',name,action,pos}:undefined;
 if(!b&&s.id==='TeaBarges')return offer(teaBud,2.17,'春梢','摘一芽两叶');
 if(b?.fresh&&s.id==='Wither')return offer(dryingTray,2.54,'晒青匾','摊下鲜叶');
 if(b?.cured&&s.id==='Simmer'&&!b.steep)return offer(wellStove,2.69,'井边东灶',b.brews?'再试踏叶':'冲茶试踏叶');
}
const first={x:390.38,y:140.6};
const second={x:first.x-steamCadence.stride*Math.cos(.1163),y:first.y-steamCadence.stride*Math.sin(.1163)};
function reply(s,msg,voiceName,p,duration=4){
 voice(s,voiceName,.412,1,p);
 hint(s,msg,duration);
}
export function handleTea(s){
 const q=teaSignal(s);
 if(!q)return;
 const b=baskets.get(s);
 if(!b){
  baskets.set(s,{fresh:true,spread:0,brews:0});
  reply(s,cue.pick,'plume',teaBud);
 }else if(b.fresh){
  b.fresh=false;b.start=s.p.y;b.dir=s.p.y<dryingTray.y?1:-1;
  reply(s,b.dir>0?cue.south:cue.north,'plume',dryingTray);
 }else{
  const gift=keepsake(s,islands.Simmer.book);
  const r=steamRadius(gift);
  b.steep={since:s.now,leaves:[{...first,r,show:0,wind:steamCadence.first},
   {...second,r,show:secondLeafDelay(gift),wind:steamCadence.second}]};
  b.brews++;
  reply(s,gift?cue.four:cue.brew,'crock',wellStove,3.4);
 }
}

export function tendTea(s,prev){
 const b=baskets.get(s);
 serveRunnel(s,prev,b?.steep);
 if(!b)return;
 if(s.fight||s.death||s.cut)clearTeaNote(s);
 if(!b.cured&&!b.fresh&&s.id==='Wither'&&free(s)){
  // One sweep along either long edge. Walking away, pausing or waiting
  // in place does not dry a picked leaf, nor consume an input.
  const p=s.p,run=b.dir*(p.y-b.start);
  if(Math.abs(p.x-dryingTray.x)>2.32||Math.abs(p.y-dryingTray.y)>3.61)return;
  const span=1.247+Math.abs(b.start-dryingTray.y);
  const step=prev&&prev.id===s.id?max(0,b.dir*(p.y-prev.y)):0;
  b.spread=max(b.spread,min(1,run/span,b.spread+min(.47,step)/span));
  if(b.spread>=1){
   b.cured=true;
   reply(s,cue.dry,'peg',dryingTray,4.7);
  }
 }
 const pot=b.steep;
 if(!pot)return;
 if(s.id!=='Simmer'||s.fight||s.cut||s.countdown||s.death||distance(s.p,wellStove)>12.4){
  b.steep=null;clearTeaNote(s);return;
 }
 if(!free(s))return;
 const elapsed=s.now-pot.since;
 for(const leaf of pot.leaves){
  if(leaf.stepped!=null||elapsed<leaf.wind)continue;
  leaf.stepped=distance(s.p,leaf)<=leaf.r;
  voice(s,leaf.stepped?'peg':'crock',.429,leaf.stepped?1.27:.71,leaf);
 }
 const [east,west]=pot.leaves;
 if(west.stepped!=null){
  b.steep=null;
  const finish=finished(s,'Simmer')||keyhole(s,'Simmer')?cue.both:cue.enter;
  hint(s,east.stepped&&west.stepped?finish:!east.stepped?cue.missedEast:cue.missedWest,3.84);
 }
}
