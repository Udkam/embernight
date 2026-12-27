import {Vector4} from '../../vendor/three.min.js';
import {scrollWick} from './spring-scroll-bridge.js';

// The woodcut in the normal gallery is already the right painting. Use
// only its landscape washes. The boat, its passenger and the vermilion
// marks belong to the narrative or the attack, never to the floor.
const fibre=`
 vec2 q=world.xz-scrollPage.xy;
 float unroll=scrollPage.z;
 float turn=scrollPage.w;
 float fight=scrollTide.y;
 ${scrollWick}
 // The couching screen leaves small bundles of fibres. Anchor them to
 // the sheet, dropping the finest strand before the atlas undersamples it.
 float grainZ=q.y+.041*q.x+.156*soak+.031*run;
 float detail=(1.-smoothstep(.018,.054,fwidth(grainZ)))*step(-.5,scrollFold.w);
 float warp=grit(vec2(1.34*q.x,23.1*grainZ)+.217*coarse);
 float tooth=.39*(run-.5)+.22*(coarse-.5)+.39*detail*(warp-.5);
 float away=smoothstep(1.,8.1,-q.y+1.813*soak);
 float ends=smoothstep(5.1,18.87,abs(q.x)+1.79*soak);
 float pulp=.807+.089*soak+.115*tooth+.026*(fine-.5);
 vec3 paper=mix(vec3(.432,.412,.357),vec3(.601,.594,.541),soak+.217*tooth)*pulp;
 // The black press stone ends at (-4,13.47). Let its damp impression
 // wick up the sheet, with two thin drying edges under the stalks.
 float reach=q.x+4.13-.192*(13.51-q.y);
 float spread=abs(reach+.821*soak-.466)+.193*run;
 float foot=q.y-11.63+.47*spread+1.62*torn+.737*ash;
 float lip=q.y-12.52+1.187*soak+.507*torn;
 float press=max(lip,foot-1.917-.553*spread);
 float soot=1.-smoothstep(-1.71,1.58,q.y+4.76*torn+1.01*ash-15.72+35.81*unroll);
 float spill=1.-soot;
 // A low ink bank along each margin. The narrow valley stays pale, even
 // at the height of the second impression.
 float spurs=2.4*exp(-.374*abs(q.x+11.1))+1.91*exp(-.492*abs(q.x-12.74));
 float high=q.y+12.92-spurs-.96*sin(.28*q.x+.51)-1.76*soak-.33*run;
 float soft=1.-smoothstep(-1.21,1.57,high+.26*tooth);
 float deep=1.-smoothstep(-.28,.016,high+torn);
 float drift=grit(q*vec2(.511,1.601)+.58*soak);
 float wash=clamp(.61*soft+.24*deep+.32*ends*drift+.14*away+.05*tooth,0.,1.);
 vec3 laid=mix(paper,vec3(.045,.169,.198),wash*(.94-.214*fight)*spill);
 // The painter's second page opens right through the old wash. Sampling
 // stays local to this room, so a neighbouring atlas can never print here.
 float trail=smoothstep(-1.1,1.61,45.*turn-q.x-22.+1.84*torn);
 if(SCROLL_PRINT){
  vec2 at=vec2(.5)+q*vec2(.0241,-.0288)+.0021*vec2(soak,run);
  vec3 scene=texture2D(panelArt,clamp(at,vec2(.004),vec2(.996))).rgb;
  float old=dot(scene,vec3(.266,.602,.132));
  float cinnabar=smoothstep(.053,.34,scene.r-scene.g);
  float chalk=smoothstep(.12,.91,old+.106*tooth);
  float side=smoothstep(.52,1.2,length(q/vec2(16.3,12.7)));
  vec3 green=mix(vec3(.061,.149,.161),paper,chalk);
  vec3 print=mix(green,mix(vec3(.098,.279,.341),paper,chalk),trail*.84);
  float lap=(.367+.526*away+.409*side)*(1.-cinnabar)*spill;
  lap*=mix(1.,.231+.483*away+.122*ends,fight);
  laid=mix(laid,print,clamp(lap,0.,.913)*(1.-.86*soft));
 }
 // This reserved diagonal is the keel's actual travel in paper-director.
 // Its dry trace takes on water only if the crossing was made.
 vec2 way=vec2(dot(q,vec2(.67214,.74042)),dot(q,vec2(-.74042,.67214))-1.174);
 float eddy=abs(way.y+.45*torn+.12*sin(.8*way.x));
 float boat=scrollTide.z;
 float prow=smoothstep(.01,.51,scrollFold.z)*(1.-smoothstep(-.5,1.2,way.x+2.48-10.09*scrollFold.z));
 float flow=max(prow,boat)*smoothstep(-6.93,-1.89,way.x)*(1.-smoothstep(8.38,12.1,way.x));
 float bay=1.-smoothstep(.21,1.84+.92*soak,eddy);
 float driftInk=grit(way*vec2(.953,6.34)+.41*soak);
 vec3 river=mix(vec3(.057,.217,.274),vec3(.256,.468,.463),driftInk+.15*tooth);
 river+=vec3(.236,.249,.189)*smoothstep(.731,.909,driftInk+.086*run);
 laid=mix(laid,river,bay*spill*(.092+.753*flow+.082*scrollFold.y)*(1.-.69*fight));
 // A travelling fold and its shadow are soft and low-chroma. The red
 // seal and the delineation of unsafe ink are drawn once by quill.js.
 float shear=abs(45.*turn-q.x-22.+1.63*torn+.267*q.y);
 laid*=1.-.138*exp(-1.09*shear)*sin(3.14159*turn);
 laid=mix(laid,vec3(.27,.46,.432),trail*(.054+.20*wash));
 laid+=vec3(.037,.067,.038)*scrollTide.w*bay;
 // Only the cut edge of a sheet has a drying line. Green is the tiny
 // contact patch. Blue follows the long spurs descending from the banks.
 float edgeWet=paint.r+.328*torn+.153*(ash-.5);
 float rim=1.-smoothstep(.026,.941,edgeWet);
 float weather=1.-smoothstep(.011,.295,edgeWet);
 float bleed=smoothstep(-3.21,.97,press+.389*ash);
 float south=smoothstep(4.11,11.39,q.y);
 float approach=south*(1.-fight*.69);
 float centerline=1.-smoothstep(1.84,5.74,spread);
 float rain=dye+.16*tooth;
 float contact=1.-smoothstep(.035,.792,paint.g+.148*torn);
 float spur=paint.b*clamp(.94+.51*torn+.39*(drift-.5),.47,1.);
 float seep=max(bleed*.503,rim*.608)+.19*weather+.18*contact;
 float ragged=smoothstep(.443,.698,rain+.216*tooth)*detail;
 float dryLine=(1.-smoothstep(.014,.073,abs(edgeWet-.293)))*ragged;
 float rind=(1.-smoothstep(.007,.038,abs(edgeWet-.338)))*ragged;
 vec3 wet=mix(vec3(.045,.103,.128),vec3(.139,.271,.276),rain+.33*tooth);
 vec3 foothill=mix(wet,vec3(.254,.314,.291),.29+.47*run);
 laid=mix(laid,foothill,spur*(.67-.237*fight)*spill);
 laid=mix(laid,wet,clamp(seep*(.744+.274*rain),0.,.91));
 laid+=vec3(.091,.103,.094)*dryLine;
 laid*=1.-.122*rind;
 // Two brush-loads of rain blown out of the bend into the left margin.
 float bed=q.y-8.71+.143*reach+.091*spread-.317*reach*soak+1.697*torn;
 float delta=bed-1.39*ash-.31*drift;
 float crest=1.-smoothstep(.017,.127,abs(delta+.637));
 float wane=smoothstep(-2.87,.37,delta)+.237*crest;
 float chamber=approach*(.463+.352*ash+.147*run)*(1.-.76*centerline);
 laid=mix(laid,wet,min(1.,wane*chamber));
 // Damp silk on the bridge reflects into the first leaf. The marks on
 // the paper stay put; walking past them catches a grazing light.
 float landing=approach*centerline*smoothstep(-.65,.913,lip+.661*torn);
 laid=mix(laid,landingDye,landing);
 laid*=1.-.094*approach*(1.-.63*centerline);
 // A diagonal of exposed silver fibres runs from the stone to the real
 // E threshold (316.106, -129.972). Split the lip and let it feather
 // out before the old boat track, leaving the pin and paws unobscured.
 vec2 sill=q-vec2(-2.894,7.028);
 float runIn=dot(sill,vec2(-.188,.982));
 float foldIn=dot(sill,vec2(.982,.188))+.163*sin(1.1*runIn)+.275*torn;
 float turnIn=smoothstep(-2.63,-.27,runIn)*(1.-smoothstep(3.84,6.33,runIn));
 float gap=abs(foldIn+.119*runIn)+.16*(run-.5);
 float fibreEdge=1.-smoothstep(.12,.83+.53*soak,gap);
 float overlap=turnIn*fibreEdge*(1.-fight)*step(-.5,scrollFold.w);
 float part=smoothstep(-.14,.057,foldIn+.119*runIn);
 vec3 silver=mix(vec3(.147,.226,.251),vec3(.532,.558,.493),part);
 laid=mix(laid,silver,overlap*(.414+.336*ash));
 laid+=vec3(.117,.134,.113)*overlap*detail*(1.-smoothstep(.013,.091,gap))*ragged;
 float damp=max(max(spur,rim),max(landing,max(overlap,bay*flow)));
 vec2 nearPaw=world.xz-scrollCast.xy;
 float glance=scrollMotion*(1.-smoothstep(.46,3.8,length(nearPaw*vec2(.84,1.24))));
 float glint=smoothstep(.46,.94,warp+.21*(run-.5)+.107*sin(2.1*nearPaw.y+scrollTide.x*1.74));
 laid+=vec3(.055,.076,.069)*detail*glint*glance*damp;
 // The duellists and their red ink take precedence over the landscape.
 // A dry, slightly raised spur is not an active ink trench.
 float reserve=(1.-rim)*fight*(1.-.66*contact);
 laid=mix(laid,paper,.246*reserve);
 vec3 surfaceNormal=normalize(cross(dFdx(world),dFdy(world)));
 float drop=smoothstep(.009,.247,.005-world.y);
 float lift=smoothstep(.009+.03*paint.b,.088,world.y-.005);
 laid=mix(laid,vec3(.047,.132,.153)+.063*driftInk,drop*.97);
 laid+=vec3(.126,.134,.086)*lift;
 laid*=.741+.259*h+.31*(dot(surfaceNormal,light)-light.y);
 vec3 slate=mix(vec3(.065,.106,.129),vec3(.231,.258,.211),soak+.6*tooth);
 c=mix(slate*(.69+.31*h),laid,.139+.861*spill);
 if(scrollFold.w<-.5)c*=vec3(.778,.881,.94);
`;

// q is measured on the sheet. The character cut-outs, unlike the ink
// grain, stay in camera world space when the inner scroll changes pages.
export const scrollSight=`
 vec3 deltaA=world-vec3(scrollCast.x,.61,scrollCast.y);
 vec3 deltaB=world-vec3(scrollCast.z,.78,scrollCast.w);
 float inA=dot(deltaA,v),inB=dot(deltaB,v);
 if(world.y>.076&&((inA>.11&&length(deltaA-inA*v)<.91)||
   (inB>.091&&length(deltaB-inB*v)<1.39)))discard;
`;
export const scrollRock=`
 ${scrollSight}
 float bed=grit(q*.449+.426*coarse);
 vec2 cut=vec2(q.x+q.y*.413,world.y+.126*q.x+.236*q.y);
 float lift=grit(cut*vec2(2.276,.719)+bed*.649);
 float streak=grit(vec2((cut.x+.316*cut.y)*11.4,cut.y*1.917)+.941*lift+.577*bed);
 float grain=grit(cut*vec2(1.37,16.31)+1.43*bed+.27*lift);
 float gritInk=.25*bed+.334*lift+.28*grain+.136*scuff;
 float dry=smoothstep(.64,.83,gritInk+.086*n.y);
 float top=max(.0,n.y);
 vec3 ridge=base*(vec3(.51,.583,.626)+.339*k*h+.097*top+.074*u);
 ridge*=.517+.636*gritInk+.141*(grain-.5)+.246*streak;
 ridge+=vec3(.124,.112,.068)*dry;
 float moss=smoothstep(.54,.82,.63*bed+.25*grain+.18*top);
 ridge=mix(ridge,ridge*vec3(.918,1.114,.801)+vec3(.014,.019,.003),moss*.77);
 float tide=1.-smoothstep(-1.17,-.103,world.y+.141*bed);
 ridge=mix(ridge,vec3(.032,.081,.087)+.042*grain,.863*tide);
 float fissure=1.-smoothstep(.036,.316,.52*grain+.48*streak);
 ridge*=1.-.47*fissure;
 float gouache=smoothstep(.569,.866,.59*streak+.254*grain+.16*lift);
 ridge+=vec3(.126,.146,.153)*gouache*max(.0,dot(n,light));
 ridge*=.69+.31*smoothstep(.031,.84,world.y);
`;
const escarpment=`
 vec2 q=world.xz-scrollPage.xy;
 ${scrollRock}
 float veil=smoothstep(16.42,30.,-q.y-1.6*bed);
 c=mix(ridge,vec3(.389,.531,.534),veil*(.633+.188*bed));
`;

// Keep the standing foot of the crossing in step with inkMargin on
// the press bridge. A static map must not borrow this camera cut.
const reveal=`
 if(scrollFold.w>=0.&&lantern.x<305.5&&distance(center,vec2(305.,-103.))<1.){
  float lift=smoothstep(301.25,305.5,lantern.x);
  if(distance(world.xz,vec2(311.,-115.))+.36*coarse>65.*lift)discard;
 }
`;
export function scrollWash(o,light){
 const page=new Vector4(o.x,o.y,0,0),tide=new Vector4(),fold=new Vector4(),cast=new Vector4();
 const motion={value:0};
 const plate=light.scrollPrint&&typeof document!=='undefined'?{value:null}:null;
 function finish(code){
  const m=light.material();
  m.uniforms.printGain={value:0};
  if(code===fibre)m.uniforms.scrollMotion=motion;
  if(plate&&code===fibre)m.uniforms.panelArt=plate;
  Object.assign(m.uniforms,{scrollPage:{value:page},scrollTide:{value:tide},scrollFold:{value:fold},scrollCast:{value:cast}});
  if(m.fragmentShader){
   const anchor='// SUN_AFTER_VALE';
   m.fragmentShader='uniform vec4 scrollPage,scrollTide,scrollFold,scrollCast;\n'+
    (code===fibre?'uniform float scrollMotion;\n':'')+
    m.fragmentShader.replace(anchor,'{'+reveal+
     code.replace('SCROLL_PRINT',plate?'true':'scrollFold.w>.5&&abs(drowned.x-1.)<.02')+'}\n'+anchor);
  }
  return m;
 }
 return {paper:finish(fibre),stone:finish(escarpment),draw(s,t,f,q){
  // Reuse the gallery's one texture and its lifetime. The four-slot
  // cache can evict the print while the painter is off screen.
  if(plate)plate.value=light.scrollPrint();
  page.set(o.x,o.y,q.open,q.turn);
  const still=q.quiet||q.combat||f.atlas||f.reduced||s.fight||s.cut||s.panel||s.death;
  motion.value=still?0:Math.min(1,(s.p.speed||0)/4.2);
  tide.set(motion.value?t:0,q.combat?1:0,q.earned?1:0,q.crossed?1:0);
  fold.set(q.pleat,q.gap,q.boat,f.atlas?-1:q.here?1:0);
  if(f.atlas)cast.set(-900,-900,-900,-900);
  else cast.set(s.p.x,s.p.y,q.master?q.master.x:-900,q.master?q.master.y:-900);
 }};
}
