import {areas} from '../land.js';
import {gradeSupport} from '../tide/ground.js';
import {springFieldAt} from './spring-fields.js';
import {scrollFoot} from './spring-scroll-foot.js';
import {scrollSample} from './spring-scroll-terrain.js';

const {min,max,abs,sin,cos,hypot,PI}=Math;
const shadow=[.027,.134,.185],wash=[.091,.406,.465],ice=[.647,.93,.936];
const clay=[.196,.084,.043],ochre=[.664,.321,.093],husk=[.964,.749,.392];
const unit=x=>min(1,max(0,x));

// X and Y are the game's horizontal axes. As for the damp scarf, reflect
// the real animation pad through the travelling plane before the yaw.
export function dashPad(q,side){
  const k=side<0?'L':'R',a=q.bearing??q.yaw;
  if(!Number.isFinite(q['padx'+k]))return q;
  const toe=q['padtoe'+k];
  const w=-q['padx'+k]-.102*sin(toe),d=q['padz'+k]+.102*cos(toe);
  return {x:q.x+w*sin(a)+d*cos(a),y:q.y-w*cos(a)+d*sin(a),floor:q.floor};
}

// Keep overpasses dry. The two free fields paint their own contacts.
// On paper, use exactly the two floor triangles used by the ankle solver.
export function dashFloor(p,x,y,h=0){
  const page=scrollFoot(p);
  return page?scrollSample(page,x,y).floor:gradeSupport({x,y},.02,h,p)?.floor??h;
}
export function dashBed(p,q){
  const page=scrollFoot(p);
  if(page){
    const hit=scrollSample(page,q.x,q.y);
    if(hit.clearance<0)return null;
    return {...q,floor:hit.floor,wet:hit.water>.29};
  }
  if(springFieldAt(q.x,q.y))return null;
  const floor=dashFloor(p,q.x,q.y,q.floor);
  const x=q.x-areas.Aurora.x,y=q.y-areas.Aurora.y;
  const wet=abs(floor)<.06&&hypot((x-.372*y+.552+.737*sin(y*.56))*.125,(y+3.43)*.112)<.84;
  return {x:q.x,y:q.y,floor,wet};
}

// Three pairs of triangles close each drop around its velocity, with a
// single narrow glint on the upper facet. No view vector or render clock.
function fleck(x,y,z,a,tilt,length,width,k,wet,trace,dye){
  const dx=cos(a),dy=sin(a),ca=cos(tilt),sa=sin(tilt);
  const dark=wet?shadow:clay,light=wet?ice:husk,body=wet?wash:ochre;
  const tip=[x+dx*ca*length,y+dy*ca*length,z+sa*length,light,k*.68];
  const tail=[x-dx*ca*length*1.61,y-dy*ca*length*1.61,z-sa*length*1.61,dark,k*.12];
  function edge(u,h,c,power){
    const d=width*sa*h;
    return [x-d*dx-width*u*dy,y-d*dy+width*u*dx,z+width*ca*h,c,k*power];
  }
  const top=edge(.16,1,light,.93),left=edge(-1,-.46,body,.47),right=edge(.79,-.61,dark,.68);
  dye.ribbon(tip,left,right,tail);
  dye.ribbon(tip,right,top,tail);
  trace.ribbon(tip,top,left,tail);
}

// The event stamp stays fixed while the pawn turns or moves on. Each
// flight is independent; time is in simulation seconds, even in hit stop.
// Effective gravity matches the short hop of the marten, not a 1 s loop.
function grains(p,q,a,t,life,gain,count,trace,dye){
  const wet=q.wet;
  for(let j=0;j<count;j++){
    const sign=j%2?-1:1;
    const age=t-[.008,.019,.014,.034,.027,.043][j];
    const flight=min(life*.93,.173)-.008*(j%3)-.004*j;
    if(age<=0||age>=flight)continue;
    const u=age/flight,turn=a+sign*(.54+.31*j+.17*sin(7*j));
    const vx=cos(turn),vy=sin(turn),speed=wet?4.35-.31*j:2.84-.37*j;
    const dist=.084+speed*age;
    const x=q.x+vx*dist,y=q.y+vy*dist;
    const height=wet?q.floor:dashFloor(p,x,y,q.floor);
    const force=wet?43:38;
    const z=height+(wet?.077:.116)+force*age*(flight-age);
    const tilt=wet?Math.atan2(force*(flight-2*age),speed):.93*sin(6*u+j*2.2);
    const k=gain*unit(age/.012)*unit((flight-age)/.032);
    const r=(wet?.031-.0027*j:.043-.005*j)*unit(age/.011);
    fleck(x,y,z,wet?turn:turn+sign*4.2*u,tilt,r*(wet?1.35+.83*abs(1-2*u):2.1),r,k,wet,trace,dye);
  }
}

// The compressed front of the pad pushes a narrow, uneven crease in two
// directions. Its underside falls back first. The loose beads carry on.
export function kickWater(p,q,a,t,life,level,detail,trace,dye,small=false){
  const u=t/life;
  if(!(u>=0&&u<1)||!q||!level)return;
  const gain=level*(1-u*u);
  if(!q.wet){
    grains(p,q,a,t,life,gain,detail?3:1,trace,dye);
    return;
  }
  const n=small?3:detail?6:4;
  const wave=1-(1-u)**2,pressure=unit(t/.029)*(1-wave);
  for(const side of [-1,1]){
    let prev;
    for(let i=0;i<=n;i++){
      const f=i/n,v=f+(side*.054)*sin(PI*f),span=sin(PI*f);
      const turn=a+side*(.23+v*(side>0?1.84:2.21)+.19*wave);
      const nx=cos(turn),ny=sin(turn);
      const d=.087+(.557+.083*side)*wave*(.84+.19*v)+.077*span;
      const x=q.x+nx*d,y=q.y+ny*d;
      const floor=scrollFoot(p)?dashFloor(p,x,y,q.floor):q.floor;
      const ridge=span*(.72+.28*sin(v*13.2+side*2.1-2*wave));
      const height=ridge*(.019*(1-u)+.357*pressure);
      const w=(.084+.083*pressure)*span;
      const k=gain*span;
      const inside=[x-nx*w,y-ny*w,floor+.021,shadow,k*.74];
      const curl=[x+nx*w*.36,y+ny*w*.36,floor+.028+height,wash,k*.62];
      const tip=[x+nx*w*.68,y+ny*w*.68,floor+.034+height+.035*ridge,ice,k*(.36+.49*ridge)];
      if(prev){
        dye.ribbon(prev[0],prev[1],inside,curl);
        trace.ribbon(prev[1],prev[2],curl,tip);
      }
      prev=[inside,curl,tip];
    }
  }
  grains(p,q,a,t,life,level,small?1:detail?6:2,trace,dye);
}
