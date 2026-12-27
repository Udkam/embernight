import {Group} from '../../vendor/three.min.js';
import {pigments,soak} from '../shore-pigment.js';
import {carpentry,stain} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';
import {ebbEstuarySurface as water} from './depth.js';
import {bindweed} from './petal-trellis.js';
import {sharedLoam} from './petal-clay.js';
import {gardenSurface} from './garden-slate.js';
const {sin,cos,min,max,PI}=Math;
const clip=t=>max(0,min(1,t));

// Measure both edges at a fixed river station. The path bends halfway
// through the low reach. Its two shoulders do not have the same height.
function shore(plan,z,side){
 const i=plan.points.findIndex(p=>p[1]<=z),a=plan.points[i-1],b=plan.points[i];
 const cx=a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]);
 let l=1,r=5;
 for(let i=0;i<12;i++){
  const w=(l+r)/2;
  if(gradeProfile(plan,cx+side*w,z).edge>0)l=w;else r=w;
 }
 const x=cx+side*r,h=gradeProfile(plan,x,z).floor;
 return {h,at:(q,y)=>[x+side*q,y,z]};
}

// Long curved split bamboo, sewn onto the bed. Floodwater leaves the
// light, winged seeds along the inside of the weave as it falls.
function seedTrap(plan,b){
 const {beam,face}=carpentry(b);
 const rim=(u,v)=>{
  const bulge=sin(PI*u)**.79,z=-82.26-u*10.69;
  const {at}=shore(plan,z,-1);
  return at(.137+bulge*(1.226+v*.801)+.148*sin(4.82*u),
   water-.271+.432*bulge+.93*v*bulge-.163*v*sin(u*6.25));
 };
 for(let j=0;j<=46;j++){
  const a=j/46,p=rim(a,0),q=rim(a,1);
  beam(p,q,.102,.056,j%3?'84683f':'9d7942');
  if(!j)continue;
  for(const v of [.26,.56,.81,1]){
   const edge=v===1;
   beam(rim((j-1)/46,v),rim(a,v),edge?.156:.068,edge?.147:.084,edge?'bc9453':'684b32');
  }
  if(j%8===7){
   const end=rim(a,.878),seat=shore(plan,end[2],-1);
   beam(seat.at(.092,seat.h-.115),end,.114,.116,'594631');
  }
 }
 for(let i=0;i<67;i++){
  const u=.241+.49*(i*.389%1),v=.011+.45*sin(i*2.351)**4;
  const [x,h,z]=rim(u,v),r=.051+.052*cos(i*6.18)**2;
  const p=[x+.05,h+.074,z],end=[x+r,h+.182,z+r];
  face([p,[x-r,h+.159,z],end,[x+r,h+.125,z-r]],i%3?'c49e51':'e2c67f',.047);
 }
}
export function seedShore(plan,b){
 const {face,beam}=carpentry(b),{cluster}=bindweed(b);
 for(const side of [-1,1]){
  const west=side<0;
  let prev;
  for(let j=0;j<=92;j++){
   const d=66.92+j*.54,z=-d,{h,at}=shore(plan,z,side);
   const lip=clip(min((d-66.92)*.27,(116.6-d)*.41));
   const crest=west?clip(min((d-93.4)*.081,(116.6-d)*.137)):0;
   const flat=west?clip(1-Math.abs(87.4-d)*.117):0;
   const w=lip*(.824+.582*cos(d*.62)**2+.293*sin(d*1.019)**2+2.867*crest);
   const roll=crest*(.84+.63*sin(d*.761)**2);
   const top=h-.043+.091*lip*sin(d*.884)-.082*flat;
   const sill=max(top+roll-.365,water+.121*lip+.023*cos(j*2.514));
   const row=[at(-.08,h-.074),at(.107*lip,h-.046),at(.218*w,top+roll*.262),
    at(.413*w,max(top+roll*.51-.127,water+.178*lip)),at(.466*w,max(top+roll*.87-.192,water+.159*lip)),
    at(.748*w,sill),at(.831*w,min(sill-.056,water+.291*lip+.089*cos(j*1.374))),
    at(1.269*w+.25,water-.177-.185*sin(j*.944)**2),at(w*1.345+.32,water-.745)];
   if(prev){
    const swatch=crest>.17?['544932','61503d','775d39','42372d','62643c','494132','37453b','313c34']:
      ['52453c','655f4e','5a5347','443d36','63543d','384138','3a4a47','223837'];
    for(const [k,c]of swatch.entries())face([prev[k],row[k],row[k+1],prev[k+1]],c,0,.886+.153*sin(j*3.41+k*1.249));
    if(crest>.13)beam(prev[4],row[4],.139,.138,'6b4a28');
   }
   if(crest>.16&&j%2===0){
    cluster(row[4],(.83+.332*cos(j*1.31))*crest,j,9,j%4===0?2:0);
    cluster(row[5],(.921+.292*sin(j))*crest,101+j,7,j%6===4?1:0);
   }
   if((west?flat<.31:true)&&j%11<5&&lip>.78){
    const [x,h,y]=row[6];
    for(let i=0;i<8;i++){
     const a=j*3.47+i*2.69,v=.283+.613*sin(a*1.32)**2;
     const root=[x,h-.123,y];
     face([root,[x+.184*cos(a),h+v*.62,y+.252*sin(a)],[x+.437*cos(a),h+v,y+.496*sin(a)],[x+.08*cos(a+.83),h+.21,y+.171*sin(a+.83)]],
      i%2?'707040':'53613b');
    }
   }
   prev=row;
  }
 }
 seedTrap(plan,b);
}

// A pair of narrow, abraded brass inlays dies away on the first low
// slope. Nothing extends back onto the observatory's playable fan.
function lipInlay(plan,b){
 const {face}=carpentry(b);
 for(const side of [-1,1]){
  const at=(t,v)=>{
   const z=-66.911-t*(side===1?3.873:5.363),{at}=shore(plan,z,side);
   const [x]=at(-.231-.163*t-v);
   return [x,gradeProfile(plan,x,z).floor+.009,z];
  };
  for(let i=0;i<19;i++){
   const t=i/19,v=(i+1)/19,r=.077-t*.046;
   if(i>9&&sin(i*3.437+side)>.45)continue;
   face([at(t,0),at(v,0),at(v,r),at(t,r)],'a97a4a',.017,.92-.618*t);
   if(i>=8&&i%3===0){
    const reach=(i===9?.489:.274)*(1-.51*t);
    face([at(t,.096),at(t+.014,.088),at(t+.079,reach),at(t+.061,reach)],'9c7544',.012,.857-.511*t);
   }
  }
 }
}
const silt=`
 {
  vec2 p=world.xz-vec2(206.91,-89.31);
  float course=p.x+(p.y>0.?.3465:.4352)*p.y;
  float high=smoothstep(94.,108.,-world.z);
  float wet=1.-smoothstep(-.79,-.23,world.y);
  float spray=grit(world.xz*vec2(.7,1.12)+.33*coarse);
  float wear=1.-smoothstep(.72,2.63,abs(course+.25*sin(1.07*p.y))+.61*spray);
  vec3 clay=mix(vec3(.133,.148,.178),vec3(.396,.295,.175),high);
  clay=mix(clay,vec3(.147,.193,.175),wet*.793);
  clay*=.752+.267*coarse+.235*spray+.191*wear;
  float road=1.-smoothstep(2.74,3.57,abs(course));
  float dry=smoothstep(-.46,.18,world.y);
  float surface=clamp(.77+.205*road-.06*wet,.7,.974);
  c=rubbed(mix(c,clay*(.64+.36*h),surface),vec2(course,p.y),false,.681);
  c=gardenSlates(world.xz,c,wear,.21+.44*wet,h,.851*high*dry);
  float groove=(1.-smoothstep(.08,.164,abs(course)))*(1.-smoothstep(71.7,78.9,-world.z));
  float tick=smoothstep(.137,.233,fract(-world.z*.932))*(1.-smoothstep(.63,.762,fract(-world.z*.932)));
  c*=1.-.397*groove*tick;
  c+=vec3(.026,.049,.052)*wet*spray;
  c+=vec3(.038,.026,.012)*warm*(.771+.229*dry);
 }`;
export function mountSeedRun(way,batch,light,surface){
 const root=new Group(),bed=batch(),bank=batch(),soil=light.material(),bark=light.material();
 root.name=way.slug;
 soil.uniforms.printGain={value:0};bark.uniforms.printGain={value:0};
 pigments(soil);soak();
 if(soil.fragmentShader)soil.fragmentShader=gardenSurface(soil.fragmentShader).replace('if(wick.w>.001)',silt+sharedLoam+'if(wick.w>.001)');
 surface({facet:(p,c,...v)=>bed.facet(p,stain(c),...v)},way);
 seedShore(way.nursery,bank);lipInlay(way.nursery,bank);
 const lower=bed.bake(soil),upper=bank.bake(bark);
 lower.name='DrySeedway';upper.name='WovenSeedTrap';
 root.add(lower,upper);return root;
}
