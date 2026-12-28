import {Quaternion,Vector3} from '../../vendor/three.min.js';
import {scrollBed} from './spring-scroll-terrain.js';

const {min,max,abs,hypot,floor,sin,cos}=Math;
const ease=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const up=new Vector3(0,1,0),normal=new Vector3(),point=new Vector3(),swing=new Quaternion();

// Same metre grid, NW–SE triangles and 5 mm paper as ScrollLeaf. The key is
// a logical grid vertex: changing the page origin cannot move a planted pad.
// Keep only the immediate neighbourhood, never a history of rendered poses.
const grid=new Array(64);
function height(seed,x,z){
  const i=(x&7)+8*(z&7);
  let v=grid[i];
  if(!v||v.seed!==seed||v.x!==x||v.z!==z){
    v=grid[i]={seed,x,z,y:Math.fround(scrollBed(seed,x,z).floor+.005)};
  }
  return v.y;
}
function ground(b,x,z){
  x*=b.sign;
  const u=b.x+b.c*x+b.s*z,v=b.z-b.s*x+b.c*z;
  const i=floor(u),j=floor(v),a=u-i,d=v-j;
  const y=height(b.seed,i,j)*(1-max(a,d))+height(b.seed,i+1,j+1)*min(a,d)
    +abs(a-d)*(a>d?height(b.seed,i+1,j):height(b.seed,i,j+1));
  return (y-b.floor)/b.scale;
}

// Sample the pelvis over a whole stance rather than swapping between the
// two heel heights at toe-off. The extra flexion only affects presentation.
export function martenSlope(root,p,pose,offset){
  const q=pose.scroll;
  if(!q?.state||q.combat||pose.fight||pose.inspect||pose.story||pose.end||
    !Number.isFinite(q.ox+q.oz+p.floor))return null;
  const x=root.position.x-q.ox,z=root.position.z-q.oz;
  if(abs(x)<20&&abs(z+48)<16)return null;
  const scale=root.scale.y,yaw=root.rotation.y;
  const b={seed:q.state.seed,x,z,scale,sign:Math.sign(root.scale.x),floor:p.floor,c:scale*cos(yaw),s:scale*sin(yaw)};
  const dx=ground(b,.36,0)-ground(b,-.36,0);
  const dz=ground(b,0,.36)-ground(b,0,-.36);
  const grade=hypot(dx,dz)/.72;
  if(grade<.00001)return null;
  b.amount=ease(0,.0035,grade);
  b.dx=dx/.72;b.dz=dz/.72;
  // A low running hip already has flexion to spend on a cross-slope.
  // Counting it twice folds the uphill hock under the knee at push-off.
  const reserve=ease(.19,.4,abs(b.dx))*min(.036,max(0,-offset-.017)*.86);
  b.bend=max(0,min(.101,.17*grade)-reserve)*b.amount;
  b.air=p.z||0;
  return b;
}

// Shorten the free reach down a steep bank before the knee straightens.
// The original contact interval and every planted XZ anchor stay intact.
export function downhillReach(b,foot,side){
  const x=foot.x-side*.189,z=foot.z-.003;
  const d=hypot(x,z),drop=-b.dx*x-b.dz*z;
  if(d<=.114||drop<=.014)return;
  const span=.114+.038*Math.tanh((d-.114)/.038);
  const f=ease(.014,.059,drop)*(d-span)/d;
  foot.x-=x*f;foot.z-=z*f;
}

// Heel, metatarsals, outer pads and forward toe in Heel space, mirrored
// about X. Also support the lip of the hock which rotates with the shin.
const pads=[
  [.002,-.07076,-.04483],[.0554,-.0708,-.0127],[-.0514,-.0708,-.0127],
  [.0125,-.081,.00857],[.036,-.081,.039],[-.032,-.081,.039],[.002,-.081,.06943],
  [.061,-.079,.124],[-.057,-.079,.136],[.0826,-.0786,.148],[-.0786,-.0786,.136],
  [.061,-.079,.169],[-.057,-.079,.157],[.002,-.079,.186],[.002,-.07863,.19192],
  [.074,-.063,.198],[-.0733,-.0622,.181],[.013,-.0631,.2152]
];
const rear=[
  [.02981,-.27977,-.03773],[.0579,-.2749,-.037],[.0022,-.2719,-.0309],[.0275,-.2544,-.0743],
  [.024,-.211,-.111],[.019,-.032,.097],[.055,-.019,.081],[.044,.005,.078],
  // Inner lip beside the knee when the uphill leg tucks under the coat.
  [.01097,.01168,.08584],[.01440,-.00485,.09201]
];
function support(b,points,x,z,side,rotation){
  let y=-Infinity;
  for(const [a,h,c] of points){
    point.set(side*a,h,c).applyQuaternion(rotation);
    y=max(y,ground(b,x+point.x,z+point.z)-point.y);
  }
  return y;
}

export function slopePad(b,x,z,side,toe,lift,rotation){
  // Ease the ankle towards the slope over the pad's width, so crossing a
  // triangle edge does not flip its normal. Keep the original toe roll.
  const u=x+.068*sin(toe),v=z+.068*cos(toe);
  const dx=ground(b,u+.14,v)-ground(b,u-.14,v);
  const dz=ground(b,u,v+.14)-ground(b,u,v-.14);
  const f=b.amount*(1-ease(.016,.17,lift+b.air))/max(.28,hypot(dx,dz)/.6);
  normal.set(-dx*f,1,-dz*f).normalize();
  rotation.premultiply(swing.setFromUnitVectors(up,normal));
  return support(b,pads,x,z,side,rotation);
}

export function slopeHock(b,x,z,side,rotation){
  return support(b,rear,x,z,side,rotation);
}

// Once unloaded, fold the ankle relative to the pelvis instead of
// hoisting it by the entire height of the approaching uphill bank.
export function slopeLift(b,lift,sole,flat,delta){
  const free=ease(.004,.131,lift+b.air);
  const y=lift+sole;
  return max(sole+min(lift,.022)-b.air,y+(flat+delta-sole)*free);
}
