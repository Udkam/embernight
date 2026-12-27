import {Group} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';
import {gardenSurface} from './garden-slate.js';
import {reedPatch} from './mayfly-rushes.js';
import {ebbEstuarySurface as water} from './depth.js';
import {crossings} from './delta.js';
import {springPaths} from './spring-paths.js';
import {buildSpringRidge,pathSections,ridgeSurface} from './spring-paths-ridge.js';
import {rampJoint} from './spring-paths-joints.js';
import {mountSpringCrossing} from './spring-paths-crossing.js';
import {buildSpringScarp,scarpSurface} from './spring-paths-scarp.js';
import {springDistance} from './spring-lens.js';

const {sin,cos,abs,min,max}=Math;
const mud=['46534a','505c4a','6a654d','766949','545b47','526050','374e47'];
const flags=['887e68','8c846c','888575','807d6a','988c73','827961','746e5e'];
const stone=['435553','616752','6c745c','566666','6d776c','4b5956'];
const cedar=['946a46','825e45','714e37','805836','81684d','7d5945','a57a50'];

// The deep panorama includes the old orchard beyond the waterworks.
// A symmetric expansion would also build distant streets behind the eye.
// Use the same depth scale as the lens and leave room for shore shadows.
export function springPanorama(f){
 const u=f.vista,d=springDistance(f),c=cos(f.theta),s=sin(f.theta);
 const up=cos(f.phi),down=sin(f.phi);
 const along=(x,z)=>s*(x-f.x)+c*(z-f.z);
 function reaches(x,z,r){
  const near=along(x,z)-r;
  const scale=1-u*(up*near-down*(f.y+2))/d;
  return abs(c*(x-f.x)-s*(z-f.z))<f.w*.5*scale+r+3&&
    -down*(near+2*r)-up*(f.y+2)<f.h*.5*scale+4;
 }
 function behind(x,z,r){
  return up*(along(x,z)-r)-down*(f.y+5)>d+3;
 }
 return {
  road(way,near){
   if(near)return !way.points.every(([x,z])=>behind(x,z,way.width+5));
   return (way===crossings.PetalsToAurora||way===crossings.DewfallToAurora)&&
    way.points.some(([x,z])=>reaches(x,z,way.width+4));
  },
  shore(o,near){
   return near?!behind(o.x,o.y,18):o.id==='Aurora'&&reaches(o.x,o.y,16);
  }
 };
}

// Retain the silt bed all the way under the worn steps. The cross-sections
// are the swept support, including its asymmetric widths at the bends.
function bed(d,at){
 const b=.164*sin(.673*d)+.085*cos(.31*d);
 const u=.672+.094*cos(d*.893)+.037*sin(2.64*d);
 return [-1,-.905,max(-.879,-u+b*.57),-.312+b,b,.31+b,min(.88,u+b*.47),.927,1]
  .map((x,i)=>at(x,-.017-.009*cos(i*1.1+d*2.117)));
}
function scarp(d,at,s,wet){
 const cut=.056*sin(2.06*d+s)+.022*cos(4.91*d+s);
 const ledge=.061+.037*sin(1.13*d+s)+.019*cos(2.36*d);
 const toe=.293+.118*sin(.92*d+s)+.071*sin(1.821*d);
 const lip=at(s,-.017-.009*cos((s>0?8.8:0)+d*2.117));
 const layer=(offset,drop)=>at(s*(1+offset),-drop);
 const root=layer(toe,0);
 root[1]=water-.147+.088*cos(d*1.63+s);
 const mid=interp(lip,root,wet?.68:.563+.107*sin(d*.83));
 const knee=interp(lip,root,.815);
 return [lip,layer(ledge,.084+cut),layer(ledge-.029,.213+cut),
  mid,[mid[0]+.083*s,mid[1]-.081,mid[2]-.129],knee,root];
}

// Split a stair into uneven flags. Worn noses, narrow joints and broken
// corners expose the continuous earthen rise rather than holes to water.
function flag(face,rows,i,j,l,r,m,n,k,colour){
 const point=(t,u,h)=>{
  const x=i+t*(j-i),a=min(j-1,Math.floor(x)),b=x-a;
  const left=l+(m-l)*t,right=r+(n-r)*t,w=left+(right-left)*u;
  return interp(rows[a].at(w,h),rows[a+1].at(w,h),b);
 };
 const chip=.042+.147*sin(k*2.13)**2;
 const corners=[[.021,chip],[.061,1-chip*.5],[.12,.984],[.87,.991],
  [.965,.863],[.976,.073],[.89,.015],[chip,.018]];
 const rim=corners.map(([t,u])=>point(t,u,-.019));
 const top=corners.map(([t,u],j)=>point(.032+t*.928,.019+.963*u,.015+.007*sin(2.472*k+j*.863)));
 const centre=point(.51,.467,.019);
 for(let j=0;j<top.length;j++){
  const a=(j+1)%top.length;
  face([rim[j],rim[a],top[a],top[j]],j<2?'90836c':'554e3e');
  face([top[j],top[a],centre],colour,0,.964+.065*cos(k*3.71+j*.56));
 }
}
function steps(rows,face,wet){
 const sides=(i,s)=>s*(.727+.097*sin(i*.425+s)+.077*cos(i*.613+s))+.089*sin(i*.381);
 const split=i=>.134*sin(i*.452)+.165*cos(i*.239);
 for(let i=1,k=0,j;i<rows.length-1;i=j,k++){
  j=min(rows.length-1,i+(k%3===0?2:3));
  // Keep the apron continuous under the existing island paving. Only
  // the last broken edge crosses onto the old clay or writing slate.
  if(rows[j].d<3.65||rows.at(-1).d-rows[i].d<(wet?4.1:2.85))continue;
  if(wet&&rows[i].d>6.4&&rows[i].d<23.5)continue;
  const l=sides(i,-1),r=sides(i,1),m=sides(j,-1),n=sides(j,1);
  if(k%4===0){
   flag(face,rows,i,j,l,r,m,n,k,flags[k%7]);
  }else{
   flag(face,rows,i,j,l,split(i),m,split(j),k,flags[k%7]);
   if(k%8!==3)flag(face,rows,i,j,split(i),r,split(j),n,k+3,flags[(k+3)%7]);
  }
 }
}

// The low road sinks into an old timber weir. Broken ends alternate
// between banks, with exposed longitudinal sleepers and sunken tie pins.
function weir(rows,{face,beam}){
 for(let i=1;i<rows.length;i++){
  const {d,at}=rows[i],last=rows[i-1].at;
  if(d<6.8||d>24.1)continue;
  const l=-.839-.105*cos(d*2.21),r=.901+.091*sin(d*2.142);
  const cut=.292*cos(d*.938)+.084*sin(2*d);
  const plank=(u,v,k)=>{
   const p=(x,t,h)=>interp(last(x,h),at(x,h),t);
   const top=.01+.009*sin(i*2.49+k*.642);
   const a=p(u,.017,top),b=p(v,.036,top-.005),c=p(v,.914,top),e=p(u,.965,top+.002);
   face([a,b,c,e],cedar[k%7],0,.961+.079*cos(d*1.91+k));
   face([a,b,p(v,.036,-.044),p(u,.017,-.044)],'4e4032');
   const y=u+(v-u)*(.318+.172*cos(i+k));
   face([p(u,.549,top+.003),p(y,.575,top+.003),p(u,.643,top+.003)],'584632');
  };
  if(i%5===0||i%7===3){plank(l,cut,i);plank(cut+.019,r,i+2);}
  else plank(l,r,i);
  for(const s of [-1,1]){
   beam(last(s*.91,-.069),at(s*.91,-.069),.147,.132,'523e32');
   if(i%5!==1)continue;
   beam(at(s*.811,-.088),at(s*1.213,-.084),.19,.149,'69533c');
   beam(at(s*1.118,-.427),at(s*1.118,.083+.091*cos(i)),.155,.187,'66563f');
   for(const h of [-.017,.021])beam(at(s*1.104,h),at(s*1.134,h),.216,.026,'ad8755');
  }
 }
}

export function buildSpringApproach(batch,way){
 const wet=way.slug==='MayflyToDewfall',rows=pathSections(way);
 const tools=carpentry(batch),{face}=tools,sprout=reedPatch(batch);
 const sides=[-1,1],strata=wet?['69513c','483c2f','485247','383d34','414f45','233a3b']:
  ['6a7055','4a5645','555d4e','334541','414b41','273c3f'];
 let prev,flanks;
 for(let i=0;i<rows.length;i++){
  const {at,d}=rows[i],next=bed(d,at),out=sides.map(s=>scarp(d,at,s,wet));
  if(prev){
   for(let j=1;j<next.length;j++){
    const col=j===1||j===8?mud[0]:mud[1+Math.floor((j+i*.143)%5)];
    face([prev[j-1],prev[j],next[j],next[j-1]],col,0,.938+.086*sin(j+d*1.12));
   }
   for(const [k,s] of sides.entries()){
    const from=flanks[k],to=out[k];
    for(let j=0;j<strata.length;j++){
     const col=j===2&&!wet?stone[Math.floor((d*1.316+k)%6)]:strata[j];
     face([from[j],from[j+1],to[j+1],to[j]],col,0,.921+.124*sin(1.91*d+s+j));
    }
    // Keep the two ends and the opening in the east shoulder bare.
    if(d<2.98||d>rows.at(-1).d-2.71||!wet&&s>0&&abs(d-10.55)<3)continue;
    if(sin(.927*d+s*2.435)+.54*cos(1.36*d)>.51&&i%2===k){
     const height=(wet?.52:.32)+.13*sin(i*1.31)**2;
     const p=interp(to[1],to[3],.115);
     // Let the plumes on the outer bank lean over water. Their old
     // easterly gust ran the tips across the ascent at the west fork.
     const grow=!wet&&s<0?reedPatch({facet:(ps,...args)=>
      batch.facet(ps.map(([x,y,z])=>[2*p[0]-x,y,z]),...args)}):sprout;
     grow(p,height,i,i%5?0:1,false,6);
    }
   }
  }
  prev=next;flanks=out;
 }
 steps(rows,face,wet);
 if(wet)weir(rows,tools);
 else rampJoint(batch,rows,way.nursery,scarp);
}

function finish(mat){
 mat.uniforms.printGain={value:0};
 if(mat.fragmentShader)mat.fragmentShader=gardenSurface(mat.fragmentShader).replace('if(wick.w>.001)',`
  {
   float east=smoothstep(231.,234.,world.x);
   float damp=1.-smoothstep(-.796,.16,world.y+.137*coarse);
   float deck=east*smoothstep(239.8,241.9,world.x)*(1.-smoothstep(257.1,259.6,world.x));
   float wood=deck*smoothstep(.028,.116,paint.r-paint.b);
   float wear=smoothstep(.663,.961,n.y);
   float wash=.51+.49*grit(world.xz*vec2(.541,.863)+.412*fine);
   // Leave the joints to the actual split stones. The old ferry apron
   // covers the first two metres in shadow, ending before the timber.
   c=gardenSlates(world.xz,c,.31*wash,.22+.57*damp,h,wear*(.587-.477*deck));
   c*=1.-.32*damp+.23*(wash-.59);
   if(wood>.04){
    float fibre=grit(vec2(world.z*2.94,world.x*36.3)+coarse*2.97);
    c+=wood*((fibre-.5)*.118+vec3(.063,.038,.017)*wash);
   }
   c+=damp*vec3(.048,.123,.146)*(.62+.38*wash);
   float apron=mix(min(-world.z-100.2,world.z+118.),min(world.x-236.05,262.-world.x),east);
   float ends=1.-smoothstep(1.97,4.14,apron);
   c*=1.-.26*wear*ends*(1.-deck);
   // A crescent of cool earth under the roots joins the broken stone
   // to the western bank. Keep the old wood warm and the weir clear.
   float fork=(1.-east)*(1.-smoothstep(1.75,5.74,abs(world.z+109.77)));
   float cork=smoothstep(.064,.133,paint.r-paint.b);
   float bruised=smoothstep(.51,.87,wash+.17*(fine-.5));
   c=mix(c,c*vec3(.54,.73,.78)+vec3(.006,.016,.018),fork*(1.-cork)*(.36+.6*bruised));
   c+=vec3(.091,.019,.004)*cork*fork;
  }
  if(wick.w>.001)`);
 return mat;
}

export function mountSpringPath(link,batch,light){
 if(link.slug==='DewfallToPetals')return mountSpringCrossing(link,batch,light);
 const {high,low,ridge}=springPaths(crossings);
 const north=link.slug===high.slug;
 if(!north&&link.slug!==low.slug)return null;
 const group=new Group(),b=batch();
 group.name=link.slug;
 buildSpringApproach(b,north?high:low);
 const ground=b.bake(finish(light.material()));
 ground.name=north?'SpringSeedSlope':'SpringWetWeir';
 group.add(ground);
 if(north){
  const tree=batch(),mat=ridgeSurface(light.material());
  mat.uniforms.printGain={value:0};
  buildSpringRidge(tree,ridge);
  const span=tree.bake(mat);
  span.name=ridge.slug;
  group.add(span);
 }
 return group;
}

export function mountSpringScarp(batch,light){
 const b=batch();
 buildSpringScarp(b);
 const mesh=b.bake(scarpSurface(light.material()));
 mesh.name='SpringNurseryScarp';
 return mesh;
}
