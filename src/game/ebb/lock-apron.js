import {lockGearSeats,lockSeatTop,lockSeatFront} from './lock-gear-seat.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {lockBounds,lockPads} from './lock-layout.js';
import {ebbEstuarySurface} from './depth.js';
const {sin,cos,hypot,ceil}=Math;
const rock=['786044','6e5d49','726043','594f42','595544'];
const iron=['42504b','303633','393b34','353a31'];

// The cut is continuous even behind the south winch. Keep both actual
// axle bearings clear of the wall; their existing brackets sit at -.51.
export function gougedApron(b,o){
 const {beam,face}=carpentry(b);
 const rim=o.edge,n=rim.length;
 const section=i=>{
  const u=rim[(i+n-1)%n],v=rim[i%n],w=rim[(i+1)%n];
  const edge=(a,z)=>{
   const x=z[0]-a[0],y=z[1]-a[1],r=hypot(x,y);return [y/r,-x/r];
  };
  const a=edge(u,v),z=edge(v,w),d=1+a[0]*z[0]+a[1]*z[1];
  return (r,h)=>[v[0]+r*(a[0]+z[0])/d,h,v[1]+r*(a[1]+z[1])/d];
 };
 for(let i=0;i<n;i++){
  const a=section(i),q=section(i+1),x=rim[i],z=rim[(i+1)%n];
  const count=ceil(hypot(z[0]-x[0],z[1]-x[1])/1.654);
  const at=(t,d,h)=>a(d,h).map((k,j)=>k*(1-t)+t*q(d,h)[j]);
  for(let j=0;j<count;j++){
   const l=j/count,r=(j+1)/count;
   const slab=(d,h,v,y,c,tone)=>face([at(l,d,h),at(r,d,h),at(r,v,y),at(l,v,y)],c,0,tone);
   // The width of the replacement stone is never a second walkway.
   const shade=.866+.084*sin(i*4.63+j*1.97);
   slab(-.063,-.031,.061,-.039,rock[(i+j)%5],shade);
   slab(.061,-.039,.107,-.126,'877457',shade);
   slab(.107,-.126,.155,-.426,rock[(i+j*3)%5],shade);
   slab(.155,-.426,.181,-.471,'41382f',shade);
   slab(.181,-.471,.297,ebbEstuarySurface+.067,rock[(i+3+j)%5],shade*.897);
   const toe=.68+.121*cos(i*3.51+j*4.91);
   slab(.297,ebbEstuarySurface+.067,.637,ebbEstuarySurface-.115,'454938',shade);
   slab(.637,ebbEstuarySurface-.115,toe+.318,-2.48,'353b34',shade);
  }
 }
 // Pressure slots and visible drain openings connect the four real
 // contact circles to the perimeter. Leave the straight dry span clear.
 const [x,z]=lockBounds;
 const drain=(from,to,w,spacing)=>{
  const p=t=>interp([from[0],.014,from[1]],[to[0],.014,to[1]],t);
  const dx=to[0]-from[0],dz=to[1]-from[1],L=hypot(dx,dz),n=ceil(L/spacing);
  const pt=(t,k,h)=>{const [u,,v]=p(t);return [u-dz/L*k*w*.5,h,v+dx/L*k*w*.5];};
  face([pt(0,-1,.006),pt(1,-1,.006),pt(1,1,.006),pt(0,1,.006)],'151e1c');
  for(const s of [-1,1])beam(pt(0,s,.027),pt(1,s,.027),.044,.044,'827052');
  for(let i=0;i<n;i++){
   const t=(i+.38)/n;
   beam(pt(t,-1,.023),pt(t,1,.023),.076,.051,iron[i%4]);
  }
 };
 drain([-x,-z],[x,-z],.386,.328);
 drain([-x,z],[x,z],.324,.414);
 drain([-9.72,-1.87],[-13.18,-4.8],.452,.254);
 drain([9.27,2.3],[13.984,.425],.41,.343);
 drain([5.44,-7.47],[5.75,-11.38],.327,.334);
 drain([-5.58,7.91],[-2.61,12.214],.388,.293);
 // Iron on the dry spine is bleached to either side where the water
 // stops. Tight central joins catch less light than those worn edges.
 for(let j=0;j<13;j++){
  const u=-x+2*x*j/13,v=-x+2*x*(j+1)/13;
  const plate=(x,y)=>[x,.017,y];
  face([plate(u+.013,-.31),plate(v-.012,-.31),plate(v-.01,.31),plate(u+.007,.31)],iron[j%4],0,.931);
 }
 for(const s of [-1,1])beam([-x,.031,s*.332],[x,.031,s*.332],.056,.042,'9d7950');
 for(const s of lockGearSeats(o)){
  const pt=(x,h,z)=>{const [u,v]=s.at(x,z);return [u,h,v];};
  const edge=lockSeatFront;
  // A recessed black-iron bed with a salt-darkened masonry cutwater.
  // The shaft still runs between the original two full-height bearings.
  for(const k of [-1,1]){
   beam(pt(k*1.291,-1.609,.029),pt(k*1.291,lockSeatTop-.116,.029),.367,.564,'504839');
   beam(pt(k*1.316,-.553,-.036),pt(k*1.316,-.553,edge),.156,.224,'61523c');
   beam(pt(k*.673,-.218,0),pt(k*.673,-.347,1.211),.192,.157,'463928');
   beam(pt(k*.673,-.058,-.061),pt(k*.673,-.527,.082),.191,.196,'795a32');
  }
  beam(pt(-1.371,-.614,edge),pt(1.371,-.614,edge),.188,.209,'554730');
  beam(pt(0,-.207,.008),pt(0,-.062,1.464),.307,.278,'72542f');
  for(const d of [.24,.984,1.304])beam(pt(-.306,-.224+d*.13,d),pt(.306,-.224+d*.13,d),.139,.341,'a37c40');
 }
}

// Large, slightly cupped beds of salt-trapped stone. Every corner remains
// inside the actual dry rectangle, including the southern cutscene marks.
// Higher worn arrises stand clear of the channels, below the .161m sign.
export function saltBeds(b){
 const {face}=carpentry(b);
 const colours=['b7b293','c2b996','968e79','c1b49a','a79e83','c4bca1'];
 for(const [j,[x,z,w,h]] of lockPads.entries()){
  const corner=(u,v,d)=>[x+u*w,d,z+v*h];
  const base=[corner(-1,-1,.027),corner(1,-1,.027),corner(1,1,.027),corner(-1,1,.027)];
  face(base,'534c3d');
  for(let i=0;i<4;i++){
   const a=base[i],v=base[(i+1)%4];
   face([a,v,[v[0],-.06,v[2]],[a[0],-.06,a[2]]],'5c4837');
  }
  const swap=j===1||j===2;
  const at=(u,v,d)=>swap?corner(v,u,d):corner(u,v,d);
  const division=(j-1.5)*.147;
  const rows=[-1,division,1];
  for(let k=1;k<rows.length;k++){
   const r=rows[k-1],s=rows[k],bias=.174*cos(j*2.99+k);
   const ends=(j+k)%3?[-1,(-.142+bias),1]:[-1,-.376+bias,.428+bias,1];
   for(let m=1;m<ends.length;m++){
    const X=ends[m-1],U=ends[m],c=colours[(3*j+k*2+m)%colours.length];
    const seam=(u,v)=>u+(1-u*u)*.062*v;
    const a=seam(X,r)+.004,d=seam(U,r)-.006,e=seam(U,s)-.004,f=seam(X,s)+.01;
    const chip=.05+(.048*sin(j+k*7+m*21))**2*28;
    const ring=[[a+chip,r+.009],[d-.052,r+.009],[d,r+.086],[e,s-.137],
      [e-.082,s-.01],[f+.042,s-.01],[f,s-.074],[a,r+.136]];
    const top=.124+.019*cos(j*2.61+k*3.7+m);
    const pts=ring.map(([u,v],i)=>at(.939*u+.022*(a+e),.935*v+.025*(r+s),top+.009*sin(i*2+j)));
    const center=at((a+e)*.5,(r+s)*.5,top-.014);
    for(const [i,[u,v]] of ring.entries()){
     const l=(i+1)%ring.length,t=ring[l];
     face([at(u,v,.022),at(t[0],t[1],.022),pts[l],pts[i]],'b8a97b',0,.768);
     face([pts[i],pts[l],center],c,0,.901+.072*sin(2.97*i));
    }
   }
  }
 }
}

// Heavy counterweight collar, screw press, haul drum and raked intake
// guard. All four preserved contact circles have a different profile.
function press(b,at){
 const {beam,lathe}=carpentry(b);
 lathe(at,[[-.14,1],[.215,.974,rock],[.308,.836,'9a805b'],[.387,.82,'423b31'],
  [.394,.678,'887049'],[.517,.608,'504533']],12);
 for(const s of [-1,1]){
  beam(at(s*.611,.291,0),at(s*.541,1.115,0),.174,.169,'564631');
  beam(at(s*.608,.318,.395),at(s*.54,.936,.04),.091,.109,'917246');
 }
 beam(at(-.793,1.124,0),at(.793,1.124,0),.264,.198,'685334');
 lathe(at,[[.463,.124],[1.248,.141,'393c36'],[1.371,.228,'8b6037'],[1.406,.22,'b78e55']],9);
 beam(at(-.409,1.319,-.189),at(.41,1.321,.193),.058,.062,'c59b68');
}
function block(b,at){
 const {lathe,beam}=carpentry(b);
 lathe(at,[[-.094,.973],[.247,.972,'4f4a3d'],[.302,.841,'87755d'],
  [.73,.74,'473e31'],[.804,.813,'746345'],[.955,.7,'3c3d34'],[1.04,.619,'63543e']],8);
 for(const k of [-1,1]){
  beam(at(-.524,1.049,.263*k),at(.517,1.049,.263*k),.14,.083,'262a24');
  beam(at(-.164,1.034,.296*k),at(0,1.289,.293*k),.073,.082,'ac8457');
  beam(at(.184,1.032,.293*k),at(0,1.289,.293*k),.073,.082,'775632');
 }
}
function guard(b,at){
 const {beam,lathe}=carpentry(b);
 lathe(at,[[-.147,1],[.211,.973,'504637'],[.27,.875,'7a6953'],[.274,.769,'252923']],10);
 for(const s of [-1,1]){
  beam(at(s*.61,.254,-.398),at(s*.61,1.183,-.221),.141,.14,'573e28');
  beam(at(s*.61,.247,.526),at(s*.61,1.127,-.221),.147,.169,'9c7850');
 }
 for(let i=-3;i<=3;i++){
  const x=i*.154;
  beam(at(x,.29,.49),at(x,1.121,-.222),.095,.094,'555946');
 }
 beam(at(-.682,1.092,-.219),at(.682,1.092,-.219),.192,.147,'8a683e');
}
function drum(b,at){
 const {lathe,beam}=carpentry(b);
 lathe(at,[[-.181,.969],[.223,.942,rock],[.282,.881,'847054']],12);
 const wheel=(u,h,v)=>at(h,.792+u,v);
 lathe(wheel,[[-.711,.452],[-.632,.531,'705736'],[-.511,.545,'a07e4e'],[-.452,.394,'4b3724'],
  [.437,.386,'886d46'],[.508,.541,'3c3324'],[.629,.533,'796545'],[.696,.411,'996b3a']],13);
 for(const s of [-1,1]){
  for(const k of [-1,1])beam(at(.704*s,.19,.336*k),at(.704*s,.796,0),.138,.167,'473b2c');
  beam(at(.579*s,.788,0),at(.854*s,.788,0),.211,.196,'8b6b48');
 }
}
export function lockEquipment(b,o){
 const jobs=[block,guard,drum,press];
 for(const [i,[x,z,r]] of o.props.entries()){
  const at=frame(x,0,z,[.32,.84,-.39,-.46][i]);
  jobs[i](b,(x,h,z)=>at(r*x,h,r*z));
 }
}
