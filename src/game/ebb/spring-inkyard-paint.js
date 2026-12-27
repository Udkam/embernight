import {Vector4} from '../../vendor/three.min.js';

// The work surface is a long edge-to-edge sheet laid across dark river
// stone. Pull the horizon up the margins, leaving a pale, low-contrast
// middle. Keep the colour of a fired seal entirely off the combat floor.
const pulp=`
 {
  vec2 registry=world.xz-inkTable.xy;
  vec2 sheet=vec2(registry.x-.134*registry.y,registry.y+.134*registry.x);
  float mood=inkTable.z;
  float cloudInk=grit(sheet*.227+.361*coarse);
  float drag=grit(sheet*vec2(.66,7.31)+.63*fine);
  float tooth=grit(sheet*vec2(3.12,18.7)+drag);
  float paperDetail=1.-smoothstep(.026,.082,fwidth(sheet.y));
  float rag=grit(sheet*vec2(1.79,34.2)+.42*coarse+.31*drag);
  float threads=smoothstep(.72,.907,rag)*smoothstep(.38,.71,drag);
  float deckle=.21*(coarse-.5)+.036*(fine-.5)+.045*(tooth-.5);
  vec2 reach=vec2(12.81,8.96)-abs(sheet+vec2(.09,-.37));
  // A torn corner and two broad hollows where the felt pulled away.
  float tear=exp(-.51*abs(sheet.x-11.78))*smoothstep(6.9,8.8,-sheet.y);
  reach.y-=.73*tear+.38*exp(-1.23*abs(sheet.x+6.07))*step(0.,sheet.y);
  reach.x-=.65*exp(-.624*abs(sheet.y-5.55))*step(sheet.x,0.);
  float edgeInk=min(reach.x,reach.y)+deckle;
  float veil=smoothstep(-.055,.065,edgeInk);
  float salt=1.-smoothstep(.012,.101,abs(edgeInk-.117));
  // Hand-fitted slate beneath the paper. Larger waste pieces taper into
  // the thresholds. Give the damp edge of a cut a bevel and a dark joint.
  vec2 stones=sheet*vec2(.249,.711)+vec2(.061,.044)*(coarse-.5)+.015*(fine-.5);
  stones.x+=floor(stones.y)*.43;
  float chip=grit(floor(stones)*1.762);
  vec2 seam=min(fract(stones),1.-fract(stones))/vec2(.249,.711);
  float joint=min(min(seam.x,seam.y),.703*(seam.x+seam.y)-.089*(.27+chip));
  float seat=1.-smoothstep(.003,.047,joint);
  float wear=(1.-smoothstep(.044,.099,joint))*(1.-seat);
  float exposed=smoothstep(-.038,1.82,-edgeInk+cloudInk*.335);
  float grainInk=.315*cloudInk+.309*coarse+.246*chip+.13*drag;
  vec3 slateInk=mix(vec3(.142,.182,.207),vec3(.357,.381,.364),grainInk);
  slateInk*=1.-.466*seat+.182*wear+.106*(fine-.5);
  slateInk*=1.-exposed*(.481+.181*(1.-chip))-.079*threads;
  // A single hand-drawn ridge dissolves into pooled ink. Its two
  // shoulders rise by different amounts at either end of the sheet.
  float meander=.96*sin(.388*sheet.x+1.826)+.33*sin(sheet.x*.95-.66)+.73*cloudInk;
  float peak=2.38*exp(-.345*abs(sheet.x+8.72))+1.95*exp(-.547*abs(sheet.x-9.15));
  float top=sheet.y+8.31-peak-meander*.768;
  float ridgeInk=(1.-smoothstep(-.05,.095,top+deckle*1.45))*smoothstep(-3.1,.09,top);
  float bankInk=sheet.y-7.4+.75*meander+.683*peak+.521*coarse;
  float bay=smoothstep(-.116,.027,bankInk)*(.649+.351*drag);
  float bleeding=smoothstep(-1.81,.123,bankInk+.271*drag-.053*tooth);
  float wetBack=1.-smoothstep(.016,.12,abs(bankInk-.226-.121*drag));
  vec3 stock=mix(vec3(.365,.447,.471),vec3(.656,.661,.615),.32+.42*cloudInk+.161*drag);
  stock+=.046*(tooth-.5)+.052*(coarse-.5)+(.044*(rag-.5)-.091*threads)*paperDetail;
  stock=mix(stock,vec3(.174,.283,.319),
    (.46*ridgeInk+.338*bay+.27*bleeding)*(.977-.514*mood));
  stock+=vec3(.077,.076,.068)*(salt+wetBack*.63);
  // Translucent lap of a second laid sheet, without a hard white
  // boundary that could read as the safe slit in the stamp attack.
  float lap=sheet.x+8.74+.07*sheet.y+.18*deckle;
  stock*=.969+.031*smoothstep(-.088,.022,lap)+.027*exp(-11.*abs(lap-.164));
  // Pigment weights are baked at the carved vertices. The paper shows
  // through even the darkest ridge; the red vignette leaves during play.
  float pickup=(.631+.333*tooth+.116*drag)*(1.-.524*mood);
  // A wet second pass softens the feet of both peaks. Restrict its wash
  // to the reliefs cut below the main pine and the hand-carved swallows.
  float footWash=smoothstep(-4.72,-1.69,sheet.y+.52*(drag-.53)+.414*cloudInk);
  float cliff=step(.005,world.y)*(1.-step(.0106,world.y));
  pickup*=1.-cliff*(.797*footWash+.139*(1.-drag));
  stock=mix(stock,vec3(.153,.327,.364),paint.g*pickup*.846);
  stock=mix(stock,vec3(.067,.154,.171),paint.r*pickup);
  stock=mix(stock,vec3(.679,.187,.119),paint.b*(.71+.289*tooth)*(1.-mood));
  vec3 paperGround=mix(slateInk,stock,veil);
  float tideRim=min(14.93-abs(registry.x),12.66-abs(registry.y));
  float dampInk=1.-smoothstep(-.021,1.15,tideRim+.401*cloudInk-.2*coarse);
  paperGround=mix(paperGround,paperGround*vec3(.52,.712,.76),dampInk);
  // The rain-darkened toe of the upstream ramp and the opening of the
  // moon bridge stain the pavement rather than ending at a ruled edge.
  vec2 intake=registry+vec2(.55,12.61);
  float basin=min(abs(intake.x-6.92+intake.y*.65)-2.49,abs(intake.x+5.03-intake.y*.67)-2.16);
  float threshold=(1.-smoothstep(-.29,.48,basin+.43*coarse))*
    (1.-smoothstep(.29,2.08,intake.y+.435*cloudInk))*(1.-veil);
  paperGround=mix(paperGround,vec3(.135,.155,.149)*(.84+.24*coarse-.17*seat),.82*threshold);
  float shadowInk=1.;
  for(int slot=0;slot<4;slot++){
   vec3 foot=inkFeet[slot];
   vec2 off=registry-foot.xy;
   float reachInk=length(off*vec2(1.,1.06))/foot.z;
   shadowInk*=.63+.37*smoothstep(.639,1.24,reachInk);
   shadowInk*=.88+.12*smoothstep(.682,1.69,length(off-vec2(.26,-.154))/foot.z);
  }
  paperGround*=shadowInk*(.753+.247*h)*(.905+.136*cloudInk);
  c=paperGround*(1.-.22*mood);
 }
`;

// Keep the traveller and the official in front of any high edge reached
// from the outgoing bridge. No vertex or hitbox is animated by this cut.
const setFinish=`
 {
  if(world.y>.044){
   vec3 toA=world-vec3(inkCast.x,.482,inkCast.y);
   vec3 toB=world-vec3(inkCast.z,.416,inkCast.w);
   float inFront=dot(toA,v),approach=dot(toB,v);
   float clean=length(toA-inFront*v);
   float markB=length(toB-approach*v);
   if((inFront>.169&&clean<.735)||(inkTable.z>.5&&approach>.108&&markB<.961))discard;
  }
  vec2 cut=world.xz-inkTable.xy;
  float reed=grit(vec2(cut.x*.971+cut.y*.372,world.y*14.36+cut.y*3.81)+fine*.48);
  float damp=1.-smoothstep(-1.016,.115,world.y+.15*coarse);
  vec3 pigment=base*(vec3(.492,.558,.623)+vec3(.529,.481,.421)*k*(.251+.749*h)+.139*u);
  float woodInk=smoothstep(.018,.11,paint.r-paint.g)*(1.-smoothstep(.33,.527,paint.g));
  float sawn=grit(vec2(cut.x*.876+cut.y*.247,world.y*29.58+cut.y*22.54+1.37*reed));
  pigment*=.871+.14*reed+.086*coarse+woodInk*(.426*(sawn-.58)+.13*(fine-.6));
  pigment=mix(pigment,pigment*vec3(.41,.55,.618),.735*damp);
  pigment+=vec3(.071,.096,.101)*(1.-smoothstep(.033,.147,abs(world.y+1.087-.083*fine)));
  c=mix(c,pigment,.721);
  // The old sheet's three weights are graphite rather than glazed jade.
  // The only red in the well fades as the official's warnings take over.
  if(world.y<.76&&abs(cut.x)>2.5&&abs(cut.x)<8.2&&cut.y> -7.14&&cut.y<5.78){
   float paste=smoothstep(.098,.235,base.r-base.g);
   float stratum=grit(vec2(cut.x*3.+cut.y*1.4,world.y*39.+cut.y*1.4+1.7*reed));
   vec3 graphite=mix(paint*vec3(1.24,1.18,1.31),vec3(.069,.084,.092),.28);
   graphite*=.683+.319*h*k+.089*coarse+.194*(stratum-.5);
   float grain=smoothstep(.776,.829,stratum)*smoothstep(.34,.67,coarse);
   graphite+=vec3(.087,.07,.045)*grain;
   graphite=mix(graphite,vec3(.052,.059,.062),paste*inkTable.z);
   c=mix(graphite,c*.618,paste*(1.-inkTable.z));
  }
 }
`;

const inkWater=`
 {
  vec2 rill=world.xz-inkTable.xy;
  float current=inkTable.w*.264;
  float eddy=grit(rill*vec2(1.32,.42)+vec2(0.,current));
  float tide=grit(vec2(.93*rill.x+eddy*.61,6.12*rill.y+current*.81+.921*coarse));
  float ribbon=smoothstep(.69,.78,tide)*smoothstep(.51,.82,eddy);
  vec3 channel=mix(vec3(.078,.196,.216),vec3(.258,.445,.454),.52*eddy+.32*tide);
  c=channel*(.693+.307*h)+ribbon*vec3(.24,.296,.261);
 }
`;

export function yardPaint(o,light){
 const table=new Vector4(o.x,o.y,0,0),cast=new Vector4();
 function tone(pass){
  const mat=light.material();
  mat.uniforms.printGain={value:0};
  mat.uniforms.inkTable={value:table};
  mat.uniforms.inkCast={value:cast};
  let header='uniform vec4 inkTable,inkCast;\n';
  if(pass===pulp){
   header+='uniform vec3 inkFeet[4];\n';
   mat.uniforms.inkFeet={value:new Float32Array(o.props.flatMap(p=>p.slice(0,3)))};
  }
  const anchor='if(wick.w>.001)';
  mat.fragmentShader=header+mat.fragmentShader.replace(anchor,pass+anchor);
  return mat;
 }
 return {ground:tone(pulp),joinery:tone(setFinish),sheets:tone(setFinish),water:tone(inkWater),update(s,t,f){
  const combat=s.id===o.id&&!!s.fight;
  table.z=combat?1:0;
  table.w=f.reduced||combat||f.atlas?0:t;
  const official=combat&&!f.atlas&&s.enemies?.find(q=>q.hp>0);
  cast.set(f.atlas?-900:s.p.x,f.atlas?-900:s.p.y,official?official.x:-900,official?official.y:-900);
 }};
}
