import {TAU,ahead,clear,dist} from '../land.js';
import {keepsake} from './delta.js';
import {lionFuseBeat} from './lion-watch.js';
import {lionDangerLive} from './lion-rail.js';

const paperCut=[[-10,-9],[9,-9],[13,-4],[12,9],[-12,9],[-13,4]];
const proofPad=.56;
// Hold a paper's bearing as the camera follows a moving fighter. Only
// the visual bearing is cached, never the screen point or the save.
const paperBearings=[new WeakMap(),new WeakMap()];
// The paper is screen-sized; its physical circle is not. A mark laid at
// the hero's feet can otherwise paint a number over the entire face on a
// narrow view. Reserve unblocked papers first so displaced ones cannot
// evict their neighbours. Neither sparks nor a collision edge move.
export function lionFuseLayout(s,layers,project,scale,w,h){
 const fuses=layers.filter(z=>z.kind==='fuse'&&!z.cut&&!z.hit&&z.t<z.life);
 if(!fuses.length)return null;
 const bodies=[s.p,...s.enemies.filter(e=>e.model==='YearLion'&&e.hp>0)].map(q=>{
  const lion=q.model==='YearLion',height=q.z||0;
  const foot=project(q,height+.06),top=project(q,height+(lion?2.4:2.04));
  const head=lion?project(ahead(q,q.a,q.r*.84),height+1.78):top;
  const face=project(q,height+(lion?1.61:1.19)),rise=scale*(lion?.936:.821);
  const width=scale*(lion?1.17:.67);
  return [Math.min(foot[0],head[0],top[0])-width,Math.min(Math.min(top[1],head[1])-scale*.22,face[1]-rise),
    Math.max(foot[0],head[0],top[0])+width,Math.max(Math.max(foot[1],head[1])+scale*.17,face[1]+rise)];
 });
 const covered=(x,y,rx,up,down)=>bodies.some(([l,t,r,b])=>x+rx>l&&x-rx<r&&y+down>t&&y-up<b);
 const placed=new Map(),pending=[],edges=[],bearings=paperBearings[Number(w<h)];
 const clearAt=(x,y)=>{
  if(x<16||x>w-16||y<20||y>h-13||covered(x,y,15,19,11))return false;
  for(const p of placed.values())if(Math.abs(p.x-x)<31&&Math.abs(p.y-y)<31)return false;
  return true;
 };
 for(const z of fuses){
  const [x,y]=project(z),radius=z.r+s.p.r*.226;
  edges.push({z,x,y,rx:Math.abs(project(ahead(z,0,radius))[0]-x),
    ry:Math.abs(project(ahead(z,TAU/4,radius))[1]-y)});
  if(clearAt(x,y)&&(!bearings.has(z)||!covered(x,y,22,26,18))){
   placed.set(z,{x,y});bearings.delete(z);
  }
  else if(x>=0&&x<=w&&y>=0&&y<=h)pending.push({z,x,y});
 }
 for(const {z,x,y} of pending){
  const radius=z.r+s.p.r*.226;
  // A shifted label must still identify its own blast. Avoid the other
  // papers' projected circles, even when their centres are unobstructed.
  const own=(p,margin)=>!edges.some(o=>o.z!==z&&
    Math.hypot((p.x-o.x)/(o.rx+margin),(p.y-o.y)/(o.ry+margin))<1);
  const prior=bearings.get(z);
  let outer=null;
  for(let step=prior?-1:0;step<16;step++){
   const k=step<0?prior.k:(step+12)%16;
   const from=project(ahead(z,TAU*k/16,radius));
   const dx=from[0]-x,dy=from[1]-y,len=Math.hypot(dx,dy);
   if(len<1||covered(...from,1,1,1))continue;
   const point=d=>({x:x+dx*d/len,y:y+dy*d/len,from,k});
   if(!own({x:from[0],y:from[1]},2))continue;
   const inside=point(len-19);
   if((step>=0||!prior.outer)&&len>22&&clearAt(inside.x,inside.y)&&own(inside,15)){
    placed.set(z,inside);break;
   }
   const outside=point(len+19);
   if(!outer&&clearAt(outside.x,outside.y)&&own(outside,15)){
    outer=outside;
    if(step<0)break;
   }
  }
  if(!placed.has(z)&&outer)placed.set(z,outer);
  if(placed.has(z))bearings.set(z,{k:placed.get(z).k,outer:placed.get(z)===outer});
  else if(clearAt(x,y)){placed.set(z,{x,y});bearings.delete(z);}
 }
 return {placed,covered};
}
export function snippedFuses(s,layers){
 if(s.id!=='LongWatch'||!keepsake(s,4))return [];
 // The lion's physical attack is not a floor stroke. Its anticipation
 // and contact take precedence even if the two projected cues look apart.
 if(s.enemies?.some(e=>e.model==='YearLion'&&e.hp>0&&
   (e.attack?.stage==='wind'||e.attack?.stage==='live'||e.phaseTime>0)))return [];
 const live=layers.filter(z=>!z.cut&&z.t<z.life);
 const still=[];
 for(const z of live){
   const p=z.snipped;
   if(z.kind!=='fuse'||z.beat!==4||!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||
      z.t<.072||z.t>.9||!clear(p,.86,s.id)||dist(p,s.p)<s.p.r+.92)continue;
   const same=q=>q.kind==='fuse'&&q.owner===z.owner&&Math.abs(q.t-z.t)<.00001;
   if(!live.some(q=>same(q)&&q.beat===2)||live.some(q=>same(q)&&q.beat===3))continue;
   // For the two known floor shapes use a conservative outer bound. An
   // unfamiliar simultaneous effect wins the visual lane; never guess safe.
   if(live.some(q=>{
     if(q.shape==='disc')return dist(p,q)<=q.r+proofPad;
     if(q.shape==='ring')return dist(p,q)<=q.r+Math.abs(q.reach)+proofPad;
     return true;
   }))continue;
   still.push(p);
 }
 return still;
}
export function paintSnippedFuses(d,s,layers,project,w,h,layout){
 for(const p of snippedFuses(s,layers)){
   const [x,y]=project(p);
   if(x<20||x>w-20||y<20||y>h-20)continue;
   if(layout?.covered(x,y,12,10,10))continue;
   if(layout&&[...layout.placed.values()].some(q=>Math.abs(x-q.x)<30&&Math.abs(y-q.y)<30))continue;
   const at=(u,v)=>project({x:p.x+u*.029,y:p.y+v*.029});
   // The old folded paper, quietly split at the seam: no numbered beat,
   // danger circumference, ember, flash or suggested new safe footing.
   d.shape(paperCut.map(([u,v])=>at(u,v)),'#624742','#251f27',1.5);
   d.segment(...at(-7,4),...at(-1,4),'#b7a493',1.15);
   d.segment(...at(4,4),...at(8,1),'#b7a493',1.15);
 }
}

// Only the firecrackers in the Year Lion's arena use scorched paper and
// a broken perimeter. The true circumference remains visible at every beat.
export function paintLionFuse(d,z,project,edge,progress,live,reduced,layout){
 if(z.cut||z.hit||z.t>=z.life)return;
 const {shape,segment,text,circle}=d;
 const state=lionFuseBeat(z),wick=state==='wick';
 const [cx,cy]=project(z), ink=live?'#fff3ba':wick?'#ffe7aa':'#ffd6bb';
 shape(edge,null,wick?'#291f26':'#36242f',live?4.71:wick?4.15:3.16);
 const length=edge.length-1;
 if(live||wick)shape(edge,live?'#eb693453':'#e8814b22',ink,live?2.73:2.25);
 else{
  for(let i=0;i<length;i+=5){
   shape(edge.slice(i,Math.min(i+4,edge.length)),null,ink,1.65,false);
  }
 }
 const paper=layout?layout.placed.get(z):{x:cx,y:cy};
 if(paper){
  const {x,y,from}=paper,at=(u,v)=>[x+u,y+v];
  if(from)segment(...from,x,y,'#d3af80',1.24);
  shape(paperCut.map(([u,v])=>at(u,v)),live?'#e85023':'#933e2e','#251f27',1.75);
  segment(...at(-8,4),...at(8,4),'#dec7a7',1.37);
  if(!live)segment(...at(6,-8),...at(6,-14),wick?'#fff8c8':'#c8aa78',2.1);
  text(String(z.beat),x-1,y-1,15.0,'#fff3d6','center','serif',760,18,1);
  if(wick){
   for(const k of [-1,1]){
    segment(...at(6+k*1.5,-13),...at(6+k*5.2,-17),'#fff3ae',1.73);
    segment(...at(k*13,-4),...at(k*17,-7),'#fff3ae',1.64);
   }
  }else if(!live&&!reduced){
   const k=Math.max(0,1-progress)*5;
   segment(...at(6,-13),...at(6,-13-k),'#f1ba72',1.18);
  }
 }
 // Only the ignition throws sparks. Keep the full perimeter for a player
 // walking into the remaining .454 s burst, even when the sparks have died.
 if(live&&!reduced&&z.t-z.wind<.18){
  const age=Math.max(0,(z.t-z.wind)/.18);
  for(let i=0;i<7;i++){
   const a=i*TAU/7+.373+(z.beat%3)*.09;
   const dx=Math.cos(a),dy=Math.sin(a)*.51;
   circle(cx+dx*(9+age*12),cy+dy*(9+age*12),3.2-age*2.25,i%2?'#f3b55c':'#ffedde');
  }
 }
}

// The late gong is a stationary band with a real angular opening. The
// player's foot allowance widens the band only along the radius. Keep the
// opening empty: a bright marker there would compete with a later fuse.
export function paintLionGong(d,z,circular,a,pad=0){
 if(z.cut||z.hit||z.t>=z.life)return;
 const live=lionDangerLive(z),close=!live&&z.wind-z.t<=.31;
 const inner=z.r-z.reach-pad,outer=z.r+z.reach+pad;
 const start=a+z.gap,span=TAU-2*z.gap;
 const rim=[...circular(outer,start,span,72),...circular(inner,start,span,72).reverse()];
 d.shape(rim,live?'#bc542952':close?'#a4733827':null,'#1b1822df',live?4.56:3.46);
 d.shape(rim,null,live?'#fff1b9':close?'#ffd292':'#bb9779',live?2.53:close?1.96:1.22);
 // Clasp the two cut ends from the dangerous side. Neither stroke crosses
 // the opening, including when an existing keepsake has widened the gap.
 for(const side of [-1,1]){
   const end=side>0?start:start+span;
   const inset=side*(close||live?.136:.079);
   const tip=circular(z.r,end,inset,1)[0];
   const join=[inner+.085,outer-.085].map(r=>circular(r,end,inset,1)[1]);
   d.shape([join[0],tip,join[1]],null,live?'#ffefa7':'#e7c195',close||live?2.1:1.52,false);
 }
}
