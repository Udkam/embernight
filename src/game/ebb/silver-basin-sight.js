import {areas,ahead,inside,clamp,dist,TAU} from '../land.js';
import {shotBlocked} from '../contact.js';

const pool='Moonpool',outward=.879;
const owner=(s,q)=>s.enemies.find(e=>e.id===q.owner);
const lens=(s,z)=>z.kind==='ray'&&z.shape==='lane'&&owner(s,z)?.model==='Lens';
const moon=(s,z)=>z.kind==='moon'&&z.shape==='ring'&&owner(s,z)?.model==='Lune';

export function basinMark(s,z){
 if(!s.fight||!(s.id===pool&&(moon(s,z)||lens(s,z))||s.id==='Dust'&&moon(s,z)))return;
 if(!owner(s,z).hp||z.cut||z.hit||z.paperSafe||z.t>=z.life)return 'spent';
 return z.kind==='ray'?'glass':'edge';
}

// The halo has a fixed missing sector even while the attacker turns to
// follow the player. Use the stored width, including any acquired widening.
export function basinGap(z,p,a=z.a){
 const band=z.reach+p.r*.226;
 return {outer:z.r+band,inner:z.r-band,start:a+z.gap,span:TAU-2*z.gap};
}

export function paintBasinMark(d,s,z,a,kind,circular,at){
 const left=z.wind-z.t,ready=left<=0;
 const border=ready?'#fff0c3':left<.293?'#ffbc7e':'#ec8057';
 const fine=ready?2.43:left<.293?1.94:1.46;
 const fill=ready?'#b9452b5e':'#81382834';
 const stroke=(v,color=border,size=fine)=>{
  d.shape(v,null,'#221927b8',size+2.17,false);
  d.shape(v,null,color,size,false);
 };
 if(kind==='glass'){
  const pad=s.p.r*.226,w=z.r+pad,end=z.reach+pad;
  const points=[at(-pad,-w),at(end,-w),at(end,w),at(-pad,w)];
  d.shape(points,fill,null);
  stroke(points.concat([points[0]]));
  const u=clamp(z.t/z.wind);
  const start=ready?0:Math.max(.04,z.reach*u);
  if(start<z.reach)d.shape([at(start,0),at(z.reach,0)],null,'#e5946fbd',1.23,false);
  return;
 }
 const {outer,inner,start,span}=basinGap(z,s.p,a);
 const arc=r=>circular(r,start,span,61);
 const ends=[-1,1].map(k=>[inner,outer].map(r=>at(r*Math.cos(z.gap),r*k*Math.sin(z.gap))));
 const outside=arc(outer),inside=arc(inner);
 d.shape([...outside,...inside.slice().reverse()],fill,null);
 stroke(outside);stroke(inside);
 // The burnish grows from the two cut ends until the moment of contact.
 // No marker in the opening and no invitation to block a ground strike.
 for(const [i,p] of ends.entries()){
  stroke(p,'#ffeece',fine+.91);
  const sweep=span*.5*clamp(z.t/z.wind);
  if(sweep>.062)stroke(circular(z.r,i?start:start+span-sweep,sweep,32),
   ready?'#ffb16a':'#ff9765db',ready?2.31:1.46);
 }
}

// A cast into the wall, a reflected cast and an outbound blade already
// aimed into the player cannot promise a reversal farther down the line.
export function silverTurn(s,q){
 if((s.id!==pool&&s.id!=='Dust')||!s.fight||q.ally||q.dead||!q.back||q.turned||q.t>=outward||
    q.life<=outward||owner(s,q)?.model!=='Lune')return;
 const remaining=outward-q.t;
 const place=areas[s.id],reach=q.speed*remaining;
 if(reach>4.91)return;
 const point=ahead(q,q.a,reach);
 if(!inside(place,point,-.06)||shotBlocked(place,q,point))return;
 const dx=s.p.x-q.x,dy=s.p.y-q.y,c=Math.cos(q.a),d=Math.sin(q.a);
 const near=ahead(q,q.a,clamp(dx*c+dy*d,0,reach));
 if(dist(s.p,near)<s.p.r+q.r)return;
 return {point,remaining,reach};
}

// These short reflections are on the floor. The airborne gold edge and
// the pair of tail fibres on a returning blade remain in the 3D effect.
export function paintSilverTurns(d,s,project){
 for(const q of s.shots){
  const turn=silverTurn(s,q);if(!turn)continue;
  const {point,remaining,reach}=turn;
  const at=(u,v)=>project(ahead(ahead(point,q.a,u),q.a+Math.PI*.5,v),.076);
  const warmth=clamp(1-remaining/.53);
  const radius=q.r+.19;
  const edge=[];
  for(let i=0;i<=18;i++){
   const t=i/9-1;
   edge.push(at(-radius*.62*t*t,radius*t));
  }
  d.shape(edge,null,'#191722c3',4.15,false);
  d.shape(edge,null,warmth>.64?'#cfefed':'#85b9c3',1.26+.96*warmth,false);
  if(reach>.61)for(const k of [-1,1]){
   const path=[at(-radius*.62,radius*k),at(-Math.min(1.12,reach*.79),radius*k*.611)];
   d.shape(path,null,'#9cd7e6b3',1.12,false);
  }
 }
}
