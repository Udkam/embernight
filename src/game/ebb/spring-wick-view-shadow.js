import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {carveInk} from './spring-wick-view-ink.js';
import {wickLane} from './spring-wick.js';

const {PI,sin,floor,hypot,min,max}=Math;
const clamp=t=>max(0,min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const steps=Math.ceil(wickLane.delay*8)+1;
const cycle=sample=>sample.phase??sample.walk/2.882;

function lay(group,light,geometry,name,material,order){
 const mesh=new Mesh(geometry,Object.assign(light.material(),{uniforms:{},side:DoubleSide,vertexColors:false,
   transparent:true,forceSinglePass:true,depthWrite:false,toneMapped:false,...material}));
 mesh.name=name;mesh.layers.set(paintOnlyLayer);mesh.renderOrder=order;
 group.add(mesh);
 return mesh;
}

// The waiting footprints belong to individual accepted footfalls. A stop
// stores many identical poses, not a pile of extra wet marks. Following
// the recorded tangent also preserves a sidestep or a doubled-back route.
function mountTrack(group,light){
 const geo=new BufferGeometry();
 const position=new BufferAttribute(new Float32Array(steps*12*3),3).setUsage(DynamicDrawUsage);
 const pigment=new BufferAttribute(new Float32Array(steps*12*4),4).setUsage(DynamicDrawUsage);
 geo.setAttribute('position',position);
 geo.setAttribute('pigment',pigment);
 const trail=lay(group,light,geo,'WickLatePrints',{
  vertexShader:`
   attribute vec4 pigment;
   varying vec4 stain;
   void main(){
    stain=pigment;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec4 stain;
   void main(){
    // Soft pad, broken toe marks and ink dragged out on toe-off.
    vec2 q=stain.xy;
    float pad=1.-smoothstep(.34,.84,length((q+vec2(.18,0.))*vec2(1.09,1.33)));
    vec2 toe=vec2(q.x,abs(q.y));
    float claws=min(length((toe-vec2(.545,.17))*vec2(.91,1.21)),
                    length((toe-vec2(.307,.494))*vec2(1.,1.25)));
    float ink=max(pad,1.-smoothstep(.075,.219,claws));
    float gleam=(1.-smoothstep(.021,.106,abs(length(q+vec2(.16,0.))-.505)))*pad;
    vec3 c=mix(vec3(.081,.306,.368),vec3(.95,.587,.197),stain.z);
    gl_FragColor=vec4(c+vec3(.31,.31,.24)*(gleam+.54*ink),stain.w*(.09*pad+.87*ink));
   }`
 },2);
 trail.frustumCulled=false;
 const paw=[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1],
            [-1,-1],[1,-1],[1,0],[-1,-1],[1,0],[-1,0]];
 return q=>{
  const a=q.trail,last=a.at(-1);
  let count=0;
  for(let i=1;i<a.length&&count<steps*12;i++){
   const b=a[i],old=a[i-1],beat=floor(cycle(b)*2);
   if(beat===floor(cycle(old)*2)||b.dodge)continue;
   const dx=b.x-old.x,dz=b.z-old.z,speed=hypot(dx,dz);
   if(speed<.003||hypot(b.x-q.shadow.x,b.z-q.shadow.z)<.59||
      hypot(last.x-b.x,last.z-b.z)<.4)continue;
   const u=dx/speed,v=dz/speed,side=beat%2?.127:-.127;
   const age=clamp((q.t-b.t)/wickLane.delay),dry=smooth(age);
   const charged=Number(b.stamp>0&&b.stamp===q.stamp);
   for(const [s,t] of paw){
    const x=s*(.126+.034*dry),z=t*(.116+.027*dry)+side;
    position.setXYZ(count,b.x-wickLane.x+u*x-v*z,.021,b.z-wickLane.z+v*x+u*z);
    pigment.setXYZW(count++,s,t,charged,.84*(1-dry));
   }
  }
  geo.setDrawRange(0,count);
  if(count)position.needsUpdate=pigment.needsUpdate=true;
  trail.visible=count!==0;
 };
}

export function mountWickShadow(group,light){
 const track=mountTrack(group,light),body=carveInk();
 const uniforms={stepPhase:{value:0},inLight:{value:0},density:{value:0},answer:{value:0}};
 const shadow=lay(group,light,body.geometry,'WickBorrowedShadow',{
  uniforms,depthWrite:true,
  vertexShader:`
   attribute float dye;
   varying vec3 surface;
   varying vec2 ink;
   void main(){
    surface=normalMatrix*normal;
    ink=vec2(dye,position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 surface;
   varying vec2 ink;
   uniform float inLight,density,stepPhase,answer;
   void main(){
    vec3 n=normalize(surface);
    float diffuse=.5+.5*dot(n,vec3(-.57,.729,.37));
    float rim=1.-abs(n.z);
    float leaf=smoothstep(.0,.23,ink.x);
    float pale=smoothstep(.22,.596,ink.x);
    float cheek=smoothstep(-.31,-.047,ink.x);
    vec3 back=mix(vec3(.028,.067,.114),vec3(.078,.232,.296),diffuse);
    vec3 c=mix(vec3(.023,.048,.076),back+leaf*vec3(.034,.078,.097),cheek);
    vec3 thread=mix(vec3(.44,.838,.844),vec3(1.,.778,.37),max(inLight,answer));
    c=mix(c,thread*(.77+.22*diffuse),.83*pale);
    c+=thread*pow(max(0.,rim),2.36)*(.216+.29*inLight)*cheek;
    c+=thread*(.304+.034*stepPhase)*inLight*(1.-smoothstep(.08,.81,ink.y));
    c+=thread*answer*(.31*rim+.46*leaf);
    c=mix(c,thread+vec3(.25,.14,.053),smoothstep(.73,.955,ink.x));
    gl_FragColor=vec4(c,density*(.96-.133*rim));
   }`
 },3);
 shadow.frustumCulled=false;
 return (q,reduced)=>{
  const {x,z,a,speed,drift,dodge}=q.shadow,last=q.trail.at(-1);
  const distance=hypot(x-last.x,z-last.z);
  const separated=smooth((distance-.18)/1.19);
  const roll=dodge?clamp(dodge.t/.179):0;
  // Starts and stops are part of the accepted step. Only a recalled
  // shadow leaves that history. Match the old gait as its feet rejoin.
  const live=q.trail[0],back=q.rejoin&&q.shadow!==live;
  const remaining=back?hypot(x-live.x,z-live.z):0;
  const merge=back?smooth(1-remaining/.64):0;
  const age=q.t-q.openAt;
  // The last short bound to the saved print accelerates very sharply.
  // Its tail unfurls only after taking the load, then coils before rejoin.
  const lastBound=q.recall&&!back&&age>=0&&age<.27;
  const drive=q.shadow.run??min(clamp(speed/6.1),lastBound?.73*sin(PI*age/.27):1);
  const run=drive+merge*((live.run??drive)-drive);
  const phase=2*PI*(back?cycle(live)-remaining/2.882:cycle(q.shadow));
  const stride=sin(phase)*run*(reduced?.53:1);
  const lift=(reduced?.046:.206)*sin(PI*roll);
  shadow.position.set(x-wickLane.x,.023,z-wickLane.z);
  shadow.rotation.y=PI/2-a;
  shadow.scale.set(.884,.884*(.26+.74*separated),.884);
  shadow.visible=separated>.004;
  // During braking the tail still settles, but a planted paw no longer
  // stirs the reflected light or adds a print.
  uniforms.stepPhase.value=reduced||speed<.05?0:stride;
  uniforms.inLight.value=Number(q.echo);
  uniforms.density.value=separated;
  const answer=q.open?smooth(age/.143)*(1-smooth((age-.255)/.394)):0;
  uniforms.answer.value=answer;
  if(shadow.visible)body.pose(run,stride,phase,roll,lift,drift-a,reduced,
    answer*(reduced?.34:1),a);
  track(q);
 };
}
