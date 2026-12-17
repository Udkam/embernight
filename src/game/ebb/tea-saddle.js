const {max,min,sin,cos,hypot,round}=Math;
export const teaPass='WitherToSnowdrift';
export const teaCrossing={kind:'teaSaddle',rise:[[0,0,0],[2.85,0,.84],[5.52,-.072,1.92],
 [7.78,-.16,2.34],[10.11,-.118,2.46],[12.23,0,1.84],[14.23,0,.84],[17,0,0]]};
const blend=(a,b,t)=>a.map((x,i)=>round(x+t*(b[i]-x)).toString(16).padStart(2,'0')).join('');
const smooth=q=>{q=max(0,min(1,q));return q*q*(3-2*q);};
export function teaPassStone(x,y){
 // Damp slate under the old drying green gradually takes salt frost. No
 // line crosses the route where the map changes name.
 const t=smooth((367.7-x+.45*sin(y*.95))/13.49);
 return blend([119,125,101],[123,145,153],t);
}
export const saddleBanks=id=>id==='Wither'||id==='Snowdrift';
export function saddleRim(o,p){
 const x=o.x+p[0],y=o.y+p[1];
 return o.id==='Wither'?x<367.5&&y>99.16&&y<111.05:o.id==='Snowdrift'&&x>354.8&&y>96.32&&y<105.56;
}
export function saddleShoulder(b,o,profile){
 const P=o.points;
 const at=(i,extra,h,side)=>{
  const a=P[max(0,i-1)],z=P[min(P.length-1,i+1)],p=P[i];
  const dx=z[0]-a[0],dy=z[1]-a[1],d=hypot(dx,dy);
  return [p[0]-dy/d*(p[3]+extra)*side,h,p[1]+dx/d*(p[3]+extra)*side];
 };
 // Retaining rock only at the centre of the narrows. Height and irregular
 // tapered profile vary along one geological outcrop, not stacked props.
 const rows=[[1,.06,.40],[2,.83,1.17],[3,1.48,1.72],[5,1.29,1.18],[6,.40,.64]];
 for(let k=1;k<rows.length;k++){
  const [i,h,w]=rows[k-1],[j,H,W]=rows[k];
  const a=at(i,.87,h,1),z=at(j,.87,H,1);
  const middle=[.23,.43,.62,.8];
  if(middle.some(t=>profile(a[0]+(z[0]-a[0])*t,a[2]+(z[2]-a[2])*t).edge>-.09))continue;
  const a0=at(i,.87,-1.61,1),z0=at(j,.87,-1.61,1),aR=at(i,.94+w,h-.25,1),zR=at(j,.94+W,H-.25,1);
  b.facet([a0,z0,z,a],teaPassStone((a[0]+z[0])*.5,a[2]),false,0,.70);
  b.facet([a,z,zR,aR],'979990',true,0,.91);
  b.facet([aR,zR,at(j,.94+W,-1.61,1),at(i,.94+w,-1.61,1)],'545b58',false,0,.82);
  const split=(q,t)=>[q[0]-.008,q[1]*t,q[2]];
  b.facet([split(a,.43),split(z,.51),split(z,.55),split(a,.48)],'414a46',false,0,.88);
 }
}
