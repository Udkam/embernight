import {Vector4} from '../../vendor/three.min.js';

// The two banks share a fold, not a pair of decals. Work in the local
// camera window to retain the fine slits even after a long journey.
export const quillUniforms=`
 uniform vec4 quillAxis,quillBank,quillStep,quillRun,quillWind;
 vec2 onFold(vec2 p){
  vec2 d=p-quillAxis.xy;
  return vec2(dot(d,quillAxis.zw),dot(d,vec2(-quillAxis.w,quillAxis.z)));
 }
`;

// An interrupted trace on the two faces of a single spine. It descends
// in the same direction as the long fibres on the loose paper below.
export const quillRock=`
 if(quillBank.x>0.&&quillBank.z<2.5){
  vec2 fold=onFold(world.xz);
  float faceN=fold.y>0.?1.:2.;
  if(abs(fold.x)<quillBank.w&&abs(fold.y)<quillBank.x-1.55){
   float done=float(quillBank.z==faceN)*quillWind.z;
   // Wrap the shoulder in cross-section. A fixed altitude would put
   // the whole vein underground on the steep, far side of the pass.
   float radius=quillBank.x-1.65;
   float reach=smoothstep(.04,.27,abs(fold.y)/radius);
   float wing=fold.x*sign(fold.y);
   float t=wing/quillBank.w;
   float bend=.438-.163*t+.06*sin(1.28*wing)+.052*(crag-.5);
   float slash=abs(fold.y)-radius*bend-.099*(world.y-.53*quillBank.y);
   float breadth=.098+.14*bed+.102*crag;
   float split=smoothstep(.05,.58,abs(wing+.079-.13*crag));
   float tornEnd=1.-smoothstep(.51,.984,abs(t));
   float tip=1.-smoothstep(.016,breadth,abs(slash));
   float echoPen=1.-smoothstep(.012,.075,abs(slash-.216-.113*ravine));
   float trace=reach*tornEnd*split*(.55+.31*grain+.14*streak)*faultRock.w;
   ridge=mix(ridge,vec3(.053,.137,.164),trace*(1.-smoothstep(.09,.42,abs(slash-.115)))*.61);
   ridge=mix(ridge,mix(vec3(.917,.943,.843),vec3(.546,.533,.398),done),
     (.91*tip+.52*echoPen)*trace*(1.-.76*done));
  }
 }
`;

// A bowed shaft and two unequal sets of barbs. The dry half is legible
// by its dark undercut, the wet half by the paper freed of pigment.
// Feathering follows the walkable interval, never the simulated river.
export const quillPaper=`
 if(quillBank.x>0.){
  vec2 fold=onFold(world.xz);
  float shaft=fold.x,bankN=abs(fold.y)-quillBank.x;
  if(abs(shaft)<3.65&&bankN<1.09){
   float reserve=1.;
   if(paperEcho.w>0.){
    vec2 fromMark=q-paperEcho.xy-vec2(paperReply.w,-.46);
    reserve=mix(1.,smoothstep(2.05,2.88,length(fromMark)),paperEcho.w);
   }
   reserve*=faultRock.w;
   if(quillBank.z>2.5){
    // No standing instruction after the two sides meet. Two short
    // bleached creases stay on the old shoulders, clear of the throat.
    float knee=abs(fold.y)-quillBank.x+1.65;
    float cut=abs(abs(shaft+.091*torn)-1.13-.113*knee+.056*line);
    float hem=(1.-smoothstep(.025,.186,cut))*(1.-smoothstep(.19,1.16,abs(knee)));
    ground=mix(ground,vec3(.751,.739,.61),hem*(.17+.29*feather)*reserve*quillWind.w);
   }else if(abs(bankN)<1.09){
    float faceN=fold.y>0.?1.:2.;
    float onSide=float(faceN==quillStep.x);
    float done=float(faceN==quillBank.z)*quillWind.z;
    float bend=quillAxis.z<0.?-shaft:shaft;
    float a=bend/3.65;
    float waist=max(0.,1.-a*a)*(.96+.12*a);
    float liftPen=sin(1.19*bend+quillWind.x)*(.017+.034*abs(bankN))*(1.-done);
    float bow=bankN+.184*(a*a-.43)+.087*sin(1.72*bend)+.069*torn+liftPen;
    float outer=step(0.,bow);
    float vanes=abs(bow)/(.115+sqrt(waist)*(.699+.132*outer+.049*sin(1.24*bend)));
    float herring=abs(bow)*(.79+.23*a)+.15*bow*bow;
    float cut=bend+herring+.132*soak+.054*torn;
    float strand=grit(vec2(4.61*cut+.395*line,1.15*bow));
    float silkLine=grit(vec2(15.32*cut+.33*strand,2.11*bow+.42*soak));
    float lip=.883+.119*strand+.083*(silkLine-.5);
    float shape=(1.-smoothstep(.63,lip,vanes))*smoothstep(.0,.27,waist);
    float split=smoothstep(.31,.74,.67*strand+.33*silkLine);
    // Three folded sheets, a single kintsugi edge and a distant range
    // tucked into the trailing third, like the wings of the perched bird.
    float upper=bow+.22*waist-.171*a-.049*sin(2.14*bend);
    float lower=bow-.29*waist-.12*a+.069*sin(1.535*bend+.72);
    float seam=min(abs(upper),abs(lower));
    float quill=1.-smoothstep(.012,.043+.021*waist,seam);
    float creaseShade=1.-smoothstep(.008,.162,min(abs(upper-.094),abs(lower-.102)));
    float gilded=(1.-smoothstep(.008,.038,abs(upper)))*smoothstep(-2.53,-.28,bend);
    float farInk=.7*grit(vec2(bend*1.75+.49*soak,.817*bow))+.3*strand;
    float hills=1.-smoothstep(-.245,.061,min(upper,lower)+.29+.39*a-.33*farInk);
    hills*=1.-smoothstep(-2.57,.29,bend+.44*bow);
    // The first journey loads the paper. Return along the actual
    // trace in either direction to expose its warm, pressed reverse.
    float along=(shaft-quillRun.x)*quillRun.y;
    float laid=onSide*quillStep.y*smoothstep(-.31,.13,along)*
      (1.-smoothstep(quillRun.z-.13,quillRun.z+.28,along));
    float pressed=laid*quillStep.z*smoothstep(quillRun.w-.47,quillRun.w+.12,along);
    float rollBack=onSide*(1.-smoothstep(.14,.81,abs(along-quillWind.y)));
    float silver=onSide*quillStep.w*split*shape;
    float contour=reserve*smoothstep(.0,.3,waist)*(1.-smoothstep(.98,1.09,abs(bankN)));
    vec3 underInk=mix(vec3(.106,.209,.225),vec3(.018,.066,.094),stream);
    vec3 fibre=mix(vec3(.941,.934,.84),vec3(.859,.935,.877),stream);
    fibre=mix(fibre,vec3(.095,.232,.282)+farInk*.13,hills*.89);
    fibre=mix(fibre,vec3(.973,.767,.452),pressed*.79);
    float veil=contour*(.84+.14*onSide)*(1.-.81*done);
    float bristle=shape*(.68+.19*split+.13*silkLine);
    float hollow=shape*(.37+.49*creaseShade+.14*split)*(1.-.27*stream);
    ground=mix(ground,underInk,veil*hollow);
    float raised=.32*quill*shape+(.828-.226*creaseShade)*bristle+.11*silver+(.09*laid+.23*rollBack)*shape;
    ground=mix(ground,fibre,veil*min(1.,raised));
    ground=mix(ground,vec3(.912,.689,.343),gilded*veil*shape*.79);
   }
  }
 }
`;

export function foldInk(paper,stone){
 const axis=new Vector4(),bank=new Vector4(0,0,0,0),step=new Vector4(),run=new Vector4();
 const wind=new Vector4();
 const ink={quillAxis:{value:axis},quillBank:{value:bank},quillStep:{value:step},quillRun:{value:run},quillWind:{value:wind}};
 Object.assign(paper.uniforms,ink);Object.assign(stone.uniforms,ink);
 let turned=false,turnAt,entry,siteX,siteZ,bankSide;
 return function update(q,now,quiet,hidden){
  const p=q?.pass;
  if(hidden||!p||q.i===0&&q.j===-1||p.i===0&&p.j===-1){
   bank.x=0;
   return null;
  }
  axis.set(q.ox+p.x,q.oz+p.z,p.ux,p.uz);
  bank.set(p.r+1.65,p.h,p.sides,Math.min(3.65,p.length*.5+p.r));
  const side=p.side&&!(p.sides&p.side)?p.side:0;
  step.set(side,p.progress,p.back,p.armed?1:0);
  const live=side&&p.armed;
  if(live&&(!turned||entry!==q.entry||siteX!==p.x||siteZ!==p.z||bankSide!==side))turnAt=now;
  turned=live;entry=q.entry;siteX=p.x;siteZ=p.z;bankSide=side;
  // One backward glint as the paper is loaded, never a looping cursor.
  // A restored or reduced-motion pass is already settled.
  wind.set(quiet?0:now*1.72,-14,
   quiet||p.halfAt<q.entry?1:Math.min(1,(now-p.halfAt)/.38),
   quiet||p.openAt<q.entry?1:Math.min(1,(now-p.openAt)/.48));
  const path=side?p.tracks:null;
  if(!path?.length){
   run.set(0,1,0,0);
   return p;
  }
  const start=path[0],end=path[path.length-1];
  const u=(start.x-p.x)*p.ux+(start.z-p.z)*p.uz;
  const stride=(end.x-start.x)*p.ux+(end.z-start.z)*p.uz;
  run.set(u,stride<0?-1:1,Math.abs(stride),Math.abs(stride)-2.35*p.back);
  if(!quiet&&live&&!p.back&&now-turnAt<1.34)
   wind.y=run.z+.55-(now-turnAt)*(run.z+1.59)/1.34;
  return p;
 };
}
