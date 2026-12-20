import {stain,interp} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';

// The two ramps meet on a diagonal. At the pointed end of the flooded
// seat a long, thin interval can span both slopes. Cut at the exact
// grade changes, including the diagonal, instead of sampling a grid.
const west=(x,y)=>(365.96-x)*.299;
const north=(x,y)=>(-15.52-y)*.229;
const low=-.817;
export const wickDepth=(y,x)=>Math.min(0,Math.max(low,west(x,y),north(x,y)));
const limits=[west,north,(x,y)=>west(x,y)-low,(x,y)=>north(x,y)-low,
 (x,y)=>west(x,y)-north(x,y)];

function divide(loop,level){
 const signs=loop.map(p=>level(...p));
 if(Math.min(...signs)>-1e-7||Math.max(...signs)<1e-7)return [loop];
 const a=[],b=[];
 for(let i=0;i<loop.length;i++){
  const j=(i+1)%loop.length,m=signs[i],n=signs[j];
  if(m>=-1e-7)a.push(loop[i]);
  if(m<=1e-7)b.push(loop[i]);
  if(m*n>=0||Math.min(Math.abs(m),Math.abs(n))<1e-7)continue;
  const point=interp(loop[i],loop[j],m/(m-n));
  a.push(point);b.push(point);
 }
 return [a,b];
}

export function layFold(b,rows,faceBank,piece,lines,tint,level=.009){
 const height=([x,y])=>piece.slope(y,x)-level;
 const vertex=point=>[point[0],height(point),point[1]];
 const color=stain(tint);
 for(const row of rows){
  let parts=[row];
  for(const cut of lines)parts=parts.flatMap(loop=>divide(loop,cut));
  for(const patch of parts)if(patch.length>2)b.facet(patch.map(vertex),color,true);
 }
 // Match the foot of every exposed fascia to the same plane breaks.
 for(const {a,b:end} of piece.edge){
  const nodes=[0,1];
  for(const cut of lines){
   const k=cut(...a),v=cut(...end);
   if(k*v<0)nodes.push(k/(k-v));
  }
  nodes.sort((x,y)=>x-y);
  for(let j=1;j<nodes.length;j++){
   if(nodes[j]-nodes[j-1]<1e-7)continue;
   const head=interp(a,end,nodes[j-1]),tail=interp(a,end,nodes[j]);
   faceBank(b,head,tail,height(head),height(tail),ebbEstuarySurface,'504338');
  }
 }
}

export function laySeat(b,rows,faceBank){
 layFold(b,rows,faceBank,this,limits,'795b4a');
}
