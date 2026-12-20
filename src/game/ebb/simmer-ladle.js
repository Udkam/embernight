import {ShaderMaterial,DoubleSide} from '../../vendor/three.min.js';
import {carpentry,frame} from './festival-joinery.js';
import {finished,islands} from './delta.js';
import {gutterCenter,gutterWidth,gutterEnds} from './boss-verb-stages.js';
import {refill} from './simmer-service.js';
import {runnel} from './simmer-course.js';

const {sin,cos,PI}=Math;
const step=(a,z,t)=>Math.min(1,Math.max(0,(t-a)/(z-a)));
function vapour(make){
 const mat=new ShaderMaterial({
  uniforms:{fromLip:{value:0},toBowl:{value:0},clock:{value:0}},
  side:DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
   varying vec3 place;
   void main(){
    place=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 place;
   uniform float fromLip,toBowl,clock;
   float fleck(vec2 p){
    return fract(sin(dot(mod(p,149.),vec2(81.916,27.471)))*24713.217);
   }
   float wisp(vec2 p){
    vec2 i=floor(p),t=fract(p);
    t=t*t*(3.-2.*t);
    return mix(mix(fleck(i),fleck(i+vec2(1.,0.)),t.x),
     mix(fleck(i+vec2(0.,1.)),fleck(i+1.),t.x),t.y);
   }
   void main(){
    float u=-place.x,x=u/${runnel.reach};
    float height=place.y;
    float d=abs(place.z+${runnel.gutterBend}*sin(3.14159*x))/(.48+1.02*smoothstep(0.,1.,x));
    vec2 swirl=vec2(u*2.08+height*.88+place.z*.92-clock*.57,height*1.74-.71*clock+place.z*.784);
    float a=wisp(swirl),b=wisp(swirl*2.07+.46*a);
    float margin=.38*d*d+.39*a-.145;
    float live=smoothstep(-.09,.427,u-fromLip-margin)*(1.-smoothstep(-.448,.091,u-toBowl+margin));
    float alpha;
    if(height<.018){
     float wash=(1.-smoothstep(.231,.934,d))*(.074+.177*b);
     float froth=(1.-smoothstep(.018,.213,abs(d-.726+.27*(a-.5))))*(.044+.397*a*b);
     alpha=wash+froth;
    }else{
     float billow=.89*a+.661*b;
     alpha=smoothstep(.17,1.06,billow-.42*height)*smoothstep(.02,.316,height)*
       (1.-smoothstep(.26,1.01,height))*.678;
    }
    gl_FragColor=vec4(mix(vec3(.688,.795,.756),vec3(1.,.923,.733),a),live*alpha);
   }`
 });
 const mist=make('LadleSteam',b=>{
  const {face}=carpentry(b);
  for(let i=0;i<36;i++){
   const p=(k,height,side)=>{
    const u=(i+k)*runnel.reach/36;
    return [-u,height,side*gutterWidth(runnel,u)-gutterCenter(runnel,u)];
   };
   face([p(0,.013,-1),p(1,.013,-1),p(1,.013,1),p(0,.013,1)],'ebe6c9');
   face([p(0,.021,.12),p(1,.021,.12),p(1,1.047,-.22),p(0,1.047,-.22)],'f4eccf');
  }
 },mat);
 mist.position.set(runnel.x,.021,runnel.y);
 return (q,reduced)=>{
  const [from,to]=q?gutterEnds(q):[0,0];
  // Only the warm breath at the source precedes the visible pour.
  const first=q&&q.t<q.wind?.617*step(0,.38,q.t):0;
  mist.visible=to>from||first>0;
  mat.uniforms.fromLip.value=from;
  mat.uniforms.toBowl.value=Math.max(to,first);
  mat.uniforms.clock.value=reduced?0:(q?.t||0);
 };
}
export function mountLadle(make){
 const o=islands.Simmer,[x,z]=o.props.find(([x,z])=>x<0&&z>0);
 const angle=-.28,at=frame(o.x+x,.006,o.y+z,angle);
 const steam=vapour(make);
 const liquid=make('SecondServing',b=>carpentry(b).lathe(frame(0,0,0),
   [[-.053,.953],[.001,1,'a5692a'],[.012,.924,'c4852f',.163]],19));
 const spoon=make('AshLadle',b=>{
  const {beam,lathe}=carpentry(b);
  beam([-.743,.024,0],[.298,.019,0],.079,.067,'d6a369');
  lathe(frame(-.844,.023,0),[[-.14,.079],[-.09,.16,'75421c'],[.021,.197,'ba813f'],
   [.037,.205,'e6c270'],[.04,.164,'c99b56'],[-.043,.126,'855123']],16);
 });
 const drop=make('LadleThread',b=>{
  const {lathe}=carpentry(b);
  lathe(frame(0,0,0),[[-1,.021],[-.652,.029,'cf8735',.12],[0,.049,'e6a246',.21]],7);
 });
 // The handle rests across the top of the existing nested cups. Rotate
 // the stream origin with the lip, keeping its foot at the soup surface.
 const pivot=at(.656,1.213,.249),turn=angle+Math.atan2(.116,.846);
 spoon.position.set(...pivot);
 return (s,reduced)=>{
  const q=refill(s),served=q?.poured!=null,won=finished(s,'Simmer');
  const time=served?s.now-q.poured:0;
  const portion=won||served&&reduced?1:step(.252,.866,time);
  const turnUp=reduced?0:step(0,.286,time)*step(1.235,.737,time);
  const pitch=-.134-.637*turnUp;
  spoon.rotation.set(0,-turn,pitch,'YXZ');
  liquid.visible=portion>0;
  liquid.position.set(...at(-.19,.963+.217*portion,.133));
  const radius=.367+.148*portion;
  liquid.scale.set(radius,1,radius);
  drop.visible=!reduced&&served&&time>.21&&time<.852;
  if(drop.visible){
   const dx=-.651*cos(pitch)-.058*sin(pitch);
   drop.position.set(pivot[0]+dx*cos(turn),pivot[1]-.651*sin(pitch)+.058*cos(pitch),pivot[2]+dx*sin(turn));
   drop.scale.y=drop.position.y-liquid.position.y;
  }
  steam(q,reduced);
 };
}
