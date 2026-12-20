import {carpentry,stain,interp} from './festival-joinery.js';
import {airTravel,guideLip} from './airlock-haul.js';
import {airDock,airPull} from './airlock-layout.js';
import {crossings} from './delta.js';
import {gradeProfile} from './graded-path.js';
import {yardFinish} from './shipyard-wash.js';

const {cos,sin,PI,hypot}=Math;
export const waterHeight=.026,wetSide=4.42;

// The four shoes sit on wide mortised sleepers. Across their centre the
// rail must pass unimpeded, even when the travelling sheave is at the corner.
function mortise(b){
 const {face,beam}=carpentry(b);
 for(const [dx,dz] of airPull){
  const at=(u,h,v)=>[dx*v+dz*u,h,dz*v-dx*u];
  for(let k=-3;k<=3;k++){
   const a=k*1.33-.659,z=k*1.33+.659;
   const l=wetSide+.009,r=wetSide+.302;
   const y=.045+.007*cos(17*k+dx+.847);
   const slab=(w,h,d,t,c)=>face([at(a,h,w),at(z,h,w),at(z,t,d),at(a,t,d)],c);
   slab(l,-.031,l,y,'493225');slab(l,y,l+.053,y+.01,'c6925d');
   slab(l+.053,y+.01,r,y+.01,k%2?'89603a':'7f5730');slab(r,y+.01,r,0,'4d361b');
  }
  for(const side of [-1,1]){
   const u=side*.84;
   beam(at(u,.036,4.656),at(u,.036,airDock+.573),.137,.059,'744822');
   const a=side*(guideLip-.227),z=side*(guideLip+.386);
   face([at(a,.018,3.974),at(z,.018,4.52),at(z,.023,4.81),at(a,.023,4.81)],'765238');
  }
  for(let k=0;k<4;k++){
   const v=4.85+k*.496;
   beam(at(-.769,.017,v),at(.769,.017,v),.472,.046,k===1?'7e5733':'936640');
  }
 }
}

// A transverse section through the boathouse. The keel is propped on the
// bank, the framing rises behind the path, its broken skin faces the pool.
// One long planked form replaces a crown of equally spaced lanterns.
export function dryingHull(b){
 const {face,beam}=carpentry(b);
 const ship=(t,reach,height)=>{
  const x=3.37+t*7.67+.717*reach;
  const z=-10.61+6.19*t-.865*reach;
  return [x,height,z];
 };
 const width=t=>.72+.733*Math.pow(sin(t*PI),.79);
 const bow=t=>1.61+1.48*(1-t)**2+.91*t**4;
 const body=(t,s,k=0)=>ship(t,.49+.19*s+.91*s*s+width(t)*(.42+.24*s)+k,
   .079+s*bow(t)+.247*cos(4.62*t));
 const outer=(t,s)=>ship(t,3.96+width(t)*(.94-.62*s),.17+s*(bow(t)-.83));
 const courses=['6e482c','9e7245','845430','a06f46','75452c','8d5c36','b78851'];
 for(let i=0;i<24;i++){
  const a=i/24,z=(i+1)/24;
  const plate=(u,v,c,shade=1)=>face([u(a),u(z),v(z),v(a)],c,0,shade);
  const turn=(s,u=0)=>t=>body(t,s,u);
  const sill=(d,h)=>t=>ship(t,d,h);
  plate(sill(.1,-1.76),sill(.1,-.1),'33403b');
  plate(sill(.1,-.1),sill(.16,.12),'54493a');
  plate(sill(.16,.12),sill(.85,.097),i%2?'635344':'564c3d');
  plate(sill(.85,.097),sill(1.,.1),'39302b');
  plate(sill(1.,.1),sill(5.87,.02),'46372b');
  plate(sill(5.87,.02),sill(6.14,-1.9),'293536');
  // The inner face shows through the missing second and third strakes.
  plate(turn(-.17,.24),turn(.49,.27),'1f2324');
  plate(turn(.49,.27),turn(1,.27),'302924');
  plate(turn(1,.02),t=>outer(t,1),'543522');
  plate(t=>outer(t,1),t=>outer(t,0),'42362b');
  for(let j=0;j<7;j++){
   const gap=j===2?i>=7&&i<13:j===1?i>=9&&i<15:j===3&&i>=8&&i<11;
   if(gap)continue;
   const bottom=j/7,top=bottom+.129;
   plate(turn(bottom),turn(top),courses[j],.912+.12*cos(i*.936));
   plate(turn(top),turn(bottom+1/7,.048),'442f21');
  }
  const edge=(h,r)=>t=>ship(t,1.38+.94*width(t)+r,bow(t)+.22*cos(t*4.62)+h);
  plate(turn(.979),edge(.137,.11),'c68d53');
  plate(edge(.137,.11),edge(.198,.015),'915a34');
  plate(edge(.198,.015),edge(.213,.37),'554837');
 }
 for(const t of [0,1]){
  face([ship(t,.1,-1.69),ship(t,.1,-.1),ship(t,5.87,.02),ship(t,6.14,-1.9)],'41413a');
  face([body(t,-.17),body(t,1),outer(t,1),outer(t,0)],'3a3026');
  face([body(t,-.17),body(t,.265),body(t,1)],'46382a');
 }
 for(const [i,t] of [.018,.214,.426,.811,.981].entries()){
  const thick=i===2?.149:.242;
  let prev=ship(t,.396,.108);
  for(const v of [.16,.47,.8,1.03]){
   const p=body(t,v,-.137);
   beam(prev,p,thick,.19,i===2?'422f28':'533824');
   prev=p;
  }
  beam(ship(t,.31,.134),body(t,.12,-.17),thick+.07,.125,'735037');
 }
 // A wooden patch and a tool cut beside the leak, never a path or a goal.
 for(const [t,u,h] of [[.379,.04,.097],[.55,.067,.097],[.578,.079,.109]]){
  beam(body(t,.031,-.093),body(t+u,.22,-.079),h,.112,'c79864');
 }
}

export function slipPlinth(b,o){
 const {edge}=o;
 const lanes=Object.values(crossings).filter(p=>p.street===o.id||p.end===o.id);
 const atMouth=([u,,v])=>{
  const x=u+o.x,z=v+o.y;
  return lanes.some(p=>{
   const graded=p.bank||p.lung||p.reed;
   if(graded)return gradeProfile(graded,x,z).edge>-.25;
   const len=p.points.length;
   const [ax,az]=p.points[p.street===o.id?0:len-1];
   const [bx,bz]=p.points[p.street===o.id?1:len-2];
   return Math.abs((x-ax)*(bz-az)-(z-az)*(bx-ax))<hypot(bx-ax,bz-az)*(p.width*.5+.33)&&hypot(x-ax,z-az)<8.1;
  });
 };
 const {face}=carpentry(b);
 for(let j=0;j<edge.length;j++){
  const a=edge[j],z=edge[(j+1)%edge.length],count=Math.ceil(hypot(a[0]-z[0],a[1]-z[1])/.68);
  const cut=(t,k,h)=>{const p=interp(a,z,t);return [p[0]*k,h,p[1]*k];};
  for(let i=0;i<count;i++){
   const s=i/count,t=(i+1)/count;
   const course=(l,h,r,y,c,u=1)=>face([cut(s,l,h),cut(t,l,h),cut(t,r,y),cut(s,r,y)],c,0,u);
   const tint=.958+.081*sin(4.619*i+.238*j);
   if(!atMouth(cut((s+t)*.5,1,0))){
    course(.971,-.021,.999,.042,'766041',tint);
    course(.999,.042,1.008,-.026,'8c7151',tint);
   }
   course(1.008,-.026,1.009,-.238,'69553d',tint);
   course(1.009,-.238,1.006,-.346,'453a30');
   course(1.006,-.346,1.029,-.697,'555749',tint);
   course(1.029,-.697,1.075,-1.923,'304542',tint);
  }
 }
}

export function mountTrialBasin(o,group,batch,light){
 const coping=batch(),floor=batch(),pool=batch();
 floor.cap(o.edge,-.008,stain('635c4c'));
 pool.cap([[-wetSide,-wetSide],[wetSide,-wetSide],[wetSide,wetSide],[-wetSide,wetSide]],waterHeight,stain('234742'));
 mortise(coping);slipPlinth(coping,o);dryingHull(coping);
 const wash=yardFinish(light,'pool');
 for(const [name,b,m] of [['WetSlip',floor,yardFinish(light,'trial')],['Bailer',pool,wash],['Lapstrake',coping,yardFinish(light)]]){
  const q=b.bake(m);q.name=name;group.add(q);
 }
 return (s,f)=>{
  const pos=airTravel(s,f.reduced);
  wash.uniforms.poolData.value=[f.reduced?0:s.now,pos?.draw?pos.x:20,pos?.draw?pos.y:20,pos?.sealed?0:1-(pos?.clamp||0)];
 };
}
