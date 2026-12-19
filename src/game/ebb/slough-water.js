import {Vector4} from '../../vendor/three.min.js';
import {rootInk,loadRoots} from './root-ink.js';

// The same two colours straddle the last wet heel mark and the first
// dry braid. This is world space, so the runnel survives a material seam.
export const sedgeApron=`
 {
   vec2 spot=world.xz-vec2(258.,187.);
   float frost=grit(spot*vec2(.62,.72));
   float fibres=grit(vec2(spot.x+.83*spot.y,spot.y-.29*spot.x)*vec2(1.96,6.36));
   float gritMark=.34*(fibres-.5)+.9*(frost-.5);
   float mouthEast=smoothstep(12.8,20.3,spot.x+2.56*gritMark);
   float mouthNorth=smoothstep(7.15,12.23,-spot.y+1.46*gritMark)*
      (1.-smoothstep(3.4,7.2,abs(spot.x+4.6)));
   float apron=max(mouthEast,mouthNorth);
   float drying=smoothstep(20.6,26.,spot.x+1.17*gritMark);
   drying=max(drying,smoothstep(12.,16.8,-spot.y+.91*gritMark));
   vec3 shelf=mix(vec3(.142,.221,.173),vec3(.359,.302,.194),drying);
   float thread=grit(spot*vec2(.92,7.12)+frost*.6);
   c=mix(c,shelf*(.747+.12*fibres+.36*frost+.23*thread)*(.69+.31*h),
     apron*(1.-smoothstep(22.06,27.,spot.x))*(1.-smoothstep(13.3,17.28,-spot.y)));
 }
`;

// The visible layer is ankle-deep clear water. Shadows belong on the silt,
// rain and heel wakes on the skin. Neither can reveal a submerged actor.
const water=`
 {
   vec2 at=world.xz-slough.xy;
   vec2 toGate=vec2(10.564,-6.97)-at;
   vec2 flow=normalize(toGate+vec2(.0001,.0001));
   float clock=slough.z, surge=slough.w;
   vec2 foot=world.xz-heel.xy;
   float behind=max(0.,-dot(foot,heel.zw));
   float track=length(foot+.49*behind*heel.zw);
   float kick=length(heel.zw)*exp(-1.57*track);
   vec2 ripple=vec2(sin(6.5*at.y+at.x+clock),sin(2.4*at.x+3.7*at.y-clock));
   // Do not multiply a spatially varying velocity by the absolute age of
   // a voyage. A late restored save must have the same ripple scale.
   vec2 slip=vec2(.31,-.234)*clock+flow*.147*sin(clock*1.31);
   float shiver=grit(at*vec2(.88,3.1)-slip);
   vec2 bed=at+.056*ripple+.183*(shiver-.5)+.235*kick*cos(15.*track-clock*9.);
   vec2 reach=bed-.047*(focus-world.xz);
   vec2 curve=reach/vec2(21.7,13.52);
   vec2 uv=vec2(.5)+vec2(.486,-.486)*curve*(1.42-.42*curve*curve);
   vec3 root=texture2D(reedRoots,uv).rgb;
   float bank=max(smoothstep(14.,20.,abs(at.x)),smoothstep(7.4,12.6,abs(at.y)));
   vec3 peat=mix(vec3(.086,.18,.16)*(.69+.58*grit(at*.33)),root,rootsReady);
   vec3 pool=vec3(.016,.052,.064)+peat*vec3(.74,.85,.80);
   // A gap between two swaying stands throws a blade of warm sky over
   // the miry bed. Long reflections break up in the current.
   float shoulder=grit(at*vec2(.57,.41));
   vec2 grass=vec2(bed.x+.72*bed.y+.42*shoulder,bed.y);
   float shaft=exp(-.035*pow(abs(grass.x+1.4+1.51*sin(at.y*.42)),2.));
   float stems=grit(grass*vec2(3.8,.22)+shiver*.73+.15*sin(clock*.51+at.y));
   float canopy=grit(grass*vec2(.42,.122)+.069*sin(clock*.43)+stems*.19);
   float leaves=grit(grass*vec2(1.44,.89)+vec2(.046*sin(clock*.51+at.y),.34*stems));
   float gap=smoothstep(.248,.607,canopy+.178*shaft-.094*stems+.32*(leaves-.5));
   float fringe=smoothstep(.27,.58,grit(grass*vec2(5.3,1.23)+1.437*leaves+stems));
   gap*=.64+.36*fringe;
   vec3 sky=vec3(.174,.164,.089)*shaft+vec3(.013,.062,.069);
   pool*=.731+.326*gap+.301*bank;
   pool+=sky*gap*(.34+.84*shiver)*(.67+.45*stems);
   pool+=vec3(.25,.185,.073)*smoothstep(.77,.945,shiver)*gap*shaft;
   // An irregular meniscus gathers in the last two paces around the
   // deep centre. The pressed banks, unlike the wakes, never rotate.
   vec2 ledge=abs(at)-vec2(15.61,7.73);
   float dry=length(max(ledge,vec2(0.)))+min(max(ledge.x,ledge.y),0.);
   float peatLine=dry+2.86*(shoulder-.5)+.71*(leaves-.5)+.37*(stems-.5);
   float mud=smoothstep(1.4,4.68,peatLine);
   vec3 silt=vec3(.121,.159,.111)*(.57+.65*leaves+.48*stems)+.34*peat;
   pool=mix(pool,silt,mud);
   pool+=vec3(.083,.104,.079)*exp(-5.74*abs(peatLine-2.76))*smoothstep(.24,.61,shiver);
   // The surface catches the past mover, never points to the new one.
   float glint=smoothstep(.51,1.,cos(15.*track-clock*9.2));
   float wet=smoothstep(.022,.13,track)*kick;
   vec3 scum=vec3(.46,.57,.42)*glint*wet;
   float throat=length(toGate),eddy=exp(-1.05*abs(throat-1.35));
   float whirl=sin(15.*throat+clock*3.9+2.*atan(toGate.y,toGate.x)+3.3*shiver);
   scum+=vec3(.175,.239,.175)*eddy*smoothstep(.196,.972,whirl)*surge;
   if(throat>1.06&&throat<5.87){
     // A few floating glumes, always moving in toward the teeth.
     for(int i=0;i<4;i++){
       float g=float(i);
       float u=fract(clock*(.134+.017*g)+.371*g);
       float angle=.783+g*2.154+1.91*u*u;
       float rd=1.19+(1.-u)*(3.246+.31*g);
       vec2 glume=toGate-rd*vec2(cos(angle),sin(angle));
       vec2 axis=vec2(cos(angle+.72),sin(angle+.72));
       float streak=length(vec2(dot(glume,axis),3.07*dot(glume,vec2(-axis.y,axis.x))));
       scum+=vec3(.366,.242,.071)*(1.-smoothstep(.066,.147,streak))*sin(u*3.14159);
     }
   }
   pool*=1.-.63*exp(-.78*abs(throat-1.));
   pool*=1.-.66*exp(-1.27*abs(length(at-vec2(-12.7,3.9))-1.));
   c=pool*(.49+.51*h)+scum+vec3(.14,.073,.016)*warm;
 }
`;

export function sloughWater(o,light){
 const mat=light.material();
 const slough=new Vector4(o.x,o.y,0,.48),heel=new Vector4();
 if(mat.fragmentShader){
  Object.assign(mat.uniforms,rootInk,{slough:{value:slough},heel:{value:heel},printGain:{value:0}});
  mat.fragmentShader=`uniform sampler2D reedRoots;
  uniform float rootsReady;
  uniform vec4 slough,heel;
  `+mat.fragmentShader.replace('if(wick.w>.001)',water+sedgeApron+'if(wick.w>.001)');
 }
 return {mat,update(s,t,calm){
   loadRoots();
   slough.z=calm?0:t;
   slough.w=s.fight?.reedHunt?.hidden?1:.52;
   const p=s.p,a=p.drift||0,speed=p.z>.16?0:Math.min((p.speed||0)*.148,1);
   heel.set(p.x,p.y,speed*Math.cos(a),speed*Math.sin(a));
 }};
}
