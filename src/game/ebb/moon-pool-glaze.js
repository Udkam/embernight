import {CanvasTexture,Vector4} from '../../vendor/three.min.js';
import {mica,veined,warmRock} from './shale-glaze.js';
import {basinUV,wide,high,plateHub,shadowOnGlass,carriedLight} from './moon-pool-plan.js';
import {finished} from './delta.js';

const hare={value:null},carved={value:0};
let pending=false;
function inlay(){
 if(pending||typeof Image==='undefined')return;
 pending=true;
 const src=new Image();
 src.decoding='async';
 src.onload=()=>{
  const t=new CanvasTexture(src);
  t.anisotropy=4;
  hare.value=t;carved.value=1;
 };
 src.src=new URL('./drowned-moon.png',import.meta.url).href;
}

const common=`
 float grit(vec2 p);
 uniform vec4 pool,moon,umbra,sight;
 vec2 poolXZ(vec3 p){return p.xz-pool.xy;}
 float fluted(vec2 p){
   vec2 q=p/${basinUV};
   float d=length(q);
   if(d<.743)return d;
   float j=grit(vec2(sin(4.*q.y)+q.x*2.,q.x)*3.783);
   float swell=.024*(1.+sin(8.*q.x+3.*q.y))+.016*(1.+cos(3.97*q.x-11.*q.y));
   return d+swell*(.49+.86*j)+.023*grit(q*vec2(57.,20.));
 }
 float tideShadow(vec2 p){
   vec2 q=p-sight.xy;
   float a=dot(q,umbra.xy)-length(q)*umbra.z;
   return smoothstep(-.034,.161,min(umbra.w-length(q),a));
 }
`;
// Tangential slit of reflected silver. Reflections slide over walls and
// paving at different depths when the eye moves. Only the surface has a
// sharp contour. The flooded alley itself never carries a combat cue.
const enamel=`
 {
   vec2 p=poolXZ(world);
   float arc=fluted(p);
   float sc=grit(vec2(p.x*.32,p.y-.46*p.x));
   if(arc<1.)discard;
   vec2 s=vec2(p.x-.13*p.y,p.y+.13*p.x);
   float band=arc-.016*(sc-.5);
   vec2 ash=vec2(.5)+vec2(1.,-1.)*p/vec2(33.8,29.);
   vec3 rock=mix(vec3(.16,.207,.237)*(.78+.49*sc),texture2D(plates,ash).rgb,veined);
   float poolRim=1.-smoothstep(1.063,1.2,arc);
   float copper=(1.-smoothstep(.001,.007,abs(band-1.024)))*smoothstep(.586,.827,sc);
   // Stagger along one bedding plane. The saw lines turn to follow the
   // grain before they meet the rounded and polished inside edge.
   vec2 paving=vec2(p.x*.913-p.y*.408,p.y*.913+p.x*.408);
   paving=vec2(paving.x*.248+.15*sin(paving.y*.3),paving.y*.603);
   paving+=.036*(sc-.5);
   paving.x+=.39*floor(paving.y);
   vec2 line=abs(fract(paving+.5)-.5);
   float joint=min(line.x*2.34,line.y);
   float shine=smoothstep(0.,.023,joint)*(1.-smoothstep(.024,.052,joint));
   float seam=1.-smoothstep(.003,.021,joint);
   float layer=grit(floor(paving)*7.08);
   vec3 clay=rock*vec3(.83,.857,.943)+vec3(.095,.113,.126)*(.73+.62*layer);
   clay*=1.+(.064*shine-.371*seam)*(1.-poolRim);
   float notch=grit(p*vec2(.513,1.84)+sc);
   float cut=1.-smoothstep(1.043,1.053,band-.044*notch);
   clay=mix(clay*1.127,vec3(.069,.084,.11)+rock*.363,poolRim*.64+cut*.333);
   clay+=poolRim*(1.-smoothstep(1.,1.014,arc))*vec3(.232,.343,.384)*(.23+notch*.99);
   clay+=vec3(.158,.178,.177)*(1.-smoothstep(.001,.017,abs(band-.044*notch-1.054)))*notch;
   clay*=1.-.063*notch;
   clay=mix(clay,vec3(.736,.484,.288),copper*smoothstep(.1,.57,sc));
   float path=1.-smoothstep(.83,2.36,min(min(abs(s.y)*1.04+max(0.,-p.x),length(vec2(p.x+1.21,p.y-11.)*vec2(.96,.3))),
     min(abs(p.x-3.66)+max(0.,p.y+7.),abs(p.y-p.x-1.)*.69+max(0.,p.x+5.))));
   clay+=vec3(.177,.136,.085)*path*(.45+.55*sc);
   c=mix(c,clay*(.561+.438*h),.89)+vec3(.123,.058,.017)*warm;
   c*=1.-.59*tideShadow(p);
 }
`;
const glass=`
 {
   vec2 p=poolXZ(world);
   float r=fluted(p);
   if(r>1.001)discard;
   float fill=tideShadow(p);
   float edgeOfPool=smoothstep(.84,1.,r);
   float clock=pool.z;
   vec2 t=vec2(p.x+.03*clock,p.y*2.7-.16*clock-p.x*.56);
   float fog=grit(t*.43);
   float trail=grit(t*vec2(.81,1.42)+fog*.87);
   float ripple=sin(p.y*15.31-p.x*2.7+fog*5.41-clock*1.17);
   float light=exp(-abs(.153*p.x+.023*(focus.x-pool.x)+.114*p.y+.46+.85*(fog-.54))*3.65);
   float strip=light*smoothstep(.45,.86,trail)*smoothstep(-.23,.96,ripple);
   float clear=pool.w;
   vec3 gloom=mix(vec3(.034,.102,.15),vec3(.044,.072,.117),edgeOfPool);
   vec3 glaze=gloom+vec3(.103,.112,.153)*fog+vec3(.079,.103,.11)*light;
   glaze+=vec3(.286,.446,.509)*strip+vec3(.209,.312,.351)*(1.-smoothstep(.0,.011,abs(1.-r)))*trail;
   vec2 foot=p-moon.xy;
   float ring=length(foot);
   float phase=fract(moon.z*.992-ring*.69+.017*ripple);
   float silver=(smoothstep(.784,.914,phase)-smoothstep(.916,1.,phase));
   glaze+=vec3(.503,.682,.703)*exp(-1.35*ring)*silver*(.27+.77*trail);
   glaze+=vec3(.062,.038,.01)*warm;
   c=mix(glaze,vec3(.017,.042,.081)+trail*vec3(.018,.024,.059),fill);
   cutaway=mix(.461-.266*clear+.292*edgeOfPool+.134*strip,.991,fill);
 }
`;
const depths=`
 {
   vec2 p=poolXZ(world);
   float deep=smoothstep(.53,4.61,-world.y);
   float hour=pool.z;
   float flicker=.5+.5*sin(p.x*4.7+p.y*1.963+world.y*1.697+hour*1.36+2.77*coarse);
   vec2 lane=mat2(.864,.504,-.504,.864)*p;
   float spread=smoothstep(-.06,.173,moon.w-clamp(.39-.044*lane.x+.016*lane.y,.082,.781));
   float lantern=spread*(.879+.063*flicker+.128*scuff);
   float paper=smoothstep(.09,.12,glow);
   float shop=exp(-length((lane-vec2(1.881,-1.655))*vec2(.68,1.12)))+
    .816*exp(-length((lane-vec2(-5.95,-1.7))*vec2(.45,.658)))+
    .589*exp(-length((lane-vec2(4.048,-4.926))*vec2(.7,.81)))+
    .394*exp(-length(lane-vec2(-3.7,4.03)));
   float wax=clamp(.27+.52*grit(lane*vec2(.57,.34))+.146*sin(2.38*lane.x),0.,1.);
   vec3 silk=mix(vec3(.035,.079,.122),vec3(.115,.238,.266),scuff);
   vec3 night=mix(base*(.283+.716*k)*(.648+.318*h)*vec3(.636,.814,1.08),vec3(.043,.106,.172),deep*.394);
   c=mix(night,silk+base*.132,paper);
   c+=vec3(.05,.083,.103)*(1.-deep)*flicker*scuff;
   c+=vec3(.897,.35,.069)*shop*lantern*(.31+.69*scuff);
   c+=vec3(.263,.098,.037)*exp(-abs(lane.y+.51)*1.2)*wax*lantern;
   vec3 heat=mix(vec3(1.047,.461,.159),vec3(1.167,.769,.368),wax);
   c+=heat*lantern*glow*(.64+.38*wax);
   c*=.81+.19*h;
 }
`;
const vec=v=>'vec3('+v.map(q=>q.toFixed(6)).join(',')+')';
const ceramic=`
 {
   vec3 e=world-vec3(pool.x,0.,pool.y)-${vec(plateHub)};
   vec2 p=vec2(dot(e,${vec(wide)}),dot(e,${vec(high)}));
   vec2 uv=vec2(.535,.249)+vec2(p.x/9.2,(p.y+.27)/6.81);
   float enamel=grit(p*vec2(.93,2.69));
   vec3 leaf=texture2D(jade,clamp(uv,.001,.999)).rgb;
   float foil=smoothstep(.106,.498,leaf.g)*carved;
   float trace=exp(-abs(p.x-.49*p.y-.053*(focus.x-pool.x)+2.51)*.77);
   vec3 dark=vec3(.046,.066,.091)+vec3(.018,.023,.047)*enamel;
   vec3 ink=dark+leaf*carved*vec3(.628,.71,.891);
   ink+=vec3(.41,.388,.319)*foil*(.75+trace*.516);
   ink+=vec3(.036,.057,.079)*trace*(.461+scuff);
   ink+=vec3(.772,.421,.119)*moon.w*exp(-length((uv-vec2(.188,.339))*83.));
   c=ink*(.79+.21*h);
 }
`;
export function poolGlaze(o,light){
 const pool=new Vector4(o.x,o.y,0,0),moon=new Vector4(),umbra=new Vector4(),sight=new Vector4();
 const make=(snippet='',headers='',extras={})=>{
  const m=light.material();
  Object.assign(m.uniforms,{printGain:{value:0},pool:{value:pool},moon:{value:moon},umbra:{value:umbra},sight:{value:sight}},extras);
  const mark='if(wick.w>.001)';
  if(snippet&&m.fragmentShader?.includes(mark))m.fragmentShader=common+headers+'\n'+m.fragmentShader.replace(mark,snippet+mark);
  return m;
 };
 const water=make(glass);
 water.transparent=true;water.depthWrite=false;
 return {water,plain:make(),bed:make(depths),
  clay:make(enamel,'uniform sampler2D plates;uniform float veined;',{plates:mica,veined}),
  black:make(ceramic,'uniform sampler2D jade;uniform float carved;',{jade:hare,carved}),
  update(s,t,calm){
   warmRock();inlay();
   const front=shadowOnGlass(s),active=s.id===o.id&&!!s.fight;
   const alive=finished(s,o.id)&&!active;
   const close=Math.max(0,1-Math.hypot(s.p.x-o.x+3.1,s.p.y-o.y)/13.6);
   pool.z=calm?0:t;pool.w=active?.148:alive?.798:.29+.461*close;
   moon.set(s.p.x-o.x,s.p.y-o.y,calm?0:t,alive?carriedLight(s,calm):0);
   if(front)umbra.set(...front.axis);
   else umbra.set(0,0,0,-1);
   sight.set(...(front?.origin||[0,0]),front?.fallen?1:0,close);
   return alive;
  }};
}
