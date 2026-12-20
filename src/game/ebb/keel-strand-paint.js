import {slipMaterial} from './whale-slip-metal.js';
import {strandShader,strandSill} from './keel-strand-bed.js';
import {ebbEstuarySurface} from './depth.js';

export const swatches=['993521','be8130','80934e','4e997b','508db6','7f5c93','a44e40'];
const palette=swatches.map((hex,i)=>{
 const v=hex.match(/../g).map(a=>(parseInt(a,16)/255).toFixed(4));
 return (i?'else ':'')+'if(trial<'+i+'.5) pigment=vec3('+v.join(',')+');';
}).join('\n');

// The sloping strakes run down to the wet slip. Snow drifts across the
// planks from the wreck. Keep the two narrow transitions on the same metre
// scale as the player's foot and clear of the line of the Otter charge.
const bed=`
 {
  vec2 q=world.xz-vec2(274.,99.);
  vec2 plank=vec2(.873*q.x+.488*q.y,.873*q.y-.488*q.x);
  float sap=grit(plank*vec2(.38,1.62)+.19*coarse);
  float scrub=grit(plank*vec2(.61,6.37)+.37*sap);
  float joint=plank.y*.712+.063*plank.x+.012*scrub;
  float bar=sin(floor(joint)*4.92);
  float run=plank.x*.123+.071*bar+bar*.615+.007*sap;
  float seam=1.-smoothstep(.001,.014+fwidth(joint),abs(fract(joint+.5)-.5));
  float butt=1.-smoothstep(.001,.004+fwidth(run),abs(fract(run+.5)-.5));
  vec3 fir=rubbed(c,plank+vec2(.22*bar,.073*sap),true,.867);
  fir*=.766+.071*bar+.312*scrub+.166*sap-.248*max(seam,butt);
  float rake=abs(q.x-.243*q.y+.29+.638*sap);
  fir+=vec3(.046,.024,.009)*(1.-smoothstep(.63,6.72,rake))*(.283+.65*scrub);
  float sky=grit(q*vec2(.355,.52)+.346*coarse);
  float frost=grit(plank*vec2(1.18,2.34)+.211*sky);
  vec2 drift=strandDeposits(world.xz);
  float rime=drift.x+(sky-.5)*2.216+(frost-.5)*.761+.27*(coarse-.5);
  float snow=smoothstep(-.85,.83,rime);
  float lee=smoothstep(2.64,9.44,q.x-.341*q.y+sky*1.26);
  vec3 crust=rubbed(vec3(.42,.526,.587),q+vec2(-.27*frost,.44*sky),false,.82);
  crust*=.606+.25*sky+.19*frost-.031*seam-.13*lee;
  crust*=mix(vec3(.702,.88,1.04),vec3(1.08,1.098,1.082),smoothstep(-.2,4.5,rime));
  float chill=1.-smoothstep(.071,.602,abs(rime-.207-.32*sky));
  c=mix(fir,crust,snow);
  c+=vec3(.072,.119,.139)*chill*smoothstep(.32,.73,frost);
  float tide=drift.y+1.593*(sky-.5)+.74*(scrub-.5);
  float wet=smoothstep(-1.08,.57,tide);
  float oil=smoothstep(.21,.93,scrub+.24*sky);
  float wash=1.-smoothstep(.013,.316,abs(tide-.12-.24*sky));
  float seal=1.-smoothstep(.027,.535,abs(tide-1.62));
  vec3 sand=rubbed(vec3(.145,.161,.154),q*.84+vec2(.61*tide,.033*q.y),false,.887);
  c=mix(c,sand,.78*wet);
  c*=mix(vec3(1.),vec3(.697,.773,.841),wet);
  c+=vec3(.023,.075,.086)*wet*oil+vec3(.068,.116,.111)*wash*oil;
  c+=vec3(.074,.046,.017)*seal*oil;
  // A smooth foot-worn strip runs from the lower mouth to the west
  // landing. Leave clear space where the short route arrow can land.
  float worn=abs(q.x-.746*q.y+8.299+.283*sky);
  float bare=wet*(1.-smoothstep(.27,1.716,worn));
  c=mix(c,vec3(.101,.13,.13)*(.8+.394*sky),bare*.712);
  // A low, continuous ridge of wet bone crosses under the north hollow.
  // The seven cuts share its shadow and taper into the surrounding ice.
  float ridge=q.y+6.4-.152*q.x-.046*q.x*q.x+.573*(sky-.5);
  float curve=1.-smoothstep(.2,3.2,abs(ridge));
  c*=1.-.28*curve-.314*smoothstep(6.,9.43,rime+.18*sky);
  c+=vec3(.123,.112,.088)*(1.-smoothstep(.27,1.42,abs(ridge+1.386)))*sky;
  vec2 axis=vec2(7.,4.)/sqrt(65.);
  float t=dot(q,vec2(-axis.y,axis.x));
  float along=dot(q,axis)-.143*t+.064*t*t;
  float trial=clamp(floor(along*3./sqrt(65.)+3.5),0.,6.);
  float index=trial-3.;
  float reach=6.936-.354*index*index+.372*sin(trial*2.61)+.131*index;
  if(t<0.)reach+=.527-.193*index;
  float end=abs(t)/reach;
  float bend=along-index*sqrt(65.)/3.-.052*t*cos(2.427*trial);
  float raw=grit(vec2(along*6.13,t*1.52)+sky*.23);
  float taper=clamp(1.-end,0.,1.);
  float socket=.11*smoothstep(.64,.966,-t/reach);
  float width=(.672-.043*abs(index))*(.194+.806*sqrt(taper))+socket;
  float score=bend+.052*(scrub-.5)+.12*(sky-.5);
  float buried=.57*sky+.47*frost+.12*raw+.141*sin(.914*t+trial*1.97);
  float fade=(1.-smoothstep(.764,1.092,end))*(1.-smoothstep(1.262,4.711,rime));
  fade*=1.-smoothstep(.347,2.711,tide);
  fade*=smoothstep(.173,.388,buried);
  // Hard worn ivory on the sunward face. A gouge narrows toward the
  // buried tip. The underside stains the sediment, the pigment skips
  // where a plane has taken out a flake or a wash has worn it away.
  float left=score+width+.102*(raw-.47);
  float right=score-width*.88+.133*(frost-.53);
  fade*=1.-.68*bare;
  float contact=1.-smoothstep(.017,.286,abs(right-.076));
  float rim=.09+.19*taper*(.647+.353*sky);
  float notch=smoothstep(.58,.86,raw+.193*sap);
  rim*=1.-.638*notch;
  float mask=smoothstep(-.022,.029,left)*(1.-smoothstep(-.231,.091,right));
  float bevel=1.-smoothstep(rim-.017,rim+.025,left);
  float ridgeLight=1.-smoothstep(.154,1.21,left/max(.21,width));
  vec3 tooth=mix(vec3(.142,.181,.197),vec3(.621,.564,.463),ridgeLight);
  tooth=mix(tooth,vec3(.823,.751,.598),bevel*(.746+.231*sap));
  float planeCut=abs(left-rim-.014);
  tooth*=1.-.216*(1.-smoothstep(.004,.047,planeCut));
  vec3 pigment=vec3(0.);
  ${palette}
  float stripe=abs(score+.031-.078*sin(.872*t-.283));
  float salt=smoothstep(.283,.684,buried-.19*raw+.075*sin(t*4.22+trial));
  float fleck=(1.-smoothstep(.033,.082,stripe))*salt*clamp(.834+.318*end,0.,1.);
  tooth=mix(tooth,pigment,fleck);
  tooth*=.749+.202*frost+.204*scrub;
  vec3 buriedTone=mix(tooth,c,.063+.254*snow+.183*wet);
  c*=1.-.374*fade*contact;
  c=mix(c,buriedTone,fade*mask*(1.-.47*strandFight));

  // Contact shadow for the two exposed fractures.
  float root=min(length(q+vec2(7.,4.)),length(q-vec2(7.,4.)));
  c*=.583+.417*smoothstep(.69,1.596,root+.21*sky);
  float toe=min(q.y+11.28+.035*q.x,q.y+14.92+.816*q.x);
  toe=min(toe,q.y+13.69-.507*q.x);
  float edgeToe=toe+.464*(sky-.5)+.196*(raw-.42);
  c*=1.-.471*(1.-smoothstep(.048,1.255,edgeToe));
  float broken=abs(edgeToe-1.049-.59*sky);
  c+=vec3(.138,.162,.169)*(1.-smoothstep(.027,.31,broken))*snow*sky;
  c=mix(c,vec3(.093,.077,.065),strandFight*(.142+.251*snow));
 }${strandSill}`;

const marks=`
 {
  vec2 q=world.xz-vec2(274.,99.);
  vec2 bone=vec2(q.x-.64*q.y,q.y+.751*q.x);
  float fibre=grit(bone*vec2(2.61,.56)+.21*coarse);
  float gouge=grit(bone*vec2(5.02,.96)+.31*fibre);
  vec2 bank=strandDeposits(world.xz);
  float cap=smoothstep(-1.046,.63,bank.x+.82*fibre+.49*gouge);
  float peat=smoothstep(-1.438,.36,bank.y+.61*fibre);
  vec3 stain=rubbed(c,bone.yx,true,.535);
  stain*=.673+.241*fibre+.283*gouge;
  stain=mix(stain,vec3(.324,.405,.456)*(.637+.46*fibre),cap*(.237+.31*gouge));
  stain*=mix(vec3(1.),vec3(.302,.612,.717),peat);
  // This is a test swatch, not a second set of painted enemy paths.
  vec3 muted=mix(stain,vec3(.099,.071,.057),strandFight*.39+.147);
  c=mix(muted,stain,smoothstep(.05,.11,world.y));
 }`;

const shell=`
 {
  float deep=world.y-slipSea;
  float tide=grit(world.xz*vec2(.67,.39)+.271*coarse);
  float dry=smoothstep(.12,1.19,deep-.24*tide);
  float powder=smoothstep(.51,.857,n.y)*(1.-smoothstep(92.,98.,world.z));
  float seam=1.-smoothstep(.029,.127,abs(deep-.336*tide-.071));
  vec2 plank=vec2(world.x+.341*world.z,world.y*1.456+.31*world.z);
  c=mix(rubbed(c,plank,true,.642),rubbed(c,world.xz,false,.514),powder);
  c*=mix(vec3(.309,.578,.619),vec3(1.),dry);
  c+=vec3(.135,.222,.211)*tide*seam;
 }`;

export function strandPaint(light){
 const fighting={value:0};
 function coat(program){
  const mat=slipMaterial(light,program,{strandFight:fighting,slipSea:{value:ebbEstuarySurface}});
  if(mat.fragmentShader)mat.fragmentShader='uniform float strandFight;\n'+strandShader+mat.fragmentShader;
  return mat;
 }
 return {bed:coat(bed),marks:coat(marks),shell:coat(shell),fighting};
}
