import {pigments} from '../shore-pigment.js';
import {CanvasTexture} from '../../vendor/three.min.js';
import {thirdWatch,sheet,loaded} from './night-hull-houses.js';
import {driftPos,roofs} from './drift-layout.js';
import {crestContact,comingCrest} from './drift-refuge.js';

const [west,east]=roofs;
const vec=(x,y)=>`vec2(${x.toFixed(4)},${y.toFixed(4)})`;
const centre=r=>vec(r.x,r.y);
const size=r=>vec(r.w+r.side,r.top+r.ramp);
const slate={value:null},ready={value:0};
let requested;
export function roofPaper(){
 if(requested||typeof Image==='undefined')return requested;
 const image=new Image();
 image.decoding='async';
 requested=Promise.all([thirdWatch(),new Promise(done=>{
  image.onerror=()=>done(false);
  image.onload=()=>{
   const imprint=new CanvasTexture(image);
   imprint.anisotropy=3;
   slate.value=imprint;ready.value=1;
   done(true);
  };
  image.src=new URL('./patched-slates.png',import.meta.url).href;
 })]);
 return requested;
}

// Arriving on foot primes the house lights on the western wharf. A player
// restoring at sea has skipped that shore, so use the title/confirmation
// time instead. A stalled image must never prevent loading a valid save.
export function warmBerth(state){
 if(state?.id!=='DriftDeck'&&state?.id!=='WharfTrestle')return;
 const ink=roofPaper();
 if(!ink)return;
 let timer;
 const fallback=new Promise(done=>{timer=setTimeout(done,450);});
 return Promise.race([ink,fallback]).finally(()=>clearTimeout(timer));
}

// The deck carries the timber grain and every tile joint with it. The
// free surface, salt line and the light from the rafts remain in the world.
const baseWash=`
 varying vec3 localDock;
 uniform vec3 highTide;
 uniform vec3 homes;
 uniform vec2 approaches;
 uniform sampler2D paperLight,roofCloth;
 uniform float shadowPlay,clothReady;
 float grit(vec2 p);
 float ledge(float d,float r,float fade){return 1.-smoothstep(r,r+fade,d);}
 // The same three interiors cast across the water and wet planks.
 // Do not attach an extra icon to a cable that has already been paid.
 float shadowBand(vec2 uv,float page){
   if(any(greaterThan(abs(uv),vec2(.5))))return 0.;
   vec2 edge=abs(uv)*2.;
   vec2 samplePos=uv+.5;
   samplePos.y+=(grit(uv*vec2(6.74,29.73)+highTide.y*.412)-.43)*.056;
   vec2 atlas=vec2(.014+.972*samplePos.x,(2.-page+.046+.91*samplePos.y)/3.);
   vec3 oil=texture2D(paperLight,atlas).rgb;
   return (smoothstep(.25,.87,oil.x)*.912-.327)*ledge(edge.x,.67,.33)*ledge(edge.y,.78,.22);
 }
 float reflectionBand(vec2 p){
   vec2 west=vec2(p.y-4.014+.173*(p.x+10.54),-p.x-10.524)/vec2(6.82,4.322);
   vec2 east=vec2(5.196-p.y+.19*(p.x-10.914),p.x-10.914)/vec2(5.91,4.73);
   vec2 bow=vec2(p.x+6.61-.176*(p.y+8.45),p.y+8.516-.147*(p.x+6.61))/vec2(7.61,4.539);
   return dot(homes,vec3(shadowBand(west,0.),shadowBand(east,1.),shadowBand(bow,2.)))*shadowPlay;
 }
 vec3 cabinGlow(vec2 p){
  vec2 u=p-vec2(-12.91,4.27),v=p-vec2(12.49,5.42),s=p-vec2(-6.98,-10.46);
  float west=ledge(length(vec2(u.x,u.y-.216*u.x)),.3,6.7)*(.097+.96*homes.x);
  float east=ledge(length(vec2(v.x,.927*v.y-.086*v.x)),.6,5.58)*(.138+.839*homes.y);
  float bow=ledge(length(vec2(.72*s.x,.957*s.y+.237*s.x)),.62,6.35)*(.62+.748*homes.z);
  return vec3(.372,.119,.019)*west+vec3(.344,.168,.056)*east+vec3(.355,.173,.057)*bow;
 }
`;
const wash=`
 vec2 q=localDock.xz;
 vec2 riverPoint=world.xz-vec2(${driftPos[0]}.,${driftPos[1]}.);
 float t=highTide.y;
 float dust=grit(q*vec2(1.812,4.24)+coarse*.13);
 float stain0=grit(q*.391+.787*dust);
 float high=world.y-highTide.x+.05*(dust-.67);
 float foam=ledge(abs(high),.005,.064);
 float wetLine=ledge(high,.09,.373+.27*stain0);
 float clouds=.387+.347*h+.283*max(k,u)+.139*stain0;
 vec3 air=vec3(.84,.929,.99)+warm*vec3(.373,.258,.074)+cold*vec3(.066,.118,.157);
 vec3 doorLight=cabinGlow(riverPoint);
`;
const street=`
 // Lengthwise oak by the gunwales. Between the two ridges the old
 // stepping stones and twin fall channels still lead to the landing.
 vec2 under=q+vec2(.024*stain0,.063*dust);
 float slot=under.x+.366+.441*sin(q.y*.329)-.109*q.y;
 float road0=abs(slot);
 float curb=1.244+.323*sin(under.y*.711+.91)+.39*stain0+.09*dust;
 float seam=abs(road0-curb);
 float grain=grit(q*vec2(7.193,.691)+.422*dust);
 vec2 plank=vec2((q.x+.018*grain)*1.57,under.y*.151+.613*floor(under.x*1.57));
 vec2 edge2=(.5-abs(fract(plank)-.5))*vec2(.64,6.62);
 float edge0=min(edge2.x,edge2.y);
 float pine=hash(floor(plank));
 float sap=.279*pine+.231*grain+.339*stain0+.133*dust;
 vec3 oak=rubbed(mix(vec3(.051,.023,.022),vec3(.321,.173,.088),sap),q.yx,true,.789);
 oak*=.531+.469*smoothstep(.004,.029,edge0);
 oak+=vec3(.051,.038,.02)*ledge(abs(edge0-.031),.004,.024)*pine;
 vec2 course=vec2((slot+.07*stain0)/1.47+.55*floor(under.y*1.26),under.y*1.26);
 vec2 joint=(.5-abs(fract(course)-.5))*vec2(1.47,.796);
 float gap=min(joint.x,joint.y);
 vec3 stone=rubbed(mix(vec3(.041,.066,.074),vec3(.221,.206,.156),
 .307*hash(floor(course))+.528*stain0+.165*dust),q,false,.97);
 stone*=.62+.38*smoothstep(.005,.043,gap);
 stone+=ledge(abs(gap-.067),.002,.026)*vec3(.056,.047,.032)*dust;
 float buried=smoothstep(.25,.88,stain0+.327*cos(q.y*.827));
 vec3 lower=mix(oak,stone,ledge(road0,curb-.116,.557+buried*.613));
 lower=mix(lower,vec3(.023,.052,.051),ledge(seam,.071,.171)*buried*.65);
 float side0=length((q+vec2(-.36,.21))*vec2(.079,.094))+.089*(dust-.5);
 float deep=smoothstep(.65,1.05,side0);
 lower=mix(lower,vec3(.043,.094,.107)*(.681+grain),.53*deep);
 vec2 r0=abs(q-${centre(west)})-${size(west)};
 vec2 r1=abs(q-${centre(east)})-${size(east)};
 float gully=min(max(r0.x,r0.y),max(r1.x,r1.y));
 float shadow0=ledge(gully,.04,.47+.35*dust);
 float ballast=min(min(length(q-vec2(-9.38,-3.34)),length(q-vec2(8.88,-2.92))),
   min(length(q-vec2(-7.48,7.05)),length(q-vec2(8.86,7.686))));
 float contact=(1.-.57*shadow0)*(1.-.73*ledge(ballast,.71,.76));
 float wake=ledge(abs(under.y+6.24-.139*q.x),.46,1.293)*ledge(q.x,-7.,7.2);
 float main0=ledge(abs(q.y+.466*q.x+1.32+.257*dust),.5,4.98);
 float doorA=approaches.x*ledge(length((q-vec2(-1.83,-10.6))*vec2(1.38,.797)),.4,4.59);
 float doorB=approaches.y*ledge(length(q-vec2(9.27,-7.6)),.54,5.31);
 vec3 passLight=vec3(.105,.064,.026)*wake+vec3(.116,.072,.033)*main0+
   vec3(.167,.219,.168)*doorA+vec3(.292,.141,.036)*doorB;
 c=(lower*air*clouds*(1.-.31*deep)+doorLight+passLight*(.59+.479*stain0)
  +vec3(.355,.213,.084)*reflectionBand(riverPoint))*contact;
`;
const clay=`
 bool leftSide=q.x<0.;
 vec2 place=leftSide?${centre(west)}:${centre(east)};
 vec2 p0=q-place;
 vec2 hip=(abs(p0)-(leftSide?${vec(west.w,west.top)}:${vec(east.w,east.top)}))
    /(leftSide?${vec(west.side,west.ramp)}:${vec(east.side,east.ramp)});
 // The same old slate bed runs under both roofs. The west corner
 // exposes the battens and the east one is lashed over with sailcloth.
 vec2 span=leftSide?${size(west)}:${size(east)};
 vec2 cut=p0/span;
 vec2 piece=vec2((leftSide?.25:.75)+.243*cut.x,.501-.481*cut.y);
 vec3 paintedRoof=texture2D(roofCloth,piece).rgb;
 float beat=fract(p0.x*2.149);
 float style=sin(p0.y*.79+p0.x*.26+stain0);
 float clay0=.731+.277*pow(.5+.5*cos(beat*6.283185),3.);
 vec3 spare=mix(vec3(.1,.133,.157),vec3(.179,.258,.247),dust)*clay0;
 vec3 tile=mix(spare,paintedRoof*paintedRoof*1.318,clothReady);
 float washout=ledge(localDock.y,.008,.673);
 float wetRim=ledge(abs(high-.07-.163*stain0),.028,.121);
 float shade=ledge(abs(riverPoint.y+.466*riverPoint.x+1.32+.416*dust),.5,4.98);
 float angle0=.79+.174*n.y-.161*max(0.,-n.z)+.094*style;
 vec3 glimmer=vec3(.091,.154,.163)*wetRim+vec3(.093,.067,.037)*shade;
 float slip=ledge(abs(max(hip.x,hip.y)),.013,.117);
 float bead=slip*smoothstep(.378,.731,stain0);
 c=(tile*air*(clouds+.273)*angle0+doorLight+glimmer*(.67+.736*stain0)
    +vec3(.059,.067,.057)*bead)*(1.-.46*washout);
`;
const tideEdge=`
 float gleam=grit(vec2(q.x*.819,q.y*5.832)+.49*stain0+vec2(t*.175,t*.592));
 float lightLine=smoothstep(.546,.89,gleam);
 float curtain=ledge(high,-.46,.531);
 c=mix(c,c*vec3(.267,.641,.703)+vec3(.008,.047,.056)*(.352+.726*gleam),.93*wetLine);
 c+=vec3(.04,.095,.108)*lightLine*wetLine+vec3(.214,.294,.243)*foam*(.14+.859*lightLine);
 c*=1.-.326*curtain;
`;
const flotsam=`
 vec2 skip=vec2(riverPoint.x*.837,riverPoint.y*4.694);
 float storm=grit(skip+vec2(t*.41,-.884*t)+.327*stain0);
 float second=grit(skip*.529+vec2(-t*.067,-t*.521)+.581*storm);
 float ray=smoothstep(.647,.976,.72*storm+.28*second);
 // The advancing chop is clipped by real roof depth. The white dry
 // strokes above it are drawn separately at the combat forecast height.
 float waveY=highTide.z*21.92-10.96;
 float front=waveY-riverPoint.y+.397*(second-.49)+.153*sin(riverPoint.x*2.09+t*2.064);
 float rise0=ledge(abs(front),.04,.156)+.421*ledge(abs(front-.386),.03,.196)+.18*ledge(abs(front-.736),.07,.188);
 float roll=step(0.,highTide.z)*rise0;
 float rush=roll*(.423+.895*storm);
 float shine=smoothstep(.469,.91,second);
 c=mix(vec3(.012,.047,.066),vec3(.049,.188,.209),second);
 c+=vec3(.083,.164,.178)*(ray+.157*shine)+vec3(.282,.411,.37)*rush;
 c+=doorLight*(.348+shine*.697)+vec3(.683,.418,.166)*reflectionBand(riverPoint);
 float anchor=min(min(length(q-vec2(-9.38,-3.34))-.87,length(q-vec2(8.88,-2.92))-.918),
  min(length(q-vec2(-7.48,7.05))-.82,length(q-vec2(8.86,7.686))-.769));
 float froth=ledge(abs(anchor+.19*(storm-.39)),.036,.123)*shine;
 c+=vec3(.183,.307,.269)*froth;
 salinity=.228+.14*storm+.154*ray+.327*rush;
`;
export function hullInk(light){
 roofPaper();
 const level={value:[-1.7,0,-1]},homes={value:[0,0,0]},exits={value:[0,0]};
 function material(paint,wet=true){
  const m=light.material(),mark='if(wick.w>.001)';
  Object.assign(m.uniforms,{printGain:{value:0},highTide:level,homes,approaches:exits,
   paperLight:sheet,shadowPlay:loaded,roofCloth:slate,clothReady:ready});
  if(!m.fragmentShader?.includes(mark))return m;
  pigments(m);
  m.vertexShader='varying vec3 localDock;\n'+m.vertexShader.replace('world = q.xyz;','world = q.xyz; localDock=position;');
  m.fragmentShader=baseWash+m.fragmentShader.replace(mark,'{'+wash+paint+(wet?tideEdge:'')+'}'+mark);
  if(!wet){
   m.transparent=true;m.depthWrite=false;
   m.fragmentShader=m.fragmentShader.replace('void main(){','void main(){float salinity=1.;')
    .replace('cutaway*fade*','salinity*cutaway*fade*');
  }
  return m;
 }
 return {street:material(street),tile:material(clay),water:material(flotsam,false),
   draw(q,time,glow,north,east){
    level.value=[q?.water??-1.7,time,comingCrest(q)?Math.max(0,1-(q.floodMark-crestContact)/1.319):-1];
    homes.value=glow;exits.value=[+north,+east];
   }};
}
