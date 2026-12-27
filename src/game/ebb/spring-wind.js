import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,
 ShaderMaterial,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {springFields,springFieldAt} from './spring-fields.js';
import {windX,windZ,windFieldGust} from './spring-wind-sample.js';
import {martenMotion} from './marten-motion.js';

const {sin,cos,PI,hypot,min,max,floor,abs,exp}=Math;
const ease=t=>{const x=max(0,min(1,t));return x*x*(3-2*x);};
const random=i=>{const x=sin(41.35*i+31.87)*45738.145;return x-floor(x);};
const field=springFields.find(q=>q.id==='WindField');
const [cx,cz]=field.center;
const plans=[{air:8,kick:5},{air:12,kick:8},{air:16,kick:12}];
const limit=plans[2],stride=80,faces=66;

// The shaft hangs behind the crown. A broken pod has two fans of joined
// veins instead of the fine, separated rays of the lighter seed.
const seeds=Array.from({length:limit.air+limit.kick},(_,i)=>{
 const pod=i%5===2,k=37*i,thread=i%3===0;
 // In the raised field view the broad filament crowns can cross the dash.
 // Keep their radius below 30 cm without shrinking the small seeds or pods.
 const size=random(k+35);
 const scale=thread&&!pod?1.34+.114*size:(pod?1.09:.85)+.29*size;
 const rays=Array.from({length:11},(_,j)=>{
  const wing=j<6?(j-2.5)/2.5:(j-8)/2;
  const a=pod?(j<6?.48*wing:PI+.43*wing):2*PI*(j+.39*random(k+j))/11;
  return {c:cos(a),s:sin(a),span:pod?(j<6?1.57:1.19)*(1-.32*wing*wing):.8+.33*random(k+12+j),
   bow:pod?.64-.39*wing*wing:.43+.56*random(k+23+j)};
 });
 return {pod,rays,thread,scale,phase:2*PI*random(k+34),
  spin:(i%2?1:-1)*(pod?3.5:.73)*(1+.41*random(k+36))};
});

// Long drifts across the exposed meadow and short lifts at the two slope
// mouths. Sample the surveyed ground once, including the raised north rim.
const mouths=[field.points[4],field.points[6],field.points[12],field.points[7],field.points[13]];
function lane(i){
 const gate=i===7?field.points[13]:i%4===1?mouths[floor(i/4)]:null;
 const cross=gate?0:((i*.618034+.23)%1-.5)*14.9;
 const span=gate?gate[3]*1.86:20.4+random(i+31)*3.6;
 const x=(gate?gate[0]:cx-cross*windZ)-.48*span*windX;
 const z=(gate?gate[1]:cz+cross*windX)-.48*span*windZ;
 const height=new Float32Array(13);
 for(let j=0;j<=12;j++){
  const u=span*j/12;
  height[j]=field.sample(x+u*windX,z+u*windZ).floor;
 }
 return {x,z,span,height,start:(.29+i*.317+.32*random(601+i))%1,phase:random(86+i)*PI*2,
  speed:(gate?1.1:1.57)+.73*random(i+55),rise:(gate?.67:1.95)*(.41+.59*random(i+102)),
  exposed:gate?.45:ease((7.5-abs(cross))*.5)};
}

// Keep a clear silhouette through the full perspective move. Distances
// are measured in metres in the plane through the traveller's chest.
const vertexShader=`
 uniform vec3 traveller;
 uniform float strength;
 attribute vec2 shade;
 varying vec4 silk;
 void main(){
  vec4 v=projectionMatrix*modelViewMatrix*vec4(position,1.);
  vec4 p=projectionMatrix*modelViewMatrix*vec4(traveller,1.);
  vec2 d=(v.xy*p.w/max(.0001,v.w)-p.xy)/vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  d.y-=clamp(d.y,-.43,.61);
  float gap=smoothstep(.71,1.24,length(d));
  vec3 pigment=mix(vec3(.148,.112,.218),vec3(.463,.428,.564),smoothstep(.07,.59,shade.x));
  pigment=mix(pigment,vec3(1.,.989,.907),smoothstep(.53,.91,shade.x));
  silk=vec4(pigment,shade.y*strength*gap);
  gl_Position=v;
 }`;
const fragmentShader=`
 varying vec4 silk;
 void main(){gl_FragColor=silk;}
`;

function plumeBatch(scene){
 const count=limit.air+limit.kick;
 const geometry=new BufferGeometry(),indices=[];
 for(let i=0;i<count;i++){
  const n=i*stride;
  for(let j=0;j<4;j++){
   const a=n+2+j,b=n+2+(j+1)%4;
   indices.push(n+1,a,b,n+6,b,a);
  }
  indices.push(n+7,n+8,n+9,n+8,n+10,n+9);
  for(let j=0;j<11;j++){
   const a=n+11+j*5;
   indices.push(n,a,a+1,a,a+2,a+1,a+1,a+2,a+3,a+2,a+4,a+3);
  }
  for(let j=0;j<6;j++){
   const a=n+66+2*j;
   indices.push(a,a+1,a+2,a+1,a+3,a+2);
  }
 }
 geometry.setIndex(indices);
 geometry.setDrawRange(0,0);
 function attribute(name,size){
  const a=new BufferAttribute(new Float32Array(count*stride*size),size).setUsage(DynamicDrawUsage);
  geometry.setAttribute(name,a);
  return a;
 }
 const position=attribute('position',3),shade=attribute('shade',2);
 const uniforms={traveller:{value:new Vector3()},strength:{value:0}};
 const material=new ShaderMaterial({uniforms,vertexShader,fragmentShader,side:DoubleSide,
  transparent:true,forceSinglePass:true,depthTest:true,depthWrite:false,toneMapped:false});
 const mesh=new Mesh(geometry,material);
 mesh.name='SpringWind';mesh.layers.set(paintOnlyLayer);mesh.visible=false;
 mesh.renderOrder=4;mesh.frustumCulled=false;scene.add(mesh);
 let n=0;
 function vertex(x,y,z,tone,light){
  position.setXYZ(n,x,y,z);shade.setXY(n++,tone,light);
 }
 function flush(){
  mesh.visible=n>0;
  geometry.setDrawRange(0,n/stride*faces*3);
  if(n)for(const a of [position,shade]){
   a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true;
  }
  n=0;
 }
 return {mesh,uniforms,vertex,flush};
}

// Local Y is the leaning stem. The transverse axis lets each cup twist
// into the sun independently, even when the camera turns around it.
function plume(vertex,seed,x,y,z,scale,spin,lean,air,alpha,yaw=0){
 const {pod,rays}=seed,c=cos(lean),s=sin(lean);
 const C=cos(spin),S=sin(spin),r=.206*scale;
 const ux=windX*cos(yaw)-windZ*sin(yaw),uz=windZ*cos(yaw)+windX*sin(yaw);
 function local(a,h,b,tone,value){
  const d=c*a+s*h;
  vertex(x+d*ux-b*uz,y+c*h-s*a,z+d*uz+b*ux,tone,value*alpha);
 }
 // The light nut hangs on a fine neck, well inside the span of the
 // down. A long dark stalk reads as a second clump of rooted grass.
 local(0,0,0,.36,1);
 local(0,-.96*r,0,.43,.52);
 local(-.104*r,-.77*r,0,.83,.81);
 local(0,-.76*r,.1*r,.53,.73);
 local(.097*r,-.76*r,0,.31,.78);
 local(0,-.76*r,-.1*r,.48,.76);
 local(0,-.54*r,0,.63,.8);
 local(-.056*r,0,-.03*r,.93,.86);
 local(.056*r,0,.03*r,.47,.82);
 local(-.045*r,-.66*r,-.026*r,.77,.67);
 local(.045*r,-.66*r,.026*r,.41,.67);
 // Project the shadow camera's (-8.25,15,6.6) onto the curling cup.
 const sunA=(-.45*ux+.36*uz)*c-.818*s,sunB=.45*uz+.36*ux;
 for(let j=0;j<rays.length;j++){
  const ray=rays[j],a=C*ray.c-S*ray.s,b=S*ray.c+C*ray.s;
  const light=.5+.5*(sunA*a+sunB*b);
  const d=r*ray.span,w=r*(pod?.154:.117),h=d*(ray.bow+.24*air);
  // Silver on the leading fibres, plum ink in the underside. Keep the
  // hollow between the ribs so the pale ridge can show through the cup.
  const ink=.21+.23*light,shine=.76+.27*light;
  const u=d*.37,v=(pod?.64:.19)*h;
  local(u*a-w*b,v,u*b+w*a,ink,.97);
  local(u*a+w*b,v,u*b-w*a,pod&&j%3?.46:shine,.95);
  const q=d*.76,l=(pod?.91:.54)*h;
  local(q*a-w*b,l,q*b+w*a,ink+.09,.92);
  local(q*a+w*b,l,q*b-w*a,shine+.15,1);
  local(d*a,h,d*b,pod&&j%2?ink:shine,pod?.89:.72);
 }
}

// A few lifted fibres leave a tapered streak. In the wake, sample the
// actual curling path back towards the foot instead of the prevailing wind.
function filament(vertex,seed,x,y,z,air,alpha,kick=null,age=0){
 if(!alpha){
  for(let j=0;j<14;j++)vertex(x,y,z,0,0);
  return;
 }
 for(let j=0;j<=6;j++){
  const u=j/6,arc=4*u*(1-u);
  let X=x,Y=y,Z=z;
  if(kick){
   wakeAt(kick,age-min(.28,age)*u,air);
   X=kick.x;Y=kick.y;Z=kick.z;
  }else{
   const d=(1.22+air*1.53)*u;
   const cross=d*(.12*sin(seed.phase+u*4.1)+.07*air);
   X-=d*windX+cross*windZ;Z+=cross*windX-d*windZ;
   Y+=d*(.22*sin(seed.phase-1.84*u)-.17*air);
  }
  const width=.042*arc,a=alpha*arc*(kick?.59:.14+.34*air);
  vertex(X,Y+width,Z,1,a);vertex(X,Y-width,Z,.23,a);
 }
}

function drift(vertex,path,seed,p,t){
 const {span,height,phase}=path;
 const k=path.start+(path.speed*t+.29*sin(1.36*t+phase))/span,u=k-floor(k);
 const d=u*span,side=.33*sin(1.62*t+phase)+.12*cos(2.74*t-phase);
 const x=path.x+d*windX-side*windZ,z=path.z+d*windZ+side*windX;
 const j=floor(12*u),ground=height[j]+(height[j+1]-height[j])*(12*u-j);
 const gust=windFieldGust(x,z,t)*path.exposed;
 const swing=sin(2.28*t+phase);
 const y=ground+.94-.31*u+sin(PI*u)*path.rise*(seed.pod?.65:1)+.47*gust+.132*swing;
 const alpha=ease(u*8)*ease((1-u)*6)*ease((19-hypot(p.x-x,p.y-z))/6);
 const lean=.84+.54*gust+.18*swing+(seed.pod?.26*sin(t*3+phase):0);
 plume(vertex,seed,x,y,z,seed.scale,seed.phase+t*seed.spin,lean,seed.pod?.24:gust,alpha);
 filament(vertex,seed,x,y,z,gust,seed.thread?alpha:0);
}

function wakeAt(k,age,air){
 const u=age/k.life,arc=4*u*(1-u);
 const twist=sin(4.53*u+.52*k.seed.phase);
 const advance=(1-exp(-5*u))*(.21+.63*k.force)+.32*twist*arc;
 const side=k.side*(.48+.71*arc+.28*twist);
 const drift=age*(1.19+.48*air);
 k.x=k.px+k.dx*advance-k.dz*side+windX*drift;
 k.z=k.pz+k.dz*advance+k.dx*side+windZ*drift;
 k.y=k.floor+.29+arc*(.54+1.12*k.force+.38*twist)*(1-.51*u);
 k.lean=.48+.61*twist+.28*air;
}

export function springWind(scene){
 const {mesh,uniforms,vertex,flush}=plumeBatch(scene);
 const lanes=Array.from({length:limit.air},(_,i)=>lane(i));
 const kicks=Array.from({length:limit.kick},()=>({born:-Infinity}));
 let previous=-Infinity,px=0,pz=0,dx=0,dz=0,speed=0,dashing=false;
 let carry=0,cursor=0,plan=null,disposed=false;
 function reset(){
  previous=-Infinity;speed=0;dashing=false;carry=cursor=0;
  for(const k of kicks)k.born=-Infinity;
 }
 function lift(p,t,n,force){
  for(let i=0;i<n;i++){
   const id=cursor++%limit.kick,k=kicks[id],seed=seeds[limit.air+id];
   k.born=t;k.px=p.x;k.pz=p.y;k.floor=p.floor;
   k.dx=dx;k.dz=dz;k.side=id%2?1:-1;
   k.force=force;k.life=.72+.34*force+.14*sin(seed.phase);
   k.seed=seed;
  }
 }
 function movement(p,t,dt,dash){
  const x=p.x-px,z=p.y-pz,d=hypot(x,z);
  px=p.x;pz=p.y;
  if(dt<=0||dt>.19||d>(dash||dashing?43:14)*dt+.21){reset();return;}
  const v=d/dt;
  const stop=speed>4.7&&v<2.1;
  const turn=speed>4.7&&v>4.7&&x*dx+z*dz<-.42*d;
  if(stop||turn){
   lift(p,t,3,.91);carry=0;
  }
  if(v>3.65&&((p.z||0)<.38||dash)){
   dx=x/d;dz=z/d;
   carry+=d;
   const gap=dash?1.06:v>7.8?1.51:2.12;
   if(dash&&!dashing){
    lift(p,t,4,1);carry=0;
   }else if(carry>=gap){
    lift(p,t,dash?2:1,dash?.98:v>7.8?.73:.42);carry%=gap;
   }
  }else if(v<.35)carry=0;
  dashing=dash;speed=v;
 }
 // A slow frame can cover an entire sprint or dodge. The animation
 // history contains the accepted steps, including a turn between draws.
 function follow(p,time){
  const dt=time-previous;
  if(dt>.058&&dt<=.61){
   const first=martenMotion(p,dt);
   if(first.tracked&&abs(first.t-previous)<.0001&&hypot(first.x-px,first.y-pz)<.01){
    const count=Math.ceil(dt*30),step=dt/count;
    for(let i=1;i<count;i++){
     const q=martenMotion(p,dt-i*step);
     movement(q,time-dt+i*step,step,q.dash>0);
    }
    movement(p,time,step,!!p.dodge);
    return;
   }
  }
  movement(p,time,dt,!!p.dodge);
 }
 function draw(s,t,f){
  const p=s.p;
  const active=!disposed&&s.spring===true&&s.run!==false&&p&&!s.fight&&!s.death&&!s.cut&&
   !f.reduced&&!f.wardrobe&&!f.frontGarden&&!f.home;
  // Let the panorama take over, including the held moment after the
  // front has passed. A permanent spring morning still has meadow wind.
  const air=1-ease(max(f.sunrise?.strength||0,f.survey||0)/.86);
  const ground=active&&air>0&&springFieldAt(p.x,p.y);
  if(ground?.field!==field||!ground.wind||!(abs(p.floor-ground.floor)<=.5)){
   uniforms.strength.value=0;
   if(mesh.visible){flush();reset();}
   return;
  }
  const time=s.now??t,next=plans[f.quality]||plans[1];
  uniforms.traveller.value.set(p.x,p.floor+(p.z||0)+1.09,p.y);
  uniforms.strength.value=ease(ground.wind/.42)*ease(ground.edge/.94)*air;
  if(time===previous&&p.x===px&&p.y===pz){
   if(next===plan)return;
  }else follow(p,time);
  previous=time;plan=next;
  for(let i=0;i<plan.air;i++)drift(vertex,lanes[i],seeds[i],p,time);
  for(let i=0;i<plan.kick;i++){
   const k=kicks[(cursor+limit.kick-i-1)%limit.kick],age=time-k.born;
   if(age>=k.life||age<0||!k.seed)continue;
   const {seed}=k,u=age/k.life,alpha=ease(14*u)*ease((1-u)*3.5);
   const air=windFieldGust(k.px,k.pz,time);
   wakeAt(k,age,air);
   // One tuft per running stride. The first roll follows the foot, then
   // the cup settles into the same wind as the meadow.
   const yaw=k.side*(1-u)*(1.85+.41*sin(seed.phase+4*u));
   plume(vertex,seed,k.x,k.y,k.z,seed.scale*(.78+.14*k.force),
    seed.phase+age*(seed.spin+k.side*4.26),k.lean,air,alpha,yaw);
   filament(vertex,seed,k.x,k.y,k.z,air,seed.thread?alpha:0,k,age);
  }
  flush();
 }
 draw.dispose=()=>{
  if(disposed)return;
  disposed=true;flush();reset();mesh.material.dispose();
 };
 return draw;
}
