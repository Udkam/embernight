// All positions below use simulation XYZ (Z is height). Trace is additive,
// dye is translucent. Both streams already depth-test against the actors.
const {min,max,cos,sin,PI,hypot}=Math;
const pearl=[1,.977,.837],amber=[1,.579,.168],jade=[.135,.896,.828],sea=[.017,.191,.212];
const gold=[.574,.181,.039],slate=[.02,.051,.107],ice=[.743,1,.951],rose=[1,.381,.135];
const unit=t=>min(1,max(0,t));
const ease=t=>{const x=unit(t);return x*x*(3-2*x);};
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
const mag=a=>hypot(a.x,a.y,a.z);
const cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const vec=(a,b,c)=>({x:a.x+b.x*c,y:a.y+b.y*c,z:a.z+b.z*c});
function normal(v,fallback){
 const m=mag(v);
 return m>1e-7?{x:v.x/m,y:v.y/m,z:v.z/m}:fallback;
}
const up={x:0,y:0,z:1},zero={x:0,y:0,z:0};

// Cutting edge in Moonblade space. Use the same three sampled landmarks
// for the bright bevel, the raised back, gilding and struck material.
export const hook=[[.404,-.07],[.531,-.106],[.734,-.123],[.931,-.082],[1.093,.001],
 [1.226,.038],[1.328,.059],[1.461,.103],[1.615,.209],[1.732,.357],[1.801,.498]];
export function bevelPoint(z,y){
 const [bz,by]=hook[6],[hz,hy]=hook[2],[tz,ty]=hook[10];
 const area=(hz-bz)*(ty-by)-(hy-by)*(tz-bz);
 const h=((z-bz)*(ty-by)-(y-by)*(tz-bz))/area;
 const t=((hz-bz)*(y-by)-(hy-by)*(z-bz))/area;
 const axis=(heel,belly,tip)=>belly+h*(heel-belly)+t*(tip-belly);
 return ({heel,belly,tip})=>({
  x:axis(heel.x,belly.x,tip.x),y:axis(heel.y,belly.y,tip.y),z:axis(heel.z,belly.z,tip.z)
 });
}
// Match billhook() in spring_marten.py. Five linear faces per Catmull-Rom
// segment. Resolve the local coordinates once, never resample the skeleton.
const edge=Array.from({length:51},(_,i)=>{
 const k=min(9,Math.floor(i/5)),u=i/5-k;
 function coordinate(j){
  const a=hook[max(0,k-1)][j],b=hook[k][j],c=hook[k+1][j],d=hook[min(10,k+2)][j];
  return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(-a+3*b-3*c+d)));
 }
 return bevelPoint(coordinate(0),coordinate(1));
});
const nick=edge[40];

// A real impact can be seen first on a frame after hit stop. Recover the
// blade on that step once, not the blade already coming back to the wrist.
const touches=new WeakMap(),painted=new WeakMap();
// contact.height is the HUD's chest-height estimate. A cut through the
// lower robe still hits the same column of material at a different height.
const gap=(a,b)=>a.x*b.x+a.y*b.y+.29*a.z*b.z;
function nearest(now,prior,mark,source){
 const target={x:mark.x,y:mark.y,z:(mark.floor??0)+mark.height};
 let a=edge[0](now),best=Infinity,site,along,index,k0;
 for(let i=1;i<edge.length;i++){
  const b=edge[i](now),ab=sub(b,a);
  const k=unit(gap(sub(target,a),ab)/max(1e-9,gap(ab,ab)));
  const p=vec(a,ab,k),r0=sub(target,p),d=gap(r0,r0);
  if(d<best){
   best=d;site=p;along=normal(ab,up);index=i;k0=k;
  }
  a=b;
 }
 if(index==null)return;
 const l=edge[index-1](prior),r=edge[index](prior);
 const sweep=sub(site,vec(l,sub(r,l),k0)),angle=mark.a??source.a;
 const outward={x:cos(angle),y:sin(angle),z:0};
 const direction=normal(sweep,outward);
 // Long reach can touch the opponent while the metal is still short.
 // Keep the chip on the struck material, never bridge the air with a ray.
 const direct=best<.94**2&&site.z>=(mark.floor??0)+.044&&site.z<=target.z+1.08;
 return {at:direct?site:target,along,direction,outward,direct,key:source.key};
}
// A finish also emits a streak after the cut (after the ground smash
// for a dive). Do not claim another counter or a stagger's extra chips.
function streakOf(s,f,mark){
 if(!f.heavy||f.side==null)return;
 const next=s.fx.find(v=>v.serial>f.serial&&v.t===f.t&&(v.kind==='streak'||v.kind==='cut'));
 if(next?.kind==='streak'&&!next.enemy&&next.time===.211&&next.a===f.a&&next.side===f.side&&next.tone===f.tone&&
    next.height===1.106&&hypot(next.x-mark.x,next.y-mark.y)<1.7)return next;
}
export function pinBlade(s,f,path,sampleAt){
 if(f.kind!=='cut'||!f.hit||f.enemy||!s.spring||!s.p||!path?.length||!s.fx?.length)return;
 let now,prior;
 for(const mark of s.fx){
  if(mark.kind!=='contact'||mark.enemy||mark.t!==f.t||mark.t<0||mark.t>=mark.time||
    !(mark.target>0)||mark.guardSerial!=null||!(mark.serial<f.serial)||
    !['edge','weight','break'].includes(mark.response)||touches.has(mark))continue;
  if(!Number.isFinite(mark.height)||!(hypot(mark.x-f.x,mark.y-f.y)<=f.r+.74))continue;
  if(s.fx.find(v=>v.kind==='cut'&&!v.enemy&&v.t===mark.t&&v.serial>mark.serial)!==f)continue;
  if(!now){
   now=f.t>0?sampleAt?.(f.t):path.at(-1);
   if(!now)return;
   prior=sampleAt?.(f.t+1/120)??path.at(-2)??now;
  }
  const hit=nearest(now,prior,mark,f);
  if(hit)touches.set(mark,{...hit,owner:s.p,streak:streakOf(s,f,mark)});
 }
}

// Only a contact handled by this 3D pass replaces an older fleck. Keep
// parries, incoming blows, reduced motion and a canvas-only view separate.
export const bladeImpact=(s,f)=>s.spring===true&&!!s.p&&touches.get(f)?.owner===s.p;
export function bladePainted(s,f){
 return s.spring===true&&painted.get(f)===s.p&&!!s.p;
}

// Dissolve the brush at a sharp turnaround. Equal-time samples of the
// blade's sweep perpendicular to the edge determine its ink load.
function pressure(path,j){
 const a=path[max(0,j-1)],p=path[j],b=path[min(path.length-1,j+1)];
 const blade=normal(sub(p.tip,p.heel),up);
 const v=sub(b.tip,a.tip),flow=sub(v,vec(zero,blade,dot(v,blade)));
 const speed=mag(flow)*(a===p||b===p?1:.5);
 const turn=dot(normal(sub(p.tip,a.tip),blade),normal(sub(b.tip,p.tip),blade));
 return (.14+.86*ease((speed-.018)/.41))*(a===p||b===p?1:.22+.78*ease((turn+.82)/1.32));
}

// Use the camera only to reserve a little clear paper around the cheek.
// All vertices, including the split hairs, remain in the moving blade frame.
function cheek(frame,s){
 const a=frame.theta||0,b=frame.phi??.75,c=cos(a),h=sin(a),k=sin(b),r=cos(b);
 const p=s.p,z=(p.floor||0)+(p.z||0)+1.34;
 return q=>{
  const x=q.x-p.x,y=q.y-p.y;
  return .24+.76*ease((hypot(c*x-h*y,(q.z-z)*r-(x*h+y*c)*k)-.36)/.47);
 };
}
// Round a long, fast change of bearing only. Retain every recorded tip,
// skip actual direction reversals and leave the ink under it ragged.
function between(path,i,left,right){
 if(i<2||i+1>=path.length)return;
 const a=path[i-2].tip,b=path[i-1].tip,c=path[i].tip,d=path[i+1].tip;
 const v=sub(c,b),length=mag(v);
 if(length<.16)return;
 const turn=dot(normal(sub(c,a),up),normal(sub(d,b),up));
 if(turn<.18||turn>.975)return;
 const offset=sub(sub(b,a),sub(d,c));
 const k=min(1/16,.103*length/max(1e-8,mag(offset)));
 return [0,1,2].map(j=>{
  const p=left[j],q=right[j];
  return [(p[0]+q[0])*.5+k*offset.x,(p[1]+q[1])*.5+k*offset.y,
   (p[2]+q[2])*.5+k*offset.z,p[3],(p[4]+q[4])*.5];
 });
}
export function swordWake(path,f,dye,gain,reverse,hot,detail,trace,frame,s){
 const n=path.length-1;
 if(n<1)return;
 const wheel=f.key==='wheel',dive=f.key==='dive',lift=f.key==='lift',draw=f.key==='draw';
 const rim=hot?amber:jade,mid=hot?gold:sea,lip=hot||wheel&&f.index===2?pearl:ice;
 const flank=draw?-.87:dive?-.69:lift?1.07:wheel&&f.index===2?-1:.62;
 const mask=cheek(frame,s),heavy=f.heavy||lift;
 const split=detail&&!wheel,wet=f.hit?1:.76;
 let prev;
 for(let i=0;i<=n;i++){
  const p=path[i],u=i/n,tip=p.tip,elbow=nick(p);
  const edge=sub(elbow,tip),shaft=sub(p.heel,tip);
  const normalV=normal(cross(edge,shaft),up);
  const load=pressure(path,i),arch=sin(PI*u),wake=gain*ease(u*2.54);
  const spread=(.10+.9*arch)*(.39+.61*load);
  const width=(dive?.82:draw?.44:lift?.64:heavy?.71:.53)*spread;
  const ink=wet*wake*load*mask(p.belly);
  const glow=wake*mask(tip);
  const bristle=flank*spread*(.043+.037*load);
  const at=(d,side,c,a)=>[tip.x+d*edge.x+side*normalV.x,
   tip.y+d*edge.y+side*normalV.y,tip.z+d*edge.z+side*normalV.z,c,a];
  // The pearl line ends on the actual point, even on a frame of hit stop.
  const row=[
   at(0,0,lip,glow*(.71+.26*load)),
   at(.31*width,0,rim,glow*(.27+.48*load)),
   at(width,0,rim,0)
  ];
  // A deliberate empty interval separates the bright bevel and the ink
  // on the flat. Reverse cuts leave room for the short second edge.
  const bite=(draw?.39:dive?.31:lift?.24:.26)+.042*sin(5.1*u);
  const w=(reverse?.24:heavy?.37:.29)*spread;
  const hair=(d,side,c,a)=>[tip.x+d*shaft.x+side*normalV.x,
   tip.y+d*shaft.y+side*normalV.y,tip.z+d*shaft.z+side*normalV.z,c,a];
  row.push(hair(bite,0,mid,0),hair(bite+.18*w,bristle,mid,.79*ink),
   hair(bite+.42*w,bristle*.64,rim,.61*ink),hair(bite+w,0,slate,0));
  // Split white at the break of the wrist. The lift forks upward from
  // the heel; the dive leaves two much longer, converging strands.
  const count=split?(lift||dive?3:2):1;
  for(let j=0;j<count;j++){
   const run=unit((u-.07*j)/(j===1?.77:1)),taper=sin(PI*run);
   const x=bite+w*(.24+.37*j)+(lift?.27*(1-u):dive?.18*u:.042*sin(9*u+3*j));
   const rise=bristle*(1.57+j*.5)*taper;
   const a=ink*taper*(j?.68:.92);
   row.push(hair(x,rise,j===1?rim:pearl,a),
    hair(x+(.023+.039*load)*taper,rise+.017*taper,mid,0));
  }
  if(prev){
   const mid=split&&between(path,i,prev,row);
   if(mid){
    trace.ribbon(prev[0],prev[1],mid[0],mid[1]);
    trace.ribbon(prev[1],prev[2],mid[1],mid[2]);
   }
   const before=mid||prev;
   trace.ribbon(before[0],before[1],row[0],row[1]);
   trace.ribbon(before[1],before[2],row[1],row[2]);
   for(let j=3;j<6;j++)dye.ribbon(prev[j],prev[j+1],row[j],row[j+1]);
   for(let j=7;j<row.length;j+=2)dye.ribbon(prev[j],prev[j+1],row[j],row[j+1]);
  }
  prev=row;
 }
}

// Low strokes can cut behind the lower edge of a wide coat. Catch the
// brief reflection on that material's near side. Its axis follows the
// strike and its centre projects onto the steel. The actual debris and
// its launch position remain fixed in the world whichever way we look.
function glint(mark,hit,s,frame,trace,tint,power,mask){
 const {at,direction,along,outward}=hit;
 const radius=s.enemies?.find(e=>e.id===mark.target)?.r;
 if(!radius||!hit.direct||frame.vista&&!(frame.shoulder&&frame.boom>0))return;
 const theta=frame.theta||0,phi=frame.phi??.75;
 let toward={x:sin(theta)*cos(phi),y:cos(theta)*cos(phi),z:sin(phi)};
 if(frame.vista){
  // springLens divides by 1 - depth * vista / boom. Slide along the
  // corresponding sight line, not the optical axis of a close camera.
  const fromFocus={x:at.x-frame.x,y:at.y-frame.z,z:at.z-frame.y};
  toward=normal(vec(toward,fromFocus,-frame.vista/frame.boom),toward);
 }
 const r=hypot(toward.x,toward.y);
 if(r<.2)return;
 const a=toward.x/r,b=toward.y/r;
 const x=mark.x+.694*radius*outward.x-at.x,y=mark.y+.694*radius*outward.y-at.y;
 const side=x*b-y*a,width=.89*radius,depth=x*a+y*b;
 // When the weapon is already on the near side, keep its own spark.
 if(depth<=0||Math.abs(side)>width)return;
 const front=depth+Math.sqrt(max(0,width*width-side*side));
 const offset=min(1.86,(front+.044)/r,((mark.floor||0)+mark.height+1.13-at.z)/max(.2,toward.z));
 const light=vec(at,toward,max(0,offset));
 const span=mark.response==='edge'?.18:mark.response==='break'?.29:.241;
 const face=normal(cross(toward,direction),normal(cross(toward,along),up));
 const cut=normal(cross(face,toward),along);
 const a0=power*ease((mask(at)-.28)/.69)*ease(depth/(.39*radius));
 if(a0<.01)return;
 function point(u,v,c,g){
  const p=vec(vec(light,cut,span*u),face,span*v);
  return [p.x,p.y,p.z,c,g*a0];
 }
 trace.ribbon(point(-.83,-.06,tint,0),point(-.03,.14,tint,.93),
  point(0,-.137,pearl,1),point(1.43,.06,tint,0));
 trace.ribbon(point(-.31,-.49,tint,0),point(.074,.025,ice,.91),
  point(-.107,0,pearl,.97),point(.43,.91,tint,.04));
}

// Each flake is a folded sliver: one warm lit ridge and one dark facet.
// They are thrown from the pinned edge, not from a moving actor centre.
export function edgeFlecks(mark,s,frame,trace,dye,warning){
 if(frame.reduced||!bladeImpact(s,mark)||mark.t<0||mark.t>=mark.time)return false;
 const hit=touches.get(mark),{at,along,direction,outward,direct,key,streak}=hit;
 const strong=mark.response!=='edge',broken=mark.response==='break';
 const metal=mark.material==='metal',china=mark.material==='china';
 const lift=key==='lift',dive=key==='dive',rise=lift||key==='draw';
 const tint=broken||metal?amber:china?ice:mark.material==='wood'?rose:jade;
 const time=mark.t/mark.time,run=1-(1-time)**2;
 const level=(1-time*time)*(warning?.53:1)*(direct?1:.67);
 const count=warning||frame.quality===0?3:broken?9:strong?7:5;
 const floor=(mark.floor||0)+.043;
 const tangent=normal(vec(direction,outward,.34),outward);
 const across=normal(cross(tangent,along),{x:-outward.y,y:outward.x,z:0});
 const mask=cheek(frame,s);
 let emitted=false;
 function chip(origin,axis,fold,size,width,power,colour){
  const pos=(u,v,c,a)=>{
   const q=vec(vec(origin,axis,u*size),fold,v*width);
   return [q.x,q.y,max(floor,q.z),c,a*power*mask(q)];
  };
  const a=pos(0,0,colour,.22),b=pos(.37,1,colour,.83),c=pos(.39,-1,pearl,1);
  trace.ribbon(a,b,c,pos(1,0,colour,.09));
  dye.ribbon(a,pos(.29,1.83,slate,0),b,pos(.91,.04,slate,.89));
  emitted=true;
 }
 const spark=level*(1-ease(mark.t/(strong?.089:.058)));
 if(spark>.003){
  // Split round the bend, with a shorter return on the spine. At t=0
  // every ray shares the same point on the posed steel or struck surface.
  const size=broken?.52:strong?.42:.31;
  chip(at,tangent,across,size,.041,spark,pearl);
  chip(at,vec(zero,tangent,-1),across,.64*size,.034,spark,tint);
  chip(at,along,tangent,size*.79,.036,spark,tint);
  glint(mark,hit,s,frame,trace,tint,spark,mask);
 }
 for(let i=0;time>0&&i<count;i++){
  const seed=mark.serial*1.77+i*2.39996,side=i%2?1:-1;
  const angle=.33+.49*sin(seed+.2);
  const ax=vec(vec(tangent,across,side*(.46+.81*angle)),outward,.28+.16*cos(seed));
  ax.z+=.56*sin(1.9*seed)+(dive?-.28:rise?.26:.07);
  const aim=normal(ax,outward);
  const scale=(strong?1.22:1)*(.61+.33*cos(1.14*seed));
  const dist=run*scale*(broken?1.43:metal?1.1:.89);
  const start=vec(at,aim,dist);
  start.z+=time*(.074-.38*time);
  if(start.z<floor)continue;
  const roll=seed+(metal?4:8)*time;
  const fold=normal(vec(across,along,.86*sin(roll)),along);
  const width=(china?.049:metal?.022:.034)*(.63+.37*cos(roll)**2);
  const len=(metal?.354:.223)*scale*(1-.65*time);
  chip(start,aim,fold,len,width,level*ease(time*8),i%3===2?pearl:tint);
 }
 // A late first render can find all falling chips already below the floor.
 // Leave the original flash available unless this mark was actually drawn.
 if(!emitted)return bladePainted(s,mark);
 painted.set(mark,s.p);
 if(streak)painted.set(streak,s.p);
 // The legacy HUD spray outlives its contact. Bind only the exact sibling
 // emitted by impact(), never other marks on that same simulation step.
 const flakes=s.fx.find(v=>v.serial===mark.serial+1&&v.kind==='shards'&&v.t===mark.t&&
  v.x===mark.x&&v.y===mark.y&&v.height===mark.height&&v.a===mark.a);
 if(flakes)painted.set(flakes,s.p);
 return true;
}
