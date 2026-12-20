import {Vector4} from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {mica,veined,warmRock} from './shale-glaze.js';

// The moon is in the last puddle of polishing water. A head, its topknot,
// the folded coat and the blade shadow break the image at the traveller's
// actual feet. Clear the whole reflection in combat, including a replay.
export const reflection=[1.13,1.684,2.391];
export function reflectedWalker(o,s){
 if(!finished(s,o.id)||s.id===o.id&&s.fight)return null;
 const {x,y,a}=s.p;
 return {x:x-o.x,z:y-o.y,dx:Math.cos(a),dz:Math.sin(a)};
}

const polish=`
 {
  vec2 here=world.xz-silverWater.xy;
  vec2 fleck=here*vec2(.69,.42);
  float pebble=grit(fleck*.82);
  float tooth=grit(fleck*4.26+.61*pebble);
  float slub=grit(fleck*vec2(4.38,19.613)+.27*tooth);
  vec2 sand=here+vec2(.69,-.57);
  float circle=length(sand*vec2(.928,1.004));
  float lip=circle+.27*(pebble-.5)+.12*(tooth-.5);
  float tool=length((here-vec2(-1.87,-2.43))*vec2(.713,1.026));
  float lathe=grit(vec2(tool*7.41+.46*pebble,here.x*.511));
  vec3 micaStone=texture2D(wetSlate,fract(world.xz/vec2(37.,26.))).rgb;
  float blue=mix(.279,dot(vec3(.24,.48,.28),micaStone),hasSlate);
  float gritline=.67+.419*pebble+.148*slub+.114*tooth;
  vec3 clay=(vec3(.169,.137,.121)+blue*vec3(.276,.245,.212))*gritline;
  float scored=smoothstep(.361,.773,lathe)*smoothstep(4.1,9.,circle)*(1.-smoothstep(-7.,2.,here.x));
  clay+=vec3(.044,.032,.021)*scored;
  vec3 tin=vec3(.093,.139,.156)*gritline+blue*vec3(.192,.187,.192);
  float bank=lip+1.52*pebble+1.32*sin(.39*here.x+.31*here.y)+1.251*cos(.212*here.x-.36*here.y);
  float glaze=(1.-smoothstep(6.76,8.88,bank))*smoothstep(-12.,-6.,here.y);
  vec3 basin=mix(clay,tin,glaze);
  float seat=abs(bank-7.821);
  float copper=(1.-smoothstep(.021,.314,seat))*smoothstep(.536,.782,tooth);
  basin+=vec3(.111,.078,.027)*copper;
  // The wheel has worn a trough toward the outlet, interrupted at the
  // south approach. Quiet, broad values leave the ring and ray legible.
  float trough=abs(bank-8.49);
  float slot=(1.-smoothstep(.133,.471,trough))*smoothstep(4.,5.28,5.-here.y);
  basin*=1.-.29*slot;
  float occl=min(length(here-vec2(-7.,-5.)),length(here-vec2(5.663,-6.476)));
  basin*=.43+.57*smoothstep(.661,1.373,occl);
  float calm=silverWater.w;
  if(calm>.01){
   vec2 p=here;
   float shift=grit(here*vec2(.713,3.369)+vec2(2.,.261*silverWater.z));
   float eddy=shift*.062+.053*sin(.881*silverWater.z+8.63*here.y+2.71*shift);
   p.x+=eddy-.018;
   p.y+=.041*(shift-.51);
   vec2 r=p-moonDisc.xy;
   float arc=length(r*vec2(1.,.891));
   vec2 q=p-castShadow.xy;
   vec2 tall=q-vec2(.424,1.728);
   float hood=length(tall*vec2(.944,1.14))-.544;
   float knot=length((tall-vec2(.07,.519))*vec2(1.,.87))-.157;
   float coat=max(abs(q.x-q.y*.22)-.244-.342*q.y,abs(q.y-.635)-.734);
   vec2 sword=castShadow.zw*vec2(1.38,1.12)+vec2(.019,.18);
   vec2 wrist=q-vec2(.661,.62);
   float k=clamp(dot(wrist,sword)/dot(sword,sword),0.,1.);
   float saber=length(wrist-sword*k)-.157+.109*k;
   float shadow=1.-smoothstep(-.044,.108,min(min(hood,knot),min(coat,saber)));
   float fill=1.-smoothstep(moonDisc.z-.041,moonDisc.z+.077,arc);
   float pool=1.-smoothstep(moonDisc.z,moonDisc.z+2.82,arc);
   float streak=grit(vec2(p.x*.386,p.y*3.31+shift*.74));
   vec3 image=mix(vec3(.409,.474,.461),vec3(.669,.65,.501),.78*pebble+.22*streak);
   image+=vec3(.106,.119,.096)*smoothstep(.61,.75,streak);
   basin+=vec3(.15,.214,.199)*pool*pool*(.34+.66*streak)*calm;
   basin=mix(basin,image,fill*calm*(.68+.29*streak));
   basin=mix(basin,vec3(.082,.113,.15)*gritline,shadow*pool*calm);
  }
  float light=smoothstep(3.31,6.56,length(here-moonDisc.xy))*calm+1.-calm;
  c=basin*(1.-light*.379*(1.-h))+vec3(.16,.076,.021)*warm+vec3(.03,.109,.136)*cold;
 }
`;

export function basinGlaze(o,light){
 const mat=light.material(),water=new Vector4(o.x,o.y,0,0),shade=new Vector4();
 mat.uniforms.printGain={value:0};
 Object.assign(mat.uniforms,{silverWater:{value:water},castShadow:{value:shade},
  wetSlate:mica,hasSlate:veined,moonDisc:{value:new Vector4(...reflection,0)}});
 const label='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(label)){
  warmRock();
  mat.fragmentShader='uniform sampler2D wetSlate; uniform float hasSlate; uniform vec4 silverWater,castShadow,moonDisc;\n'+
   mat.fragmentShader.replace(label,polish+label);
 }
 return {mat,draw(s,t,reduced){
  const walker=reflectedWalker(o,s);
  water.z=reduced?0:t;
  water.w=walker?1:0;
  if(walker)shade.set(walker.x,walker.z,walker.dx,walker.dz);
 }};
}
