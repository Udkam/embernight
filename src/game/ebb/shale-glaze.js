import {CanvasTexture,Vector4} from '../../vendor/three.min.js';
import {marks,setup,landing} from './star-exchange.js';

export const mica={value:null},veined={value:0};
let pending=false;
export function warmRock(){
 if(pending||typeof Image==='undefined')return;
 pending=true;
 const src=new Image();
 src.decoding='async';
 src.onload=()=>{
  const tex=new CanvasTexture(src);
  tex.anisotropy=3;
  mica.value=tex;veined.value=1;
 };
 src.src=new URL('./mica-crystals.png',import.meta.url).href;
}

// A clear mineral film closes the faults in the roof. Reflected stars
// slide towards the viewer, the lights of the valley away. Neither uses
// the gold double rim or the column reserved for the live landing.
const shale=`
 {
   vec2 q=world.xz-crown.xy;
   vec2 view=q-(focus-crown.xy);
   vec2 uv=vec2(.5)+vec2(1.,-1.)*q/vec2(41.4,27.6);
   vec3 mica=texture2D(plates,uv).rgb;
   vec2 grain=vec2(q.x,q.y+.53*q.x);
   float scarp=grit(grain*vec2(.193,.634));
   float slip=grit(grain*vec2(2.838,9.323));
   vec3 rock=mix(vec3(.122,.117,.187)*(.84+.45*scarp),mica,veined);
   float damp=smoothstep(.387,.658,scarp+.057*slip);
   float wash=exp(-.033*pow(abs(grain.y-2.43),2.));
   vec3 skin=rock*vec3(1.19,1.22,1.4)+vec3(.027,.035,.048);
   skin+=vec3(.058,.092,.146)*wash*(.31+.69*damp);
   // A sparse canopy of pale pinpricks in the wet scarp.
   vec2 sky=(q-view*.137)*vec2(.868,1.13);
   vec2 cell=floor(sky);
   float light=hash(cell+21.39);
   vec2 dir=fract(sky)-vec2(.19+.62*hash(cell),.219+.55*hash(-cell+2.));
   float pulse=.73+.27*cos(18.3*light+crown.z*.53);
   skin+=vec3(.35,.427,.48)*step(.58,light)*damp*pulse*
      (exp(-length(dir)*26.2)+.085*exp(-length(dir)*4.64));
   // Split two bedding planes where the iron is thin. Keep them
   // interrupted and always much thinner than the scar of a weapon.
   float offset=grain.y+.56*(scarp-.5)+.119*(slip-.5);
   float split=min(abs(offset+6.38-.063*q.x),abs(offset-5.62-.132*q.x));
   float hair=1.-smoothstep(.019,.068,split);
   vec2 below=(q+view*.14)*vec2(2.3,3.6);
   float city=smoothstep(.26,.84,grit(below));
   float fire=city*city*(1.-.77*damp);
   skin+=vec3(.406,.201,.076)*fire*(hair+.14*exp(-3.6*split));
   skin*=1.-.57*exp(-1.26*max(0.,min(length(q-vec2(-12.72,5.1))-1.21,length(q-vec2(11.96,3.61))-1.)));
   c=skin*(.53+.47*h)+vec3(.15,.066,.024)*warm;
   if(falling.w>0.){
     vec2 radial=q-falling.xy;
     float wave=abs(length(radial)-falling.z);
     c+=vec3(.73,.329,.084)*falling.w*(.73*exp(-11.*wave)+.41*exp(-1.39*length(radial)));
     // Pressure catches briefly in three flakes beside the actual die.
     // End the glints within a step. A long straight streak reads as a cut.
     float d=length(radial);
     vec2 lens=vec2(.89*radial.x-.454*radial.y,.454*radial.x+.89*radial.y);
     float lift=lens.y+.136*(slip-.5)+.062*sin(8.13*lens.x);
     float trace=min(abs(lift),abs(lift+.37*lens.x+.13)+.067*step(lens.x,0.));
     float bleed=exp(-20.*trace)+.125*exp(-5.*trace);
     float tail=1.-smoothstep(1.09,2.38,d);
     c+=vec3(.806,.389,.107)*bleed*tail*falling.w*falling.w*2.13*smoothstep(.65,.91,d);
   }
 }
`;
export function shardPhase(exchange,now){
 const q=exchange;
 if(q?.index==null||q.index<0)return null;
 if(q.state==='forecast')return {i:q.index,r:.78,g:.18+.42*(1-Math.max(0,(q.due-now)/setup)),decoy:q.shade};
 if(q.state==='landed'){
   const t=Math.min(1,Math.max(0,(q.due-now)/landing));
   return {i:q.index,r:.813+1.431*(1-t),g:t*.86,decoy:-1};
 }
 return null;
}
export function shaleSurface(o,light){
 const mat=light.material(),crown=new Vector4(o.x,o.y,0,0),falling=new Vector4();
 if(mat.fragmentShader){
  Object.assign(mat.uniforms,{plates:mica,veined,crown:{value:crown},falling:{value:falling},printGain:{value:0}});
  mat.fragmentShader=`uniform float veined;
   uniform vec4 falling,crown;
   uniform sampler2D plates;
  `+mat.fragmentShader.replace('if(wick.w>.001)',shale+'if(wick.w>.001)');
 }
 return {mat,crown:{value:crown},update(s,t,calm){
   warmRock();
   const phase=shardPhase(s.fight?.exchange,s.fight?.timer);
   crown.z=calm?0:t;
   if(phase)falling.set(...marks[phase.i],calm?.84:phase.r,phase.g);
   else falling.set(0,0,0,0);
   return phase;
 }};
}
