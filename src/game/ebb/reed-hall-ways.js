import {stain,interp} from './festival-joinery.js';

// The fire lane is dry bamboo pulled toward the north. The south runner
// is a long measuring strip let into the low lid, worn smooth at the knee.
// Each bend has a scarf on the inner edge and the original swept radius
// outside, including the sharp elbow at the entrance to MeasureHall.
export function reedLanding(way,batch,mat){
 const dry=way.slug==='BellsToFiretrail';
 if(!dry&&way.slug!=='Rulewalk')return null;
 const b=batch(),ps=way.points,r=way.width*.5;
 const legs=ps.slice(1).map(([x,z],i)=>{
  const [u,v]=ps[i],d=Math.hypot(x-u,z-v);
  return {d,n:[(v-z)/d,(x-u)/d]};
 });
 const join=ps.map(([x,y],i)=>{
  const a=(legs[i-1]||legs[i]).n,z=(legs[i]||legs[i-1]).n;
  const turn=Math.atan2(a[0]*z[1]-a[1]*z[0],a[0]*z[0]+a[1]*z[1]);
  const normal=d=>[x+Math.cos(d)*r,y+Math.sin(d)*r];
  if(Math.abs(turn)>.001){
   const start=Math.atan2(a[1],a[0])+(turn>0?Math.PI:0);
   const count=Math.ceil(Math.abs(turn)*12);
   let prev=normal(start);
   for(let j=1;j<=count;j++){
    const p=normal(start+turn*j/count);
    b.cap([[x,y],prev,p],-.022,stain('58392a'));
    b.side(prev,p,-1.76,-.022,stain('413127'));
    prev=p;
   }
  }
  const d=1+a[0]*z[0]+a[1]*z[1];
  return (w,enter)=>{
   const n=turn*w>0?[(a[0]+z[0])/d,(a[1]+z[1])/d]:enter?a:z;
   return [x+n[0]*w,y+n[1]*w];
  };
 });
 const bank=dry?['834821','754324','7b462b']:['4f4137','51453d','463a32'];
 for(const [i,leg] of legs.entries()){
  const at=(t,w)=>interp(join[i](w,false),join[i+1](w,true),t);
  const course=(a,z,v,w,h,c)=>b.cap([at(a,v),at(z,v),at(z,w),at(a,w)],h,stain(c));
  for(const d of [-1,1]){
   course(0,1,0,d*r,-.058,bank[0]);
   b.side(at(0,d*r),at(1,d*r),-1.92,-.018,stain('302823'));
   course(0,1,d*r,d*(r-.211),-.019,dry?'5b3122':'463026');
   course(0,1,d*(r-.108),d*(r-.155),-.016,dry?'ba7932':'916a41');
   // Butt the long boards together. An open seam on the long tangent
   // previously flickered like a dotted line as the player crossed it.
   const half=r-.207;
   for(let j=0;j<3;j++){
    const l=half*j/3,u=half*(j+1)/3;
    const n=Math.ceil(leg.d/(3.28+.281*j+.392*d));
    for(let k=0;k<n;k++){
     const a=k/n,c=(k+1)/n;
     course(a,c,d*l,d*u,-.023,bank[(i+j+k+(d+1))%3]);
     if(j!==2)continue;
     const label=.079/leg.d;
     course(a,a+label,d*l,d*u,-.017,'775131');
     if(!dry&&d>0)course(a+label*2,a+label*2.56,d*l,d*(l+.26),-.017,'ae8050');
    }
   }
  }
 }
 const mesh=b.bake(mat);mesh.name='Soundboard_'+way.slug;
 return mesh;
}
