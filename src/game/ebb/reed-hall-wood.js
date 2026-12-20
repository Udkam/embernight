import {Vector2,Vector4} from '../../vendor/three.min.js';
import {pigments,soak} from '../shore-pigment.js';
import {ebbEstuarySurface} from './depth.js';

// Curved leaves sprung between the neck and the wet, broad end.
// Keep the middle quiet for the two moving contact edges. The wet mark
// follows the belly rather than describing a traversable edge or a ring.
const belly=`
 {
  vec2 q=world.xz-reedCentre;
  float bow=.014*q.x*q.x+.31*sin(q.x*.46);
  vec2 g=vec2(q.x-.019*q.y*q.y+.17*q.y,q.y+bow);
  float wash=grit(g*vec2(.41,.78)+.27*coarse);
  float tide=g.y+.73*wash+.36*coarse-1.05*sin(q.x*.54-.45);
  float wet=smoothstep(4.7,11.73,tide);
  float neck=1.-smoothstep(-12.,-2.,g.y+1.8*wash-.34*g.x);
  float throat=smoothstep(5.8,14.1,-q.x+.56*wash);
  float belly=abs(g.x+1.34)*.074;
  float shoulder=smoothstep(.32,.92,belly+wash*.19);
  float spread=1.+.027*g.y;
  vec2 grain=vec2(g.y*.92,(g.x+.06*wash)/spread);
  float slot=grain.y*.877;
  float seam=abs(fract(slot+.5)-.5);
  float board=fract(sin(floor(slot+.5)*183.37+.531)*139.214);
  float shade=.94+.09*board;
  float trace=grit(grain*vec2(.61,12.2)+.26*coarse);
  float split=(1.-smoothstep(0.,.032+fwidth(slot),seam))*(.16+.27*shoulder+.17*wet);
  float dry=grit(grain*vec2(.17,2.77));
  float soft=1.-smoothstep(.16,.55,abs(tide-9.07-.44*dry));
  float wire=1.-smoothstep(.04,.32,abs(tide-11.42-.53*dry));
  float wear=(.33+.67*wash)*(.87+.13*trace);
  vec3 cherry=mix(vec3(.95,.756,.602),vec3(1.369,.874,.567),neck);
  vec3 teak=mix(cherry,vec3(.663,.843,.90),smoothstep(2.,12.,g.y+q.x*.14));
  vec3 coat=mix(teak,vec3(.336,.591,.692),wet);
  c=rubbed(c*coat,grain,true,.52)*shade;
  c*=.924+.102*dry+.097*trace-split;
  c*=1.-.27*throat-.12*shoulder;
  c+=vec3(.052,.099,.097)*(soft*.68+wire)*wear;
  c+=vec3(.126,.059,.008)*neck*wear;
  c+=vec3(.038,.055,.055)*wet*(.32+.68*wash);
  // Water drops against the two lower lips. A quiet double reflection
  // remains in the wet grain after the musician has stopped. Its timing
  // is shared with the brass leaf, well south of the score.
  float thread=tide+.17*trace-.12*sin(q.x*.76+reedStrike.w);
  float rinse=1.-smoothstep(.034,.194,abs(thread-11.193));
  float after=1.-smoothstep(.041,.154,abs(thread-10.714+.21*dry));
  float ripple=.5+.5*cos(q.x*.76+q.y*.89-reedStrike.w);
  c+=vec3(.041,.117,.127)*wear*wet*(rinse+.47*after)*(.11+.89*ripple);
  // At the working inlet, the planks are scarfed straight into the
  // damp mill floor. Match that sawing direction as the arc dies out.
  float turn=q.x+.29*max(0.,q.y-3.)+.18*max(0.,-q.y-3.);
  float lap=smoothstep(10.46,15.03,turn+.76*(wash-.45));
  vec2 crossGrain=vec2(q.x*.935+q.y*.354,q.y*.935-q.x*.354);
  vec3 inlet=rubbed(vec3(.094,.101,.128),crossGrain,true,.48)*(.77+.43*dry);
  c=mix(c,inlet,.93*lap);
  // A small movement of reflected light between adjacent boards stays
  // within the sounding socket. No wave is painted across the player.
  float range=length(q-reedStrike.xy);
  c+=vec3(.31,.161,.041)*reedStrike.z*wear*
     (1.-smoothstep(.82,2.46,range))*(.57+.43*split);
 }`;

// The lower steps are washed by real water. Their transient highlights
// never climb into the playable surface. The low echo persists after a
// win without depending on wall-clock time or writing a checkpoint flag.
const immersion=`
 {
  vec2 q=world.xz-reedCentre;
  float waterline=world.y-reedSea;
  float fold=grit(q*vec2(.64,1.67)+.39*coarse);
  float reach=waterline-.22*fold;
  float wet=1.-smoothstep(.04,.97,reach);
  c=rubbed(c,vec2(q.x+q.y*.47,world.y*2.11+q.y),true,.49);
  c*=mix(vec3(1.),vec3(.367,.59,.681),wet);
  float brine=1.-smoothstep(.019,.119,abs(reach-.291));
  c+=vec3(.076,.118,.107)*brine*(.45+fold*.55);
  float echo=.5+.5*cos(7.8*waterline+q.x*.76+q.y*.89-reedStrike.w);
  float drop=(1.-smoothstep(.03,.52,waterline))*smoothstep(-.07,.02,waterline);
  c+=vec3(.101,.246,.259)*drop*(.25+.68*echo)*(.56+.44*fold);
 }`;

export function reedTimber(o,light){
 const strike={value:new Vector4()},centre={value:new Vector2(o.x,o.y)};
 const coat=source=>{
  const m=light.material();
  pigments(m);
  m.uniforms.printGain={value:0};
  m.uniforms.reedStrike=strike;
  m.uniforms.reedCentre=centre;
  m.uniforms.reedSea={value:ebbEstuarySurface};
  const inject='if(wick.w>.001)';
  if(m.fragmentShader?.includes(inject)){
   m.fragmentShader='uniform vec4 reedStrike; uniform vec2 reedCentre; uniform float reedSea;\n'+
    m.fragmentShader.replace(inject,source+inject);
  }
  return m;
 };
 soak();
 return {floor:coat(belly),shell:coat(immersion),draw(tone,won,now,reduced){
  const [x,y]=tone?o.props[tone.seat]:[0,0];
  const phase=reduced?0:now*(won?2.17:.89);
  strike.value.set(x,y,tone?.lift||0,phase);
 }};
}
