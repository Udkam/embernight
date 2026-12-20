import {haulingTrack as lane} from './wolf-cairn-track.js';

const night=`
 {
  // Frozen bubbles smear into broad veils under the ice. Rubbed tow marks
  // emerge near the winch only. Nothing straight crosses the playing area.
  vec2 q=world.xz-vec2(309.,103.);
  vec2 drift=vec2(q.x+.41*q.y,q.y-.38*q.x);
  float sheet=grit(q*.244);
  float mist=grit(drift*vec2(.108,.487)+.373*sheet);
  float eddy=grit(drift*vec2(.247,1.286)+.581*mist);
  float wind=grit(drift*vec2(.342,5.854)+1.01*eddy);
  float rime=smoothstep(.42,.881,mist*.49+eddy*.51);
  float outwash=smoothstep(7.2,14.8,length(q*vec2(1.,1.082))+.733*sheet);
  float toe=smoothstep(8.,14.,-q.x);
  float strip=abs(q.y-1.293-q.x*.231+.46*mist);
  float wear=(1.-smoothstep(.31,1.866,abs(strip-1.18)))*toe;
  vec3 bank=mix(vec3(.159,.231,.279),vec3(.246,.394,.453),.24*eddy+.46*mist+.3*rime);
  bank+=vec3(.041,.053,.057)*(wind-.43)+vec3(.053,.032,.009)*wear;
  bank*=1.-.341*outwash;
  // Old runs scored through the surface and then froze over. The broad
  // rub follows the actual sled bed, with a curved scuff at the drum.
  float tow=q.y+3.679-.289*(q.x+17.308);
  float scored=smoothstep(4.9,10.36,-q.x)*(1.-smoothstep(1.12,3.91,abs(tow)));
  float groove=grit(vec2(.371*q.x,11.58*tow+.183*mist));
  float steel=1.-smoothstep(.023,.168,abs(abs(tow)-.913-.062*groove));
  float scar=grit(vec2(.212*q.x,3.13*tow));
  bank=mix(bank,vec3(.317,.245,.198)*(.73+.48*groove-.53*steel),scored*.382);
  bank-=vec3(.042,.051,.048)*scored*steel;
  vec2 skid=q-vec2(-7.32,-.024);
  float trackR=length(skid)+.27*sheet;
  float heel=(1.-smoothstep(.018,.17,abs(trackR-3.779)))*smoothstep(1.,4.,skid.y);
  float crust=abs(grit(q*.64+mist*.481)-.567);
  float worn=smoothstep(.56,.82,eddy*.317+sheet*.683);
  bank+=vec3(.074,.098,.098)*outwash*(worn+.48*(1.-smoothstep(.004,.062,crust)));
  bank-=vec3(.041,.058,.064)*heel*(.38+.74*scar);
  // Ash from the mouth at the north lip settled on top of the winch
  // tracks. No red seam and no white branch compete with live frost.
  float flue=abs(q.x-5.38-.315*q.y+.51*eddy);
  float soot=smoothstep(5.021,12.877,-q.y)*(1.-smoothstep(.7,4.571,flue));
  bank*=1.-soot*(.217+.424*eddy);
  bank+=vec3(.080,.032,.004)*soot*wind;
  for(int i=0;i<3;i++){
   vec3 foot=cairnFeet[i];
   vec2 d=(world.xz-foot.xy)/foot.z;
   float radius=length(d)+.231*sheet+.064*wind;
   float frost=(1.-smoothstep(.877,2.41,radius));
   float bevel=1.-smoothstep(.026,.112,abs(radius-1.47-.136*mist));
   float patina=grit(vec2(d.x*1.962+d.y*2.319,d.y*.591)+.487*eddy);
   bank*=1.-frost*(.382+.441*patina);
   bank+=vec3(.086,.113,.113)*bevel*patina;
   bank+=vec3(.171,.059,.017)*frost*patina;
  }
  c=mix(c,bank*(.52+.48*h),.89);
 }`;
const track=`
 {
  vec2 pt=world.xz-vec2(${lane.bend},${lane.z});
  float kLine=pt.x<0.?${lane.west}:${lane.east};
  float along=pt.x;
  float across=(pt.y-pt.x*kLine)/sqrt(1.+kLine*kLine);
  float bend=grit(world.xz*.613);
  float split=grit(vec2(world.x*.37,across*13.17)+.133*bend);
  float splinter=grit(vec2(world.x*.78,across*4.52)+.082*bend);
  float seat=max(1.-smoothstep(${lane.apron},${lane.apron+.65},world.x-.235*bend),
     (1.-smoothstep(${lane.bed-.144},${lane.bed+.144},abs(across)+.13*(bend-.59)))*
     (1.-smoothstep(${lane.tip-.22},${lane.tip+.22},world.x)));
  float rib=(across+.018*splinter)*2.476;
  float seam=1.-smoothstep(0.,.048+fwidth(rib),abs(fract(rib)-.5));
  float stepEnd=(along-1.31*floor(rib+.5))*.219;
  float endJoint=1.-smoothstep(.001,.006+fwidth(stepEnd),abs(fract(stepEnd)-.5));
  vec3 wood=mix(vec3(.213,.164,.137),vec3(.546,.395,.247),.63*splinter+.37*split);
  wood*=1.-.43*seam-.27*endJoint;
  vec3 ice=mix(vec3(.119,.191,.219),vec3(.276,.376,.408),.64*bend+.36*splinter);
  float edgeWear=1.-smoothstep(.22,.854,abs(abs(across)-1.417));
  float thaw=smoothstep(292.47,295.64,world.x);
  wood=mix(wood,ice,.53*thaw+.37*edgeWear*bend);
  ice+=vec3(.061,.082,.071)*edgeWear*split;
  vec3 finish=mix(ice,wood,seat);
  float rail=step(.016,glow);
  finish=mix(finish,vec3(.184,.145,.114),rail);
  float tread=smoothstep(.74,.88,n.y)*smoothstep(-.08,-.027,world.y);
  float gritWall=grit(vec2(world.x*.538,world.y*5.46)+bend*.125);
  vec3 wall=mix(vec3(.088,.119,.146),vec3(.177,.264,.282),.427*gritWall+.241*bend);
  wall+=vec3(.073,.045,.009)*smoothstep(-.341,.47,world.y);
  c=mix(c,mix(wall,finish,tread)*(.516+.484*h),.911);
 }`;

function glaze(light,source){
 const m=light.material(),key='if(wick.w>.001)';
 m.uniforms.printGain={value:0};m.uniforms.atelier={value:0};
 if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader.replace(key,source+key);
 return m;
}
export const haulingCoat=light=>glaze(light,track);
export function cairnCoat(light,o){
 const m=glaze(light,night);
 m.uniforms.cairnFeet={value:new Float32Array(o.props.flatMap(([x,z,r])=>[o.x+x,o.y+z,r]))};
 if(m.fragmentShader)m.fragmentShader='uniform vec3 cairnFeet[3];\n'+m.fragmentShader;
 return m;
}
export const ashCoat=light=>glaze(light,'');
export const hearthCoat=light=>glaze(light,`
 {
  float ember=grit(world.yz*vec2(4.821,2.271)+.39*coarse);
  c=mix(c,mix(vec3(.287,.073,.021),vec3(.985,.529,.114),ember),.817);
 }`);
