import {Vector4} from '../../vendor/three.min.js';
import {washGround,washRoots,overflow} from './ink-wash.js';
import {groveBeam,groveContact} from './grove-read.js';
import {groveAllowed} from './grove-bank.js';
import {trees,wells} from './grove-land.js';
import {chime} from './script.js';
import {willowBend} from './willow-bend.js';

const point=q=>'vec2('+q.x.toFixed(4)+','+q.y.toFixed(4)+')';
const pocket=w=>'length(gp-'+point(w)+')-'+w.r.toFixed(4);
const line=`
  uniform vec4 moonBeam,moonFoot,moonTide,moonImpact;
`;
const bank=`
 {
  vec2 gp=world.xz;
  float east=${pocket(wells[0])},west=${pocket(wells[1])};
  float well=min(east,west);
  float tree=min(${pocket(trees[0])},${pocket(trees[1])});
  float d=length(gp-moonImpact.xy);
  float pulse=moonImpact.w;
  bool waterEcho=moonImpact.z<0.;
  float mist=moonTide.x;
  vec2 soil=gp+vec2(36.,-19.);
  if(abs(world.y+.01)<.003&&n.y>.96){
   // A broad old wash running south-west between the two sinkholes.
   // The footpath crosses it near the middle, climbing east of the cedar.
   vec2 v=vec2(.863*soil.x+.507*soil.y,.863*soil.y-.507*soil.x);
   float smoke=grit(.28*v+coarse*.122);
   float furrow=grit(vec2(v.x*1.62,v.y*.284+.09*smoke));
   float worn=grit(vec2(.272*v.x,3.196*v.y+smoke));
   float run=v.x+.721*sin(v.y*.713)+1.23*(smoke-.42)+.416*(furrow-.51);
   float edge=min(well-.37-1.367*smoke,abs(run)-1.19+.751*sin(.33*v.y));
   float wet=1.-smoothstep(-1.37,1.626,edge+.321*worn);
   // Broken ridges of silt on the drying side, with no closed ring
   // around either hollow to compete with a live attack telegraph.
   float lip=smoothstep(.53,.76,worn+.29*furrow-.12)*smoothstep(.39,.724,smoke);
   lip*=1.-smoothstep(.08,.818,abs(edge-.271-.593*furrow));
   float high=1.-smoothstep(.07,.94,abs(.13*(soil.y-1.44+.78*sin(.63*soil.x)))+.276*smoke);
   float soilEdge=length(soil*vec2(.061,.089))+.141*(smoke-.51);
   vec3 dark=vec3(.091,.149,.136);
   vec3 dryEarth=mix(dark,vec3(.341,.268,.166),(.22+.77*high)*(.713+.312*furrow));
   vec3 peat=mix(dryEarth,vec3(.054,.131,.142),.86*wet);
   peat=rubbed(peat,v+vec2(.17*smoke,.03*furrow),false,.592);
   vec2 dryRoot=gp-${point(trees[0])};
   float foot=1.-smoothstep(.211,1.08,length(dryRoot*vec2(.117,.162)));
   peat=willowWash(peat,vec2(-dryRoot.x,dryRoot.y),foot*.451,smoke);
   float crumbs=grit(v*vec2(2.537,5.614)+furrow+.54*smoke);
   peat*=1.+.203*(crumbs-.51)*foot;
   peat+=vec3(.032,.028,.018)*smoothstep(.714,.92,crumbs+.27*(furrow-.561))*foot;
   peat*=.877+.127*scuff+.217*(smoke-.58)+.162*worn;
   peat+=vec3(.177,.161,.079)*lip;
   peat*=1.-.32*smoothstep(.684,1.14,soilEdge);
   // Moonlight broken by the tilted crown, never the former radial print.
   float opening=1.-smoothstep(1.471,6.681,abs(soil.x-.562*soil.y+.831+1.226*smoke));
   float speck=grit(v*vec2(.824,.527)+.063*vec2(sin(mist),cos(mist*.687)));
   float dapple=smoothstep(.482,.711,speck+.271*smoke-.14);
   float gleam=smoothstep(.62,.851,grit(vec2(v.x*2.72,v.y*8.47)+.47*smoke));
   peat*=.57+.43*h;
   peat+=vec3(.093,.133,.126)*h*opening*(.38+.77*dapple);
   peat+=vec3(.154,.166,.116)*gleam*wet*(.13+.67*dapple);
   peat*=.519+.481*smoothstep(-.2,1.44,tree+.176*smoke);
   peat+=vec3(.583,.281,.079)*warm+vec3(.016,.198,.237)*cold;
   c=peat;
   if(gp.x< -39.8)${overflow}
   ${willowBend}
   float chimeEdge=length(gp-${point(chime)});
   float path=abs(gp.y-25.161+sin(gp.x*1.113)*.34)+.721*smoke;
   float bankLight=moonTide.y*(1.-smoothstep(.19,1.938,path))*(1.-smoothstep(-49.4,-44.71,gp.x))
    *smoothstep(-50.854,-49.087,gp.x);
   c+=vec3(.052,.067,.031)*bankLight;
   c+=vec3(.154,.128,.039)*(1.-smoothstep(.67,3.391,chimeEdge))*(.5+.37*moonTide.z);
   // The broken dye vat above the bell leaves a stain along the old
   // runnel. Use the saved jar bit alone. No new trigger, liquid damage
   // or dependency between the chime and the two optional invitations.
   if(moonTide.w>.5&&gp.x< -42.7){
    vec2 slot=gp-vec2(-44.,21.);
    float along=clamp(-slot.x*.124,0.,1.);
    float channel=slot.y-2.871*sin(along*2.517)-.316*sin(slot.x*1.73);
    float trace=abs(channel+.533*(furrow-.39))-.246*smoke;
    float washout=(1.-smoothstep(.043,.556,trace))*smoothstep(-.217,.459,-slot.x)*(1.-along);
    float puddle=1.-smoothstep(.182,1.227,length(slot)+.281*(worn-.491));
    c=mix(c,vec3(.051,.086,.088),.68*max(washout,puddle));
   }
  }else if(world.y<-.39&&well<-.078&&n.y>.97){
   // A submerged crescent, distorted by the same water that catches
   // the shell's return. The near rim still occludes the lower water.
   vec2 mid=east<west?${point(wells[0])}:${point(wells[1])};
   float radius=east<west?${wells[0].r.toFixed(3)}:${wells[1].r.toFixed(3)};
   vec2 w=(gp-mid)/radius;
   float wave=grit(vec2(gp.x*.94,gp.y*3.106+mist*.391));
   float curl=sin(w.y*23.731+mist*.929+2.413*wave);
   vec2 ref=w+vec2(.034*curl,.049*wave)+vec2(.121,.132);
   float moon=(1.-smoothstep(.429,.49,length(ref)))*smoothstep(.41,.46,length(ref-vec2(.172,-.102)));
   float wash=(1.-smoothstep(.08,.681,abs(w.x-.36*wave+.16)))*(.43+.18*curl);
   c=mix(vec3(.021,.078,.108),vec3(.081,.214,.241),.51*wave+.39*wash);
   c+=vec3(.096,.156,.135)*wash+vec3(.296,.379,.286)*moon*(.663+.242*moonTide.z);
   c*=.49+.51*smoothstep(.18,.864,-well);
   if(waterEcho&&d<4.71){
    float wake=abs(d-.74-3.183*pulse);
    c+=vec3(.282,.718,.683)*(1.-smoothstep(.03,.193,wake))*(1.-pulse);
   }
  }else{
   float streak=grit(vec2(.871*gp.x+.312*gp.y,world.y*3.194+.069*gp.x));
   c*=vec3(.92,.957,.914)*(.77+.36*streak);
   c+=vec3(.034,.083,.075)*(1.-smoothstep(-.62,-.076,world.y))*(.53+.48*scuff);
  }
  if(abs(moonImpact.z)>.01&&d<2.492){
   float side=(1.-smoothstep(.22,1.493,d))*(.42+.58*scuff);
   vec3 hue=waterEcho?vec3(.123,.534,.582):vec3(.766,.448,.118);
   float tide=mix(.457,1.047,step(1.5,abs(moonImpact.z)));
   c+=hue*tide*side*(1.-pulse);
  }
  if(moonFoot.w>.01&&world.y>-.093){
   // The moving reflected line is projected on the walkable floor. A
   // dash cuts within .82 m of the clamped segment, including the tips.
   vec2 axis=moonBeam.zw-moonBeam.xy;
   float t=clamp(dot(gp-moonBeam.xy,axis)/max(dot(axis,axis),.0001),0.,1.);
   float lane=length(gp-(moonBeam.xy+t*axis));
   float centre=1.-smoothstep(.02,.093,lane);
   float dash=1.-smoothstep(.734,.82,lane);
   float edge=1.-smoothstep(.009,.042,abs(lane-.803));
   float pulse=.5+.5*cos(27.*t-4.13*mist);
   float grab=(1.-smoothstep(.114,.407,length(gp-moonFoot.xy)))*moonFoot.z;
   c+=vec3(.179,.775,.716)*(centre*(.56+.281*pulse)+dash*.132+edge*.241);
   c+=vec3(.493,.284,.123)*grab;
  }
 }
`;
const wood=`
 {
  vec2 gp=world.xz;
  float knot=grit(vec2(world.y*.71,2.13*world.x+1.53*world.z));
  float furrow=grit(vec2(16.41*world.x+8.33*world.z+knot,world.y*1.32));
  float roughness=grit(vec2(1.53*world.x+6.41*world.z,world.y*9.16+world.x*.68));
  float foliage=smoothstep(.008,.039,base.g-base.r)*smoothstep(3.56,4.13,world.y);
  vec3 tint=mix(vec3(1.146,.936,.756),vec3(.761,1.063,.922),foliage);
  float damp=(1.-smoothstep(.16,.273,world.y+.071*knot));
  float dry=smoothstep(.231,.259,world.y+.071*knot)*(1.-smoothstep(.259,.301,world.y+.071*knot));
  vec3 leaf=base*tint*(.73+.19*furrow+.24*roughness)*(.518+.546*k*h);
  leaf+=vec3(.162,.133,.061)*smoothstep(.642,.798,roughness)*foliage*h;
  c=mix(c,leaf,.71);
  if(world.x< -39.5&&world.y<1.723&&world.z>10.5&&world.z<24.5){
   vec2 torsion=vec2(gp.x+.287*gp.y,-.616*gp.x+gp.y);
   vec2 fork=torsion+vec2(42.52,-45.76);
   if(gp.x< -53.)fork+=vec2(10.914,-6.031);
   c=willowWash(c,fork+vec2(.172*furrow,.329*knot),.689,knot);
   c+=vec3(.081,.062,.035)*smoothstep(.621,.891,roughness+.16*(furrow-.547))*(.16+.639*k);
  }
  c+=vec3(.081,.091,.049)*dry;
  c*=1.-damp*.263;
  if(gp.x> -34.2&&gp.x< -23.8&&gp.y>5.9&&gp.y<12.8&&world.y<.297)
   ${willowBend}
  if(moonImpact.z>0.&&world.y<1.414){
   float force=1.-smoothstep(.49,1.846,length(gp-moonImpact.xy));
   c+=vec3(.792,.391,.061)*force*(1.-moonImpact.w)*(.31+.62*step(1.5,moonImpact.z));
  }
 }
`;

const ridge=`
 {
  vec2 gp=world.xz+vec2(58.,-22.2);
  float rock=grit(vec2(gp.x+gp.y*.63,world.y*3.75+.429*gp.x));
  if(n.y>.44&&world.y>-.137){
   ${overflow}
  }else{
   float mark=world.y+.108*rock+.051*scuff;
   vec3 slate=mix(vec3(.034,.079,.073),vec3(.159,.163,.118),smoothstep(-2.31,.56,mark));
   slate+=vec3(.059,.093,.074)*(1.-smoothstep(.017,.149,abs(mark+.716)))*rock;
   c=slate*(.527+.337*rock+.314*scuff)*(.64+.36*h);
  }
 }
`;
const southernPool=`
 {
  if(world.z>24.92&&world.x< -35.44&&world.y<-.054){
   vec2 delta=world.xz-vec2(-54.93,28.919);
   delta.y-=max(0.,delta.x-3.473)*.281;
   delta.x-=12.571*smoothstep(4.982,15.612,delta.x);
   float ripple=grit(delta*vec2(.707,2.948)+.44*scuff);
   float depth=-world.y-.099+.113*(ripple-.51);
   float seam=grit(vec2(.814*delta.x+delta.y*.617,5.371*depth+delta.y*.943+.314*ripple));
   float veins=grit(vec2(6.148*delta.x+.682*delta.y+ripple*2.8,delta.y*.78+depth));
   float sink=smoothstep(.109,1.48,depth+.344*seam-.117*veins);
   float band=smoothstep(.484,.812,veins+.33*seam-.129);
   vec3 stain=mix(vec3(.183,.152,.092),vec3(.087,.126,.102),sink);
   stain=willowWash(stain,delta+vec2(.232*seam,1.413*depth),.487*(1.-.52*sink),ripple);
   stain+=vec3(.078,.072,.038)*band*(1.-.711*sink);
   stain*=.453+.26*scuff+.314*ripple+.317*seam+.156*veins;
   float submerged=1.-smoothstep(-4.369,-2.973,world.y+.179*seam);
   stain=mix(stain,vec3(.026,.065,.071),submerged);
   stain+=vec3(.093,.159,.139)*(1.-smoothstep(.02,.123,abs(world.y+4.246-.127*ripple)))*band;
   c=mix(c,stain,smoothstep(.054,.099,-world.y));
  }
 }
`;
export function groveRidgePaint(light){
 const ground=light.material(),tree=light.material(),key='if(wick.w>.001)';
 for(const m of [ground,tree]){
  Object.assign(m.uniforms,{printGain:{value:0},atelier:{value:0}});
  const bed=m===ground;
  if(bed)washGround(m);
  else{
   washRoots(m);
   m.uniforms.moonImpact={value:new Vector4(0,0,0,0)};
  }
  if(m.fragmentShader?.includes(key))
   m.fragmentShader=(bed?'':'uniform vec4 moonImpact;\n')+m.fragmentShader.replace(key,(bed?ridge:wood+southernPool)+key);
 }
 return {ground,tree};
}

export function grovePaint(light){
 const moonImpact={value:new Vector4(0,0,0,0)},moonBeam={value:new Vector4()},moonFoot={value:new Vector4(0,0,0,0)};
 const moonTide={value:new Vector4(0,0,0,0)};
 const material=(shader,soil)=>{
  const m=light.material();
  Object.assign(m.uniforms,{moonImpact,moonBeam,moonFoot,moonTide,printGain:{value:0},atelier:{value:0}});
  if(soil)washGround(m);
  else washRoots(m);
  const key='if(wick.w>.001)';
  if(m.fragmentShader?.includes(key))m.fragmentShader=line+m.fragmentShader.replace(key,shader+key);
  return m;
 };
 return {bank:material(bank,true),wood:material(wood+southernPool,false),draw(s,reduced){
  const impact=groveContact(s),beam=groveBeam(s);
  const kind={catch:1,snag:2,break:1,smash:2,bounce:-1,ripple:-2};
  moonImpact.value.set(impact?.point.x??0,impact?.point.y??0,kind[impact?.kind]??0,
   reduced&&impact?.kind==='ripple'?.41:impact?.age??0);
  if(beam){
   moonBeam.value.set(beam.from.x,beam.from.y,beam.to.x,beam.to.y);
   moonFoot.value.set(beam.foot.x,beam.foot.y,+beam.cut,beam.left);
  }else moonFoot.value.set(0,0,0,0);
  const dye=s.jars.some(j=>j.site==='Grove'&&j.key==='Grove2'&&j.cracked);
  moonTide.value.set(reduced?0:s.played||0,+groveAllowed(s),+!!s.tide.chime,+dye);
 }};
}
