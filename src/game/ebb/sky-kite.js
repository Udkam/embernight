import {Vector4,CanvasTexture} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';

const {cos,sin,PI}=Math;
// Sweep the bow sail back along the direction of the embroidered fish.
// All of its high work sits to the north of the port quarter. The dry
// passage behind the ink bowl and the stellar saddle stay completely open.
export const tack=[-19.306,.24,-13.637];
function rib(i,t){
 const s=i/12;
 const u=.51*sin(PI*t);
 const L=1.84+14.879*(1-s*s*.681)+2.004*cos(.871*i);
 const belly=sin(PI*t)*(.756+.713*sin(s*PI));
 const h=(8.443-3.836*s+1.179*sin(i*1.441))*t+belly;
 return [
   (.16*s+1.64*s*t)*-1.02+L*(.449*sin(PI*t)+.617*t)*sin((s-.237)*2.44),
   h+.72*sin(s*PI)*u+.257*i/12,
   -.21*i-(4.321+5.38*s)*t-.761*sin(PI*t)
 ];
}

// Measure the shell on the real bamboo yard, with the hem slack
// between the battens. The last panel is a narrow torn streamer.
export function membrane(i,t,v){
 const q=interp(rib(i,t),rib(i+1,t),v);
 const bow=sin(v*PI)*sin(PI*t*.897);
 q[1]-=.239*bow;
 q[2]+=.129*bow;
 return q;
}
const dye=`
 {
  // Watered silk, sewn with very fine, nearly colourless horizontal
  // threads. The translucent colour at the tip belongs to the morning
  // behind the sail. The bottom is stiffened with lacquer.
  vec3 p=world-kite.xyz;
  float backlight=clamp((p.y+1.)/10.,0.,1.);
  vec2 grid=vec2(p.x,p.y-.41*p.z);
  float wash=grit(grid*vec2(.578,.961));
  float silk=grit(grid*vec2(21.52,15.762)+wash*.246);
  vec3 tone=mix(vec3(.061,.131,.152),vec3(.107,.394,.416),smoothstep(.224,.878,backlight));
  tone=mix(tone,vec3(.608,.586,.373),smoothstep(.668,1.,backlight)*(.422+.676*wash));
  vec3 pigment=texture2D(shoal,clamp(hem,.001,.999)).rgb;
  tone=mix(tone,pigment*vec3(.962,.977,1.012)+vec3(.007,.025,.029),flight);
  float haze=.866+.128*wash+.13*silk+.208*dot(normalize(n),vec3(-.229,.59,.719));
  float lift=.938+.081*sin(kite.w*1.116+.361*p.x+.072*p.z);
  c=tone*haze*lift*(.761+.239*h)+vec3(.229,.092,.073)*warm;
 }
`;
const shoal={value:null},flight={value:0};
let printing=false;
function silkGlaze(light){
 const mat=light.material(),kite=new Vector4(...tack,0);
 mat.uniforms.printGain={value:0};
 const mark='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(mark)){
  if(!printing&&typeof Image!=='undefined'){
   printing=true;
   const src=new Image();
   src.onload=()=>{
    const ink=new CanvasTexture(src);
    ink.anisotropy=3;
    shoal.value=ink;flight.value=1;
   };
   src.src=new URL('./fly-away.png',import.meta.url).href;
  }
  mat.vertexShader='varying vec2 hem;\n'+mat.vertexShader.replace('world = q.xyz;',
   'world=q.xyz;hem=vec2(.503+position.x/18.85,.016+position.y/10.39);');
  mat.fragmentShader='varying vec2 hem;uniform sampler2D shoal;uniform float flight;uniform vec4 kite;\n'
    +mat.fragmentShader.replace(mark,dye+mark);
  mat.uniforms.kite={value:kite};
  mat.uniforms.shoal=shoal;mat.uniforms.flight=flight;
 }
 return {mat,kite};
}

export function kiteRig(group,batch,light,plain,keel){
 const {mat,kite}=silkGlaze(light);
 const cloth=batch(),rig=batch();
 const {beam,cord}=carpentry(rig);
 const {face}=carpentry(cloth);
 const anchor=carpentry(keel),point=(u,h,v)=>[tack[0]+u,tack[1]+h,tack[2]+v];
 // One solid shoulder bears both the shaft of the fin and the
 // head of the long pedal axle. The port rudder ties in underneath.
 anchor.beam(point(1.181,-.772,.936),point(-3.226,-.376,.307),.725,.612,'785444');
 anchor.beam(point(-2.86,-.084,.61),point(0,.061,0),.571,.462,'79513d');
 anchor.beam(point(.433,-.094,.07),point(2.735,-.204,-1.047),.435,.473,'ae7245');
 anchor.beam(point(-.13,.53,.106),point(.224,-.39,-2.761),.715,.694,'8f6036');
 const hinge=(u,h,v)=>point(h,.341+.377*u,.017+.96*v);
 anchor.lathe(hinge,[[-1.114,.813],[-.923,.93,'73472d'],[-.871,.719,'cda568'],[.917,.734,'5d4341'],[.97,.92,'b99359'],[1.141,.831,'7c5136']],16);
 for(let i=0;i<13;i++){
  const extent=i===0?.981:1,main=i===12||i===0;
  for(let j=0;j<16;j++){
   const a=j/16,c=(j+1)/16;
   const p=rib(i,a*extent),q=rib(i,c*extent);
   const w=main?.187-.051*a:.104-.067*a;
   beam(p,q,w,w*1.063,i%4||j%3?'98643a':'cb9c56',.038);
   if(i===12)continue;
   const bits=4;
   for(let n=0;n<bits;n++){
    const edge=(t,k)=>{
     const v=k/bits,slack=.054*sin(v*PI)*t*t;
     return membrane(i,t-slack,v);
    };
    face([edge(a,n),edge(c,n),edge(c,n+1),edge(a,n+1)],(i+j)%4===1?'926b3f':'486c63');
    if(j===15)beam(edge(c,n),edge(c,n+1),.093,.076,'d19f59',.061);
    if(j===12||j===8&&i%5<2)beam(edge(c,n),edge(c,n+1),.049,.036,'9e8057');
   }
  }
 }
 // Bronze scales on the bowsprit turn the whole array into one
 // tapered fish tail, terminating in a bent tip rather than an arch.
 const p=(n,h=0)=>[-1.86-10.622*n,.647+2.386*n*n+h,-.25-2.136*n+.413*sin(n*PI)];
 for(let i=0;i<17;i++){
  const s=i/17,t=(i+1)/17,d=.527-.263*s;
  beam(p(s),p(t),d*1.661,d*1.07,'704533');
  beam(p(s,.283),p(t,.283),d*1.561,.078,i%4===0?'66867a':'cd904d',.017);
 }
 beam([0,.14,0],p(0),.714,.51,'895835');
 cord(p(.966,.293),rib(0,.73),1.484,.054,'bd9358');
 cord(p(.64,.262),rib(3,.816),1.126,.041,'95754d');
 cord(p(.707,.332),rib(6,.591),.617,.029,'82684a');
 const skin=cloth.bake(mat),ribs=rig.bake(plain);
 skin.name='SilkFin';ribs.name='FinYard';
 for(const q of [skin,ribs]){q.position.set(...tack);group.add(q);}
 return (time,won,active)=>{
  const wave=active?.027*sin(time*2.552-.318)+.016*sin(time*.846):0;
  const turn=won?.071+wave:-.168;
  kite.w=active?time:0;
  ribs.rotation.x=skin.rotation.x=turn;
 };
}
