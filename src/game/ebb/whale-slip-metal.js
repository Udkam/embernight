import {Vector2,Vector4} from '../../vendor/three.min.js';
import {pigments,soak} from '../shore-pigment.js';
import {ebbEstuarySurface} from './depth.js';

// Omit loose stone flakes from the caulk and rolled steel. The stroke
// and foot interfaces use the shared lighting and the real shadow map.
export function iron(mesh){
 const uv=mesh.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setX(i,.662);
 return mesh;
}

// The keel runs down a dull, oblique bed. Its two long scars and the
// oxidation tide pass UNDER the pressure lips. No painted hazard ring.
const plates=`
 {
  vec2 pos=world.xz-slipOrigin;
  vec2 q=vec2(pos.x+.216*pos.y,pos.y-.216*pos.x);
  float edgeWear=grit(q*vec2(.341,.21)+.14*coarse);
  float hammered=grit(q*vec2(1.416,.777)+.23*coarse);
  float drift=grit(q*vec2(.147,.48)+.304*edgeWear);
  float highTide=q.y+q.x*.16+edgeWear*1.71+drift*1.31+hammered*.27;
  float flooding=slipAir.x*-.36+slipAir.y*.69;
  float damp=smoothstep(4.8,12.3,highTide+flooding);
  float knee=abs(q.x+.77-.028*q.y*q.y);
  float side=smoothstep(6.7,14.4,knee+edgeWear);
  // The broad plates are staggered down the slip. A scarfed strip of
  // oiled hardwood runs through the west winch and down into the gate.
  float strip=(q.x+.289-.014*q.y*q.y)*.193+.12+hammered*.008;
  float seam=abs(fract(strip+.5)-.5);
  float slab=floor(strip);
  float roll=(q.y+.024*q.x*q.x)*.113+sin(slab*7.61)*.371;
  float split=1.-smoothstep(.002,.011+fwidth(strip),seam);
  float butt=1.-smoothstep(.002,.009+fwidth(roll),abs(fract(roll+.5)-.5));
  float joint=max(split,butt);
  float oxide=.5+.5*sin(slab*3.781+floor(roll)*2.83);
  float scarf=1.-smoothstep(.24,.89,abs(knee-8.673+.39*edgeWear));
  float left=1.-smoothstep(-13.,-2.,q.x+.47*q.y);
  float patina=smoothstep(.27,.74,edgeWear+.12*coarse);
  float rake=1.-smoothstep(1.4,7.83,abs(pos.y-.36*pos.x+4.8+.54*drift));
  vec3 tar=rubbed(c,q+vec2(.16*drift,.082*hammered),false,.73);
  tar*=mix(vec3(.615,.744,.807),vec3(1.18,.929,.663),left*.742+.134*oxide);
  tar*=.78+.213*patina+.155*hammered-(.137+.104*side)*joint;
  vec3 grain=rubbed(vec3(.293,.189,.114),q.yx,true,.92);
  tar=mix(tar,grain*(.65+.29*k),scarf*.351);
  tar*=1.-side*.264;
  tar+=vec3(.097,.071,.031)*rake*(.33+.61*edgeWear);
  float drag=grit(q*vec2(4.214,.244)+hammered*.27);
  float tram=1.-smoothstep(.064,.72,abs(knee-2.416+drift*.172));
  tar+=vec3(.055,.045,.028)*tram*(.17+.77*drag);
  // Black sea water once reached the splintered side. Only the last
  // centimetres of the tide mark respond to the live intake/exhale.
  float scum=1.-smoothstep(.022,.179,abs(highTide+flooding-10.67));
  float tide=1.-smoothstep(.028,.388,abs(highTide-9.411-.837*drift));
  float lapping=.53+.47*cos(q.x*.67+slipAir.w+highTide*.47);
  c=tar*mix(vec3(1.),vec3(.437,.741,.838),damp);
  c+=vec3(.009,.044,.051)*damp*(.47+.49*drag);
  c+=vec3(.067,.126,.125)*(.34*tide+.74*scum)*patina*(.43+.56*lapping);
  // Dried rivulet from the repaired machine. The north-bound stain
  // joins the real service bridge, never leading toward a wall.
  float press=smoothstep(4.67,8.23,-pos.y)*slipAir.z;
  float trail=abs(pos.x-.47-.314*(pos.y+10.05)-.844*drift);
  c+=vec3(.068,.047,.019)*press*(1.-smoothstep(.1,1.42,trail))*patina;
  // The raised end fades into wood at the old sill. Toward the lower
  // duct the same rolled steel has been wet on both sides of the joint.
  float oak=1.-smoothstep(-12.2,-7.1,pos.y+.24*pos.x+edgeWear*.54);
  oak*=1.-smoothstep(1.53,4.4,abs(pos.x+.53)+.27*edgeWear);
  c=mix(c,rubbed(vec3(.317,.194,.098),pos,true,.88),oak*.765);
  c*=mix(vec3(1.),vec3(.648,.861,.948),smoothstep(10.2,13.9,pos.x));
 }`;

const sheathing=`
 {
  vec2 q=world.xz-slipOrigin;
  float d=world.y-slipSea;
  float stroke=grit(q*vec2(.697,.391)+world.y*1.14+coarse*.358);
  float tide=d-.19*stroke-.281*coarse;
  float wet=1.-smoothstep(-.07,1.16,tide);
  vec2 fibre=vec2(q.x-.86*q.y,world.y*1.89+q.x*.263+.142*q.y);
  c=rubbed(c,fibre,true,.82);
  c*=mix(vec3(1.04,.91,.81),vec3(.316,.635,.725),wet);
  float brackish=1.-smoothstep(.034,.156,abs(tide-.258));
  float touch=1.-smoothstep(0.,.244,abs(d-.083-.034*stroke));
  c+=vec3(.09,.156,.139)*brackish*stroke;
  float relief=.5+.5*sin(slipAir.w+1.65*q.x+q.y*.89);
  c+=vec3(.097,.203,.211)*touch*relief*(.58+.47*stroke);
  // Some of the shipwright's oil remains in the high copper jacket.
  c+=vec3(.073,.031,.009)*smoothstep(.94,3.46,world.y)*stroke;
 }`;

const carrier=`
 {
  vec2 wood=world.zx-vec2(123.8,233.68);
  float board=(wood.x+.129*wood.y)*1.146;
  float joint=1.-smoothstep(.004,.042+fwidth(board),abs(fract(board+.5)-.5));
  float rubbedIn=grit(wood*vec2(5.17,.71)+.22*coarse);
  float wear=1.-smoothstep(.45,2.15,abs(wood.y-.031*wood.x)+.42*rubbedIn);
  c=rubbed(c,wood.yx,true,.826);
  float wet=smoothstep(1.64,3.71,abs(wood.y+.31)+.41*coarse);
  float keel=sin(floor(board)*1.11);
  c*=vec3(.995,.92,.869)*(.884+.197*rubbedIn+.065*keel-joint*.38*smoothstep(.42,.84,n.y));
  c*=mix(vec3(1.),vec3(.53,.661,.761),wet);
  c+=vec3(.051,.036,.014)*wear*smoothstep(.72,.93,n.y);
 }`;

const duct=`
 {
  vec2 q=world.xz-vec2(254.,143.);
  float dry=smoothstep(-.64,.08,world.y);
  float wet=grit(q*vec2(.626,1.722)+.18*coarse);
  float lap=smoothstep(.48,.9,n.y);
  float roll=(q.x+.072*q.y)*.316;
  float cut=1.-smoothstep(.005,.017+fwidth(roll),abs(fract(roll+.5)-.5));
  float side=smoothstep(3.59,4.57,abs(q.y)+.174*coarse);
  float shelf=1.-smoothstep(.0,.723,world.y-slipSea-.163*wet);
  c=rubbed(c,q+vec2(0.,world.y),false,.801);
  c*=mix(vec3(1.039,.948,.875),vec3(.623,.767,.812),lap*(1.-side));
  c*=.79+.129*dry+wet*.124-cut*lap*.265;
  c+=vec3(.026,.087,.094)*lap*(1.-dry)*wet;
  c*=mix(vec3(1.),vec3(.531,.711,.76),shelf);
  float foam=1.-smoothstep(.041,.21,abs(world.y-slipSea-.086-.109*coarse));
  c+=vec3(.127,.174,.161)*foam*wet;
  float lip=abs(q.y+.156*q.x+.28*coarse);
  float rust=1.-smoothstep(.02,.193,abs(lip-2.559-.27*wet));
  c+=vec3(.102,.064,.027)*rust*(1.-dry)*lap*wet;
 }`;

export function slipMaterial(light,source,shared={}){
 const m=light.material();
 Object.assign(m.uniforms,{printGain:{value:0},atelier:{value:0}},shared);
 pigments(m);soak();
 const key='if(wick.w>.001)';
 if(m.fragmentShader?.includes(key)){
  m.fragmentShader='uniform vec2 slipOrigin; uniform vec4 slipAir; uniform float slipSea;\n'+
   m.fragmentShader.replace(key,source+key);
 }
 return m;
}

export function shipworksCoat(light,low){
 return slipMaterial(light,low?duct:carrier,{slipSea:{value:ebbEstuarySurface}});
}

export function dockSurfaces(o,light){
 const slipAir={value:new Vector4()};
 const common={slipOrigin:{value:new Vector2(o.x,o.y)},slipAir,slipSea:{value:ebbEstuarySurface}};
 return {
  plates:slipMaterial(light,plates,common),timber:slipMaterial(light,sheathing,common),
  draw(action,won,now,reduced){
   slipAir.value.set(action.draw,action.spit,won?1:0,reduced?0:now*(won?.93:.467));
  }
 };
}
