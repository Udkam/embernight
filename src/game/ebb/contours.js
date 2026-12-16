// Signed-distance tests and the corresponding ink paths share the same
// parameters. x/y below are in the mark's frame, not screen pixels.
import {wrap,PI,TAU,cos,sin,clamp,dist,direction} from '../land.js';
const {hypot,abs,pow,min,max,atan2}=Math;
export const petals=(z,a)=>z.r*(.152+.848*pow(abs(cos(a*z.lobes*.5)),1.58));
export const whiteGate=z=>[[-z.reach,z.door-z.gap],[z.door+z.gap,z.reach]];
export function extraHit(z,x,y,pad) {
  const r=hypot(x,y),a=atan2(y,x);
  switch(z.shape){
    case 'pleat':return abs(x)<=z.reach+pad&&abs(y)<=z.r+pad&&abs(x-z.door)>=z.gap-pad;
    case 'petal':return r+pad>=z.hole&&r<=petals(z,a)+pad;
    case 'lee':return r<=z.r+pad&&!z.ribs.some(q=>r>q.radius+pad&&abs(wrap(a-q.bearing))<q.gap);
    case 'saucer':return !z.leaves.some(q=>hypot(x-q.u,y-q.v)<=q.r+pad);
  }
  return false;
}
export function readyBonus(z,p){
  if(z.t<z.wind||z.rested||z.hit||!z.measure)return false;
  const a=direction(z,p)-z.a,r=dist(z,p),x=r*cos(a),y=r*sin(a);
  if(z.shape==='pleat')return abs(x-z.door)<z.gap-.187&&abs(y)<z.r;
  if(z.shape==='lee')return r<=z.r&&!extraHit(z,x,y,.109);
  if(z.shape==='saucer')return !extraHit(z,x,y,0);
  return false;
}
export function contours(d,z,at,t,ready,tint,fill,thick){
  const {shape,segment,circle,text,diamond,glow}=d;
  const free='#bdf9cf',edge='#724427',dark='#101e2de6',faint='#eceaae57';
  const polar=(a,r)=>at(cos(a)*r,sin(a)*r);
  const arc=(a,b,r,n=46)=>Array.from({length:n+1},(_,j)=>{
    const x=a+(b-a)*j/n;return polar(x,typeof r==='function'?r(x):r);
  });
  const line=(points,c,w)=>shape(points,null,c,w,false);
  if(z.shape==='pleat'){
    const h=z.r;
    for(const [x,y] of whiteGate(z)){
      const near=x<z.door?y:x;
      const side=x<z.door?1:-1;
      shape([at(x,-h),at(y,-h),at(y,h),at(x,h)],ready?'#d34124a7':'#b63a2528',tint,thick);
      for(let i=0;i<7;i++){
        const A=x+(i+.04)/7*(y-x),B=x+(i+.94)/7*(y-x);
        const u=h*(.04+.916*t);
        shape([at(A,-u),at(B,-u),at((A+B)/2,u)],i%2?'#bd1b3273':'#fdd09c7e','#d9836698',.96);
      }
      segment(...at(near,-h),...at(near,h),dark,4.85);
      segment(...at(near,-h),...at(near,h),free,2.23);
      for(const x0 of [-h,h])shape([at(near,x0),at(near+.418*side,x0-Math.sign(x0)*.57),at(near+.418*side,x0)],free);
    }
    const [x,y]=at(z.door,0);text('投',x,y,16.4,free,'center','serif',660,26,2.46);
    return true;
  }
  if(z.shape==='petal'){
    const n=z.lobes*18;
    const outer=arc(0,TAU,a=>max(z.hole,petals(z,a)),n);
    const inside=arc(TAU,0,z.hole,42);
    shape([...outer,...inside],ready?'#cf406da8':'#c6426b3f',null);
    line(outer,tint,thick);line(inside,z.hole>1?free:edge,2.1);
    for(let i=0;i<z.lobes;i++){
      const a=TAU*i/z.lobes;
      segment(...polar(a,z.hole),...polar(a,t*z.r),'#ffd78bc9',1.814);
      diamond(...polar(a,z.r*.834),5.1,'#582730','#ffd8c8',1.57);
      const j=a+PI/z.lobes;
      for(const r of [.27,.41,.598])circle(...polar(j,z.r*r),1.91,free);
    }
    return true;
  }
  if(z.shape==='lee'){
    // The flood stops on the near face of each rib. Every dashed ray
    // terminates at exactly the same depth as the simulation.
    const n=158;
    for(let i=0;i<n;i++){
      const a=TAU*i/n,A=TAU*(i+1)/n;
      const q=z.ribs.find(v=>abs(wrap((a+A)/2-v.bearing))<v.gap);
      const extent=q?.radius??z.r;
      shape([at(0,0),polar(a,extent),polar(A,extent)],fill);
      if(i%5===0)segment(...polar(a,.818),...polar(a,extent*(.073+.926*t)),faint,2.14);
    }
    for(const {bearing:a,radius:r,gap:g} of z.ribs){
      const lip=arc(a-g,a+g,r,12);
      const rest=arc(a+g,a-g,z.r,21);
      shape([...lip,...rest],'#8af7d426',free,1.61);
      line(lip,dark,9.28);line(lip,'#dabb8e',6.739);line(lip,'#fff1cf',2.573);
      for(const v of [a-g,a+g])diamond(...polar(v,r),4.811,edge,free,1.627);
      text('背浪',...polar(a,r+1.375),15.072,free,'center','serif',667,57,2.881);
    }
    return true;
  }
  if(z.shape==='saucer'){
    for(const {u,v,r,index} of z.leaves){
      const oval=(t,k=1)=>at(u+cos(t)*r*k,v+sin(t)*r*k);
      const fan=k=>Array.from({length:41},(_,i)=>oval(i*TAU/40,k));
      const [x,y]=at(u,v);
      shape(fan(1),'#1e745ca2',free,3.482);
      for(let j=0;j<7;j++)segment(x,y,...oval(TAU*j/7+.06,.911),'#9dce857b',1.581);
      line(fan(.742+.23*t),'#e3ebb2',1.835);
      glow(x,y,33,'#ffd67672');
      text(index===2?'候叶':'浮叶',x,y,16.766,free,'center','serif',681,61,2.751);
    }
    if(!ready){
      for(const x of [-.69,0,.69])segment(...at(x-1.21,0),...at(x+1.21,0),tint,1.288);
    }
    return true;
  }
  return false;
}
