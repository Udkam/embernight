import {areas,ahead,clear,direction,dist,lineFree,PI} from '../land.js';

export const prismRoom='Manyfaces',prismKind='prismRebound',prismWidth=.62,prismHold=.316;
export const prismSeats=()=>areas[prismRoom].walls.filter(q=>q.type==='obelisk');
const unit=(q,p)=>{const d=dist(q,p)||1;return {x:(q.x-p.x)/d,y:(q.y-p.y)/d};};
export function prismPlan(s,e,p){
 if(s.id!==prismRoom||dist(e,p)<4.57)return null;
 const best=[];
 for(const [seat,q] of prismSeats().entries()){
  if(dist(e,q)<2.31||dist(p,q)<2.61)continue;
  const a=unit(e,q),b=unit(p,q),spread=a.x*b.x+a.y*b.y;
  if(spread<-.42)continue; // A real front-silvered facet cannot reflect from its back.
  const normal=Math.atan2(a.y+b.y,a.x+b.x),m=ahead(q,normal,q.r+.192);
  if(!lineFree(prismRoom,e,m,.095)||!lineFree(prismRoom,m,p,.105))continue;
  const n1=unit(e,m),n2=unit(p,m),face=Math.atan2(n1.y+n2.y,n1.x+n2.x);
  const aim=direction(m,p),span=dist(m,p);
  if(span<2.89||span>12.65)continue;
  const clearEnd=u=>[-1,0,1].every(k=>clear(ahead(ahead(m,aim,u),aim+PI*.5,k*prismWidth),.08,prismRoom));
  let end=span+.113;
  for(let i=1;i<=5;i++){
   const u=span+.443*i;
   if(!clearEnd(u))break;
   end=u;
  }
  if(end<3.06||!clearEnd(span)||[.48,.84,1.23,1.76,2.37,3.08,4.11,6.1,8.2,10.3,12.42].some(x=>x<span&&!clearEnd(x)))continue;
  const sides=[-1,1].filter(k=>[.49,.99,1.46,1.99,2.53].every(u=>clear(ahead(p,aim+k*PI*.5,u),.41,prismRoom)));
  if(!sides.length)continue;
  best.push({...m,span:end,seat,normal:face,a:aim,from:{x:e.x,y:e.y},score:Math.abs(span-6.31)+.41*dist(e,m)+.12*seat});
 }
 best.sort((a,b)=>a.score-b.score);
 return best[0]||null;
}
export const pendingPrism=s=>(s.fight?.strokes||[]).some(z=>!z.cut&&z.kind!=='prismRebound'&&z.power&&z.t<z.life&&z.wind-z.t<1.92);
export function validPrism(z){
 const q=prismSeats()[z.prismSeat];
 return !!q&&z.kind===prismKind&&z.shape==='lane'&&z.verbStep===1&&z.r===prismWidth&&z.power===14&&
   Number.isFinite(z.x)&&Number.isFinite(z.y)&&Number.isFinite(z.a)&&Number.isFinite(z.prismFace)&&
   Number.isFinite(z.sourceX)&&Number.isFinite(z.sourceY)&&z.reach>=3.06&&z.reach<=14.9&&Math.abs(dist(q,z)-q.r-.192)<.014;
}