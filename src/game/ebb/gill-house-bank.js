import {carpentry,interp,stain} from './festival-joinery.js';
import {gillBankWash} from './gill-house-wash.js';
import {iron} from './whale-slip-metal.js';
import {ebbEstuarySurface as sea} from './depth.js';

const {hypot,sin,ceil,min}=Math;

// A scarf joint is cut on the bisector at the change in bearing. Sharing
// that section keeps the whole width below a planted foot in both directions.
export function gillLanding(link,batch,light){
 const b=batch(),{beam,face}=carpentry(b);
 const [a,knee,z]=link.points,w=link.width*.5;
 function normal([u,v],[x,y]){
  const d=hypot(x-u,y-v);
  return [(v-y)/d,(x-u)/d];
 }
 const n=normal(a,knee),m=normal(knee,z);
 const scale=1+n[0]*m[0]+n[1]*m[1],joint=[(n[0]+m[0])/scale,(n[1]+m[1])/scale];
 const section=([x,y],[u,v])=>(r,h)=>[x+u*r,h,y+v*r];
 const s=section(a,n),k=section(knee,joint),e=section(z,m);
 // Long tarred oak. The broken skin facing the player carries its weight
 // down into water. The rear crown rises only across the deeper intake.
 for(const [q,r] of [[s,k],[k,e]]){
  const A=q(0,0),B=r(0,0);
  const rows=ceil(hypot(A[0]-B[0],A[2]-B[2])/1.43);
  const stand=t=>(u,h)=>interp(q(u,h),r(u,h),t);
  for(const side of [-1,1]){
   const lo=q(w*side,0),hi=r(w*side,0);
   b.side([lo[0],lo[2]],[hi[0],hi[2]],sea-1.26,-.014,stain('443528'));
  }
  face([q(-w,-.019),q(w,-.019),r(w,-.019),r(-w,-.019)],'382d25');
  for(let i=0;i<rows;i++){
   const x=stand((i+.007)/rows),y=stand((i+.993)/rows);
   for(const [lo,hi,c] of [[-w,-1.214,'513823'],[-1.214,.917,'795438'],[.917,w,'604331']]){
    face([x(lo,-.012),x(hi,-.012),y(hi,-.012),y(lo,-.012)],c,0,.866+.098*sin(2.42*i));
   }
  }
 }
 // The rear half of the race cuts into the casing. A flared bronze shoe
 // turns cold water below the elbow. Leave the two old mouths unobstructed.
 const cuts=[[261.86,.12,.36],[259.74,.46,1.09],[257.1,.62,1.71],
  [255.18,.73,1.86],[253.81,.47,1.94],[252.831,.71,2.22],[251.74,1.18,2.53],
  [249.56,1.61,3.36],[247.36,1.46,3.07],[245.83,.89,2.11],[243.83,.37,1.46],[242.36,.08,.33]];
 let last;
 const crown=[];
 function point(x){
  const high=x>=knee[0],q=high?s:k,r=high?k:e;
  const t=(x-q(0,0)[0])/(r(0,0)[0]-q(0,0)[0]);
  return (d,h)=>interp(q(d,h),r(d,h),t);
 }
 for(const [i,[x,h,d]] of cuts.entries()){
  const p=point(x),at=(u,v)=>p(w+d*u,v);
  const rail=[at(.0,sea-.64),at(.0,.031),at(.081,.066),at(.156,h*.21),
   at(.331,h*.338),at(.611,h*.84),at(.712,h),at(.878,h*.96),at(1,.62*h),at(.972,sea-1)];
  crown.push(rail);
  if(last){
   const colors=['43352a','986336','613820','4d3525','302b27','654827','aa7042','503325','31403b'];
   const open=i>=5&&i<=7;
   for(const [j,c] of colors.entries()){
    if(!open||j!==4)face([last[j],last[j+1],rail[j+1],rail[j]],c);
   }
   if(i>=3&&i<=9)beam(last[6],rail[6],.124,.093,'af8553');
   if(open)beam(last[4],rail[4],.141,.162,'8d6b49');
  }
  if(!i||i===cuts.length-1)face(rail,'45382d');
  last=rail;
 }
 // The inlet is a through slot in the folded backing. Its sill receives
 // the tide before it falls down the far side of the retaining cheek.
 function behind(j,h){
  const r=crown[j],[x,,z]=interp(r[7],r[8],.33);
  return [x,h,z];
 }
 for(let i=4;i<=7;i++){
  const row=crown[i],lo=behind(i,-.34),hi=behind(i,row[5][1]);
  if(i===4||i===7){
   face([row[4],lo,hi,row[5]],'483927');
   beam(row[4],row[5],.128,.153,'95673a');
  }
  if(i===4)continue;
  const a=crown[i-1],u=behind(i-1,-.34),v=behind(i-1,a[5][1]);
  face([a[4],u,lo,row[4]],'30423d');
  face([u,v,hi,lo],'1d221f');
  face([a[5],v,hi,row[5]],'37261f');
 }
 // A single cut in the south wall lets the outlet spill at water level.
 // The player's feet cross the whole scarf. Nothing rises into it.
 for(const side of [0,1]){
  let prev;
  for(const x of side?[251.69,250.24,246.74,243.63,242.1]:[262.17,259.36,256.68,254.27]){
   const p=point(x),d=min(1,(x-241.9)*.52,(262.4-x)*.48);
   const at=(u,h)=>p(-w-u*d,h);
   const row=[at(0,-.11),at(.024,.036),at(.162,.047),at(.238,-.13),
    at(.438,-.37),at(.608,-.92),at(.76,sea-1.1)];
   if(prev){
    for(const [j,c] of ['4e2f23','9e7346','643f29','47332a','423c31','2d3a32'].entries())
     face([prev[j],prev[j+1],row[j+1],row[j]],c);
   }else face(row,'483628');
   prev=row;
  }
  face(prev,'483628');
 }
 let previous;
 for(const [x,d] of [[251.69,.51],[251.934,.84],[252.831,1.136],[253.966,.95],[254.27,.58]]){
  const p=point(x),at=(u,h)=>p(-w-u*d,h);
  const row=[at(-.028,-.082),at(.146,-.066),at(.219,-.18),at(.088,-.224),
   at(.069,-.56),at(.261,-.627),at(.732,-.658),at(.91,-.714),at(1,sea-.328)];
  if(previous){
   for(const [k,col] of ['5d432e','83613e','513924','232b26','305045','396260','3b524a','285052'].entries()){
    face([previous[k],previous[k+1],row[k+1],row[k]],col);
   }
   beam(previous[1],row[1],.092,.082,'996336');
  }
  if(x===251.69||x===254.27){
   for(let k=1;k<row.length;k++)beam(row[k-1],row[k],.184,.123,'664632');
   beam(row[2],row[6],.194,.182,'88643e');
  }
  previous=row;
 }
 const wet=iron(b.bake(gillBankWash(light)));wet.name='GillOutfall';
 return wet;
}
