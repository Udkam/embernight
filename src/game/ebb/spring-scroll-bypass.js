import {scrollBed,scrollRoots} from './spring-scroll-terrain.js';

// Only the listener needs an intermediate bearing. The pin on the chart,
// the other feather and the saved pass keep their original world positions.
const {abs,floor,hypot,max,min,round,sign}=Math;
const routes=new WeakMap(),radius=32,width=radius+1,span=width*(2*radius+1);
const diagonal=Math.SQRT1_2,gridMargin=.52,walkMargin=.56,minLeg=1.25;
const keys=[[1,0],[diagonal,diagonal],[0,1],[-diagonal,diagonal],
  [-1,0],[-diagonal,-diagonal],[0,-1],[diagonal,-diagonal]];

// A metre grid along one end of the ridge. Count backwards from the
// unprinted feather. Sample the closed bed, including neighbouring pages.
// This only ranks nearby candidates. Verify the actual segments below.
function survey(a,p,wing){
  const toward=p.sides===1?-1:1;
  const cost=new Int16Array(span),queue=new Uint16Array(span);
  const first=(radius+round(p.r+1.65))*width+3;
  cost[first]=1;queue[0]=first;
  let head=0,tail=1;
  function offer(k,n,from){
    if(cost[k])return;
    const u=wing*(k%width),v=toward*(floor(k/width)-radius);
    const x=p.x+p.ux*u+p.nx*v,z=p.z+p.uz*u+p.nz*v;
    const room=scrollBed(a.seed,x,z).clearance;
    if(room<gridMargin){cost[k]=-1;return;}
    // A thin toe can cross between two clear cells. Reject only the
    // incoming edge, so a real approach from another bank can still win.
    // The midpoint is at most half a diagonal from this endpoint.
    if(room<gridMargin+diagonal){
      const du=wing*(from%width-k%width)*.5;
      const dv=toward*(floor(from/width)-floor(k/width))*.5;
      if(scrollBed(a.seed,x+du*p.ux+dv*p.nx,z+du*p.uz+dv*p.nz).clearance<gridMargin)return;
    }
    cost[k]=n;queue[tail++]=k;
  }
  while(head<tail){
    const k=queue[head++],u=k%width,n=cost[k]+1;
    for(let r=k<width?k:k-width;r<=min(k+width,span-1);r+=width){
      if(u)offer(r-1,n,k);
      offer(r,n,k);
      if(u<radius)offer(r+1,n,k);
    }
  }
  return cost;
}

// The centre ends of the two feathers are not a choice of route. Once
// someone walks out towards a shoulder, honour it even if it is longer.
function choose(a,p,u){
  if(abs(u)>1.8)return sign(u);
  const [west,east]=scrollRoots(a.seed,p.i,p.j);
  const axis=sign(p.ux);
  return axis*(west.sections.at(-1).s+axis*u<east.sections.at(-1).s?-1:1);
}

function clear(seed,x,z,dx,dz,d){
  // Stay close to a wall only at the start, so a player who already
  // followed the old cue into the rock can turn out of it.
  let t=0;
  while(t<d){
    const free=scrollBed(seed,x+dx*t,z+dz*t).clearance;
    if(free<min(.59,.376+.11*t))return false;
    t+=max(.12,free-.46);
  }
  return true;
}

export function directBearing(seed,x,z,target){
  const dx=target.x-x,dz=target.z-z,d=hypot(dx,dz);
  return d<.1||clear(seed,x,z,dx/d,dz/d,d);
}

// Estimate the remaining walk from the four corners of a landing.
// A rounded heading can otherwise put the player back on the wrong
// bank, even when it passes very close to a promising waypoint.
function remainingWalk(cost,u,v){
  let best=Infinity;
  const col=floor(u),row=floor(v);
  for(let i=col;i<=col+1;i++)for(let j=row;j<=row+1;j++){
    if(i<0||i>radius||abs(j)>radius)continue;
    const n=cost[(radius+j)*width+i];
    if(n>0)best=min(best,n+hypot(u-i,v-j));
  }
  return best;
}

// Print only a bearing that can be followed on the eight keyboard axes.
function next(a,p,x,z,u,v,path){
  const wing=path.wing,toward=p.sides===1?-1:1;
  const cost=path.cost??=survey(a,p,wing);
  const col=round(wing*u),row=round(toward*v);
  const candidates=[];
  const initial=min(walkMargin,scrollBed(a.seed,x,z).clearance);
  // A measured step into a tight corner must not invite a 180° reversal.
  const vx=x-path.x,vz=z-path.z,last=path.guide?hypot(vx,vz):0;
  for(let i=max(0,col-8);i<=min(radius,col+8);i++){
    for(let j=max(-radius,row-8);j<=min(radius,row+8);j++){
      const n=cost[(radius+j)*width+i];
      if(n<=0)continue;
      const du=wing*i-u,dv=toward*j-v,d=hypot(du,dv);
      if(d>8||d<minLeg)continue;
      const dx=du*p.ux+dv*p.nx,dz=du*p.uz+dv*p.nz;
      candidates.push({i,dx,dz,d,score:n+.38*d});
    }
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const {i,dx,dz,d} of candidates){
    if(!clear(a.seed,x,z,dx/d,dz/d,d))continue;
    let best=Infinity,lead;
    for(const [tx,tz] of keys){
      if(tx*dx+tz*dz<=0)continue;
      if(last>.25&&last<9&&vx*tx+vz*tz< -.95*last)continue;
      const du=tx*p.ux+tz*p.uz,dv=tx*p.nx+tz*p.nz;
      for(let h=.25;h<=min(8,d+.25);h+=.25){
        const X=x+tx*h,Z=z+tz*h;
        const free=scrollBed(a.seed,X,Z).clearance;
        // Leave room on both sides. If already brushing the wall, start
        // by peeling away from it. Never offer a half-metre shuffle.
        if(free<min(walkMargin,initial+.11*h))break;
        if(h<minLeg)continue;
        const remaining=remainingWalk(cost,wing*(u+h*du),toward*(v+h*dv));
        const score=hypot(dx-h*tx,dz-h*tz)+.73*max(0,1.15-free)+.44*remaining;
        if(score<best){
          best=score;lead={x:X,z:Z};
        }
      }
    }
    if(lead)return {kind:'pass',id:'pass',name:i>=12?'绕过山尾':'沿山脚绕行',...lead,detour:true};
  }
}

export function passBearing(a,p,x,z,target){
  if(target?.kind!=='pass'||!p||p.crossed||(p.sides!==1&&p.sides!==2))return target;
  const dx=x-p.x,dz=z-p.z;
  if(hypot(dx,dz)>31)return target;
  const u=dx*p.ux+dz*p.uz,v=dx*p.nx+dz*p.nz;
  let path=routes.get(a);
  if(!path||path.i!==p.i||path.j!==p.j||path.seed!==a.seed||path.sides!==p.sides||
     path.wing*u< -1.8){
    path={seed:a.seed,i:p.i,j:p.j,sides:p.sides,wing:choose(a,p,u),x,z};
    routes.set(a,path);
  }
  // Hold a chosen leg until the bend. Re-evaluate if the traveller
  // strays sideways, runs past it or deliberately takes the other end.
  if(path.guide){
    const h=path.guide,dx=h.x-path.x,dz=h.z-path.z,d=hypot(dx,dz);
    const cross=abs((x-path.x)*dz-(z-path.z)*dx),along=(x-path.x)*dx+(z-path.z)*dz;
    if(hypot(x-path.x,z-path.z)<.12||hypot(h.x-x,h.z-z)>min(1.2,d*.31)&&cross<.085*d&&
      along>=0&&along<d*d)return h;
  }
  if((v>=0?1:2)!==p.sides&&directBearing(a.seed,x,z,target)){
    path.guide=null;
    return target;
  }
  path.guide=next(a,p,x,z,u,v,path);
  path.x=x;path.z=z;
  return path.guide||target;
}
