import {Vector3,Vector4} from '../../vendor/three.min.js';
import {scrollBed,scrollRidge,scrollRoots,scrollSize} from './spring-scroll-terrain.js';
import {surveyShore} from './spring-scroll-paper-shore.js';

// The capsule itself is dry, even under a cliff in a lake. Sample the two
// actual walks along it, at the middle and at the spring of each end cap.
// The bank is independent of which wing was pressed or of the camera page.
export function faultSurvey(paper,stone,bed=scrollBed){
 const fault=new Vector4(0,0,0,0),south=new Vector3(),north=new Vector3();
 const axis=new Vector4(),bank=new Vector3();
 const layers={faultRock:{value:fault},faultNear:{value:south},faultFar:{value:north},
  faultAxis:{value:axis},faultBank:{value:bank}};
 const measure=surveyShore(layers,bed);
 Object.assign(paper.uniforms,layers);Object.assign(stone.uniforms,layers);
 let seed,i,j,approach,viewSeed;
 function trace(r,u,v){
  return bed(seed,r.x+r.ux*u+r.nx*v,r.z+r.uz*u+r.nz*v).water;
 }
 // A high bank can be underfoot before the encounter is active. Use
 // the two real foundations on approach, never a guessed circular shore.
 return function update(q,r,preview){
  const point=r||preview;
  if(!point){fault.w=bank.z=0;return;}
  if(q.seed!==viewSeed||approach?.x!==point.x||approach?.z!==point.z){
   viewSeed=q.seed;
   approach=r||scrollRidge(q.seed,Math.round(point.x/scrollSize),Math.round(point.z/scrollSize));
   bank.x=bank.y=0;
   const roots=approach?scrollRoots(viewSeed,approach.i,approach.j):[];
   measure(viewSeed,point,roots);
   // The outer face is already visible on the way round the hill,
   // before the player is close enough to reveal either feather.
   if(approach){
    const shift=(Math.imul(approach.i,911)^Math.imul(approach.j,683)^viewSeed)&255;
    fault.set(approach.length*.5,shift/255-.5,approach.r,0);
   }
   for(const a of roots){
    if(a.side<0)bank.x=a.r;else bank.y=a.r;
   }
  }
  if(!approach){fault.w=bank.z=0;return;}
  axis.set(point.x+(q.ox??0),point.z+(q.oz??0),approach.ux,approach.uz);
  const dist=Math.hypot(q.x-point.x,q.z-point.z);
  const haze=Math.min(1,Math.max(0,(dist-21)/7));
  bank.z=1-haze*haze*(3-2*haze);
  if(!r){fault.w=0;return;}
  if(q.seed!==seed||r.i!==i||r.j!==j){
   seed=q.seed;i=r.i;j=r.j;
   const a=r.length*.5,v=r.r+1.65;
   south.set(trace(r,-a,v),trace(r,0,v),trace(r,a,v));
   north.set(trace(r,-a,-v),trace(r,0,-v),trace(r,a,-v));
  }
  const far=Math.min(1,Math.max(0,(dist-14)/5));
  fault.w=1-far*far*(3-2*far);
 };
}

export const faultUniforms=`
 varying vec2 rockShore;
 uniform vec4 faultRock;
 uniform vec3 faultNear,faultFar;
 uniform vec4 faultAxis;
 uniform vec3 faultBank;
 // Both walls and the paper use metres in the same east-facing frame.
 // Near a fold the bedding turns once, then dives under the shallows.
 vec2 dipAxis(vec2 flank){return faultAxis.z<0.?-flank:flank;}
 float bedRise(vec2 section){
  return dot(section,vec2(.43,.14))-.082*abs(section.x+.78*section.y-2.3);
 }
 vec2 faultStrike(vec2 flank,float level){
  vec2 section=dipAxis(flank);
  return vec2(.41*section.x-.18*section.y,3.2*(level-bedRise(section))+.18*faultRock.y);
 }
 float faultDamp(vec2 xy){
  vec3 bank=mix(faultFar,faultNear,smoothstep(-.74,.74,xy.y));
  float t=clamp(xy.x/max(.001,faultRock.x),-1.,1.);
  return mix(bank.y,t<0.?bank.x:bank.z,abs(t));
 }
`;

// Only the neighbouring ranges recede into the outer floodplain.
// Their lower shelf remains attached to the paper. No camera-relative
// displacement on the near cliffs, even on the far side of a pass.
export const recedeWall=`
      if(radius>22.&&faultBank.z>0.&&scrollCliff.z>=0.){
       vec2 relative=q.xz-faultAxis.xy;
       vec2 site=vec2(dot(relative,faultAxis.zw),dot(relative,vec2(-faultAxis.w,faultAxis.z)));
       float behind=smoothstep(.12,1.84,length(site-scrollCliff.xy));
       float eave=step(.8,uv.x);
       float upper=min(summit,max(0.,uv.y-mix(.36,2.34,eave)));
       float across=smoothstep(-5.8,6.,scrollCliff.x+.47*scrollCliff.y);
       float shoulder=mix(.74+.18*across,1.,eave);
       float lowering=shoulder*smoothstep(22.+5.*eave,35.+eave,radius);
       q.y-=upper*(1.-smoothstep(34.,43.,radius))*behind*faultBank.z*lowering;
      }
`;

// A diagonal split steps down from the inner ridge to the wind pines.
// Its shallow shelves and their darker bedding are two faces of one
// break. Let a tributary die into it from above. The western shoulder
// keeps just the quieter upstroke already drawn by the bedding.
const shoulderSeams=`
  if(ceramic.x>.8&&section.x>6.&&level>3.){
   vec2 faceSite=section-vec2(7.74,2.08);
   float strake=dot(faceSite,vec2(.43,.903));
   float depthIn=dot(faceSite,vec2(.903,-.43));
   float span=smoothstep(-.12,.95,strake)*(1.-smoothstep(4.07,5.78,strake));
   float panel=span*(1.-smoothstep(.73,1.61,abs(depthIn)));
   panel*=smoothstep(3.,5.,level)*(1.-smoothstep(12.55,14.28,level));
   // The dip flattens briefly, then a slip drops the exposed edge.
   float nick=.39*(flankBed-.5)+.24*(chisel-.5)+.13*(crag-.5)+.077*tooth;
   float run=strake+.18*(foldRock-.5)-.38*faultRock.y;
   float plunge=1.16*min(run,1.86)+.24*max(run-1.86,0.)+.61*max(run-3.32,0.);
   float heave=smoothstep(2.59,2.94,run+.13*nick);
   float splitY=level-10.82+plunge+.5*heave-.31*depthIn+nick;
   float bench=smoothstep(.92,1.93,run)*(1.-smoothstep(3.05,3.61,run));
   float crest=.072+.46*bench+.43*max(0.,chisel-.32);
   float ledgeTop=smoothstep(-.03,.06,splitY)*(1.-smoothstep(.056,crest+.13,splitY));
   float shadowToe=smoothstep(-1.41-.53*slip,-.16,splitY)*(1.-smoothstep(-.12,.046,splitY));
   float gouge=1.-smoothstep(.015,.11+.15*brush,abs(splitY+.118+.053*tooth));
   // A steep fork and a short, lower splinter have unequal terminations.
   float forkY=splitY+1.51*(run-2.98)+.31*(waterCut-.47)+.17*chisel;
   float upperCut=smoothstep(-.06,.48,splitY)*(1.-smoothstep(1.43,3.66,splitY));
   float spur=upperCut*(1.-smoothstep(.036,.25+.44*dryBreak,abs(forkY)));
   float lowerCut=splitY+2.45-.47*run+.32*abs(run-1.24)+.38*(slab-.54);
   float tongue=1.-smoothstep(1.6,3.32,run+.4*chisel);
   float heel=tongue*(1.-smoothstep(.052,.54,abs(lowerCut+.15)));
   float seamLight=tongue*(1.-smoothstep(.018,.147,abs(lowerCut-.112)));
   float gaps=smoothstep(.13,.69,.54*bristle+.32*foldRock+.14*chisel+.12*tooth);
   float weather=.31+.69*smoothstep(.21,.58,.51*chisel+.29*brush+.2*grain);
   // Only two small portions of the lip survive erosion. The shaded
   // face continues down the grain beyond the break in the highlight.
   float notch=abs(run-1.46-.31*slip+.16*tooth);
   float rubble=smoothstep(.091,.57,min(notch,abs(run-3.57+.26*chisel)));
   float intact=rubble*(.34+.66*brokenTip);
   float shoulderLight=smoothstep(.035,.54,forkY)*(1.-smoothstep(.55,1.88,forkY));
   float flint=shoulderLight*upperCut*smoothstep(.22,.56,flankBed);
   float drain=smoothstep(-3.34,-.62,splitY)*(1.-smoothstep(-.28,.21,splitY));
   float soak=drain*(.16+.53*bench)*smoothstep(.38,.73,.73*waterCut+.27*chisel);
   float seep=shadowToe*(.32+.48*intact)+.48*gouge*weather*intact;
   float dampFace=panel*min(.92,.52*seep+.49*spur*weather+.4*heel+.39*soak);
   slate*=1.-vec3(.8,.66,.59)*dampFace;
   float flake=ledgeTop*(.11+.89*intact)*(.28+.72*dryBrush)+.48*seamLight+.49*flint;
   slate+=vec3(.163,.193,.153)*panel*flake*gaps*(.73+.27*day);
  }
`;

// A broad plane of rock enters the water on the left and rises on the
// right. Expose a few coarse breaks with long strokes following the dip.
// The shorter return strokes stop at an oblique fracture. There is no
// periodic contour or height band repeated around the circumference.
export const strataWash=`
 vec2 offsetRock=world.xz-faultAxis.xy;
 vec2 alongRock=vec2(dot(offsetRock,faultAxis.zw),dot(offsetRock,vec2(-faultAxis.w,faultAxis.z)));
 float separation=length(alongRock-flank);
 // Seen from the opposite bank, the leading spur is 13 m away
 // but the other half of this same wall is still 28 to 31 m away.
 // Keep both in the same family of ink until the whole ridge recedes.
 float localRock=max(faultRock.w,faultBank.z*(1.-smoothstep(22.,36.5,rangeInk)));
 if(localRock>0.&&cliffFace.z>=0.&&separation<.04){
  vec2 section=dipAxis(flank);
  float level=cliffAltitude;
  float skin=cliffFace.w;
  float capillary=(1.-smoothstep(.31,2.3,abs(rockShore.x)))*(1.-smoothstep(1.62,4.,skin));
  float wet=mix(rockShore.y,faultDamp(flank),(1.-capillary)*faultRock.w);
  float division=level-bedRise(section);
  vec3 stratum=vec3(dot(section,vec2(.91,.42)),dot(section,vec2(-.42,.91)),division);
  stratum+=vec3(1.36,3.08,.42)*faultRock.y;
  // The dark strokes are the intersection of two families of fractures.
  // Each length is bounded by the next break. Only their broken noses
  // catch the light. Avoid repeating a band on the next part of the hill.
  vec3 rake=vec3(stratum.x-.34*level,stratum.y+.24*level,division);
  float foldRock=feldspar(stratum*vec3(.151,.223,.12));
  float flankBed=feldspar(rake*vec3(.45,.27,.076)+.17*foldRock);
  float chisel=feldspar(rake*vec3(1.07,1.27,.12)+.27*foldRock);
  float waterCut=feldspar(vec3(section.x+.114*level,section.y-.095*level,level)*vec3(3.23,2.01,.23));
  float shearEdge=.57*chisel+.27*flankBed+.16*waterCut;
  float slip=smoothstep(.406,.56,flankBed+.13*(chisel-.5));
  float dip=stratum.z+1.9*(foldRock-.46)+.65*(slip-.42)+.18*(crag-.5)+.071*tooth;
  vec3 fibres=vec3(stratum.xy,dip+.66*stratum.y);
  float slab=feldspar(fibres*vec3(.27,.24,.48));
  // Interrupted slanting facets sit within the broad mass. A steep
  // channel crosses these at an angle and collects ink at its foot.
  float riftBed=feldspar(vec3(.26*stratum.x,.21*stratum.y,.51*dip)+.24*flankBed);
  float cutLedge=min(.98*(riftBed-.487),.43*(slab-.22)-.39*(flankBed-.282));
  float seam=cutLedge+.032*(ravine-.49)+.018*tooth;
  float broken=smoothstep(.47,.657,.56*slab+.28*foldRock+.16*chisel);
  float wide=smoothstep(-.026,.037,seam)*broken;
  float recess=1.-smoothstep(.0,.132,abs(seam+.064));
  float wedge=1.-smoothstep(.006,.044,abs(seam+.016));
  float inkBed=broken*(.61*recess+.39*wedge);
  float sweep=smoothstep(.35,.62,slab-.15*(chisel-.4));
  float brush=feldspar(vec3(rake.x*3.9,rake.y*3.31,rake.z*.56)+.21*chisel);
  float hairs=feldspar(vec3(rake.x*13.28,rake.y*7.6,level*1.8)+.24*brush);
  float bristle=.55*brush+.45*mix(.5,hairs,detail);
  float bite=.62*slab+.29*brush+.09*grain;
  float eroded=smoothstep(.35,.61,.48*foldRock+.35*flankBed+.17*crag);
  float blade=smoothstep(-.004,.022,seam)*(1.-smoothstep(.024,.083,seam));
  float dryBrush=smoothstep(.34,.696,bristle+.14*(slab-.48)+.12*tooth);
  float nib=(blade+.36*wide)*dryBrush*broken;
  // The shadow and the reflected light form two large masses. Split
  // planes further with the real facet normal, not a shiny bump field.
  vec3 faces=cross(dFdx(world),dFdy(world));
  vec3 facet=faces*inversesqrt(max(1e-12,dot(faces,faces)));
  vec3 rockNormal=normalize(n+.59*facet);
  float lambert=max(0.,dot(light,rockNormal));
  float skyward=smoothstep(-.07,.86,rockNormal.y);
  float windowLight=max(0.,dot(rockNormal.xz,-faultAxis.zw*sign(faultAxis.z)));
  float day=(.88*lambert+.12*k)*(.72+.28*h);
  float mainLight=smoothstep(.108,.684,.76*day+.32*windowLight+.18*skyward+.19*(flankBed-.43));
  float shoulder=smoothstep(.17,.88,.39*skyward+.69*day);
  float facetTone=clamp(.038+.25*day+.10*skyward+.071*u+.48*mainLight+.151*wide,0.,1.);
  float breakFace=smoothstep(.327,.677,.58*flankBed+.42*slab);
  float shadowFold=1.-smoothstep(.27,.51,shearEdge+.058*tooth);
  float ledgeCrack=1.-smoothstep(.007,.043,abs(.61*chisel+.39*flankBed+.04*tooth-.376));
  float gully=shadowFold*(.31+.69*(1.-skyward));
  vec3 coldInk=mix(vec3(.018,.068,.099),vec3(.092,.198,.201),.23*flankBed+.77*foldRock);
  vec3 exposed=mix(vec3(.197,.393,.369),vec3(.543,.672,.578),.57*mainLight+.26*shoulder+.17*breakFace);
  vec3 slate=mix(coldInk,exposed,facetTone);
  slate+=vec3(.058,.092,.071)*(sweep-.42)+vec3(.121,.153,.114)*(bristle-.48)*(.18+.82*eroded);
  slate+=vec3(.079,.073,.049)*wide;
  slate+=vec3(.066,.084,.073)*tooth+.028*(crag-.51);
  slate+=vec3(.027,.019,.002)*dawn*day;
  slate*=1.-.217*gully-.098*joint-.36*inkBed-.23*ledgeCrack*(.36+.64*eroded);
  // A long oblique shelf turns down at a joint. End it within the
  // shoulder so its edge cannot turn into a contour around the hill.
  float riseAlong=section.x>0. ? dot(section,vec2(.57,.83)) : dot(section,vec2(-.72,-.49));
  float bend=riseAlong+1.32*faultRock.y;
  float cleft=level-.742*bend-.67+.28*abs(bend-8.6)+.56*slip;
  cleft+=.46*(flankBed-.52)+.28*(chisel-.47)+.078*(bristle-.5);
  float lengthwise=smoothstep(3.4,5.65,bend)*(1.-smoothstep(8.83,12.16,bend));
  float dryBreak=smoothstep(.23,.68,.36*bristle+.39*chisel+.25*crag);
  float headRock=lengthwise*smoothstep(.16,.75,.47*slab+.28*foldRock+.25*brush);
  headRock*=mix(.33,.48,step(0.,section.x))*(.24+.76*dryBreak);
  float slipFace=smoothstep(-.79,-.074,cleft)*(1.-smoothstep(-.071,.072,cleft));
  float strokeSide=smoothstep(-.014,.046,cleft)*(1.-smoothstep(.075,.37,cleft));
  float stepBack=(1.-smoothstep(.027,.119,abs(cleft+.077)))*(.21+.79*sweep);
  float returnPlane=.47*bend+.68*section.y+.283*level+.22*chisel-.33*foldRock;
  float branchLine=abs(returnPlane-7.34-.143*max(0.,cleft)-.29*faultRock.y);
  float spurSide=1.-smoothstep(.036,.42,branchLine);
  float tail=smoothstep(-.16,.42,cleft)*(1.-smoothstep(1.87,5.78,cleft));
  float steep=tail*spurSide*smoothstep(.25,.61,chisel+.062*tooth);
  slate*=1.-headRock*(.36*slipFace+.27*stepBack)-.37*steep;
  slate+=vec3(.127,.155,.126)*headRock*strokeSide*(.21+.79*dryBrush);
  // Broad planes can hold an unpainted patch. The coarse dry brush
  // catches a shard only where two descending strokes have separated.
  float brokenTip=smoothstep(.29,.72,.41*brush+.31*chisel+.28*waterCut);
  float slash=smoothstep(.429,.601,.49*flankBed+.19*chisel+.32*slab);
  float chasm=smoothstep(.13,.51,.61*shearEdge+.39*slab);
  float returnInk=(1.-slash)*(.31+.69*brokenTip);
  slate=mix(slate,slate*vec3(.39,.57,.68),.51*returnInk+.25*(1.-chasm));
  slate+=vec3(.024,.046,.013)*skyward+.071*(brokenTip-.54)*eroded;
  // Rough, interrupted paper whites on the *upper* face of a break.
  // Saturation is deliberately low. No gold rim on a vertical seam.
  float tick=smoothstep(.43,.76,bite)*dryBrush;
  float chalk=(.51*nib+.25*tick*skyward)*(.28+.72*mainLight);
  slate=mix(slate,vec3(.677,.726,.651),chalk);
  ${shoulderSeams}
  // Vegetation clings to pockets between sun and shadow, clear of
  // the wet contact. A mass of cool leaves, broken into small tips.
  float patches=feldspar(stratum*vec3(.74,.67,1.57)+.18*chisel);
  float shelfBed=smoothstep(.17,.74,skyward+.18*gully+.19*inkBed);
  float seatRock=smoothstep(.449,.642,.47*patches+.26*grain+.27*waterCut+.042*wet);
  float cover=shelfBed*seatRock*smoothstep(.18,.58,.58*foldRock+.42*patches);
  cover*=smoothstep(.08,.59,skin)*(1.-smoothstep(7.,14.3,level));
  vec3 herbs=mix(vec3(.022,.116,.098),vec3(.24,.398,.23),.54*day+.31*dryBrush+.15*patches);
  slate=mix(slate,herbs,.83*cover);
  float runOff=(1.-smoothstep(.19,.68,.51*waterCut+.28*chisel+.21*grain))*(.31+.69*gully);
  float soakUp=(.27+.87*wet)*(.31+.91*runOff+.54*gully+.34*slab);
  float stain=1.-smoothstep(-.18,.62+.33*wet,skin-soakUp);
  vec3 dampStone=mix(vec3(.019,.067,.092),vec3(.109,.227,.234),.65*facetTone+.35*brush);
  slate=mix(slate,dampStone,stain*(.51+.4*wet)*(1.-.37*cover));
  slate*=1.-(.1+.27*wet)*runOff*(1.-smoothstep(.86,6.3,skin));
  // Compact broken bed around the actual roots. These marks follow
  // the selected triangles and retract with the tree in front of a
  // walker. A dry lip on one side, pooled ink beneath the low branch.
  if(rockThicket>0.&&section.x>7.&&section.y>3.4){
   // The wind has laid a low, broken brush of junipers down one
   // inclined crack. Avoid independent round shadows for each shoot.
   if(rockShoots[0].w>.9&&rockShoots[1].w>0.){
    vec3 shoulderLine=rockShoots[0].xyz-rockShoots[1].xyz;
    vec3 fall=vec3(section,level)-rockShoots[1].xyz;
    float along=dot(shoulderLine,fall)/max(.5,dot(shoulderLine,shoulderLine));
    vec3 spread=fall-shoulderLine*clamp(along,-.1,1.18);
    spread.xy-=vec2(.72,.46)*max(0.,1.-2.6*abs(.44-along));
    spread.x+=.68*(slab-.52)+.43*(chisel-.53);
    float moss=.49*patches+.25*bristle+.26*waterCut;
    float pocket=length(spread*vec3(1.21,.79,1.45))+.32*tooth+.126*(grain-.42);
    float tuft=1.-smoothstep(.032,.42+1.57*moss,pocket);
    float fern=tuft*rockThicket*smoothstep(.068,.69,moss+.175*(shearEdge-.4));
    vec3 foliage=mix(vec3(.018,.067,.071),vec3(.185,.302,.135),.56*day+.44*dryBrush);
    slate=mix(slate,foliage,.72*fern);
    slate*=1.-.21*tuft*rockThicket;
   }
   for(int tree=0;tree<3;tree++){
    vec4 root=rockShoots[tree];
    if(root.w>0.){
     vec3 zone=(vec3(section,level)-root.xyz)/root.w;
     float across=zone.z-.42*zone.x+.26*zone.y+.159*(chisel-.52);
     float spread=length(vec3(.57*zone.x,.61*zone.y,2.83*across));
     float crack=length(vec3(1.12*zone.x,1.27*zone.y,4.1*across));
     float apron=1.-smoothstep(.081,.77+.64*patches,spread+.24*tooth+.27*(ravine-.45));
     float seat=1.-smoothstep(.046,.689,crack+.129*(brush-.5));
     float tip=smoothstep(.23,.74,.38*bristle+.41*patches+.21*chisel);
     float gathered=apron*rockThicket;
     vec3 bark=mix(vec3(.032,.083,.08),vec3(.201,.317,.174),tip);
     slate=mix(slate,bark,gathered*(.57+.38*seat));
     slate+=vec3(.068,.083,.041)*gathered*tip*smoothstep(.014,.21,across);
     slate*=1.-.22*seat*rockThicket;
    }
   }
  }
  float upper=smoothstep(5.4,24.,level+.9*foldRock);
  float space=smoothstep(7.,25.,rangeInk);
  vec3 air=mix(vec3(.109,.225,.265),vec3(.31,.465,.485),upper);
  slate=mix(slate,air,.16*space+.21*upper);
  ridge=mix(ridge,max(slate,vec3(.013)),localRock);
  float clearSky=1.-smoothstep(29.,36.5,rangeInk);
  airInk*=1.-.46*clearSky*faultBank.z;
 }
 if(faultBank.z>0.&&cliffFace.z>=0.){
  // A neighbouring spur beyond the shoulder is a cool second plane.
  float other=smoothstep(.12,1.84,separation);
  float canopy=step(.8,ceramic.x);
  float toeHeight=cliffFace.w;
  float shadePool=.46*bed+.26*crag+.28*grain;
  float sleeve=1.-smoothstep(1.25,4.18,toeHeight+.75*block+.59*shear);
  float nearStone=1.-smoothstep(1.37,3.15,abs(rockShore.x));
  float outer=max(nearStone,.43*smoothstep(8.8,12.5,length(flank)));
  float footWash=outer*sleeve*(1.-(.58-.23*rockShore.y)*smoothstep(.0,.95,n.y));
  float rim=toeHeight-(.43+.63*rockShore.y)*runnel-.38*(crag-.34);
  float imbibe=1.-smoothstep(-.22,1.05,rim);
  if(footWash>0.&&other<1.){
   float mineral=grit(faultStrike(alongRock,cliffAltitude));
   float vein=smoothstep(.51,.73,mineral+.092*(grain-.4));
   vec3 dryFoot=mix(vec3(.04,.092,.109),vec3(.186,.253,.235),.68*shadePool+.32*k);
   vec3 wetFoot=mix(vec3(.01,.054,.077),vec3(.096,.215,.218),.73*shadePool+.27*k);
   vec3 slateWash=mix(dryFoot,wetFoot,rockShore.y)+.031*tooth;
   float pocket=1.-smoothstep(-.06,.49+.42*runnel,rim+.31*(mineral-.52));
   vec3 glaze=mix(ridge*.87+vec3(.007,.014,.019),slateWash,imbibe*(.73+.23*rockShore.y));
   glaze+=vec3(.028,.042,.043)*vein*(.31+.58*k);
   glaze*=1.-pocket*(.1+.19*rockShore.y);
   // Sloped shelves can face the sky while their edge is still
   // soaked. Break that pale rim with a few cool, inclined brush ends.
   float skid=toeHeight+.43*(mineral-.52)-.36*runnel+.59*(crag-.5);
   float shingle=canopy*smoothstep(.16,.74,n.y)*smoothstep(6.1,9.2,abs(alongRock.x));
   float drench=shingle*smoothstep(.0,.18,footWash)*(1.-smoothstep(.24,1.37+.53*rockShore.y,skid));
   float soakMix=max(footWash,drench);
   glaze=mix(glaze,slateWash*.91,drench*(.32+.32*shadePool));
   ridge=mix(ridge,glaze,soakMix*faultBank.z*(1.-other));
  }
  float under=canopy*(1.-smoothstep(-.81,-.14,n.y))*smoothstep(2.62,4.17,toeHeight);
  ridge=mix(ridge,mix(vec3(.041,.077,.107),vec3(.119,.196,.215),shadePool),under*faultBank.z*.42);
  float remote=other*faultBank.z;
  float lambert=gl_FrontFacing?k:.22*k;
  vec3 distant=mix(vec3(.03,.078,.112),vec3(.146,.249,.256),
    clamp(.47*shadePool+.39*lambert+.19*hRock-.19*imbibe,0.,1.));
  distant+=.045*(shadePool-.46)+.023*tooth;
  // Leave a wedge of air between the two real flanks. The next
  // outcrop has its own joint axis. Its lee side gets light from the
  // sky across the cleft, not the black shadow of the nearer spur.
  float across=smoothstep(7.8,17.7,length(alongRock));
  float space=across*smoothstep(1.6,11.,rangeInk);
  float rift=smoothstep(.28,.73,.53*bed+.32*crag+.15*grain);
  float mistEdge=toeHeight+.47*(block-.48)+.17*(grain-.43);
  float reflected=smoothstep(.04,1.46,mistEdge);
  float heightTint=smoothstep(.42,9.3,mistEdge+.68*rift);
  float pearl=clamp(.13+.32*rift+.38*lambert+.17*heightTint,0.,1.);
  vec3 nextRock=mix(vec3(.12,.222,.251),vec3(.302,.428,.427),pearl);
  nextRock+=vec3(.051,.057,.042)*(shear-.43)+.046*tooth;
  nextRock*=1.-.087*joint-.064*split;
  vec3 undercut=mix(vec3(.044,.098,.128),vec3(.127,.222,.215),.62*shadePool+.38*lambert);
  nextRock=mix(undercut,nextRock,.21+.79*reflected);
  distant=mix(distant,nextRock,across*(.37+.63*space));
  float recessAir=smoothstep(11.2,23.,rangeInk)*across;
  // Slant the far light across a shoulder, even in blue air. Keep
  // one broad ink plane, a broken sunlit ridge and a receding foot.
  float bandFace=clamp(.31*top+.23*heightTint+.37*lambert+.25*u,0.,1.);
  float darkBed=smoothstep(.25,.67,.51*bed+.34*block+.15*crag);
  float bankCut=smoothstep(.32,.67,bandFace+.29*(darkBed-.55)+.14*(shear-.5));
  vec3 middle=mix(vec3(.139,.234,.275),vec3(.371,.479,.456),.63*bankCut+.37*bandFace);
  middle+=vec3(.049,.048,.031)*(darkBed-.38)+.044*(rift-.51);
  middle*=1.-.079*split-.13*imbibe;
  distant=mix(distant,middle,.67*recessAir);
  // Around the outer bend the neighbouring wall can be right beside
  // the traveller. Let it recover its grain; the backdrop stays blue.
  float adjacent=1.-smoothstep(2.8,12.8,rangeInk);
  if(remote>0.&&adjacent>0.){
   // Reuse the neighbouring wall's own chisel marks. They must follow
   // its bedding as we round the shoulder, not the current page axis.
   float turnFace=clamp(.06+.47*top+.38*lambert+.31*u,0.,1.);
   float facet=smoothstep(.27,.63,.58*bed+.33*block+.09*shear);
   float scar=smoothstep(.31,.67,.41*crag+.32*ravine+.27*grain);
   float pale=turnFace*(.4+.47*facet+.13*scar);
   vec3 sideWall=mix(vec3(.034,.087,.13),vec3(.335,.465,.396),pale);
   sideWall+=vec3(.074,.081,.082)*(scar-.5)+.054*tooth;
   sideWall*=1.-.21*joint-.129*split-.116*runnel-.26*imbibe;
   distant=mix(distant,sideWall,.82*adjacent);
  }
  float closeWall=gl_FrontFacing?.91-.21*adjacent:.96;
  ridge=mix(ridge,distant,remote*closeWall);
  // All distant geometry must still merge with the page at 43 metres.
  float haze=1.-smoothstep(29.,42.4,rangeInk);
  airInk*=1.-remote*(.79-.19*space)*haze;
  airInk+=(1.-airInk)*remote*space*haze*(.051+.078*heightTint);
 }
`;

// Extend bed-parallel fans out from the surveyed footing. At the long
// end a broken tongue of rock runs into the paper. The short end can
// go straight into real water; neither end has a closed white contour.
export const foundationWash=`
 if(faultBank.z>0.){
  // The next page can share the same pass. The far foot is sampled
  // from the resident rock channel, not a second guessed footprint.
  float opposite=smoothstep(2.62,4.86,rockShore.x)*smoothstep(9.,14.7,length(world.xz-faultAxis.xy));
  float seepBank=smoothstep(.23,.83,rock+.094*(line-.45));
  float muted=opposite*seepBank*(1.-smoothstep(.11,.71,tide))*faultBank.z;
  vec3 blueFoot=mix(vec3(.068,.139,.177),vec3(.197,.302,.321),.56*mountain+.44*feather);
  ground=mix(ground,blueFoot,.73*muted);
 }
 if(faultBank.z>0.&&rockShore.x<5.93){
  vec2 distanceToRock=world.xz-faultAxis.xy;
  vec2 along=vec2(dot(distanceToRock,faultAxis.zw),dot(distanceToRock,vec2(-faultAxis.w,faultAxis.z)));
  float toe=rockShore.x;
  vec2 bedCoord=faultStrike(along,world.y);
  float mineral=grit(faultStrike(along,world.y)+vec2(.18*mountain,.46*soak));
  float tail=grit(bedCoord*vec2(.34,.18)+.14*line);
  float chip=grit(bedCoord*vec2(1.62,2.64)+.41*tail);
  float scree=.52*mineral+.26*chip+.22*line;
  float fan=smoothstep(.24,.81,.69*tail+.31*mineral);
  float fingerRock=smoothstep(.33,.68,.74*scree+.26*mountain);
  float wear=.43*(chip-.5)+.59*(mineral-.5)+.14*torn;
  float arm=1.19+2.96*fan+.98*fingerRock;
  float footInk=1.-smoothstep(-.047,.66+.49*tail,toe+wear*.49);
  float tailInk=1.-smoothstep(.25+.19*fan,arm,toe+wear);
  float shadowInk=max(footInk,tailInk*(.48+.46*fan));
  float seep=clamp(.68*rockShore.y+.23*tide+.09*wash,0.,1.);
  float saturation=smoothstep(.12,.87,seep);
  vec3 dryFoot=mix(vec3(.04,.092,.109),vec3(.211,.287,.26),scree);
  vec3 wetFoot=mix(vec3(.01,.054,.077),vec3(.096,.215,.218),scree);
  vec3 mud=mix(dryFoot,wetFoot,seep);
  vec3 screeBed=mix(vec3(.108,.192,.193),vec3(.368,.442,.393),.25*chip+.75*scree);
  float dryStone=smoothstep(.36,.73,scree+.12*tail-.13*seep);
  mud=mix(mud,screeBed,(1.-footInk)*(.45+.43*dryStone));
  mud*=1.-.19*footInk;
  vec3 shoal=mix(mud,pool,.59*(1.-footInk)*saturation);
  float gravel=detailWater*dryStone*step(.5,chip)*smoothstep(.55,.76,mineral+.13*furrow);
  shoal+=vec3(.075,.089,.071)*gravel*(1.-footInk);
  float bankShade=smoothstep(3.81,6.42,abs(along.x))*faultBank.z;
  ground=mix(ground,shoal,shadowInk*bankShade);
 }
`;
