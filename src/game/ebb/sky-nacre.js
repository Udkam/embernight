import {CanvasTexture,Vector4} from '../../vendor/three.min.js';

const fish={value:null},foil={value:0};
let requested=false;
function mountSilver(){
 if(requested||typeof Image==='undefined')return;
 requested=true;
 const file=new Image();
 file.decoding='async';
 file.onload=()=>{
  const skin=new CanvasTexture(file);
  skin.anisotropy=4;
  fish.value=skin;foil.value=1;
 };
 file.onerror=()=>{requested=false;};
 file.src=new URL('./tread-silver.png',import.meta.url).href;
}

// The swimming fish is inlaid under the lacquer. Wear follows the actual
// four landings. The toe-shaped scuffs stay still as the surface catches
// a cold streak of reflected moonlight, broken up by the hammered copper.
const lacquer=`
 {
   vec2 q=world.xz-skiff.xy;
   float span=q.x/14.773;
   float loft=(q.y-.095*q.x+.12)/(4.982*(1.-.235*span*span));
   if(length(vec2(span,loft))<1.001)discard;
   vec2 wood=vec2(q.y+.195*q.x,q.x-.019*q.y*q.y);
   float clouded=grit(vec2(.312,.096)*wood);
   float buff=grit(vec2(3.217,.683)*wood+vec2(.327,.261)*clouded);
   vec2 uv=(q-vec2(.86,-1.126))/vec2(35.66,-23.738)+.5;
   vec2 pad=min(uv,1.-uv);
   float blend=smoothstep(0.,.044,min(pad.x,pad.y))*foil;
   vec3 raw=texture2D(fish,clamp(uv,0.,1.)).rgb;
   vec3 satin=mix(vec3(.172,.151,.144),raw,blend);
   float green=smoothstep(.014,.078,satin.g-satin.r);
   float gold=smoothstep(.061,.25,satin.r-satin.b);
   vec3 edge=satin*vec3(1.074,1.081,1.243)+vec3(.014,.032,.073);
   float old=(.48+.33*clouded+.28*buff);
   edge+=vec3(.416,.301,.118)*gold*old+vec3(.089,.233,.194)*green;
   float w=wood.x+.577*q.x-.077*(q.x+3.)*(q.x+3.);
   float wash=exp(-.148*abs(w-.631))+.297*exp(-.692*abs(w+4.713));
   float haze=.906+.216*clouded+.087*buff;
   vec3 oil=mix(vec3(.117,.159,.216),edge,1.-.516*skiff.z);
   oil+=vec3(.062,.102,.122)*wash*(.497+.633*buff);
   float tread=min(abs(q.x+2.71),abs(q.x+.34*q.y-1.026))*(1.-smoothstep(-11.,-3.,q.y));
   float feet=(1.-smoothstep(.82,2.46,tread))*(1.-smoothstep(-10.,-4.,q.y));
   feet+=smoothstep(9.,16.,q.x)*(1.-smoothstep(.87,2.91,abs(q.y-.072*q.x+.91)));
   feet+=smoothstep(4.,12.,q.y)*(1.-smoothstep(.85,2.66,abs(q.x-.672*q.y-1.137)));
   oil+=vec3(.091,.053,.018)*feet*old;
   // Iron splines are flush. They carry the treadle force across to
   // the winches, divided at the broad uninterrupted fighting surface.
   float rail=abs(wood.x+5.169);
   float channel=abs(rail-.183);
   float blade=smoothstep(12.68,16.22,abs(q.x));
   float cut=abs(min(mod(wood.y,2.183),2.183-mod(wood.y,2.183)));
   oil*=1.-blade*(.479*(1.-smoothstep(.014,.063,cut))+.39*(1.-smoothstep(.133,.218,rail)));
   oil+=vec3(.313,.217,.107)*blade*(1.-smoothstep(.021,.069,channel));
   // Each sun shade has an open bottom. A soft contact stain leaves
   // enough contrast for the low moving tracks sent beneath the shell.
   float clearance=min(min(length(q-visor[0].xy)-visor[0].z,length(q-visor[1].xy)-visor[1].z),length(q-visor[2].xy)-visor[2].z);
   oil*=1.-.491*exp(-1.823*max(0.,clearance));
   float d=min(length(q-axles.xy),length(q-axles.zw));
   oil*=1.-.531*exp(-2.373*max(0.,d-.927));
   oil+=vec3(.084,.042,.006)*(1.-smoothstep(.009,.081,abs(d-1.062)));
   vec2 view=q-(focus-skiff.xy);
   float gleam=exp(-.024*abs(q.y+3.92)*abs(view.x-3.26+.296*q.y))*wash;
   oil+=vec3(.065,.077,.105)*gleam*smoothstep(.21,.74,buff);
   c=oil*haze*(.499+.501*h)+vec3(.284,.166,.032)*warm+vec3(.061,.123,.17)*cold;
 }
`;
const glass=`
 {
   vec2 q=world.xz-skiff.xy;
   vec2 xy=vec2(q.x/14.773,(q.y-.095*q.x+.12)/(4.982*(1.-.235*q.x*q.x/218.241529)));
   vec2 view=q-(focus-skiff.xy);
   float clear=length(xy);
   float frosted=smoothstep(.82,1.016,clear);
   float fibre=grit(1.983*vec2(q.x,q.y*3.228));
   float sheet=.5+.5*cos(q.x*1.578);
   float wire=1.-smoothstep(.015,.068,abs(sin((q.x+.582)*.703)));
   float glow=exp(-.548*abs(view.x*.476+q.y-.087*q.x));
   vec3 tin=vec3(.14,.245,.273)*(.889+.191*sheet)+vec3(.04,.032,.063)*fibre;
   tin+=vec3(.097,.156,.166)*glow*(.607+.393*fibre);
   tin=mix(tin,vec3(.14,.174,.218),skiff.z*.88);
   vec3 seam=vec3(.327,.262,.177);
   c=mix(tin,seam,wire*(1.-.813*skiff.z))*(.567+.433*h)+vec3(.189,.117,.073)*warm;
    cutaway*=mix(min(.965,.411+.467*wire+.082*fibre+.182*frosted),.912,skiff.z);
 }
`;

export function nacre(o,light,points){
 const mat=light.material(),pane=light.material(),skiff=new Vector4(o.x,o.y,0,0);
 const mark='if(wick.w>.001)';
 mat.uniforms.printGain={value:0};
 pane.uniforms.printGain={value:0};
 pane.transparent=true;pane.depthWrite=false;
 if(mat.fragmentShader?.includes(mark)){
  mountSilver();
  Object.assign(mat.uniforms,{fish,foil,skiff:{value:skiff},
    visor:{value:o.props.map(([x,z,r])=>new Vector4(x,z,r,0))},
    axles:{value:new Vector4(...points.flat())}});
  mat.fragmentShader='uniform float foil; uniform vec4 skiff,visor[3],axles; uniform sampler2D fish;\n'
   +mat.fragmentShader.replace(mark,lacquer+mark);
  pane.uniforms.skiff={value:skiff};
  pane.fragmentShader='uniform vec4 skiff;\n'+pane.fragmentShader.replace(mark,glass+mark);
 }
 return {mat,pane,skiff};
}
