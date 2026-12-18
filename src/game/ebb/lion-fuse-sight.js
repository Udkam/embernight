import {TAU,clear,dist} from '../land.js';
import {keepsake} from './delta.js';
import {lionFuseBeat} from './lion-watch.js';

const paperCut=[[-10,-9],[9,-9],[13,-4],[12,9],[-12,9],[-13,4]];
const proofPad=.56;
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
export function paintSnippedFuses(d,s,layers,project,w,h){
 for(const p of snippedFuses(s,layers)){
   const [x,y]=project(p);
   if(x<20||x>w-20||y<20||y>h-20)continue;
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
export function paintLionFuse(d,z,project,edge,progress,live,reduced){
 const {shape,segment,text,circle}=d;
 const state=lionFuseBeat(z),wick=state==='wick';
 const [x,y]=project(z), ink=live?'#fff3ba':wick?'#ffe7aa':'#ffd6bb';
 shape(edge,null,wick?'#291f26':'#36242f',live?4.71:wick?4.15:3.16);
 const length=edge.length-1;
 if(live||wick)shape(edge,live?'#eb693453':'#e8814b22',ink,live?2.73:2.25);
 else{
  for(let i=0;i<length;i+=5){
   shape(edge.slice(i,Math.min(i+4,edge.length)),null,ink,1.65,false);
  }
 }
 const at=(x0,y0)=>[x+x0,y+y0];
 shape(paperCut.map(([u,v])=>at(u,v)),live?'#e85023':'#933e2e','#251f27',1.75);
 segment(...at(-8,4),...at(8,4),'#dec7a7',1.37);
 segment(...at(6,-8),...at(6,-14),wick?'#fff8c8':'#c8aa78',2.1);
 text(String(z.beat),x-1,y-1,15.0,'#fff3d6','center','serif',760,18,1);
 if(wick){
  for(const k of [-1,1]){
   segment(...at(6+k*1.5,-13),...at(6+k*5.2,-17),'#fff3ae',1.73);
   segment(...at(k*13,-4),...at(k*17,-7),'#fff3ae',1.64);
  }
 }
 if(live&&!reduced){
  const age=Math.min(1,(z.t-z.wind)/.27);
  for(let i=0;i<7;i++){
   const a=i*TAU/7+.373+(z.beat%3)*.09;
   const dx=Math.cos(a),dy=Math.sin(a)*.51;
   circle(...at(dx*(9+age*27),dy*(9+age*27)),Math.max(1,3.2-age*2.25),i%2?'#f3b55c':'#ffedde');
  }
 }else if(!live&&!reduced){
  const k=Math.max(0,1-progress)*5;
  segment(...at(6,-13),...at(6,-13-k),'#f1ba72',1.18);
 }
}
