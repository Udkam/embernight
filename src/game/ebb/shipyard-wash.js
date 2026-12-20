import {pigments} from '../shore-pigment.js';
import {ebbEstuarySurface} from './depth.js';

// The yard lives inside the same old tidal plane as the lock. The draft
// pool, fed by the wet slip, is *shallow*: one can still wade across it.
const body=`
 float level=world.y-(${ebbEstuarySurface});
 float broken=grit(world.xz*vec2(1.72,2.89)+coarse*.27);
 vec3 lampTint=vec3(.88,.932,.973)+warm*vec3(.446,.204,.079)+cold*vec3(.053,.158,.182);
 float cloudy=.442+.218*max(k,u)+.296*h;
 float stainNoise=grit(world.xz*.29+coarse*.253);
`;
const masonry=`
 bool timber=base.r>base.b*1.19;
 vec2 edgeUV=abs(n.y)>.71?world.xz:vec2(world.x-.86*world.z,world.y*.77);
 vec3 p1=rubbed(base,edgeUV,timber,timber?.816:.72);
 float mark=level+.161*broken+.389*stainNoise;
 float salt=smoothstep(.19,.88,mark);
 p1*=mix(vec3(.21,.49,.55),vec3(1.),salt);
 p1+=vec3(.08,.072,.052)*(1.-smoothstep(.017,.124,abs(mark-.62)));
 float peel=.78+.231*coarse+.122*broken;
 c=p1*lampTint*(cloudy*peel)+vec3(.036,.051,.066)*rim;
 c+=.146*glint+vec3(.619,.371,.14)*glow;
`;
const trial=`
 vec2 p0=world.xz-vec2(274.,141.);
 vec2 edge0=abs(p0);
 float side0=max(edge0.x,edge0.y)-4.46;
 vec2 axis=edge0.x>edge0.y?p0.yx:p0.xy;
 float damp=1.-smoothstep(.24,2.42,side0+.88*(stainNoise-.5));
 vec2 rough=p0+vec2(.033,.058)*(coarse-.48)+.06*sin(p0.yx*.66);
 float block=floor(rough.y/1.241);
 vec2 course=vec2(rough.x/(1.842+.875*hash(vec2(.3,block)))+.368*block,rough.y/1.241);
 vec2 joint=(.5-abs(fract(course)-.5))*vec2(2.3,1.241);
 float mortar=min(joint.x,joint.y);
 float grit1=hash(floor(course)),sand=.49*stainNoise+.231*broken+.28*grit1;
 vec3 pigment=mix(vec3(.144,.163,.145),vec3(.456,.392,.298),sand);
 pigment=mix(pigment,vec3(.06,.181,.169),damp*.61);
 pigment=rubbed(pigment,p0*.871,false,.966);
 pigment*=.423+.366*smoothstep(.014,.046,mortar)+.211*smoothstep(.018,.159,mortar);
 pigment+=vec3(.047,.041,.031)*(1.-smoothstep(.011,.033,abs(mortar-.063)))*grit1;
 float contact=length((abs(axis)-vec2(0.,6.128))*vec2(1.05,1.18));
 float seams=length(abs(p0*.0787));
 float occlusion=(.53+.47*smoothstep(.051,.57,side0))*(.4+.6*smoothstep(.64,1.47,contact));
 float shade=1.-.44*smoothstep(.59,.861,seams+.091*(stainNoise-.5));
 shade-=.13*smoothstep(.381,.67,seams)*smoothstep(-1.,1.,-p0.y);
 float glowLine=p0.y+.419*p0.x+.261*stainNoise;
 float incise=1.-smoothstep(.53,3.4,abs(glowLine+1.16));
 float corner=1.-smoothstep(.48,4.47,length((p0-vec2(6.1,6.46))*vec2(1.,.77)));
 float wetCut=smoothstep(.113,.782,sand)*damp;
 vec3 reflect=vec3(.037,.105,.121)*wetCut*smoothstep(.384,.88,broken);
 c=(pigment*lampTint*(cloudy+.11)+reflect)*shade*occlusion;
 c+=(.077+.092*wetCut)*incise*vec3(1.,.726,.384)*occlusion;
 c+=vec3(.107,.061,.016)*corner*occlusion;
`;

// Caulk and oil run towards the tide. The three patches of light belong
// to the shop openings above them. Only the broad middle casement reaches
// the working hatch. Keep the return to the reed yard cool.
const quay=`
 vec2 p0=world.xz-vec2(302.,170.);
 vec2 d0=vec2(.93937,.342898);
 vec2 grain=vec2(dot(p0,d0),dot(p0,vec2(-d0.y,d0.x)));
 vec2 worm=grain+vec2(.057,.026)*(broken-.5)+.027*stainNoise;
 float course=floor(worm.y/.491);
 float stop0=worm.x+3.821*hash(vec2(7.804,course));
 vec2 yard=vec2(stop0/5.937,worm.y/.491);
 float lay=hash(floor(yard));
 vec2 fibre=(.5-abs(fract(yard)-.5))*vec2(5.937,.491);
 float tight=min(fibre.x,fibre.y);
 float grain0=grit(grain*vec2(.218,6.753)+vec2(.19,.064)*broken);
 float grain1=grit(grain*vec2(.581,19.34)+vec2(.76,.223)*coarse);
 float tint=.224*lay+.176*stainNoise+.231*grain0+.206*grain1+.167*coarse;
 vec3 wood=mix(vec3(.066,.04,.027),vec3(.351,.186,.103),tint);
 float rim0=length(p0)+.826*(stainNoise-.5);
 float salt=smoothstep(6.476,10.274,rim0)*smoothstep(-5.421,3.957,p0.y);
 float damp=smoothstep(.283,.656,tint+.099*stainNoise)*salt;
 wood=rubbed(wood,grain,true,.911);
 wood=mix(wood,vec3(.051,.092,.088)*(.698+.662*grain0),.829*salt);
 wood*=.571+.321*smoothstep(.003,.031,tight)+.108*smoothstep(.036,.116,tight);
 wood+=vec3(.048,.024,.011)*lay*(1.-smoothstep(.004,.029,abs(tight-.041)));
 vec3 windowLight=vec3(0.);
 for(int i=0;i<3;i++){
  vec2 base1=i==0?vec2(-.57,-11.734):i==1?vec2(4.543,-10.99):vec2(9.131,-8.487);
  vec2 normal0=i==0?vec2(.084,.996):i==1?vec2(-.221,.975):vec2(-.721,.693);
  vec2 off=p0-base1;
  float along=dot(off,normal0);
  float across=dot(off,vec2(normal0.y,-normal0.x))+.071*(broken-.499);
  float span=i==1?13.462:i==0?7.437:8.077;
  float drift=along/span;
  float spread=(i==2?2.39:2.034)+.747*drift;
  float bloom=(1.-smoothstep(.06,1.074,drift+.138*across*across/(spread*spread)))*smoothstep(-1.957,.419,along);
  float clear=1.-smoothstep(.017,.498,abs(across/spread)-.791);
  float grille=abs(across+(i==1?.223:-1.04));
  float grill=1.-.511*(1.-smoothstep(.021,.183+.434*clamp(drift,.0,1.),grille));
  float heat=i==1?1.446*atHome.y:(i==0?.89*atHome.x:1.209*atHome.z);
  windowLight+=heat*bloom*clear*grill*vec3(.311,.126,.025)*(.911+.032*sin(3.17*quayHour+float(i)*2.46));
 }
 vec2 hatch=p0-vec2(3.19,-4.09);
 float nearDrum=length(hatch*vec2(.691,1.19));
 float occlusion=.53+.47*smoothstep(.357,1.034,nearDrum);
 float line1=abs(hatch.x-.489*hatch.y);
 float ribbon=smoothstep(.248,1.823,hatch.y)*(1.-smoothstep(4.16,8.56,hatch.y))*(1.-smoothstep(.297,1.82,line1));
 float halo=(1.-smoothstep(.416,2.195,nearDrum))*(1.-launched*.58);
 windowLight+=vec3(.261,.153,.044)*(halo+.743*launched*ribbon);
 float shaded=.742+.252*(1.-smoothstep(6.419,9.124,rim0));
 float corner=(1.-smoothstep(1.254,5.335,length((p0+vec2(6.064,5.586))*vec2(.721,.893))));
 vec3 backwash=vec3(.047,.086,.104)*(.796+.69*grain1)*damp;
 float sheen=.132*grain1+.257*grain0+.612*tint;
 c=(wood*lampTint*(.818+.287*h)*shaded+windowLight*(1.56*sheen)+backwash+corner*vec3(.079,.046,.016))*occlusion;
`;

// Refraction is driven by the copper float and the damaged seam. The
// submerged drain never suggests a solid fifth rib on the playable path.
const basin=`
 vec2 q=world.xz-vec2(274.,141.);
 float t=poolData.x;
 vec2 toCase=q-poolData.yz;
 vec2 toLeak=q-vec2(1.008,-1.008);
 float leak=poolData.w;
 float depth=4.42-max(abs(q.x),abs(q.y));
 float surface=grit(vec2(q.x*.81,q.y*4.1)+vec2(.14*t,.489*t)+.671*coarse);
 float undulate=grit(vec2(q.x*.25-.146*t,q.y*1.64)+.537*surface);
 float rise=abs(q.y+.387*q.x+.197*undulate);
 float mirrored=(1.-smoothstep(.31,1.24,rise))*.31+(1.-smoothstep(1.07,1.821,rise))*.146;
 vec3 water=mix(vec3(.021,.069,.077),vec3(.068,.227,.198),.47*undulate+.361*surface+.144*broken);
 water+=vec3(.061,.104,.092)*mirrored;
 water=mix(water,vec3(.015,.037,.038),.617*(1.-smoothstep(.082,.84,depth)));
 vec2 warp=q+.052*vec2(undulate-.431,surface-.414);
 vec2 cell0=abs(fract(warp/2.016)-.5);
 float groove=min(.5-cell0.x,.5-cell0.y);
 float buttress=1.-smoothstep(.01,.071,groove);
 water*=1.-.248*buttress;
 vec2 fromRib=abs(warp-vec2(3.024,-1.008));
 float low=min(length(warp+vec2(1.008,3.024)),min(length(fromRib),length(warp+vec2(3.024,-1.008))));
 float shut=max(abs(toCase.x),abs(toCase.y));
 water*=.27+.73*smoothstep(.495,1.176,min(low,shut));
 float back=abs(length(toCase)+.063*surface-.839);
 float bow=(1.-smoothstep(.08,.36,back))*smoothstep(.37,.81,surface);
 float r=length(toLeak);
 float fluke=abs(fract(1.73*r-1.22*t+.133*broken+.039*base.r)-.5);
 float spray=(1.-smoothstep(.017,.084,fluke))*(1.-smoothstep(.69,1.81,r))*smoothstep(.225,.85,undulate);
 float bubble=(1.-smoothstep(.57,.942,r))*.49*smoothstep(.311,.867,surface);
 float glimmer=smoothstep(.612,.914,surface+.071*stainNoise);
 vec3 spec=vec3(.061,.152,.163)*glimmer+vec3(.428,.254,.085)*mirrored*glimmer;
 c=(water+spec+vec3(.287,.437,.386)*(bow*.561+leak*(spray*.937+bubble)))*(.84+.16*h);
`;
export function yardFinish(light,part='hull'){
 const m=light.material();
 m.uniforms.printGain={value:0};
 if(part==='pool')m.uniforms.poolData={value:[0,-3.024,3.024,1]};
 if(part==='quay'){
  m.uniforms.quayHour={value:0};
  m.uniforms.atHome={value:[0,0,0]};
  m.uniforms.launched={value:0};
 }
 const mark='if(wick.w>.001)';
 if(!m.fragmentShader?.includes(mark))return m;
 pigments(m);
 if(part==='pool')m.fragmentShader='uniform vec4 poolData;\n'+m.fragmentShader;
 if(part==='quay')m.fragmentShader='uniform float quayHour,launched; uniform vec3 atHome;\n'+m.fragmentShader;
 const paint=part==='pool'?basin:part==='trial'?trial:part==='quay'?quay:masonry;
 m.fragmentShader=m.fragmentShader.replace(mark,'{'+body+paint+'}'+mark);
 return m;
}
