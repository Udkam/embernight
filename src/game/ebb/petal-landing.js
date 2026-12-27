import {carpentry,stain} from './festival-joinery.js';
import {pigments,soak} from '../shore-pigment.js';
import {gradeProfile} from './graded-path.js';
import {bindweed} from './petal-trellis.js';
import {seedhousePoint} from './seedhouse.js';
import {sharedLoam} from './petal-clay.js';
import {gardenSurface} from './garden-slate.js';
const {atan2,cos,sin,PI,max,min}=Math;

// Only the final reach from Dewfall is embedded in the cold frames.
// Cover the outer swept corner with a curved shoe, keep the old western
// edge and the through channel, and leave the upstream reach unchanged.
export function dewLanding(b,link,at,length,w,prior){
 const {face,beam}=carpentry(b);
 const here=(s,v,h)=>{const [x,z]=at(s,v);return [x,h,z];};
 const [[x,z],[cx,cz],[dx,dz]]=link.points;
 const a=atan2(cz-z,cx-x)+PI/2,k=atan2(dz-cz,dx-cx)+PI/2;
 const tread=t=>[cx+w*cos(t),cz+w*sin(t)];
 for(let i=0;i<6;i++){
  const lo=tread(a+(k-a)*i/6),hi=tread(a+(k-a)*(i+1)/6);
  b.cap([[cx,cz],lo,hi],-.082,prior,0,.827);
  b.side(lo,hi,-1.52,-.074,stain('423944'));
 }
 const size=Math.ceil(length/.716);
 const top=d=>-.063+.052*min(max((d-1.14)*.227,0),1);
 const plank=(d,l,r)=>[here(d,l,top(d)),here(d,r,top(d))];
 for(let i=0;i<size;i++){
  const u=i*length/size,v=(i+1)*length/size;
  const start=plank(u,-w,w),end=plank(v,-w,w);
  const ink=['6c5c50','806852','735f54','6d5541'][i%4];
  // Upstream timber is painted in linear space. Fade its stain down
  // the run before the shelter, without a colour seam at the corner.
  const from=parseInt(prior,16),to=stain(ink),mix=min(1,.08+.119*i);
  let colour=0;
  for(const bit of [16,8,0])colour|=Math.round(((from>>bit)&255)*(1-mix)+((to>>bit)&255)*mix)<<bit;
  b.facet([...start,end[1],end[0]],colour,true,0,.891+.144*sin(i*3.74));
  const seam=plank(u+.034,-w,w);
  face([start[0],start[1],seam[1],seam[0]].map(([x,y,z])=>[x,y+.005,z]),'382d31');
  if(i===size-1)continue;
  for(const hand of [-1,1]){
   const sign=hand*w,f=d=>max(0,min(1,(d-4)*.123)),tt=sign*(.95+.033*sin(3*i+hand));
   const atBed=d=>here(d,sign*(1.067+f(d)*.421+f(d)*.215*sin(d*.734)), -.881+.15*sin(.67*d));
   const foot=d=>here(d,sign*(1.179+.629*f(d)),-1.357);
   const next=atBed(v),current=atBed(u);
   face([here(u,sign,top(u)),here(v,sign,top(v)),next,current],'5c5040',0,.838+.113*sin(i*1.88));
   face([current,next,foot(v),foot(u)],'333542');
   if(u>length-3.745)continue;
   beam(here(u,sign,top(u)-.074),here(v,sign,top(v)-.074),.198,.219,'514139');
   if(i%4===2)beam(here(u,tt,top(u)-.031),here(u+.09,tt,top(u)-.031),.27,.149,'8a714b');
  }
 }
}

// Trace the complete bend of the raised nursery. Keep the house on its
// surveyed northern footing, and the southern basin at the real seed board.
export function dawnSlope(plan,b){
 const {face,beam}=carpentry(b),{cluster}=bindweed(b);
 for(const side of [-1,1]){
  let prev;
  const start=side>0?233.153:232.23;
  for(let i=0;i<=47;i++){
   const x=start+i*((side>0?253.964:251.42)-start)/47;
   const n=plan.points.findIndex(p=>p[0]>=x);
   const a=plan.points[n-1],z=plan.points[n],y=a[1]+(x-a[0])*(z[1]-a[1])/(z[0]-a[0]);
   let l=1,r=7;
   for(let j=0;j<12;j++){
    const u=(l+r)/2;
    if(gradeProfile(plan,x,y+u*side).edge>0)l=u;else r=u;
   }
   const edge=y+r*side,h=gradeProfile(plan,x,edge).floor;
   const f=max(0,sin(i*PI/47))**.541;
   const reach=f*((side>0?4.602:2.322)+.384*cos(i*.613)+.152*sin(i*1.841));
   const pt=(v,u)=>[x,h+u,edge+v*side];
   const row=[pt(-.119,-.081),pt(.068,-.054),pt(.157*reach,-.09-.141*f),
    pt(.261*reach,-.201-.113*sin(i*1.61)**2),pt(.315*reach,-.611),
    pt(.724*reach,-.861+.136*cos(i*1.09)),[x,-.918,edge+.84*reach*side],[x,-1.792,edge+reach*side]];
   if(prev){
    for(const [k,c]of ['674d3d','75654c','69553e','493833','46453a','41423b','2e3440'].entries())
      face([row[k],prev[k],prev[k+1],row[k+1]],c,0,.863+.151*cos(i*1.263+k));
    if(side>0&&f>.411)beam(prev[3],row[3],.136,.097,'815742');
   }
   // Leave the southern fork free where the root meets the nursery.
   if(f>.4&&(x<241.1||x>(side>0?249.88:247.81))&&i%2===0){
    cluster(row[5],f*(.912+.278*sin(2.47*i)),i+61,8,i%4===0?2:0);
    if(side>0&&i%4===0)cluster(row[3],f*.496,i+91,7,0);
   }
   prev=row;
  }
 }
 // Seeds in shallow, porous bamboo trays. The racks are lashed to the
 // two existing posts below the roof, beyond the walkable lip.
 const t=seedhousePoint;
 for(const u of [-1.541,1.541]){
  beam(t(u,.226,-.17),t(u,2.64,-.17),.086,.084,'6c4633');
 }
 for(let i=0;i<2;i++){
  const h=1.063+i*.662;
  beam(t(-1.62,h,-.15),t(1.607,h,-.15),.107,.114,'bc915c');
  for(let j=0;j<3;j++){
   const x=-1.038+j*1.023,r=.428-.033*cos(j*4.117+i);
   const at=(a,v,d)=>t(x+r*d*cos(a),h+.122+v-.211*d*sin(a),-.096+r*d*sin(a));
   for(let k=0;k<10;k++){
    const a=k*PI/5,e=a+PI/5;
    face([at(a,0,0),at(a,0,1),at(e,0,1)],'71603c');
    face([at(a,0,1),at(a,.089,1),at(e,.089,1),at(e,0,1)],'c78e47');
    if(i===0&&j===2)continue;
    const p=at(a,.13,.617);
    face([p,at(a+.21,.095,.31),at(e,.119,.59)],k%3?'d6b16c':'bb8145',.024);
   }
  }
 }
}

export function dawnEarth(m){
 if(!m.fragmentShader)return;
 pigments(m);soak();
 m.fragmentShader=gardenSurface(m.fragmentShader).replace('if(wick.w>.001)',`
  {
    float course=world.z+129.088+.171*(world.x-230.308)+.237*max(0.,world.x-244.428);
    float farBank=smoothstep(240.,252.6,world.x);
    float height=smoothstep(.24,1.14,world.y);
    float bank=smoothstep(.95,2.66+1.428*height,abs(course)+.359*coarse);
    float lichen=grit(world.xz*vec2(.59,2.65)+.29*coarse);
    vec3 clay=mix(vec3(.392,.314,.227),vec3(.159,.181,.154),bank);
    clay=mix(clay,vec3(.192,.201,.293),farBank*.935);
    clay*=.671+.239*coarse+.288*lichen;
    clay=rubbed(clay,vec2(world.x,course),false,.678);
    clay=gardenSlates(world.xz,clay,1.-bank,.145+.49*bank,1.,.941-.57*farBank);
    clay=mix(clay*.274,clay,smoothstep(-.918,.727,world.y)+.13*(1.-height));
    c=mix(c,clay*(.55+.45*h)+.04*warm,.957);
  }
  ${sharedLoam}
  if(wick.w>.001)`);
}
