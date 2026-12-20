// The dark lip keeps the real ice split legible across a bright threshold
// and on the open grey ice. Mark time and hit tests are simulation-owned.
import {TAU,cos,sin,clamp} from '../land.js';
import {wolfRoom,isWolfMark,waitingPrint} from './wolf-cairn-read.js';
export {wolfRoom};

// A still player can leave four separate prints in the exact same place.
// Show the next one on top with short punches for the ones still to come.
export function wolfRanks(layers){
 const active=layers.filter(waitingPrint).sort((a,b)=>(a.wind-a.t)-(b.wind-b.t));
 const ranks=new Map();
 for(const z of active){
  const previous=z.kind==='paw'&&active.find(p=>p!==z&&p.kind==='paw'&&
    ranks.has(p)&&!ranks.get(p).hidden&&p.x===z.x&&p.y===z.y&&p.r===z.r);
  if(previous)ranks.get(previous).more++;
  ranks.set(z,{hidden:!!previous,more:0,behind:active.some(q=>q.kind===z.kind&&q.wind-q.t<z.wind-z.t-.021)});
 }
 return ranks;
}

export function drawWolfTrail(d,z,at,ready,urgent,pad=0,rank){
 if(!isWolfMark(z))return false;
 if(z.cut||z.hit||z.t>=z.life||rank?.hidden)return true;
 const outline='#12232d',white=ready?'#fff2c4':urgent?'#ffb377':rank?.behind?'#aecee1':'#ffe1ad';
 const bruised=ready?'#e9a262':rank?.behind?'#627c8b':'#c39164';
 const line=(pts,tone,width)=>d.shape(pts,null,tone,width,false);
 const r=z.r+pad;
 const progress=clamp((z.t||0)/z.wind);
 function print(x,y,r){
  const shape=points=>points.map(([u,v])=>at(x+u*r,y+v*r));
  const pad=shape([[-.36,.27],[-.34,-.02],[-.20,-.29],[.06,-.34],[.28,-.23],[.39,.05],[.31,.27],[.06,.37],[-.21,.34]]);
  d.shape(pad,bruised,outline,1.48);
  line(pad.slice(1,6),white,1.31);
  for(const [u,v,dx,g] of [[-.41,-.31,.174,.13],[-.15,-.53,.16,.16],[.18,-.52,.154,.15],[.41,-.32,.159,.135]]){
   const toe=shape([[u-dx,v],[u-dx*.64,v-g],[u+dx*.53,v-g],[u+dx,v],[u+dx*.57,v+g],[u-dx*.56,v+g]]);
   d.shape(toe,bruised,outline,1.36);
  }
 }
 if(z.kind==='paw'){
  const arc=Array.from({length:36},(_,i)=>at(r*cos(i*TAU/36),r*sin(i*TAU/36)));
  d.shape(arc,ready?'#b34a385d':'#23394932',outline,4.6);
  d.shape(arc,null,white,ready?2.61:rank?.behind?1.36:1.86);
  print(0,0,Math.min(.86,z.r*.58));
  if(rank){
   const notch=(a,d)=>at(d*cos(a),d*sin(a));
   if(!ready&&progress>.017){
    const cut=Array.from({length:25},(_,i)=>notch(TAU*(.25+progress*i/24),r-.124));
    line(cut,outline,3.8);line(cut,white,1.86);
   }
   for(let i=0;i<rank.more;i++){
    const a=TAU*.25+(i-(rank.more-1)*.5)*.287;
    d.shape([notch(a-.094,r-.247),notch(a+.094,r-.247),notch(a,r-.514)],'#d9f3ff',outline,1.5);
   }
  }
  // The solid rim identifies the danger boundary. The three inset cuts
  // appear only when the already-existing impact approaches, even muted.
  if(urgent||ready)for(let i=0;i<3;i++){
   const a=TAU*(i+.75)/3,h=r-.29;
   line([at(h*cos(a),h*sin(a)),at(r*cos(a),r*sin(a))],white,2.1);
  }
  return true;
 }
 const t=z.reach,lo=pad?-pad:0,hi=t+pad,rails=[[lo,-r],[hi,-r],[hi,r],[lo,r]].map(([u,v])=>at(u,v));
 d.shape(rails,ready?'#bd554457':'#23384e32',outline,4.4);
 d.shape(rails,null,white,ready?2.55:rank?.behind?1.37:1.81);
 // The two shoulders meet at the moment of impact. A jagged split
 // across the whole plate distinguishes the short live interval.
 if(rank){
  const split=Array.from({length:27},(_,i)=>at(t*i/26,r*(.21*sin(i*31.08)+.154*sin(i*2.06))));
  line(split,outline,3.47);
  if(ready)line(split,white,2.27);
  else for(const sign of [-1,1]){
   const x=t*.5*(1+sign*(1-progress));
   line([at(x-.29*sign,-r*.57),at(x,0),at(x-.29*sign,r*.57)],white,1.89);
  }
 }
 for(const [u,v] of [[.16,-.31],[.257,.31],[.743,-.31],[.84,.31]])print(t*u,r*v,.521);
 return true;
}
