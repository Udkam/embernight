import {ledgeKit} from './eaves-slate-kit.js';
import {stain} from './festival-joinery.js';
import {gradePlan,gradeProfile} from './graded-path.js';
import {islands} from './delta.js';

const {min,max,hypot,sin,cos,PI}=Math;
const smooth=x=>{const k=max(0,min(x,1));return k*k*(3-2*k);};
const surfaces=['494b3e','415057','4c5350','454942','454d50'];
const moss=['637341','788051','6c794c','698055','686d4d'];
// Each placement is a complete, bevelled stone, not a stretched decal.
//               profile  x     z     crown   width depth rise yaw
const bank=[
 [0,-9.1,-9.52,.518, 2.62,1.81,2.43,-.27], // feeds the old willow root
 [2,-9.61,-9.21,-.124, 2.79,2.42,2.08,-.28],
 [1,-10.72,-10.6,1.931, 1.59,2.68,3.24,-.64],
 [1,-8.65,-11.7,2.465, 2.36,2.2,4.36,.13],
 [0,-7.29,-11.04,1.036, 2.53,1.22,2.82,-.26],
 [2,-11.28,-8.97,.213, 1.78,1.05,2.13,.24],
 [1,-11.72,3.72,.21,1.52,1.31,1.98,-.13],
 [2,-11.32,4.86,-.162,1.161,2.016,1.29,.39],
 [0,-10.317,5.229,.577,1.49,1.13,2.27,-.43],
 [1,-12.61,-2.731,-.123,.985,1.588,1.36,-.3],
 [2,10.86,-7.31,.186,2.46,4.13,2.31,-.36],
 [1,10.857,-7.33,1.46,1.73,2.54,3.19,-.31],
 [2,10.97,-5.577,.69,1.79,1.71,2.2,.16],
 [0,11.171,-2.181,-.343,1.31,3.52,1.639,-.1],
 [1,11.34,.114,.89,1.38,1.922,2.68,.41],
 [2,11.119,1.633,.188,1.37,2.06,1.88,.122],
 [0,10.982,3.361,-.497,1.436,2.131,1.45,.39],
 [2,10.33,4.346,.205,.964,1.49,1.751,.25],
 [1,9.13,-9.592,1.246,2.57,1.278,2.79,.188],
 [0,5.42,-10.947,.502,2.61,1.57,2.341,.34]
];

// Select a single supporting shore plane per block. A face whose three
// vertices stay outside this plane also clears the playable polygon at
// every point in between, even around a convex corner.
function bankPlane(o,x,z){
 let out=-Infinity,plane;
 for(let j=0;j<o.edge.length;j++){
  const a=o.edge[j],b=o.edge[(j+1)%o.edge.length];
  const u=b[0]-a[0],v=b[1]-a[1],len=hypot(u,v);
  const nx=v/len,nz=-u/len,d=a[0]*nx+a[1]*nz;
  const edge=x*nx+z*nz-d;
  if(edge>out){plane={nx,nz,d};out=edge;}
 }
 return plane;
}

// In the two narrow reaches the water is shared with another walkable
// shore. Keep each block in the wedge formed by both actual edges. Squeeze
// only its width, so a chipped top stays a bevel at its authored height.
function channel(o,x,z,plane){
 const shore=x<0?islands.Aurora:islands.Landscape;
 const dx=o.x-shore.x,dz=o.y-shore.y;
 const across=bankPlane(shore,x+dx,z+dz);
 if(plane.nx*across.nx>-.32)return null;
 return (u,v)=>{
  const start=(plane.d+.055-v*plane.nz)/plane.nx;
  const end=(across.d+.076-(v+dz)*across.nz)/across.nx-dx;
  const width=end-start;
  if(width*plane.nx<=0)return u;
  const t=(u-start)/width;
  if(t<=.46)return u;
  const a=(t-.46)/.54;
  return start+width*(.46+.54*a/hypot(1,a));
 };
}

function laneClearance(o,creeks,x,z){
 let out=Infinity;
 for(const {path} of creeks){
  const survey=gradePlan(path);
  if(survey){
   out=min(out,-gradeProfile(survey,x+o.x,z+o.y).edge);
   continue;
  }
  const [[a,b],[c,d]]=path.points,u=c-a,v=d-b;
  const t=min(1,max(0,((x+o.x-a)*u+(z+o.y-b)*v)/(u*u+v*v)));
  out=min(out,hypot(x+o.x-a-u*t,z+o.y-b-v*t)-path.width*.5);
 }
 return out;
}

// Tufts grow from seams, with a long blade midrib and a dark recurved tip.
// Leave the silhouette of the drying letters and the player's path clean.
function bankside(b,x,y,z,size,a,k){
 const color=['304f46','6a8046','46694a','7a8952','5a753e'];
 for(let i=0;i<k;i++){
  const angle=a+2.398*i,tilt=sin(i*7.644+.29*x);
  const h=(.55+.227*tilt)*size,r=size*(.577-.37*cos(i)+.26*sin(i*1.234));
  const w=(.072+.034*cos(i*2.64))*size;
  const stem=sin(i*.923+a)*.22,twist=cos(i*.53+.719);
  const tone=stain(color[i%color.length]);
  let last;
  for(let j=0;j<=4;j++){
   const t=j/4,bend=sin(t*PI),fold=bend**.62,turn=angle+.519*twist*t*t;
   const span=r*(.23*t+.77*t*t);
   const rise=h*(.834*bend+t*(.36+.51*tilt))-.247*(1-t);
   const pt=side=>[x+stem+span*cos(turn)-side*w*fold*sin(turn),
     y+rise+(.043-.067*Math.abs(side))*size*bend,z+span*sin(turn)+side*w*fold*cos(turn)];
   const row=[pt(-1),pt(0),pt(1)];
   if(last)for(let s=0;s<2;s++){
    const value=(s?.8:.55)*(.592+.738*t);
    b.facet([last[s],row[s],row[s+1],last[s+1]],tone,true,.08,value);
   }
   last=row;
  }
 }
}

// A fern opens from a narrow cleft. Its leaflets alternate on a curved
// midrib and curl down over the wet face. The tip points away from the
// ridge rather than filling out a circular tuft on the paving.
function fern(b,x,y,z,face,scale,stems){
 const greens=['759052','819450','4e784d','8a9f5f','527f58','849353'];
 const rib=stain('8e9b64');
 for(let j=0;j<stems;j++){
  const u=j/(stems-1),a=face+(u-.5)*2.63+.136*cos(j*2.17+x);
  const c=cos(a),s=sin(a),length=scale*(.685+.325*sin(PI*u)+.115*cos(2.58*j));
  const rise=.387+.231*sin(j*3.69+.7),bend=.436+.159*cos(j+.67*z);
  const point=(t,w=0,h=0)=>{
   const d=t*(.459+.577*t),v=w+.116*sin(t*3.48)*sin(5.33*j);
   return [x+length*(c*d-s*v),y+length*(-.13+rise*sin(t*PI*.956)-bend*t*t*t+h),
     z+length*(s*d+c*v)];
  };
  let prev=[point(0,-.016),point(0,.016)];
  for(let i=1;i<=9;i++){
   const t=i/9,half=.014-.011*t;
   const row=[point(t,-half),point(t,half)];
   b.facet([prev[0],prev[1],row[1],row[0]],rib,true,.08,.61+.38*t);
   prev=row;
   if(i<2||i===9)continue;
   for(const sign of [-1,1]){
    const r=t+(sign===1?.019:-.019),width=(.039+.144*sin(PI*r)**.94)*(1+.18*sin(i+j));
    const tip=point(r+.12,width*sign,-.062+.037*cos(j+sign*i));
    const shoulder=point(r+.028,width*.61*sign,.015);
    const a=point(r-.046),d=point(r+.051);
    const tint=stain(greens[(i+j+(sign>0?2:0))%greens.length]);
    b.facet([a,shoulder,tip,d],tint,true,.08,.59+.52*t);
   }
  }
 }
}

export function eavesBank(b,o,creeks){
 let idx=0;
 const dawn=gradePlan(creeks.find(q=>q.to==='Aurora').path);
 for(const [shape,x,z,h,w,d,r,yaw] of bank){
  const [points,faces]=ledgeKit[shape],c=cos(yaw),s=sin(yaw);
  const plane=bankPlane(o,x,z),fit=channel(o,x,z,plane);
  const vertices=points.map(([px,pz,py])=>{
   let u=x+(px*w*c-pz*d*s)*.001;
   let v=z+(px*w*s+pz*d*c)*.001;
   const elevation=h+r*py*.001;
   // Compress the back of the crown along the bank normal. Sinking its
   // highest vertices through the floor used to stretch the bevels into
   // sheets two metres tall. Leave a cove below the high water mark.
   const {nx,nz,d:offset}=plane;
   const planeGap=u*nx+v*nz-offset;
   const nick=.069*sin(u*2.3+v*1.76)+.043*cos(elevation*5.2+v*.93);
   const inset=.148+.126*smooth(elevation+.12)+nick;
   const delta=planeGap-inset;
   const push=.5*(hypot(delta,.352)-delta);
   u+=nx*push;
   v+=nz*push;
   if(fit)u=fit(u,v);
   // Round the whole northern shoulder away from the graded turn. The
   // raised timber apron is wider than the centreline on both landings.
   if(x<0&&z< -7){
    for(let i=0;i<6;i++){
     const intrusion=gradeProfile(dawn,u+o.x,v+o.y).edge+.69;
     if(intrusion<=0)break;
     v-=intrusion*1.12;
    }
   }
   const safe=laneClearance(o,creeks,u,v);
   return [u,min(elevation,-.081+smooth((safe-.13)/.54)*4.2),v];
  });
  const green=stain(moss[idx%5]),side=stain(surfaces[idx%5]);
  for(const [i,j,k] of faces){
   const a=vertices[i],q=vertices[j],t=vertices[k];
   // The deep underside is below the opaque estuary in every view.
   if(max(a[1],q[1],t[1])< -1.13)continue;
   const v1=q.map((p,k)=>p-a[k]),v2=t.map((p,k)=>p-a[k]);
   const dx=v1[1]*v2[2]-v1[2]*v2[1],dy=v1[2]*v2[0]-v1[0]*v2[2],dz=v1[0]*v2[1]-v1[1]*v2[0];
   const up=dy/(hypot(dx,dy,dz)||1);
   const ao=(points[i][3]+points[j][3]+points[k][3])/765;
   const y=(a[1]+q[1]+t[1])/3;
   const mottled=sin(.73*a[0]+1.77*q[2])*.063;
   const wet=smooth((y+1.097)/.58),face=.73+up*.26;
   const leaf=up>.673+mottled&&y>-.489;
   b.facet([a,q,t],leaf?green:side,false,0,face*(.617+.37*wet)*(.65+.38*ao)+mottled);
  }
  idx++;
 }
 for(const p of [
  [-10.39,1.38,-10.48,.79,.15,7],[-7.29,.99,-10.7,.81,.26,8],
  [-10.55,.526,5.23,.763,-.45,6],[-11.29,-.21,3.71,.54,.65,5],
  [11.33,.7,-.13,.916,1.59,7],[10.57,.19,4.31,.48,3.1,6],
  [10.46,.53,-5.15,.88,.007,6],[10.85,.75,.97,.71,-.74,6],
  [9.16,1.07,-9.83,.91,.438,7]
 ])bankside(b,...p);
 fern(b,10.36,1.641,-6.39,1.98,1.36,6);
 fern(b,10.46,.535,-5.15,1.78,.91,4);
 fern(b,11.033,1.035,-.496,1.28,.825,4);
 fern(b,-10.55,.559,5.23,-1.12,1.155,5);
}
