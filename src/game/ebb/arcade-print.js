import {clamp} from '../land.js';

// The paper is stamped once. The airborne spread keeps following the hero
// until attack.locked. A living caster can lose its windup while the stamp
// is still live, so never infer a floor direction from the current actor.
export function arcadePrint(s,z){
 if((s.id!=='Arcade'&&s.id!=='Dust')||z.shape!=='lane'||(z.kind!=='ray'&&z.kind!=='stardust'))return;
 const owner=s.enemies.find(e=>e.id===z.owner);
 if(s.id==='Dust'&&owner?.model==='Prism')return;
 if(z.kind==='ray'&&owner?.model!=='Lens'&&owner?.model!=='Prism')return;
 if(z.kind==='stardust'&&owner?.model!=='Comet')return;
 if(!owner.hp||z.hit||z.paperSafe||z.cut||z.t>=z.life)return 'spent';
 if(owner.model==='Comet')return 'tail';
 if(owner.model==='Lens')return 'glass';
 return earlyStamp(s,z)?'one':'two';
}

export function earlyStamp(s,z){
 // On restore the current assist setting may differ from the one that
 // made the stamp. Even the slowest first strike is earlier than the
 // fastest second, so the original clock alone identifies a surviving arm.
 const other=s.fight?.strokes?.find(q=>q!==z&&q.owner===z.owner&&q.kind==='ray'&&
  q.shape==='lane'&&Math.abs(q.t-z.t)<.016);
 return other?z.wind<other.wind:z.wind<(1.062*1.17+1.29)*.5;
}

export function nextArcadePrint(s,layers){
 let first,soon=Infinity;
 for(const z of layers){
  const wait=z.wind-z.t;
  if(wait<=0||wait>=soon||z.t<z.veiled)continue;
  const key=arcadePrint(s,z);
  if(!key||key==='spent')continue;
  first=z;soon=wait;
 }
 return first;
}

export function paintArcadePrint({shape,segment},key,z,at,pad,lead,p){
 const left=z.wind-z.t,live=left<=0,now=left<.358;
 // touched() includes a contact allowance at both ends, not just across
 // the line. The ink lies underneath both spools, even when a shot stops.
 const half=z.r+pad,lo=-pad,hi=z.reach+pad;
 const box=[at(lo,-half),at(hi,-half),at(hi,half),at(lo,half)];
 const paper=live?'#ffe4c7':lead?(now?'#ffb086':'#ff916a'):now?'#f7886c':'#ce7661';
 const line=(u,v,x,y,c,w)=>segment(...at(u,v),...at(x,y),c,w);
 shape(box,live?'#b939285d':lead?(now?'#aa362b42':'#982b2529'):'#24151c20',null);
 for(const k of [-1,1]){
  const v=k*half;
  line(lo,v,hi,v,'#261720ba',live?4.4:lead?4.1:3.01);
  line(lo,v,hi,v,paper,live?2.16:lead?(now?2.28:1.78):1.12);
 }
 for(const x of [lo,hi])line(x,-half,x,half,paper,live||lead?1.93:1.07);
 if(live){
  // The comet can leave the old impression almost a second before it
  // expires. Leave its torn stem, the red wash and both edges on the floor.
  if(key==='tail'){
   line(lo,.113,hi,-.091,'#ffb985b8',1.74);
   line(lo,.183,hi*.672,.095,'#f7977f9d',1.33);
  }else line(lo,0,hi,0,'#ff936db8',1.67);
 }else if(lead){
  // Two shallow cuts at the nearest part of the lip close just before
  // contact. Only the next actual strike gets these. Even without motion
  // or colour it can be read inside the narrowest camera crop.
  const foot=clamp((p.x-z.x)*Math.cos(z.a)+(p.y-z.y)*Math.sin(z.a),1.69,hi-.96);
  for(const k of [-1,1]){
   const v=k*half;
   for(const [dx,beat] of [[-.319,.421],[.319,.166]]){
    const x=foot+dx;
    line(x-.254,v*.819,x+.254,v*.819,'#321d21',4.89);
    line(x-.248,v*.819,x+.248,v*.819,left<beat?'#fff3c5':'#cc694c',left<beat?3.58:1.62);
   }
  }
 }
}
