import {Vector4} from '../../vendor/three.min.js';
import {pigments,soak} from '../shore-pigment.js';
import {gardenSurface} from './garden-slate.js';
import {springDew} from './spring-ground.js';

const courses=`
  float stone=g.y+.047*g.x+.326*sin(.53*g.x)+rough*.163;
  float course=floor(stone*.656),line=fract(stone*.656);
  float joint=fract(g.x*.314+.43*course+.29*grit(vec2(1.3,course))+.027*rough);
  float seam=min(min(line,1.-line),min(joint,1.-joint)*1.83);
  float salt=grit(vec2(floor(g.x*.314+.43*course+.29*grit(vec2(1.3,course))),course));
  vec3 slate=mix(vec3(.157,.137,.121),vec3(.265,.247,.204),.52*tide+.33*salt+.14*rub);
  slate*=.72+.28*smoothstep(.005,.027,seam);
  slate+=.051*exp(-174.*abs(line-.027))*(1.-rub);`;

// The wet slate holds a single drag of the brush, from the desk to the
// scupper. Its highlights fall away during combat. This is never a tell.
const wash=spring=>`
 {
  vec2 g=world.xz-vec2(271.,-98.);
  float wetTime=dewLesson.x,writing=dewLesson.y,fighting=dewLesson.z;
  float tide=grit(.43*g);
  float rub=grit(g*vec2(.731,4.713)+tide*.75);
  float drag=grit(g*vec2(1.263,11.673)+rub*.693+vec2(0.,wetTime*.271));
  float shine=smoothstep(.688,.93,drag);
  float rough=(tide-.5)*.846+(rub-.5)*.359;
  float radius=length(g);${spring?`
  vec3 slate=mix(vec3(.137,.146,.131),vec3(.302,.259,.196),.69*tide+.31*rub);`:courses}
  slate=rubbed(slate,vec2(g.x-.176*g.y,g.y),false,.641);
  float swept=abs(g.y+.372*g.x+.379+.189*sin(.947*g.x)+rough*.42);
  float brush=swept-.406-.229*cos(.681*g.x)-.512*exp(-.74*abs(g.x-3.55));
  float side=max(brush,abs(g.x)-6.71+2.22*rough);
  float lip=abs(g.x-1.012-.297*g.y+.677*sin(g.y*.527)+rough*.41);
  float mouth=max(lip-1.32+.627*sin(.713*g.y),g.y+.282);
  float opening=min(mouth,side);
  opening-=.239*max(0.,1.-abs(mouth-side)*1.827);
  float forkRun=abs(g.x+.647*g.y+9.38+rough*.573)-.217;
  opening=min(opening,max(forkRun,abs(g.y+8.71)-2.21));
  opening=min(opening,length((g-vec2(-5.741,-6.372))*vec2(.736,.77))-1.13+.378*rough);
  // A slow eddy leaks under the submerged flower shutter at the west end.
  vec2 pit=g-vec2(-5.75,2.63);
  float drain=length(pit*vec2(.62,.873))-1.+rough*.843;
  opening=min(opening,drain);
  float water=1.-smoothstep(-.064,.018,opening);
  float wet=1.-smoothstep(.033,1.883,opening+rough);
  float spray=smoothstep(6.92,12.72,radius+rough*3.47);
  float walk=1.-smoothstep(.36,3.71,min(abs(g.y+.115*g.x),abs(g.y-.736*g.x-1.76))+.818*rough);
  vec3 edge=mix(vec3(.057,.084,.081),vec3(.237,.19,.131),.23*tide+.32*walk+.31*rub);
  float ebb=smoothstep(5.57,10.97,g.y+1.187*tide+2.417*rough);
  slate=mix(slate,edge,spray*(1.-.294*walk));
  slate=mix(slate,vec3(.062,.079,.085)+.059*drag,ebb*pow(tide,.875));
  slate*=1.-.447*wet;${spring?springDew:''}
  vec3 waterInk=mix(vec3(.057,.092,.106),vec3(.139,.174,.189),.69*tide+.26*rub);
  waterInk+=vec3(.096,.133,.161)*shine*(.631+.21*tide);
  // A few broken glints travel away from the spout. A small, asymmetric
  // pool keeps this distinct from the outlines of the playable bloom.
  vec2 runOff=g-vec2(-6.023,-5.676);
  float drip=length(runOff*vec2(.91,1.29));
  float drape=cos(drip*27.41-4.65*wetTime+rough*3.9);
  float foam=exp(-drip*3.2)*(.21+.79*smoothstep(.56,.97,drape))*smoothstep(.11,.69,tide+rub);
  waterInk+=vec3(.31,.344,.292)*foam;
  waterInk*=.581+.419*smoothstep(.011,.287,-opening+rub*.065);
  vec3 surface=mix(slate,waterInk,water);
  float bevel=(1.-smoothstep(.127,.31,opening))*smoothstep(-.016,.115,opening);
  surface*=1.+(.38+.44*rub)*bevel-.47*exp(-18.45*abs(opening-.032));
  surface+=vec3(.108,.141,.128)*exp(-31.6*abs(opening+.063))*(.163+.893*rub);
  surface*=1.+(k-.796)*1.113*(1.-smoothstep(.119,.582,abs(opening)));
  // Ridges of dried ink darken behind the guide as a sheet is folded open.
  float sweep=(4.7-g.x)*.092;
  float stroke=exp(-7.54*swept)*smoothstep(-.02,.116,writing-sweep)*smoothstep(-.05,.087,sweep);
  surface*=1.-.72*stroke*(.67+.33*drag)*(1.-fighting);
  float shelter=length((g-vec2(6.63,-4.67))*vec2(.41,.57));
  float sluice=length(g-vec2(-5.663,-6.476));
  surface*=.513+.487*smoothstep(.477,1.614,min(shelter,sluice)+rough*.26);
  vec3 wall=mix(vec3(.038,.046,.051),vec3(.151,.138,.103),tide);
  wall+=vec3(.09,.12,.087)*exp(-13.*abs(world.y+1.056+rough*.211));
  float footing=smoothstep(-1.052,-.131,world.y+.71*smoothstep(10.8,14.,-g.y));
  surface=mix(wall,surface,footing)*(.692+.308*h);
  vec2 table=g-vec2(4.76,-3.76);
  vec2 seat=vec2(.687*table.x-.727*table.y,.727*table.x+.687*table.y);
  vec2 foot=abs(seat)-vec2(.901,.434);
  float contact=length(foot);
  float overhead=length(max(vec2(0.),abs(seat-vec2(.304,-.04))-vec2(.98,.485)));
  float beneath=1.-smoothstep(.027,.465,overhead);
  float footShade=1.-smoothstep(.032,.238,contact);
  float print=exp(-9.33*length(abs(seat-vec2(.185,-.049))-vec2(.901,.434)));
  vec3 glow=vec3(.251,.107,.023)*exp(-.591*length((table-vec2(.33,.52))*vec2(.74,.92)));
  float spill=exp(-.91*length((g-vec2(7.75,-5.921))*vec2(.653,1.194)));
  surface+=vec3(.186,.086,.038)*spill*(.81+.272*drag);
  surface+=warm*vec3(.289,.114,.031);
  surface+=glow*(.623+writing*.377)*(.876+.22*rub)*dewLesson.w;
  surface*=1.-dewLesson.w*min(.83,.399*beneath+.61*footShade+.39*print);
  vec3 darkened=mix(surface,vec3(.091,.11,.126),.368);
  surface=mix(surface,darkened*.849,fighting);
  float entry=smoothstep(-15.66,-11.457,g.y+rough*.695);
  float edgeMask=1.-smoothstep(11.66,16.74,radius+.853*rough);
  if(dewFoot>2.5){
   vec2 run=vec2(.698*g.x-.716*g.y,.716*g.x+.698*g.y);
   float damp=1.-smoothstep(-.737,.018,world.y);
   float reed=smoothstep(.124,.21,abs(fract(run.x*1.821+.064*rough)-.5));
   vec3 seat=mix(vec3(.201,.147,.098),vec3(.089,.116,.108),damp);
   seat=rubbed(seat,run.yx,true,.784)*(.807+.102*reed+.218*rub);
   seat*=1.-.591*(1.-smoothstep(-1.124,-.737,world.y));
   c=mix(c,seat*(.748+.252*h),1.-smoothstep(19.949,22.5,radius));
  }
  c=mix(c,surface,dewFoot<.5?1.:dewFoot<1.5?entry:edgeMask);
 }
`;

export function writingStones(m,reach=0){
 if(!m.uniforms.tidePigment){pigments(m);soak();}
 m.uniforms.printGain={value:0};
 m.uniforms.dewLesson={value:new Vector4()};
 m.uniforms.dewFoot={value:reach};
 if(m.fragmentShader){
  const spring=m.fragmentShader.includes('#define SPRING_GROUND');
  const source=spring?gardenSurface(m.fragmentShader):m.fragmentShader;
  m.fragmentShader='uniform vec4 dewLesson;uniform float dewFoot;\n'+
   source.replace('if(wick.w>.001)',wash(spring)+'if(wick.w>.001)');
 }
 return m;
}

export function washedTimber(m){
 if(!m.uniforms.tidePigment){pigments(m);soak();}
 m.uniforms.printGain={value:0};
 if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace('if(wick.w>.001)',`
  {
   vec2 g=world.xz+vec2(.71,1.71)*world.y;
   float damp=grit(g*vec2(.57,4.18)+coarse*.79);
   c=rubbed(c,g,true,.612)*(.747+.383*damp);
   c*=.697+.303*smoothstep(-1.037,.029,world.y+.271*(damp-.483));
  }
  if(wick.w>.001)`);
 return m;
}
