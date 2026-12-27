import {Vector4} from '../../vendor/three.min.js';
import {sightline} from '../tide/glints.js';
import {scrollSkyPhases,scrollRidgeGLSL} from './spring-scroll-sky-ink.js';
import {scrollWick} from './spring-scroll-bridge.js';
import {scrollSight} from './spring-scroll-wash.js';
import {paperTracks} from './spring-scroll-paper-tracks.js';
import {paperLeaves,leafUniforms,leafImprint} from './spring-scroll-paper-leaves.js';
import {foldInk,quillUniforms,quillPaper,quillRock} from './spring-scroll-paper-quill.js';
import {graniteKernel,cliffWash,cliffEddy,clearPass} from './spring-scroll-paper-cliff.js';
import {faultSurvey,faultUniforms,strataWash,foundationWash,recedeWall} from './spring-scroll-paper-strata.js';
import {shoreVertex} from './spring-scroll-paper-shore.js';
import {shoulderPines} from './spring-scroll-paper-pines.js';
import {rangePool} from './spring-scroll-sky-pool.js';

// The camera and its shadow map are in local metres. Every mark on the
// sheet, including fibres, remains in the travelled coordinates instead.
const declarations=`
 uniform vec4 paperGrid,scrollCast,paperSky,paperStep,paperSeal;
 ${quillUniforms}
 ${faultUniforms}
 ${scrollRidgeGLSL}
`;
// Tuck the sheet and the crests into the floodplain, before page
// recycling can expose their outer depth edge to the long camera.
const horizon=peaks=>`
    if(scrollCast.x> -899.){
      float radius=length(q.xz-scrollCast.xy);
      if(radius>20.){
        float veil=smoothstep(20.,43.,radius);
        // Keep the visible feet of the mountains with the page below
        // and leave all near vertices exactly where they were surveyed.
        float summit=${peaks?'max(0.,q.y-.57)':'0.'};
        q.y=mix(q.y-summit,-.90,veil)+summit*(1.-smoothstep(34.,43.,radius));
        ${peaks?recedeWall:''}
      }
    }
    world = q.xyz;
`;
const paperLight=`
 vec2 q=world.xz-paperGrid.xy;
 vec2 foot=world.xz-scrollCast.xy;
 float rangeInk=scrollCast.x> -899. ? length(foot) : 0.;
 float coarse=grit(q*2.13+.117*paperGrid.z);
 float fine=grit(q*6.83+.517);
 float scuff=.61*coarse+.39*fine;
 float echo=paperSky.x,rise=paperSky.y,dawn=paperSky.z,fight=paperSky.w;
 // Match the floodplain at the limit of the resident sheets, even if
 // the player is standing on the last metre of the current one.
 vec3 skyInk=mix(vec3(.46,.62,.60),vec3(.65,.682,.585),dawn);
 float airInk=smoothstep(14.,44.,rangeInk+1.24*(coarse-.5));
`;

const peaks=`
 if(cliffFace.z<-.5){
  ${scrollSight}
 }
 ${cliffWash}
 ${strataWash}
 // Only the four hinged leaves sit inside this recess. Their hems
 // carry actual warm silver and a little red pigment, unlike the wall.
 if(cliffFace.z<-.5&&abs(q.x)<14.&&abs(q.y+48.)<9.){
  vec3 base=max(1.055*pow(max(paint,vec3(0.)),vec3(.41666667))-.055,vec3(.012));
  float splinter=.084*(grain-.5)+.063*(streak-.5);
  float vermilion=smoothstep(.10,.27,base.r-base.g);
  vec3 fold=base*(.662+.272*k*h+.076*top+.047*u+splinter);
  fold=mix(fold,vec3(.316,.271,.221),.32*vermilion*fight);
  ridge=mix(ridge,fold,.42+.58*smoothstep(-.031,.172,world.y));
 }
 ${quillRock}
 c=mix(ridge,skyInk,airInk);
`;

// Both lives of the branch use the same ink silhouette. On first arrival
// the end is lost in the water. At the waiting place it has a solid fork.
const forkInk=`
 float paperFork(vec2 p,float torn){
  float arc=p.y-.39*p.x*p.x-.108*p.x;
  float branch=abs(arc+.022*torn);
  float fork=abs(arc+.53*(p.x+.48))+.92*max(0.,-.49-p.x)+max(0.,p.x-.26);
  float taper=smoothstep(-1.66,-.91,p.x)*(1.-smoothstep(.27,.85,p.x));
  return taper*(1.-smoothstep(.008,.058+.063*taper,min(branch,fork+.022)));
 }
`;

const leaf=`
 ${scrollWick}
 float stock=q.y+.19*q.x+.261*soak+.031*run;
 float detail=(1.-smoothstep(.022,.073,fwidth(stock)))*(1.-.76*fight);
 float bundle=grit(vec2(1.84*q.x,19.1*stock)+.217*coarse);
 float tooth=(run-.5)*.32+(coarse-.5)*.21+(bundle-.5)*detail*.47;
 // The deckle under the bridge still has a trace of old gold. The
 // valley is lit through the sheet, with islands of unpainted fibre.
 float valley=grit(q*vec2(.094,.167)+.49*soak+.32*paperGrid.z);
 float warm=1.-smoothstep(.8,10.9,length((q-vec2(0.,8.))*vec2(1.21,.86))+1.3*torn);
 vec3 bark=mix(vec3(.636,.602,.486),vec3(.839,.78,.637),valley);
 vec3 silk=mix(vec3(.488,.647,.616),vec3(.804,.793,.692),.126+.812*valley);
 vec3 ground=mix(silk,bark,warm*(1.-.48*echo));
 ground+=vec3(.066,.023,-.027)*dawn;
 ground*=.987+.124*tooth+.061*(soak-.5);

 // A broken wash descends from the same crest seen beyond the trail.
 // Keep its foot irregular and do not draw a closed ring around a prop.
 float rock=clamp(paint.b,0.,1.);
 float damp=clamp(paint.g,0.,1.);
 float path=clamp(paint.r,0.,1.);
 float bank=scrollRidge(q.x+.307*(q.y+56.))+.47*torn;
 float drift=q.y+.33*q.x+.55*bank+.647*soak;
 float line=grit(vec2(.321*q.x,1.46*drift)+.216*coarse);
 float mountain=grit(vec2(.132*q.x,.214*drift)+.372*valley);
 float brush=.72*mountain+.28*line+.217*torn;
 float plume=smoothstep(.42,.77,brush);
 vec2 seat=q+vec2(0.,48.);
 float whorl=abs(seat.x+.26*seat.y+.83*(soak-.5));
 float verge=smoothstep(4.,11.,whorl)*(1.-smoothstep(10.,18.,abs(seat.y)));
 float shelf=smoothstep(.22,.81,rock+rock*(.43*torn+.41*(line-.5)));
 float heights=smoothstep(.29,1.59,world.y+.39*torn);
 float foothill=clamp(.59*shelf+.36*heights+.41*verge*(.29+.71*plume),0.,1.);
 vec3 blue=mix(vec3(.044,.147,.177),vec3(.191,.367,.322),valley+.286*tooth);
 float shade=clamp((.134+.135*echo+.08*rise)*plume+.81*foothill,0.,.937);
 ground=mix(ground,blue,shade*(1.-.64*fight));
 // One receding stroke on the shoulder, split where its hairs separate.
 float feather=grit(vec2(.831*q.x,5.21*drift)+.49*line);
 float split=smoothstep(.556,.798,.47*feather+.38*line+.15*coarse);
 ground=mix(ground,blue*.58,split*foothill*(.76-.58*fight));
 float bloom=smoothstep(.38,.694,dye+.18*tooth);
 float pulp=smoothstep(.658,.92,bundle+.11*coarse);
 ground+=vec3(.088,.083,.052)*pulp*detail*(.17+.72*bloom);
 float rag=path*(.9+.69*torn+.46*(line-.5)+.18*(feather-.5));
 float lightInk=smoothstep(.092,.872,rag);
 ground=mix(ground,mix(landingDye,blue,.71),lightInk*(.72-.56*fight));

 // The two banks, islands and shoals come from scrollBed. Interpolate
 // metres before saturation so a narrow bend need not follow the grid.
 float depth=paperFlow.z;
 float water=mix(smoothstep(-.36,.39,depth),damp,.131);
 float stream=.68*smoothstep(.024,.876,water)+.32*smoothstep(.22,.47,water);
 // Short fibres stay in world metres. The flow transports the tip of
 // the brush locally, never an absolute coordinate multiplied by a yaw.
 vec2 driftInk=paperFlow.xy;
 float furrow=grit((q+.237*driftInk)*1.79+.414*valley);
 float cutWater=depth+.431*torn+.25*(furrow-.5)+.124*tooth;
 float current=grit(vec2(2.54*cutWater+.58*furrow,.38*q.x+.49*q.y+.59*soak)+.39*ash);
 float reflect=smoothstep(.302,.737,.64*mountain+.21*furrow+.15*current);
 vec3 pool=mix(vec3(.041,.222,.259),vec3(.259,.556,.484),.29*current+.71*valley);
 pool=mix(pool,vec3(.025,.118,.159),(.29+.39*echo)*reflect);
 pool+=vec3(.087,.066,.021)*dawn;
 // One bank draws the ink out in fingers along the couching screen.
 // On the inside of a turn the brush skips, exposing dry white fibres.
 float scumble=smoothstep(.437,.739,.41*ash+.32*feather+.27*furrow);
 float capillary=.41*run+.33*feather+.26*bundle;
 float finger=smoothstep(.27,.81,.43*capillary+.39*soak+.18*line);
 float wash=smoothstep(-.38-1.38*finger,.37,cutWater+.61*(capillary-.5));
 float dryBank=1.-smoothstep(.1,1.07,abs(cutWater+.33));
 float inner=1.-smoothstep(.21,1.49,length((q-vec2(3.68,3.))*vec2(1.,.61)));
 float turn=clamp(.43*line+.62*valley+.68*inner+.45*torn,0.,1.);
 float skip=smoothstep(.556,.89,turn)*(.59+.41*scumble);
 float glimmer=smoothstep(.63,.846,.38*current+.32*capillary+.3*line);
 float shine=smoothstep(.633,.856,current+.115*tooth+
   .067*paperStep.y*sin(paperStep.x*1.71+dot(foot,driftInk)*1.83));
 float detailWater=1.-smoothstep(.053,.173,fwidth(cutWater));
 float tide=.64*stream+.36*wash;
 ground=mix(ground,blue*.71,wash*(.26+.41*finger)*(1.-fight));
 pool+=vec3(.229,.246,.173)*detailWater*(.59*shine+.78*glimmer)*(.15+.85*bloom);
 ${rangePool}
 ground=mix(ground,pool,tide*(1.-.82*fight));
 ground=mix(ground,vec3(.805,.791,.694),dryBank*skip*(1.-fight));
 float clasp=1.-smoothstep(1.38,3.3,length((q-vec2(28.,-12.))*vec2(.79,1.04)));
 float ford=abs(q.y+12.+.41*(q.x-28.)-.17*sin(3.41*q.x)+.37*torn);
 float banks=1.-smoothstep(.12,.53,ford);
 ground=mix(ground,mix(silk,vec3(.637,.63,.525),bloom),
   clasp*banks*paperSeal.z*(.61+.28*dye));
 // One tapered ink twig continues under the little animal's resting
 // place. Its tip recalls the tree that once caught the traveller.
 bool ferrySide=q.y>0.;
 vec2 twig=ferrySide?(vec2(3.68,3.)-q)*vec2(.748,.942):(q-vec2(19.62,-27.96))*vec2(-1.,1.);
 if((ferrySide||paperSeal.w>.5)&&abs(twig.x)<1.68&&abs(twig.y)<1.02){
  float pressure=ferrySide?(.21+.38*line)*(1.-.78*stream):.61+.28*run;
  vec3 wood=mix(vec3(.147,.149,.124),vec3(.135,.207,.167),paperGrid.w);
  ground=mix(ground,wood,paperFork(twig,torn)*pressure*(1.-fight));
 }

 // A dry depression follows the invitation. Its end faces the master.
 // The signature sends a different boat off along a north-east course.
 // Only where the boat has left the wet survey does it draw a dry
 // keel. It straightens to x=2.65 in the last reach of the approach.
 float chine=q.x-2.65+.51*torn;
 float chineDry=smoothstep(-3.1,-.81,seat.y)*(1.-smoothstep(-31.,-28.,q.y))*(1.-fight)*(1.-stream);
 float chineEdge=(1.-smoothstep(.03,.221,abs(chine-.53)))*bloom;
 ground=mix(ground,mix(bark,landingDye,.63),.307*chineDry*(1.-smoothstep(.28,1.34,abs(chine))));
 ground+=vec3(.083,.071,.045)*chineDry*chineEdge;
 // Downstream the easterly bank flares into the shadow's berth.
 // Enlarge only this bank; a second, detached puddle reads as a marker.
 float xBank=seat.x+(.74/1.9)*seat.y+.32*sin(.51*seat.y)+.289*torn;
 float elbow=smoothstep(-12.7,-8.36,seat.y)*(1.-smoothstep(-7.04,-4.31,seat.y));
 float berth=elbow*smoothstep(.0,.92,xBank);
 float bow=abs(xBank)-(1.51+.24*furrow)*berth;
 float river=(1.-smoothstep(.514,1.936+.39*soak,bow))*
   smoothstep(-1.8,.48,-seat.y)*(1.-smoothstep(23.,31.,-seat.y));
 float wet=river*smoothstep(-.51,.62,paperSeal.x+seat.y)*paperSeal.y;
 vec3 reach=mix(pool+vec3(.039,.041,.029)*line,vec3(.212,.427,.408),berth*.62);
 ground=mix(ground,reach,wet);
 // A separate, short reach under the reverse ferry. Sending the letter
 // alone never paints a dock or makes a second vessel appear.
 if(paperStep.z>.5){
  vec2 wharf=seat-vec2(5.659,7.174);
  vec2 dock=vec2(dot(wharf,vec2(.4713,-.88196)),dot(wharf,vec2(.88196,.4713)));
  float mooring=length(vec2(dock.x*.38,dock.y+.107*sin(2.6*dock.x)))+.266*torn;
  float backwater=1.-smoothstep(.61,1.39,mooring);
  ground=mix(ground,pool*.81,backwater);
  ground+=vec3(.089,.108,.083)*bloom*(1.-smoothstep(.013,.154,abs(mooring-.865)));
 }

 ${foundationWash}
 ${cliffEddy}
 ${quillPaper}
 ${clearPass}
 ${leafImprint}
 // Only the fighting page folds where a real stroke is passing. Leave
 // the central paper still and bright under the master's ink and seals.
 float court=fight*(1.-smoothstep(0.,1.2,max(abs(seat.x)-20.5,abs(seat.y)-16.3)));
 float dry=1.-smoothstep(6.,17.,length(seat*vec2(.91,1.16)));
 ground=mix(ground,mix(vec3(.343,.433,.451),vec3(.539,.522,.441),dry),
    court*(.51+.32*dry));
 float drop=court*smoothstep(.009,.237,.005-world.y);
 float lift=court*smoothstep(.012,.092,world.y-.005);
 ground=mix(ground,vec3(.041,.115,.127)+.058*current,drop);
 ground+=vec3(.127,.134,.091)*lift;
 vec3 face=mix(n,normalize(cross(dFdx(world),dFdy(world))),court);
 float contactShadow=h;
 if(quillBank.x>0.){
  vec2 toe=onFold(world.xz);
  // The peak at 12 m used to stamp a sharp triangle on the river.
  // Keep the shadow of the character and the near lip, then allow
  // scattered ink light back in beyond the foot of the crag.
  float outer=smoothstep(4.51,10.2,length(toe)+.43*torn);
  float bounce=outer*smoothstep(1.45,4.9,rangeInk)*(.91+.076*stream)*faultRock.w;
  contactShadow=mix(h,1.,bounce);
 }
 ground*=.744+.256*contactShadow+.319*(dot(face,light)-light.y);
 c=mix(ground,skyInk,airInk);
`;

export function mountScrollPaper({group,light,sample}){
 const grid=new Vector4(),actors=new Vector4(),sky=new Vector4(),step=new Vector4(),seal=new Vector4();
 const weather={};
 function finish(code){
  const m=light.material();
  // No press print, moving garden sun or courtyard UVs in this space.
  Object.assign(m.uniforms,{printGain:{value:0},gardenSun:{value:0},paperGrid:{value:grid},
   scrollCast:{value:actors},paperSky:{value:sky},paperStep:{value:step},paperSeal:{value:seal}});
  if(m.fragmentShader){
   const hook='// SUN_AFTER_VALE';
   m.vertexShader='uniform vec4 scrollCast;\n'+shoreVertex+
    m.vertexShader.replace('world = q.xyz;',horizon(code===peaks));
   m.fragmentShader=declarations+m.fragmentShader.replace(hook,'{'+paperLight+code+'}\n'+hook);
   if(code===leaf){
    const varying='varying vec3 paperFlow;\n';
    m.vertexShader='attribute vec3 scrollCurrent;\n'+varying+
     m.vertexShader.replace('paint = color.rgb;',`paint = color.rgb;
    paperFlow = scrollCurrent;
    rockShore = shoreContact(q.xz-faultAxis.xy);`);
    m.fragmentShader=varying+forkInk+leafUniforms+m.fragmentShader;
   }else{
    const varying='varying vec4 cliffFace;\nvarying float cliffAltitude;\n';
    const roots='uniform vec4 rockShoots[3];\nuniform float rockThicket;\n';
    m.vertexShader='attribute vec3 scrollCliff;\n'+varying+
     m.vertexShader.replace('paint = color.rgb;',`paint = color.rgb;
    cliffAltitude = q.y;
    rockShore = scrollCliff.z>=0.&&uv.y<5. ? shoreContact(q.xz-faultAxis.xy) : vec2(4.,0.);
    cliffFace = vec4(scrollCliff,uv.y);`)
      .replace('ceramic = vec2(uv.x,1.-uv.y);','ceramic = vec2(uv.x,0.);');
    // The shared courtyard shader also cuts around walkers on level
    // ground. Only the old painter's screens retain that behaviour.
    m.fragmentShader=varying+roots+graniteKernel+m.fragmentShader.replace(sightline,
     'if(cliffFace.z<-.5){'+sightline+'}');
   }
  }
  return m;
 }
 const material=finish(leaf),stone=finish(peaks);
 const tracks=paperTracks(group,sample);
 const leaves=paperLeaves(material);
 const crease=foldInk(material,stone);
 const survey=faultSurvey(material,stone);
 const pines=shoulderPines(group,stone);
 function draw(s,t,f){
  const q=f.scroll;
  if(!q){tracks(null);leaves(null);crease(null);survey(null,null);pines(null);return;}
  const quiet=!!(f.atlas||f.reduced),now=s.now??t;
  const {echo,rise,dawn,combat}=scrollSkyPhases(q,now,quiet,weather);
  grid.set(q.ox,q.oz,(q.seed&1023)*.017,q.home==='archive'?1:0);
  sky.set(echo,rise,dawn,combat);
  const boss=combat&&s.enemies?.find(a=>a.hp>0&&a.model==='Shanshui');
  if(f.atlas)actors.set(-900,-900,-900,-900);
  else actors.set(s.p.x,s.p.y,boss?boss.x:-900,boss?boss.y:-900);
  const moving=quiet||combat||s.cut||s.panel||s.death?0:Math.min(1,(s.p.speed||0)/4.2);
  step.set(moving?now:0,moving,Number(!!s.tide?.arc?.inkFerry&&q.won&&!combat),s.p.floor??0);
  const age=q.sign>=0?now-q.sign:Infinity;
  const touched=q.sign>=0?age>=1.152:q.signed;
  const reach=quiet||age===Infinity?32:Math.max(0,age-1.152)*13;
  const ford=q.marks&4,wet=q.marks&16;
  seal.set(touched?Math.min(32,reach):0,touched?1:0,ford?(wet?1:.38):0,ford?1:0);
  const hidden=f.atlas||combat||s.fight||s.cut||s.death||age<2.4;
  const subdued=hidden||f.wardrobe||s.spring===false;
  const pass=crease(q,now,quiet,subdued);
  const preview=subdued?null:q.preview;
  survey(q,pass,preview);
  pines(q,pass||preview,f,s.p.floor??0);
  tracks(q,now,quiet,hidden,pass);
  leaves(q,now,quiet,hidden);
 }
 return {material,stone,draw};
}
