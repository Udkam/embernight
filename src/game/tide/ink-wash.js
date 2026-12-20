import {Vector4} from '../../vendor/three.min.js';
import {pigments} from '../shore-pigment.js';
import {teaPigment} from '../ebb/tea-atlas.js';
import {rootInk,loadRoots} from '../ebb/root-ink.js';
import {reflectedSpill} from './ink-wash-read.js';
import {windowMoon} from './ink-window.js';

// Two separate corners of the shared willow study. The open shallows
// carry a cool branching reflection, the higher saddle only a faint,
// broken imprint in the older ink stain.
export function washRoots(m){
 loadRoots();
 Object.assign(m.uniforms,rootInk);
 if(m.fragmentShader)m.fragmentShader=`
  uniform sampler2D reedRoots;
  uniform float rootsReady;
  vec3 willowWash(vec3 bed,vec2 q,float depth,float noise){
   if(depth<.004||rootsReady<.5)return bed;
   vec2 fold=q+vec2(.35*(noise-.5),.171*sin(q.x*1.49)+.231*(noise-.54));
   vec2 a=clamp(vec2(.163,.842)+vec2(.0233*fold.x,-.034*fold.y),vec2(.018,.648),vec2(.431,.983));
   vec2 b=clamp(vec2(.81,.171)+vec2(-.029*fold.x,.043*fold.y),vec2(.612,.019),vec2(.981,.418));
   vec3 stain=mix(texture2D(reedRoots,a).rgb,texture2D(reedRoots,b).rgb,
     smoothstep(-2.097,2.471,fold.x-.47*fold.y+1.264*(noise-.57)));
   float thread=dot(stain,vec3(.318,.57,.112));
   vec3 pigment=bed*(.564+1.857*min(thread,.479));
   pigment+=vec3(.55,.479,.342)*max(0.,thread-.191)+stain*vec3(.071,.127,.134);
   return mix(bed,pigment,clamp(depth,0.,1.));
  }
 `+m.fragmentShader;
}

// One world-space flood mark across the original moon well bed, the
// exposed root saddle and the broken inkstone. A high patch can carry
// dry sediment, never the moving reflection below the waterline.
export function washGround(m){
 pigments(m);
 teaPigment(m);
 washRoots(m);
 Object.assign(m.uniforms,{printGain:{value:0},atelier:{value:0}});
}
export const overflow=`
 {
  vec2 q=world.xz;
  vec2 uv=vec2(q.x*.885-q.y*.466,q.y*.885+q.x*.466);
  float fleck=grit(.419*uv+.11*scuff);
  float edgeNoise=grit(uv*vec2(.833,2.175)+.513*fleck);
  float fibre=grit(uv*vec2(1.11,2.87)+.637*fleck+edgeNoise*.533);
  float dust=grit(uv*vec2(2.366,5.187)+.679*edgeNoise+.279*fibre);
  vec2 field=uv+vec2(.286*fleck,.143*edgeNoise);
  vec3 tea=bedPigment(field,false,vec3(.402,.297,.187)+.126*(scuff-.5));
  float crest=smoothstep(.077,1.18,world.y+.136*fleck);
  float dark=1.-smoothstep(-65.3,-55.1,q.x-.21*q.y+5.12+.82*fleck);
  float bend=(q.x+54.27)*.124;
  float stream=24.81+.63*sin((q.x+39.75)*.44)-2.98*exp(-bend*bend)+1.41*smoothstep(-4.,8.,-q.x-63.);
  float reach=q.y-stream+.632*(fleck-.51)+.218*(edgeNoise-.5);
  float incision=abs(reach)+.93*crest;
  float silt=smoothstep(.51,.774,edgeNoise+.33*fibre-.148);
  float dryMark=1.-smoothstep(.09,1.55,abs(reach+.41*edgeNoise)+.234*silt);
  float flood=1.-smoothstep(.22,2.28,incision-.33*fleck+.29*edgeNoise);
  float seep=1.-smoothstep(.025,1.134,incision+.14*fibre);
  float pool=1.-smoothstep(.655,1.016,length((q-vec2(-73.14,26.62))*vec2(.071,.092))
    +.317*(fleck-.52)+.183*(edgeNoise-.54));
  float stone=max(dark*.64,pool);
  vec3 mud=mix(vec3(.169,.141,.103),tea*vec3(.828,.782,.687),.591);
  float green=smoothstep(.43,.749,fleck+edgeNoise*.267-.107)*(1.-.81*dryMark);
  mud=mix(mud,vec3(.115,.173,.118),.629*green);
  mud+=vec3(.095,.084,.043)*dryMark*(.29+.773*edgeNoise);
  mud+=vec3(.082,.066,.039)*crest;
  vec3 shale=rubbed(vec3(.146,.186,.175),field,false,.867);
  shale*=.816+.212*fleck+.163*edgeNoise+.026*fibre;
  vec3 shoal=mix(mud,shale,stone);
  float wet=max(flood,pool*.622);
  float tide=max(seep,pool);
  shoal=mix(shoal,vec3(.078,.149,.149),wet*(.362+.19*edgeNoise));
  shoal=mix(shoal,vec3(.041,.106,.118),tide*(.54+.204*edgeNoise));
  shoal+=vec3(.151,.161,.093)*silt*dryMark*(.14+.51*crest);
  shoal+=vec3(.038,.079,.073)*smoothstep(.58,.778,fibre)*seep*edgeNoise;
  // A dark channel and a broken ridge of misplaced, pale silt. These
  // fine dry flecks die out before the wet centre of either fight.
  vec2 soil=q-vec2(-49.48,18.636);
  float foot=1.-smoothstep(.369,1.186,length(soil*vec2(.101,.109)));
  vec2 rootbed=vec2(soil.x-.27*soil.y,soil.y+.161*soil.x);
  shoal=willowWash(shoal,rootbed,.628*foot,edgeNoise);
  float shell=smoothstep(.671,.928,dust+.194*(fibre-.5)+.16*(fleck-.45));
  float slip=1.-smoothstep(.17,.89,abs(incision-1.483+.671*(fleck-.472)));
  float wash=(1.-smoothstep(.68,1.307,incision+.38*(dust-.514)));
  shoal*=1.-.257*wash*foot;
  shoal+=vec3(.059,.048,.029)*shell*foot*slip;
  shoal+=vec3(.043,.034,.021)*shell*foot*(1.-.8*seep)*(.163+.697*silt);
  shoal*=1.+.216*foot*(dust-.472)+.094*foot*(fibre-.5);
  float diagonal=soil.y+.578*soil.x+1.28*(fleck-.49)+.487*(edgeNoise-.54);
  float shaft=1.-smoothstep(1.37,5.82,abs(diagonal+.428));
  float upper=1.-smoothstep(-6.47,1.38,diagonal);
  float low=smoothstep(2.46,8.72,diagonal);
  shoal*=1.+foot*(.151*shaft-.238*upper-.156*low);
  shoal+=vec3(.037,.027,.009)*foot*shaft*(1.-.83*seep);
  float roots=length((q-vec2(-42.39,16.12))*vec2(.139,.194));
  shoal*=.61+.39*smoothstep(.23,.791,roots+.393*(edgeNoise-.473));
  vec2 reachBank=q-vec2(-61.367,20.661);
  float stain=1.-smoothstep(.453,1.063,length(reachBank*vec2(.126,.202))+.183*(edgeNoise-.5));
  shoal=willowWash(shoal,reachBank,stain*(.46+.491*wet)*(1.-.574*crest),fleck);
  shoal*=.859+.192*scuff+.233*(fleck-.381)+.106*fibre;
  shoal*=.556+.444*h;
  shoal*=.817+.183*max(0.,n.y);
  shoal+=vec3(.391,.215,.092)*warm+vec3(.043,.151,.176)*cold;
  c=mix(c,shoal,1.-smoothstep(-46.59,-39.8,q.x));
 }
`;

// Inside the basin the reflection is drawn on the exposed stone. Both
// encounters quiet the detail behind projectiles. A second silhouette
// has no weight, so only the real stag displaces the shallow ink.
const pool=`
 {
  vec2 gp=world.xz;
  bool sill=world.y<-.061&&world.y>-.39&&gp.y<14.733&&gp.x> -83.072&&gp.x< -68.22;
  if(n.y>.49&&(world.y>-.102||sill)){
   ${overflow}
   float speed=inkPhase.x;
   float live=inkPhase.y;
   vec2 centre=gp-vec2(-73.1,26.2);
   float fill=1.-smoothstep(.51,1.033,length(centre*vec2(.079,.096))+.172*(coarse-.41));
   vec2 eddy=gp*.594+vec2(.092*speed,.342*sin(gp.x*.687)+.081*speed);
   float cloud=grit(eddy+coarse*.217);
   float bleed=grit(eddy*vec2(.91,1.417)+.972*cloud);
   float swash=sin(2.03*gp.y+.63*gp.x+3.874*bleed+.651*speed);
   float wisp=grit(eddy*vec2(2.15,4.831)+1.324*bleed+.29*swash);
   float broken=smoothstep(.643,.831,wisp+.146*swash);
   float glaze=fill*(1.-.59*live);
   // The last cedar cleft empties into the east lip. The spreading
   // threads dissipate before the invitation, without a closed ripple.
   if(inkSpring>.5&&gp.x>-72.4&&gp.y<25.1){
    vec2 trickle=gp-vec2(-63.134,17.071);
    float run=-.624*trickle.x+.781*trickle.y;
    float across=.781*trickle.x+.624*trickle.y-.215*sin(run*1.13)+.26*(bleed-.467);
    float along=max(0.,run);
    float width=.307+.179*along;
    float fade=(1.-smoothstep(3.16,8.381,run))*smoothstep(-.317,.079,run)*(1.-.684*live);
    float fan=(1.-smoothstep(.084,width,abs(across)))*fade;
    float fork=grit(vec2(3.284*across+.526*bleed,1.157*run-speed*1.71));
    float hiss=grit(vec2(across*3.4,run*4.793+1.693*fork-speed*2.711));
    c=mix(c,vec3(.036,.118,.123),.64*fan);
    c+=vec3(.167,.217,.179)*fan*smoothstep(.483,.81,fork*.584+.611*hiss);
   }
   vec2 offset=(gp-vec2(${windowMoon.x},24.46))*vec2(.238,.201);
   float flicker=grit(vec2(.482*gp.x,6.174*gp.y+.852*swash-speed*.41));
   offset+=vec2(.038*swash+.118*(bleed-.54)+.264*(flicker-.51),.084*(wisp-.5));
   float mirror=1.-smoothstep(.948,1.056,length(offset));
   float halfLight=smoothstep(.918,1.044,length(offset-vec2(.216,-.147)));
   float split=mix(.217+.471*halfLight,1.,inkPhase.w);
   float glint=glaze*mirror*split*(.421+.49*bleed+.108*swash);
   vec3 colour=mix(vec3(.16,.373,.325),vec3(.474,.296,.138),.51*inkPhase.z+.396*inkPhase.w);
   c+=colour*glint*(.671+.229*inkPhase.w)*(.316+.771*smoothstep(.24,.759,flicker+.16*swash));
   c+=vec3(.091,.129,.128)*broken*glaze*(.39+.383*bleed);
   vec2 drift=gp-inkWake.xy;
   float wake=length(drift+inkWake.zw*.31)-.763+.14*bleed+.048*swash;
   float bow=smoothstep(-.627,.225,dot(drift,inkWake.zw))*length(inkWake.zw);
   c+=vec3(.193,.291,.238)*glaze*bow*(1.-smoothstep(.043,.164,abs(wake)));
   // Water gathers in the two clefts. Their positions come from the
   // same centres as the physical slabs above them.
   float stone=min(length(gp-inkSlabs.xy),length(gp-inkSlabs.zw));
   c*=.473+.527*smoothstep(.713,2.473,stone+.332*bleed);
   vec2 inlet=gp-vec2(-81.26,19.834);
   float shade=1.-smoothstep(.41,1.137,length(inlet*vec2(.143,.227))+.27*(bleed-.51));
   c=willowWash(c,inlet.yx+vec2(0.,swash*.124),shade*(1.-.739*live),bleed);
   // A near, broken window reflection in flowing water, continuing
   // into the basin as a few narrow gold flecks before the deep wash.
   if(gp.y<20.217&&gp.x< -70.4){
    vec2 glass=gp-vec2(${windowMoon.x},13.573);
    float thread=grit(vec2(gp.x*.836,gp.y*8.432+bleed*.98-.472*speed));
    float path=abs(glass.x+.566*(thread-.5)+.226*swash);
    float track=(1.-smoothstep(.31,1.938,path+.36*bleed))*smoothstep(10.584,12.441,gp.y);
    float wave=smoothstep(.288,.862,thread+.132*swash);
    float lengthwise=1.-smoothstep(13.262,19.932,gp.y+.281*wisp);
    float rim=1.-smoothstep(.12,.473,abs(path-1.527-.157*swash));
    float brokenLight=lengthwise*(track*(.196+.827*wave)+rim*.417*wave);
    if(sill)c=vec3(.041,.119,.127)*(.608+.739*cloud+.471*bleed);
    c+=vec3(.787,.426,.126)*brokenLight*(sill?.92:.487-.365*live);
    c+=vec3(.26,.203,.092)*track*lengthwise*smoothstep(.63,.857,thread);
   }
   if(inkHart.z>.5){
    vec2 local=gp-inkHart.xy;
    float run=length(local*vec2(1.,1.286));
    float wave=abs(run-1.107-.227*sin(speed*6.14)-.18*bleed);
    float rim=1.-smoothstep(.013,.141,wave);
    c+=vec3(.236,.176,.082)*rim*(.28+.46*bleed)*smoothstep(-.284,.391,local.y);
   }
   if(inkSpill.z>.01){
    float stain=length(gp-inkSpill.xy)/inkSpill.z;
    float spread=1.-smoothstep(.14,1.,stain+.12*bleed);
    c*=1.-spread*.43*(1.-inkSpill.w);
   }
  }else{
   float rock=grit(vec2(gp.x+gp.y*.63,world.y*3.75+.429*gp.x));
   float mark=world.y+.108*rock+.051*scuff;
   c=mix(vec3(.027,.057,.065),vec3(.176,.183,.126),smoothstep(-2.31,.56,mark));
   c*=.422+.326*rock+.337*scuff;
  }
 }
`;
const slab=`
 {
  vec2 b=world.xz;
  vec2 slant=vec2(.691*b.x+.723*b.y,.723*b.x-.691*b.y);
  float slab=grit(vec2(slant.x*.849,slant.y*1.451+world.y*.694));
  float depth=world.y+.083*slab+.057*scuff;
  vec3 stoneDye=rubbed(base,slant+vec2(.214*slab,1.45*world.y),false,.84);
  float damp=1.-smoothstep(.019,.363,depth);
  vec3 key=vec3(.944,1.026,1.012)*(.381+.333*k+.346*h);
  c=stoneDye*key*(.79+.264*slab+.243*scuff);
  float mica=smoothstep(.571,.854,slab+.162*scuff)*smoothstep(.076,.671,n.y);
  c+=vec3(.077,.078,.049)*mica;
  c+=vec3(.064,.101,.086)*smoothstep(.21,.871,u)*(.246+.667*scuff);
  c=mix(c,c*vec3(.417,.614,.656),damp);
  c+=vec3(.062,.103,.088)*damp*smoothstep(.586,.727,slab);
  c+=vec3(.077,.056,.027)*(1.-smoothstep(.011,.054,abs(depth-.342)))*scuff;
  if(b.y>25.49&&world.y<.172){
   // The inkstone continues beneath its two feet. Deep cuts absorb
   // the warm flecks first. Keep the river line lower than the runnel.
   float layer=grit(vec2(slant.x+slab*.337,2.714*world.y-.298*b.x+.419*slab));
   float chip=grit(vec2(4.632*slant.x+.91*layer,1.823*slant.y+world.y*1.51));
   float band=smoothstep(.412,.837,layer+.306*chip-.136);
   float submerge=1.-smoothstep(-4.257,-.926,world.y+.39*layer);
   vec3 peat=mix(vec3(.069,.118,.109),vec3(.162,.171,.128),band);
   peat*=.612+.337*slab+.186*chip+.176*max(0.,n.y);
   peat=mix(peat,vec3(.022,.058,.069),submerge);
   peat+=vec3(.094,.135,.118)*(1.-smoothstep(.016,.183,abs(world.y+4.246-.125*layer)))*chip;
   c=mix(c,peat,(.497+.259*submerge+.137*(1.-layer))*smoothstep(25.49,30.37,b.y));
  }
  if(b.y<13.217&&b.x< -69.813){
   float wash=world.y+.091*scuff+.108*grit(vec2(b.x*1.328,world.y*4.947));
   float wet=1.-smoothstep(.198,.393,wash);
   c=mix(c,c*vec3(.563,.79,.832)+vec3(.012,.027,.026),wet);
   c+=vec3(.156,.123,.068)*(1.-smoothstep(.022,.113,abs(wash-.329)))*slab;
   c+=vec3(.161,.091,.042)*(1.-smoothstep(-.23,.804,world.y))*
    (1.-smoothstep(.12,2.131,abs(b.x-(${windowMoon.x})+.361*scuff)));
  }
  c+=vec3(.218,.131,.055)*warm+vec3(.024,.121,.136)*cold;
 }
`;
export function basinPaint(light,[a,b]){
 const water=light.material(),rock=light.material(),key='if(wick.w>.001)';
 washGround(water);
 pigments(rock);
 Object.assign(rock.uniforms,{printGain:{value:0},atelier:{value:0}});
 const inkPhase={value:new Vector4()},inkHart={value:new Vector4()},inkSpill={value:new Vector4()},inkWake={value:new Vector4()};
 const inkSpring={value:0};
 Object.assign(water.uniforms,{inkPhase,inkHart,inkSpill,inkWake,inkSpring,inkSlabs:{value:new Vector4(a.x,a.y,b.x,b.y)}});
 if(water.fragmentShader?.includes(key))water.fragmentShader='uniform float inkSpring;uniform vec4 inkPhase,inkHart,inkSpill,inkSlabs,inkWake;\n'+water.fragmentShader.replace(key,pool+key);
 if(rock.fragmentShader?.includes(key))rock.fragmentShader=rock.fragmentShader.replace(key,slab+key);
 return {water,rock,update(s,reduced){
  const active=s.id==='Ink'&&!!s.fight;
  const hart=active&&s.fight.key==='hart'&&s.enemies.find(e=>e.model==='Hart'&&e.hp);
  const spill=reflectedSpill(hart);
  const run=reduced||active?0:Math.min(1,s.p.drift||0);
  inkSpring.value=+(s.p.groveRoot===true);
  inkWake.value.set(s.p.x,s.p.y,Math.cos(s.p.a)*run,Math.sin(s.p.a)*run);
  inkPhase.value.set(reduced?0:s.played||0,+active,+(s.tide.ledger.paper==='won'),+(s.tide.ledger.hart==='won'));
  inkHart.value.set(hart?.x??0,hart?.y??0,+!!hart?.image,0);
  inkSpill.value.set(spill?.x??0,spill?.y??0,spill?.r??0,spill?spill.t/spill.life:0);
 }};
}
