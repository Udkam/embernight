import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Group,Mesh,
 NormalBlending,ShaderMaterial,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {springDistance} from './spring-lens.js';

const {cos,sin,PI,min,max,sqrt,floor,hypot,abs}=Math,turn=2*PI;
const unit=x=>max(0,min(1,x));
const ease=x=>{const u=unit(x);return u*u*(3-2*u);};
const random=i=>{const h=sin(i*12.9898+23.719)*43758.5453;return h-floor(h);};
const budget=[
 {water:224,curl:8,mist:9,spray:28},
 {water:352,curl:13,mist:14,spray:48},
 {water:480,curl:18,mist:19,spray:72}
];

// Compare at the traveller's depth. Interpolate the numerator and clip W
// separately, so the aperture survives the entire ortho-to-perspective move.
const vertex=`
 uniform vec3 traveller;
 attribute vec4 flow;
 varying vec4 water;
 varying vec3 aperture;
 void main(){
   vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
   vec4 q=projectionMatrix*modelViewMatrix*vec4(traveller,1.);
   float w=p.w/max(.0001,q.w);
   aperture=vec3((p.xy-q.xy*w)/vec2(projectionMatrix[0].x,projectionMatrix[1].y),w);
   water=flow;
   gl_Position=p;
 }`;
const optics=`
 uniform float age,opacity,detail;
 varying vec4 water;
 varying vec3 aperture;
 const vec3 moon=vec3(.982,.933,.788);
 const vec3 jade=vec3(.394,.744,.761);
 const vec3 deep=vec3(.119,.295,.361);
 float visibility(){
   vec2 d=abs(aperture.xy/max(aperture.z,.0001));
   d.y=max(0.,d.y-.43);
   return opacity*water.w*smoothstep(.88,1.44,length(d));
 }
 float grain(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
   q+=dot(q,q.yzx+19.19);
   return fract((q.x+q.y)*q.z);
 }
 float wash(vec2 p){
   vec2 i=floor(p),u=fract(p);
   u*=u*(3.-2.*u);
   return mix(mix(grain(i),grain(i+vec2(1.,0.)),u.x),
      mix(grain(i+vec2(0.,1.)),grain(i+1.),u.x),u.y);
 }`;

// One broken line of light on the falling lip. The broader glint below
// it lies on the flat wake, so it narrows in the distance with the water.
const film=optics+`
 void main(){
   float alpha=visibility();
   if(alpha<.003)discard;
   float u=water.x,v=water.y;
   #ifdef TONGUE
     vec2 p=vec2(2.1*u+water.z*7.,v*2.3-age*.62);
   #else
     // Sample around a circle to keep the film joined at the east seam.
     float a=6.2831853*u;
     vec2 p=vec2(cos(a),sin(a))*(6.4+2.1*v+age*.34);
   #endif
   float pool=wash(p);
   float fine=detail>.5?wash(p*3.47+vec2(.62*pool,-age*.53)):pool;
   float current=.78*pool+.22*fine;
   float crest=abs(v-.67+.136*(current-.5));
   float rim=1.-smoothstep(.019,.091+min(.04,fwidth(crest)),crest);
   float crown=1.-smoothstep(.032,.256,crest);
   float roll=abs(v-.44-.23*(pool-.5)-.053*(fine-.5));
   float trace=(1.-smoothstep(.009,.057,roll))*smoothstep(.35,.72,current);
   #ifdef TONGUE
     float hem=min(u,1.-u);
     float glint=0.;
     alpha*=smoothstep(0.,.25,v)*smoothstep(.0,.16,hem);
   #else
     float glint=(1.-smoothstep(.012,.104,abs(v-.115+.086*(pool-.5))))*
       smoothstep(.19,.72,.73*current+.27*water.z);
     // Let the low water in front of the roots catch sky colour without
     // drawing a straight silver line across the trunk in portrait views.
     rim*=smoothstep(.41,.7,water.w)*(.73+.27*smoothstep(.23,.63,fine));
   #endif
   float foam=rim*(.43+.57*smoothstep(.23,.68,current));
   float light=max(max(foam,.57*trace),.73*glint);
   vec3 c=mix(deep,jade,.22+.39*current+.38*crown);
   c=mix(c,vec3(.742,.863,.83),.36*crown);
   c=mix(c,moon,light);
   float skin=.26+.10*current+.16*crown+.44*light;
   float thin=mix(1.,.52+.48*smoothstep(.12,.44,current),smoothstep(.31,.69,v));
   gl_FragColor=vec4(c,alpha*skin*thin*(1.-smoothstep(.76,1.,v)));
 }`;
const vapour=optics+`
 void main(){
   vec2 q=water.xy*2.-1.;
   float a=visibility()*max(0.,1.-dot(q,q));
   if(a<.004)discard;
   float cloud=wash(vec2(1.8*q.x+water.z*31.-age*.38,1.7*q.y+age*.25));
   gl_FragColor=vec4(mix(jade,moon,.24+.54*cloud),a*a*(.1+.27*cloud));
 }`;
const spray=optics+`
 void main(){
   float bead=smoothstep(.18,.82,water.x);
   vec3 c=mix(jade,moon,.76*water.y+.24*bead);
   gl_FragColor=vec4(c,visibility()*(.29+.34*bead+.18*water.y));
 }`;

// Four permanent indexed buffers. Only the populated prefix is uploaded.
function batch(root,name,order,capacity,indices,uniforms,fragmentShader){
 const geometry=new BufferGeometry();
 const attr=(name,n)=>{
  const a=new BufferAttribute(new Float32Array(n*capacity),n).setUsage(DynamicDrawUsage);
  geometry.setAttribute(name,a);
  return a;
 };
 const pos=attr('position',3),flow=attr('flow',4);
 geometry.setIndex(indices);
 geometry.setDrawRange(0,0);
 const material=new ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader,
  side:DoubleSide,transparent:true,depthTest:true,depthWrite:false,
  blending:NormalBlending,forceSinglePass:true,toneMapped:false});
 const mesh=new Mesh(geometry,material);
 mesh.name='SpringSurge'+name;
 mesh.layers.set(paintOnlyLayer);
 mesh.renderOrder=order;mesh.frustumCulled=false;mesh.visible=false;
 root.add(mesh);
 let n=0;
 function point(x,y,z,u,v,seed,alpha){
  pos.setXYZ(n,x,y,z);
  flow.setXYZW(n++,u,v,seed,alpha);
 }
 function flush(count){
  mesh.visible=count>0;geometry.setDrawRange(0,count);
  if(n){
   pos.clearUpdateRanges();pos.addUpdateRange(0,n*3);pos.needsUpdate=true;
   flow.clearUpdateRanges();flow.addUpdateRange(0,n*4);flow.needsUpdate=true;
  }
  n=0;
 }
 return {point,flush,mesh};
}
function sheets(root,name,order,count,across,up,uniforms,shader){
 const index=[],stride=up+1,size=(across+1)*stride;
 for(let i=0;i<count;i++)for(let x=0;x<across;x++)for(let y=0;y<up;y++){
  const a=i*size+x*stride+y,b=a+stride;
  index.push(a,b,a+1,a+1,b,b+1);
 }
 return batch(root,name,order,count*size,index,uniforms,shader);
}
function droplets(root,uniforms){
 const index=[];
 for(let i=0;i<budget[2].spray*8;i+=8)for(let j=0;j<3;j++){
  const a=i+1+j,b=i+1+(j+1)%3;
  index.push(i,b,a,a,b,a+3,a+3,b,b+3,i+7,a+3,b+3);
 }
 return batch(root,'Spray',8,budget[2].spray*8,index,uniforms,spray);
}

// An asymmetric section through the breaker. Distance along the radius,
// rise, sideways combing, opacity. The last four samples turn back under
// the lip. Sample 2 pins the foot to the same front as the valley wash.
const section=[
 [-.97,0,0,0],[-.46,.009,0,.72],[0,.023,0,1],
 [.112,.078,.02,1],[.224,.187,.07,1],[.311,.364,.15,.97],
 [.365,.551,.26,.94],[.354,.743,.41,.9],[.298,.884,.58,.94],
 [.212,.964,.74,.98],[.128,1,.87,1],[.048,.928,.97,.97],
 [-.007,.787,1,.92],[-.024,.626,.98,.71],[.014,.473,.86,.33]
];

// A long shoulder gathers, breaks once, then runs out of lift. Bearing,
// two shoulder widths, lift, time of the break and time to drain (seconds).
const trains=[
 [.49,.86,.49,.87,1.28,1.52],[1.78,.76,.87,1,2.04,1.38],
 [3.09,.77,.63,.83,1.36,1.46],[4.47,.49,.46,.94,3.44,1.23],
 [4.68,.29,.32,.51,2.35,1.02],[5.19,.42,.48,1,2.26,1.59],
 [6.01,.36,.52,.72,4.18,1.22]
];
function swellAt(w){
 for(let i=0;i<trains.length;i++){
  const [a,left,right,lift,start,duration]=trains[i],p=w.banks[i];
  const phase=(w.time-start)/duration;
  const breakage=ease((phase+1)*.5);
  const sign=left>right?1:-1;
  const bearing=a+sign*(.27*breakage-.135);
  p.x=cos(bearing);p.z=sin(bearing);
  p.left=1/(left*(.94+.17*breakage));
  p.right=1/(right*(1.1-.18*breakage));
  p.lift=lift*(1-.67*ease(abs(phase)));
  p.drift=sign*(.23+.29*breakage);
 }
}

// The view swings around the source on the high path. Measure distance
// across the actual sightline to the elder, including the dolly offset.
function elderLine(w,q,f){
 const distance=f.h>0?springDistance(f,w.vista)*cos(f.phi||0):20;
 const x=(f.x??q.x)-q.x+distance*w.eyeX,z=(f.z??q.z)-q.z+distance*w.eyeZ;
 const dx=249.5-q.x-x,dz=-166.5-q.z-z;
 const d=max(1,hypot(dx,dz));
 w.treeX=dx/d;w.treeZ=dz/d;
 w.cross=x*w.treeZ-z*w.treeX;
 w.reach=1/(w.foot+hypot(x,z));
 w.clear=w.vista*ease((w.foot-2)/12)*ease(d/9);
}

// The films, spume and droplets ride the same shoulders and fall away
// together in the tree's direction. Keep an unbroken low waterline.
function sample(w,a){
 const t=w.time;
 const ca=w.ca=cos(a),sa=w.sa=sin(a);
 let swell=0,drift=0;
 for(let i=0;i<w.banks.length;i++){
  const p=w.banks[i];
  if(ca*p.x+sa*p.z<.25)continue;
  const d=sa*p.x-ca*p.z;
  const u=d*(d<0?p.left:p.right);
  const k=1-u*u;
  if(k<=0)continue;
  const lift=k*k*p.lift;
  swell+=lift;drift+=lift*p.drift;
 }
 const inlet=sin(4*a+t*.58+.79*cos(3*a-.63*t));
 const run=sin(9*a-1.14*t+.87*inlet);
 const rip=sin(18*a+1.48*t+.69*run);
 const lateral=abs((ca*w.treeZ-sa*w.treeX)*w.foot-w.cross)*w.reach;
 const shelter=w.clear*(1-ease((lateral-.079)/.115))*ease((ca*w.treeX+sa*w.treeZ)*2);
 const eye=ease((ca*w.eyeX+sa*w.eyeZ-.05)/.82);
 // Leave a low opening on the camera side while it passes through the
 // expanding front. No near-plane wall, even on the short portrait dolly.
 const pass=eye*(.79+.21*w.vista);
 w.visibility=(1-pass)*(.75+.19*swell)*(1-.53*shelter);
 w.face=(1-.98*pass)*(1-.8*shelter);
 w.r=w.foot+w.jitter*(.58*inlet+.32*run+.1*rip);
 const shoulder=ease((ca*w.bendX+sa*w.bendZ-.861)/.139);
 w.h=w.size*w.face*(w.rise*(.182+.051*inlet+.018*run+.009*rip+swell*(.81+.097*run+.061*rip))+
  w.lane*(.39*shoulder+.21+.62*ease((ca-.928)/.072)));
 w.sway=.87*drift+.12*run+.19*inlet;
 w.lift=swell;
 w.rip=rip;
 w.roll=.5+.5*sin(5*a-1.93*t+.71*run);
}

function breaker(pool,w,count){
 for(let i=0;i<=count;i++){
  const u=i/count;
  sample(w,i===count?0:u*turn);
  const {ca,sa,r,h,sway,visibility,roll}=w;
  const lip=w.width*(.37+.17*roll)+.79*h;
  const foam=.032+.038*w.lift;
  for(let j=0;j<section.length;j++){
   const row=section[j],d=row[0],v=row[1],curl=row[2];
   const off=r+d*(j<2?w.width*(.94+.15*sway):lip);
   const hook=ease((j-8)/6);
   const across=(curl*(1-.36*hook)*sway+.28*v*(v-1)*w.rip)*h;
   const y=w.bed+foam+(v-hook*roll*.26)*h;
   pool.point(off*ca-across*sa,y,off*sa+across*ca,u,j/14,w.lift,row[3]*visibility);
  }
 }
 pool.flush(count*14*6);
}

// Staggered sectors overlap obliquely. A stream ends in either a falling
// hook or an outflung ribbon; neither edge is a vertical cut through a wall.
const folds=Array.from({length:budget[2].curl},(_,i)=>{
 const k=i*13;
 const a=.33+i*2.399963+.37*random(k+1);
 const width=.18+.28*random(k+2);
 const phase=turn*random(k+3),hand=random(k+4)<.43?-1:1;
 const cols=Array.from({length:17},(_,j)=>{
  const u=j/16;
  return {u,a:a+(u-.5)*width,arch:sin(PI*u),notch:random(k+12+j*47)};
 });
 return {cols,phase,hand,slant:.51+.53*random(k+5),depth:random(k+6)-.57,
  curl:.14+.41*random(k+7),power:.64+.58*random(k+8),speed:1.21+1.13*random(k+9)};
});
// A rising sheet first bends into the wind, throws its lip sideways,
// then folds down. Carry the top back across the face of the wave.
const hook=[0,-.024,-.056,-.074,-.056,.008,.113,.242,.356,.446,.503,.527,.501];
const riseAt=[0,.141,.296,.46,.623,.77,.89,.969,1,.964,.875,.762,.668];
function comb(pool,w,count){
 for(let i=0;i<count;i++){
  const f=folds[i],phase=f.phase+w.time*f.speed;
  const life=.5+.5*sin(phase),bend=f.hand*(f.slant+.25*cos(phase));
  const roll=f.curl*(.68+.55*life);
  for(const col of f.cols){
   const {a,u,arch}=col;
   sample(w,a);
   const {ca,sa,r,h}=w;
   const slit=sin(8.3*u-phase+.61*w.rip);
   const taper=arch*(.77+.113*slit+.047*col.notch+.43*(u-.5)*f.hand);
   const rise=h*(.75+.22*f.power)*(.27+taper)*(.61+.41*life);
   const base=r+w.width*(f.depth*.37-.1+.056*slit);
   const wave=h*(.056+.047*w.rip);
   const alpha=w.visibility*(.31+.52*life)*ease(arch*2.7)*w.breaking;
   for(let j=0;j<=12;j++){
    const v=j/12,bow=4*v*(1-v),tip=ease((v-.59)*2.44);
    const swing=rise*(1.57*hook[j]*bend+(.52-.35*tip)*v*w.sway+.47*tip*(u-.5));
    const x=base+(.34*w.width+rise)*(.21*bow+v*.13-roll*tip)+wave*(u-.5)*bow;
    const y=w.bed+.046+rise*(riseAt[j]+(.078-.84*roll)*tip)+wave*v*v;
    pool.point(ca*x-sa*swing,y,sa*x+ca*swing,u,v,f.phase,alpha);
    // Launch one handful of spray from the moving lip of each sheet.
    if(u===.5 && j===8){
     const jet=w.jets[i];
     jet.ca=ca;jet.sa=sa;jet.off=x;jet.lean=swing;jet.y=y-w.bed;
     jet.side=bend;jet.size=.04+.42*rise+.15*h;jet.alpha=alpha;
    }
   }
  }
 }
 pool.flush(count*16*12*6);
}

// Low banks of drifting spume. Each one has a bowed footprint and rolls
// back into the wake. It never faces the viewer like a smoke billboard.
const clouds=Array.from({length:budget[2].mist},(_,i)=>({
 bearing:i*2.399963+random(721+i)*.58,width:.45+random(i+314)*.53,
 seed:random(i+597),reach:.48+.37*random(i+231),lift:.29+.38*random(i+503)
}));
function haze(pool,w,count){
 for(let i=0;i<count;i++){
  const bank=clouds[i],phase=bank.seed*turn+w.time*1.03;
  for(let j=0;j<=9;j++){
   const u=j/9;
   sample(w,bank.bearing+(u-.5)*bank.width);
   const {r,ca,sa,face}=w;
   const lobe=.83+.17*sin(phase+6.8*u)+.29*w.lift;
   const length=w.width*bank.reach;
   const foot=r-length*(.57-.29*sin(phase+3*u));
   for(let k=0;k<=5;k++){
    const v=k/5;
    const x=foot-length*v*(.72-.46*v)+.27*length*u;
    const y=w.bed+.03+(.41*w.size*face+.47*w.h)*bank.lift*lobe*(v-.11);
    pool.point(ca*x,y,sa*x,u,v,bank.seed,w.visibility);
   }
  }
 }
 pool.flush(count*9*5*6);
}

// A strand pulls three successively smaller beads off the same crest.
// Give each handful one launch clock so they fan apart in mid-flight.
const flights=Array.from({length:budget[2].spray},(_,i)=>{
 const g=floor(i/4),j=i%4,weight=1-.14*j;
 return {
  jet:g%3===2?floor(g/3):-1,bearing:4.29+g*2.399963+.36*random(g+67)+j*.009*(random(i+127)-.5),
  phase:1+random(g+431)-j*.038,rate:.84+.73*random(g+861),
  tilt:.91*(random(g+687)-.5)+j*.11*(random(i+248)-.5),
  loft:(.25+.33*random(g+516))*(1-.094*j+.17*random(i+751)),
  length:j?(.02+.026*random(i+179))*weight:.054+.041*random(i+62),
  wide:(.017+.019*random(i+533))*weight
 };
});
// Distance along the tangent, two cross-section axes and reflected light.
const bead=[
 [-1.14,0,0,.51],[-.29,.477,-.275,.62],[-.29,-.477,-.275,.35],[-.29,0,.55,.74],
 [.35,.866,-.5,.85],[.35,-.866,-.5,.58],[.35,0,1,1],[.8,0,0,.92]
];
function scatter(pool,w,count){
 for(let i=0;i<count;i++){
  const f=flights[i],u=(w.time*f.rate+f.phase)%1;
  const jet=f.jet>=0&&f.jet<w.plan.curl?w.jets[f.jet]:null;
  let ca,sa,launch,r,drift,side,size,light;
  if(jet){
   ca=jet.ca;sa=jet.sa;launch=jet.y;r=jet.off;drift=jet.lean;
   side=jet.side+.67*f.tilt;size=jet.size;light=jet.alpha;
  }else{
   sample(w,f.bearing);
   ca=w.ca;sa=w.sa;launch=.88*w.h;r=w.r;drift=.76*w.h*w.sway;
   side=f.tilt+.48*w.sway;size=.04+.68*w.h;
   light=w.visibility*(.58+.36*w.lift)*w.breaking;
  }
  const arc=4*u*(1-u),y=w.bed+.052+launch*(1-u*u)+size*arc*f.loft;
  const off=r-size*.59*u,lean=drift+size*u*side;
  const x=ca*off-sa*lean,z=sa*off+ca*lean;
  const alpha=light*ease(arc*1.76);
  // Tangent to the flight above the advancing water. Taper behind the
  // bulb and shorten at the apex.
  const run=sqrt(.59*.59+side*side);
  const vx=(-.59*ca-side*sa)/run,vz=(-.59*sa+side*ca)/run;
  const vy=4*(1-2*u)*f.loft-2*u*launch/size;
  const speed=sqrt(run*run+vy*vy);
  const k=f.length*size*(.45+.47*speed)/speed;
  const dx=vx*run*k,dy=vy*k,dz=vz*run*k;
  const width=f.wide*size*w.beadScale;
  for(let j=0;j<bead.length;j++){
   const row=bead[j],d=row[0],right=row[1]*width,up=row[2]*width/speed;
   pool.point(x+dx*d-vz*right-vx*vy*up,y+dy*d+run*up,z+dz*d+vx*right-vz*vy*up,
    (d+1.14)/1.94,row[3],0,alpha);
  }
 }
 pool.flush(count*36);
}

export function springSurge(scene){
 const root=new Group();
 root.name='SpringSurge';root.visible=false;scene.add(root);
 const uniforms={age:{value:0},opacity:{value:0},detail:{value:0},traveller:{value:new Vector3()}};
 const high=budget[2];
 const water=sheets(root,'Water',6,1,high.water,14,uniforms,film);
 const curl=sheets(root,'Curl',7,high.curl,16,12,uniforms,'#define TONGUE\n'+film);
 const mist=sheets(root,'Mist',5,high.mist,9,5,uniforms,vapour);
 const spray=droplets(root,uniforms);
 const pools=[water,curl,mist,spray],w={banks:trains.map(()=>({})),jets:folds.map(()=>({}))};
 let disposed=false;
 function hide(){
  if(!root.visible)return;
  root.visible=false;
  uniforms.opacity.value=0;
  for(const pool of pools)pool.flush(0);
 }
 function draw(s,t,f){
  const q=f.sunrise;
  if(disposed||s.spring!==true||f.reduced||f.wardrobe||!q||!(q.strength>0)){
   hide();return;
  }
  // Once the morning persists, the scenery can stay at full radius while
  // a manual replay starts a fresh pulse at the player's current position.
  const radius=max(0,q.pulseRadius??q.radius),age=max(0,q.age);
  const ground=q.ground??0,p=s.p;
  root.position.set(q.x,ground,q.z);
  uniforms.age.value=age;
  uniforms.opacity.value=unit(q.strength);
  uniforms.detail.value=f.quality===0?0:1;
  uniforms.traveller.value.set((p?.x??q.x)-q.x,(p?.floor??ground)+(p?.z||0)+1.03-ground,(p?.y??q.z)-q.z);
  const plan=budget[f.quality]||budget[1],vista=unit(f.vista||0),theta=f.theta||0;
  // A paused visit or another camera submission may only change the
  // traveller and the fade. Don't upload the same front a second time.
  if(root.visible&&w.time===age&&w.radius===radius&&w.plan===plan&&w.vista===vista&&w.theta===theta&&
    w.ground===ground&&w.x===q.x&&w.z===q.z&&w.camX===f.x&&w.camZ===f.z&&w.camH===f.h&&w.phi===f.phi)return;
  root.visible=true;
  w.ground=ground;w.x=q.x;w.z=q.z;
  w.camX=f.x;w.camZ=f.z;w.camH=f.h;w.phi=f.phi;
  w.vista=vista;w.theta=theta;
  w.eyeX=sin(theta);w.eyeZ=cos(theta);
  w.time=age;w.radius=radius;w.plan=plan;
  // The small upwelling stays by the feet through the drawing-in beat.
  // From the first stride onwards, all four layers ride the supplied front.
  const gather=ease(age/.55),release=ease(radius/2.5);
  w.foot=radius+(1-release)*(1.19+.47*gather);
  // Descend from the meadow into the valley. Beyond the banks the wake
  // spreads along the surface instead of growing taller with distance.
  const plateau=ease((ground-.65)/3.72);
  w.bed=(.09-ground)*ease((radius-10)/(43+plateau*29));
  // The stream leaving WindField reaches the north saddle first, then
  // spills across the eastern lip. Both shoulders drain into the basin.
  const shoulder=5.03+.68*ease((age-1.29)/1.84);
  w.bendX=cos(shoulder);w.bendZ=sin(shoulder);
  w.lane=plateau*ease((radius-22)/25)*(1-ease((age-3.15)/1.23));
  w.rise=1+ease((radius-10)/20)*(.33-.107*plateau);
  w.beadScale=1+.24*ease((radius-56)/57);
  w.jitter=(1-release)*.32+min(.8,.03*radius);
  w.size=.42+.62*gather+1.45*ease(radius/16)+.93*ease((radius-14)/43)+.49*ease((radius-57)/47);
  w.breaking=.21+.79*ease(radius/7);
  w.width=min(w.foot*.58,1.1+1.06*sqrt(radius));
  elderLine(w,q,f);
  swellAt(w);
  breaker(water,w,plan.water);
  comb(curl,w,plan.curl);
  haze(mist,w,plan.mist);
  scatter(spray,w,plan.spray);
 }
 draw.dispose=()=>{
  if(disposed)return;
  hide();disposed=true;
  // Theatre traverses the attached meshes to dispose shared geometry.
  for(const pool of pools)pool.mesh.material.dispose();
 };
 return draw;
}
