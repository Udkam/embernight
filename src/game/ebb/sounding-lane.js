const {hypot}=Math;
// The first half runs toward the actual fold slip. Share its full
// perpendicular with the wet sand at the elbow, even for rounded points.
export function laneFrame(link){
 const [[ax,az],[bx,bz],[cx,cz]]=link.points;
 const len=hypot(bx-ax,bz-az),tail=hypot(cx-bx,cz-bz),r=link.width/2;
 const u=(bx-ax)/len,v=(bz-az)/len,s=(cx-bx)/tail,t=(cz-bz)/tail;
 const point=(d,w,h=0)=>d<=len?[ax+d*u-v*w,h,az+d*v+u*w]:
   [bx+(d-len)*s-w*(v+(t-v)*(d-len)/tail),h,bz+(d-len)*t+w*(u+(s-u)*(d-len)/tail)];
 return {point,u,v,r,len,tail};
}
