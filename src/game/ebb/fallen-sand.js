import {Vector4} from '../../vendor/three.min.js';
import {finished} from './delta.js';

const {hypot,sin,cos,min,max}=Math;
const smooth=t=>{const u=min(1,max(0,t));return u*u*(3-2*u);};

// The pinhole in the cracked casing is also the first obstacle. Mask its
// projection at the two ballast stones, without consuming a combat ray.
export function lampFoot(o,s){
 if(s.id!==o.id||s.fight||!finished(s,o.id))return;
 const [x,z]=o.props[0],p=s.p;
 const u=p.x-o.x+.246*cos(p.a),v=p.y-o.y+.374+.156*sin(p.a);
 const dx=u-x,dz=v-z,d=hypot(dx,dz);
 let alpha=smooth((15.96-d)/2.415)*smooth((d-.67)/.55);
 if(!alpha)return;
 for(let i=1;i<o.props.length;i++){
  const [a,b,r]=o.props[i],t=max(0,min(1,((a-x)*dx+(b-z)*dz)/(d*d)));
  alpha*=smooth((hypot(x+t*dx-a,z+t*dz-b)-r+.11)/.36);
 }
 return {x:u,z:v,alpha,yaw:Math.atan2(dx,dz),tilt:Math.atan2(.838,d)};
}

// A long wash of dark star sand runs down through the beach. Silt folds
// round the three ballast footprints. Pale mica collects in wet seams,
// with no circle, aiming mark or hot edge under an active attack.
const wash=`
 {
  vec2 q=world.xz-starShore.xy;
  vec2 grain=vec2(.877*q.x+.48*q.y,.877*q.y-.48*q.x);
  float bend=grit(grain*vec2(.126,.197));
  float shift=grit(grain*vec2(.249,.947)+.841*bend);
  float strand=grain.y+1.386*bend+.293*shift+.849*sin(grain.x*.337-.471);
  float line=grit(vec2(grain.x*.444,2.63*strand));
  float speck=grit(vec2(grain.x*1.761,8.139*strand+.469*shift));
  float level=world.y+(.227*shift+.213*bend-.199)*smoothstep(.026,.429,-world.y);
  float low=1.-smoothstep(-.497,.043,level);
  float edgeSand=1.-smoothstep(-1.072,-.281,level);
  float dark=1.-smoothstep(1.463,4.68,abs(strand-.785+.116*grain.x));
  float rust=smoothstep(-8.112,5.646,grain.x+5.*bend-2.52);
  vec3 feldspar=mix(vec3(.218,.185,.196),vec3(.337,.257,.177),rust);
  vec3 iron=mix(vec3(.094,.133,.157),vec3(.186,.165,.164),rust);
  float slick=clamp(dark*.663+.283*low+.222*shift+.295*(bend-.416),0.,1.);
  vec3 sand=mix(feldspar,iron,slick);
  float tooth=.672+.263*bend+.218*shift+.126*line+.186*speck;
  float lip=abs(abs(strand-.754)-3.885+.426*shift+.28*speck);
  sand+=vec3(.13,.104,.068)*(1.-smoothstep(.041,.441,lip))*(.26+.69*line);
  vec2 ripple=vec2(.441*grain.x,strand*4.638+.413*shift);
  float froth=smoothstep(.621,.823,grit(ripple));
  sand+=vec3(.071,.097,.111)*froth*slick;
  sand+=vec3(.141,.137,.095)*smoothstep(.765,.957,speck)*smoothstep(.574,.861,line);
  sand*=tooth*(.917+.126*low*(max(0.,dot(n,light))-.741));
  sand=mix(sand,vec3(.047,.092,.108)*tooth,edgeSand*.73);
  float foam=abs(level+.362-.163*line+.118*speck);
  sand+=vec3(.116,.153,.139)*(1.-smoothstep(.027,.128,foam))*smoothstep(.325,.769,line);
  float salt=abs(world.y+1.021+.087*(speck-.513));
  sand+=vec3(.106,.165,.172)*(1.-smoothstep(.017,.114,salt))*(.245+.639*line);
  float occl=min(length(q-starLens.xy),min(length(q-starWeights.xy),length(q-starWeights.zw)));
  sand*=.392+.608*smoothstep(.537,1.457,occl);
  if(dot(starFord.zw,starFord.zw)>.5){
   float entry=dot(world.xz-starFord.xy,starFord.zw);
   float buried=smoothstep(-.09,1.302,entry+1.147*(shift-.546)+.317*(speck-.49));
   vec3 slate=vec3(.26,.335,.302)*(.66+.42*shift+.191*speck+.213*bend);
   sand=mix(slate*(1.-.48*edgeSand),sand,buried);
  }
  if(starShore.w>.001){
   // A real four-point slit. The longer lower point falls south on
   // both feet, in the same direction at every camera aspect ratio.
   vec2 dv=q-starLens.zw;
   float shimmer=starShore.z;
   float dapple=grit(vec2(q.x*.774,q.y*3.338+shimmer*.29));
   dv.x+=.056*(dapple-.49);
   float dy=dv.y*(dv.y>0.?1.43:2.383);
   vec2 gleam=sqrt(abs(vec2(dv.x*2.392,dy)));
   float aperture=1.-smoothstep(.994,1.148,gleam.x+gleam.y);
   float lit=exp(-3.441*length(dv));
   vec2 slant=starLens.zw-starLens.xy;
   float along=clamp(dot(q-starLens.xy,slant)/max(.01,dot(slant,slant)),0.,1.);
   float off=length(q-starLens.xy-along*slant);
   float caustic=exp(-off*(5.41-3.133*along))*smoothstep(.424,.875,dapple)*along;
   float wink=.927+.073*cos(shimmer*1.78);
   sand+=starShore.w*wink*vec3(.936,.698,.353)*(.893*aperture+.322*lit+.186*caustic);
  }
  c=mix(sand,c,.079*edgeSand)*(.539+.461*h)+vec3(.199,.082,.024)*warm;
 }
`;

export function sandMaterial(o,light){
 const mat=light.material(),[lamp,west,east]=o.props;
 const info=new Vector4(o.x,o.y,0,0),lens=new Vector4(lamp[0],lamp[1],0,0);
 Object.assign(mat.uniforms,{printGain:{value:0},starShore:{value:info},starLens:{value:lens},starFord:{value:new Vector4(0,0,0,0)},
  starWeights:{value:new Vector4(west[0],west[1],east[0],east[1])}});
 const mark='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(mark))mat.fragmentShader=
  'uniform vec4 starShore,starLens,starWeights,starFord;\n'+mat.fragmentShader.replace(mark,wash+mark);
 return mat;
}
