// The two rocks at a ford are the ends of a longer fold in the paper.
// Survey the fold in travelled metres, even while its source leaf is
// outside the rendered nine. The map, shoe, shadow and mesh must all
// find the same slope before and after opening a passage.
const {abs,max,min,sin,cos}=Math;

// Round the intersection of two slopes over k horizontal metres.
function join(a,b,k){
 const d=max(0,k-abs(a-b));
 return min(a,b)-d*d/(4*k);
}

export function upliftField(size,ridgeAt){
 // The crest of a neighbouring leaf can reach across our shared edge.
 // It cannot reach a second neighbour. Cache addresses, never an active
 // pass or mutable terrain. An arbitrarily long trip keeps at most 64.
 const rows=new Array(64),range=size-1;
 function survey(seed,i,j){
  const slot=(i&7)*8+(j&7),item=rows[slot];
  if(item&&item.seed===seed&&item.i===i&&item.j===j)return item.axes;
  const axes=[];
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   const r=ridgeAt(seed,a,b);
   if(!r)continue;
   const end=r.length*.5+r.r;
   axes.push({x:r.x,z:r.z,ux:r.ux,uz:r.uz,end,phase:r.h*.57+a*.2-b*.37});
  }
  rows[slot]={seed,i,j,axes};
  return axes;
 }
 return function ground(seed,x,z,i,j,lake){
  // The invitation, the landing and the narrow writing reach stay flat.
  // The deep basins stay open. Use the unbroken lake contour here,
  // before the bank is notched for the footpath and the little islands.
  const outer=min(max(abs(x),abs(z))-size*1.41,1.65-lake);
  if(outer<=0)return 0;
  let cap=min(outer,range),height=0;
  const axes=survey(seed,i,j);
  for(let k=0;k<axes.length;k++){
   const g=axes[k],dx=x-g.x,dz=z-g.z,d2=dx*dx+dz*dz;
   if(d2>=range*range)continue;
   const r=Math.sqrt(d2);
   // The bird's foothold and both return tracks are cut down to the
   // old stream bed, including where two long shoulders interlock.
   cap=min(cap,r-g.end-1.7);
   if(cap<=0)return 0;
   const u=dx*g.ux+dz*g.uz,along=abs(u)-g.end-1.25;
   if(along<=height||range-r<=height)continue;
   const v=dz*g.ux-dx*g.uz;
   // An off-axis ridge line and two unequal hillsides, not a circular
   // mound. A wider, lower shelf projects on the lee side of the fold.
   const s=u*.103+g.phase,offset=v-2.78*sin(s)+1.36*cos(.129*u);
   const left=18.9+1.67*sin(.175*u-g.phase)+offset;
   const right=20.7+1.27*cos(.212*u+g.phase)-offset;
   const across=join(left*.89,right*.81,7.8);
   if(across<=height)continue;
   const pitch=join(along,range-r,8.6);
   height=max(height,join(pitch,across,5.4));
  }
  const climb=join(height,cap,3.7);
  if(climb<=0)return 0;
  // Ease through the first metre. This preserves the zero derivative
  // where the hill joins a dry sheet or runs out into the water.
  return .32*(climb<1.8?climb*climb/3.6:climb-.9);
 };
}
