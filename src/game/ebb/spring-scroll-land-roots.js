// The plan of each mountain is also the boundary of the solid. Distances
// along a section are measured outwards from the saddle in metres. The
// opening and the roost belong to the original, intersecting lower ridge.
const {abs,min,max,hypot,sin,cos,sqrt}=Math;
const slot=(i,j)=>(i&7)*8+(j&7);
function memo(survey){
 const ring=new Array(64);
 return (seed,i,j)=>{
  const key=slot(i,j),a=ring[key];
  if(a&&a.i===i&&a.j===j&&a.seed===seed)return a.data;
  const data=survey(seed,i,j);
  ring[key]={seed,i,j,data};
  return data;
 };
}

// Unequal fans. Each row controls the reach, the two toes of the section
// and the skyline. The first two sections nest inside the old saddle.
const west=[
 [0,-.53,.57,3.6],[.047,-.83,.94,7.8],[.096,-1.13,4.37,12.1],
 [.14,-1.44,6.02,15.4],[.184,-.71,6.8,16.7],[.223,-1.31,6.42,16.2],
 [.266,-.61,7.93,14.9],[.326,-.75,10.57,18.3],[.411,-.25,11.97,21.4],
 [.48,-1.28,12.57,23.6],[.525,-1.57,12.08,23.1],[.574,-.78,11.21,22.3],
 [.632,.62,11.46,23.9],[.713,.49,11.13,24.9],[.818,2.5,10.67,22.3],
 [.907,3.12,9.81,20.9],[.967,5.48,8.93,15.2],[1,6.31,7.5,9.9]
];
const east=[
 [0,-.68,.5,3.4],[.056,-.96,.9,7.35],[.103,-1.79,5.35,9.21],
 [.157,-2.23,6.25,12.4],[.201,-1.65,6.87,13.1],[.233,-2.21,7.48,12.2],
 [.294,-1.8,7.31,13.7],[.362,-.96,8.92,15.3],[.41,-1.22,9.55,15.7],
 [.454,-2.14,9.18,15.3],[.511,-1.45,9.71,17.7],[.597,-.42,10.2,19.4],
 [.649,-.07,11.1,20.8],[.704,.49,10.76,19.6],[.792,1.56,9.65,18.2],
 [.872,2.9,9.48,16.9],[.956,4.54,8.84,13.2],[1,6.2,7.34,8.7]
];

// Furthest projection in a given direction. Split the space between
// neighbouring passes in proportion to how much of each fan faces it.
function reach(q,x,z){
 const u=x*q.ux+z*q.uz,v=z*q.ux-x*q.uz;
 return max(6,16.4*abs(u)+abs(v)*(u*v>0?12.84:1.09));
}
function boundaries(size,seed,q,ridge,spines){
 const planes=[];
 const add=(x,z,d)=>planes.push({x,z,d});
 // The two long crossings of the scroll and a dry landing at each
 // page centre must be accessible even on the narrowest leaf.
 if(abs(q.x)<25)add(-Math.sign(q.x),0,abs(q.x)-1.52);
 if(abs(q.z)<25)add(0,-Math.sign(q.z),abs(q.z)-1.52);
 // The painter's own support probes look four metres beyond the arena.
 // Keep that reach clear of both rock and its wet shoreline.
 if(q.j===-2&&abs(q.i)<=1)add(0,1,-q.z-size*1.5-2.5);
 for(let i=q.i-1;i<=q.i+1;i++)for(let j=q.j-1;j<=q.j+1;j++){
  const x=i*size-q.x,z=j*size-q.z,dist=hypot(x,z);
  if(dist<28)add(x/dist,z/dist,dist-4.32);
  if(dist>63)continue;
  const other=ridge(seed,i,j);
  for(const [index,b] of spines(seed,i,j).entries()){
   if(i===q.i&&j===q.j&&index===q.index)continue;
   const dx=x+b.x+.5*b.dx,dz=z+b.z+.5*b.dz,len=hypot(dx,dz);
   if(len>46)continue;
   const nx=dx/len,nz=dz/len;
   const along=.5*abs(b.dx*nx+b.dz*nz);
   let room=len-along-b.r-1.97;
   if(other&&other.index===index){
    const a=reach(q,nx,nz),b=reach(other,nx,nz);
    const u=abs(nx*other.ux+nz*other.uz),v=abs(nx*other.nx+nz*other.nz);
    room=min(room,len*a/(a+b)-1.04,len-u*5.22-v*(other.r+2.75)-1.13);
   }
   if(room<23)add(nx,nz,room);
  }
 }
 return planes;
}

function wing(q,planes,side){
 const e=Math.sign(q.ux)*side,tx=q.ux*e,tz=q.uz*e,profile=side<0?west:east;
 const phase=q.h*1.33+side*1.76;
 const limits=planes.map(a=>({u:a.x*tx+a.z*tz,v:a.z*tx-a.x*tz,d:a.d}));
 // The intersection with each cutting plane is a single interval.
 // Keeping all breakpoints inside it also protects the chords between
 // them. Avoid a narrow last splinter at a compressed outside corner.
 function bank(s){
  let low=-3.42,high=12.93;
  for(const p of limits){
   const b=p.d-p.u*s;
   if(p.v>1e-8)high=min(high,b/p.v);
   else if(p.v< -1e-8)low=max(low,b/p.v);
   else if(b<0)return [1,-1];
  }
  return [low,high];
 }
 const heel=min(5.15,.5*q.length+.49*q.r);
 let end=(side<0?20.22:18.25)+.57*sin(phase);
 const bounds=bank(end);
 if(bounds[1]-bounds[0]<1.18){
  let a=heel,b=end;
  for(let k=0;k<12;k++){
   const mid=(a+b)*.5,[low,high]=bank(mid);
   if(high-low<1.18)b=mid;else a=mid;
  }
  end=a;
 }
 const first=[],last=[],sections=[];
 const point=(s,d)=>({x:q.x+s*tx-d*tz,z:q.z+s*tz+d*tx});
 for(let k=0;k<profile.length;k++){
  const [t,a,b,h]=profile[k];
  const s=heel+(end-heel)*t;
  let [low,high]=bank(s);
  // The inside cheeks leave the painted tracks on both sides free,
  // including on short spines whose nose ends before the last print.
  const previous=sections[k-1]?.s??0;
  const guard=previous<5.1?0:min(1,max(0,(s-5.25)/1.84));
  const cap=.94*q.r+guard*14;
  low=max(low,-cap);high=min(high,cap);
  const grain=sin(phase+k*1.73),w=min(.86,(high-low)*.57);
  // Bend the toe before hitting a watershed. Staying within the planes
  // keeps both sides of a seam walkable without ruler-straight cuts.
  const tilt=min(.83,(high-low-w)*.4)*guard;
  low+=tilt*(.63+.28*grain);high-=tilt*(.39+.32*sin(k*2.47+phase));
  const scale=k<2?q.r:1;
  const v0=min(high-w,max(low,scale*a+.19*grain));
  const v1=max(v0+w,min(high,scale*b+.23*cos(k*2.09+phase)));
  sections.push({s,low:v0,high:v1,h});
  first.push(point(s,v0));last.push(point(s,v1));
 }
 const outline=first.concat(last.reverse()),edges=[];
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(let k=0;k<outline.length;k++){
  const a=outline[k],b=outline[(k+1)%outline.length];
  const dx=b.x-a.x,dz=b.z-a.z;
  x0=min(x0,a.x);x1=max(x1,a.x);z0=min(z0,a.z);z1=max(z1,a.z);
  edges.push({x:a.x,z:a.z,dx,dz,inv:1/(dx*dx+dz*dz)});
 }
 // A short segment within the wall for the ink brush and distant
 // mountain join. The physical footprint always uses all the edges.
 const a=sections[9],b=sections[13];
 const from=point(a.s,(a.low+a.high)*.5),to=point(b.s,(b.low+b.high)*.5);
 const dx=to.x-from.x,dz=to.z-from.z;
 const r=min(3.68,.38*(a.high-a.low),.38*(b.high-b.low));
 return {...from,dx,dz,length2:dx*dx+dz*dz,r,h:side<0?14.7:12.9,side,
  outline,sections,edges,x0,x1,z0,z1};
}

export function rootField(size,ridgeAt,spines){
 const ridge=memo(ridgeAt);
 const owned=memo((seed,i,j)=>{
  const q=ridge(seed,i,j);
  if(!q)return [];
  const planes=boundaries(size,seed,q,ridge,spines);
  return [wing(q,planes,-1),wing(q,planes,1)];
 });
 const near=memo((seed,i,j)=>{
  const list=[],r=size*.5+4;
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   for(const p of owned(seed,a,b)){
    if(p.x0<=i*size+r&&p.x1>=i*size-r&&p.z0<=j*size+r&&p.z1>=j*size-r)list.push(p);
   }
  }
  return list;
 });
 function gap(seed,i,j,x,z){
  let d=4;
  for(const p of near(seed,i,j)){
   if(x<p.x0-4||x>p.x1+4||z<p.z0-4||z>p.z1+4)continue;
   let square=16,inside=false;
   for(const a of p.edges){
    const dx=x-a.x,dz=z-a.z;
    const t=min(1,max(0,(dx*a.dx+dz*a.dz)*a.inv));
    const u=dx-t*a.dx,v=dz-t*a.dz;
    square=min(square,u*u+v*v);
    if((dz>=0)!==(dz>=a.dz)&&dx<a.dx*dz/a.dz)inside=!inside;
   }
   d=min(d,(inside?-1:1)*sqrt(square));
  }
  return d;
 }
 return {owned,gap};
}
