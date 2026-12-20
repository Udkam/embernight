import {Group} from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {carpentry,stain} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';
import {wickGround} from './wick-ground.js';
import {companyTimber} from './wick-screen.js';
import {shoulderDrain} from './wick-threshold.js';
import {mountRinse} from './wick-racks.js';

// Expose a narrow copper edge only where the sloping planks actually
// enter the water. The same edge samples as the tread give the elbow
// one smooth turn, without independent straight kerbs crossing it.
export function washCourse(b,rim,bed){
 const [l,r,t,u]=bed.bounds;
 const {face}=carpentry(rim);
 const board={facet(v,c,up,...args){
  b.facet(v,c,up,...args);
  if(up||v.length!==4)return;
  const [a,d]=v;
  if(a[2]< -37.635||a[2]> -29.03||Math.max(a[1],d[1])>-.072)return;
  // The junction with the folding wash steps has no exposed rail.
  if(a[0]<377.92&&a[2]> -33.35&&a[2]< -30.118)return;
  const edge=([x,h,z],w,k)=>{
   const f=(u,v)=>gradeProfile(bed,x+u,z+v).edge;
   const dx=f(-.037,0)-f(.037,0),dz=f(0,-.037)-f(0,.037);
   const norm=Math.hypot(dx,dz)||1;
   const lift=Math.min(1,Math.abs(h+.072)*3.11);
   return [x+dx*w/norm,h+k*lift,z+dz*w/norm];
  };
  const p=edge(a,-.054,.019),q=edge(d,-.054,.019),A=edge(a,.122,.061),B=edge(d,.122,.061);
  face([p,q,B,A],'987246');
  face([A,B,edge(d,.122,-.469),edge(a,.122,-.469)],'554334');
 }};
 contourSkin(board,{
  bounds:[l-.29,r+.29,t-.29,u+.29],pitch:.193,drop:1.516,footer:stain('3e382e'),
  sample(x,y){
   const q=gradeProfile(bed,x,y);
   return {...q,floor:q.floor+.013};
  },
  paint:()=>({colour:stain('70614e'),shade:.89})
 });
}

// Keep the old measured rise in both directions. At either end the rounded
// support is tucked under the flat deck rather than painted over its grain.
export function flyBoards(b,bed){
 const [l,r,t,u]=bed.bounds;
 contourSkin(b,{
  bounds:[l-.29,r+.29,t-.29,u+.29],pitch:.172,drop:2.57,footer:stain('4b4137'),
  sample(x,y){
   const q=gradeProfile(bed,x,y);
   return {...q,floor:q.floor+.012};
  },
  paint:()=>({colour:stain('725743'),shade:.94})
 });
}

// Find each exposed cheek of the tapered lift, including its widened
// shoulder. Its upper lip is a continuous timber sill, with a structural
// splice under the old high point, not a pair of free-standing gates.
export function flyCheek(bed,y,sign){
 const q=bed.points;
 const i=q.findIndex(p=>p[1]<=y);
 const a=q[i-1],v=q[i];
 const mid=a[0]+(v[0]-a[0])*(y-a[1])/(v[1]-a[1]);
 let lo=0,hi=6.64;
 for(let j=0;j<15;j++){
  const m=(lo+hi)*.5;
  if(gradeProfile(bed,mid+m*sign,y).edge>0)lo=m;else hi=m;
 }
 const x=mid+hi*sign;
 return [x,gradeProfile(bed,x,y).floor,y];
}

export function flySill(b,bed){
 const {face,beam,cord}=carpentry(b);
 for(const sign of [-1,1]){
  const row=t=>{
   const [x,h,z]=flyCheek(bed,-28.88-9.71*t,sign);
   const burnt=Math.min(1,t*5,(1-t)*5);
   const depth=sign<0?.303:.207;
   const at=(w,k)=>[x+w*sign,h+k,z];
   const ridge=burnt*(sign<0?.746:.241);
   return [at(.066,-h-1.46),at(.023,-.32),at(-.051,-.042),at(.029,ridge-.07),
    at(depth,ridge),at(depth+.094,-.441)];
  };
  let p=row(0);
  const apron=([x,h,z],t)=>{
   const s=Math.sin(Math.PI*t),span=s*s;
   return [[x,h,z],[x+.135*span,h-.16*span,z],[x+.253*span,h-.48*span,z],
     [x+.103*span,-1.386,z]];
  };
  for(let i=1;i<=38;i++){
   const q=row(i/38);
   for(let j=0;j<5;j++)face([p[j],q[j],q[j+1],p[j+1]],['392d2a','513522','654434','a77b50','49382d'][j]);
   if(sign>0){
    const a=apron(p[5],(i-1)/38),d=apron(q[5],i/38);
    for(let j=0;j<3;j++)face([a[j],d[j],d[j+1],a[j+1]],['805337','513b2c','393229'][j]);
   }
   p=q;
  }
  if(sign>0)continue;
  const head=row(.161)[4],peak=row(.463)[4],heel=row(.826)[4];
  const base=[peak[0]+.19*sign,-1.47,peak[2]];
  beam([peak[0],peak[1]-.04,peak[2]],base,.286,.307,'513b2c');
  for(const end of [head,heel]){
   const at=[end[0]+.176*sign,end[1]-.226,end[2]];
   beam(base,at,.211,.236,'63402e');
   beam(at,[end[0],end[1]-.173,end[2]],.207,.173,'513728');
  }
  // A continuous cloth holder on the far cheek. It never extends into
  // the clearance or produces a third line to cut on the public route.
  const lift=([x,h,z],d)=>[x-.332,h+d,z];
  const from=lift(head,.767),to=lift(heel,1.193);
  const line=cord(from,to,.227,.076,'886241',16);
  beam(head,from,.177,.169,'633728');beam(heel,to,.188,.22,'633728');
  const hem=t=>{
   const a=line(t);return [a[0]-.127,a[1]-.746-.179*Math.sin(7.1*t),a[2]];
  };
  for(let i=0;i<18;i++){
   const a=i/18,u=(i+1)/18;
   face([line(a),line(u),hem(u),hem(a)],i<2||i>15?'b19058':'73362c',0,.82+.139*Math.sin(2.35*i));
  }
 }
}
export function flyLanding(way,batch,light){
 const group=new Group(),bed=batch(),sill=batch();
 if(way.silk.kind==='cloth')washCourse(bed,sill,way.silk);
 else{flyBoards(bed,way.silk);flySill(sill,way.silk);}
 for(const id of [way.street,way.end])shoulderDrain(sill,way,id);
 group.add(bed.bake(wickGround(light)),sill.bake(companyTimber(light)));
 group.name='Backstage_'+way.slug;
 group.userData.drawBackstage=way.slug==='WickToWings'?mountRinse(group,batch,light):()=>[];
 return group;
}
