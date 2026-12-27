// The buried ends of the ramps and the painted floor under the reflected
// bough share these coordinates. Never project from a mesh normal or height.
export const springSlates=`
 vec3 washedBank(vec3 soil,float wetEdge,float damp,float wash,float east){
   vec3 bed=mix(soil,soil*vec3(.47,.681,.754)+vec3(.017,.046,.053),damp);
   float tide=abs(wetEdge-.441);
   float trace=(1.-smoothstep(.009,.087,tide))*smoothstep(.47,.82,wash);
   return bed+vec3(.143,.137,.092)*trace*(.61+.39*east);
 }
 vec3 gardenSlates(vec2 p,vec3 soil,float path,float wet,float shadow,float amount){
   float layer=clamp(amount*gardenSun,0.,1.);
   if(layer<.001)return soil;
   vec2 g=p-vec2(227.,-91.);
   float east=smoothstep(5.,26.,g.x);
   float north=smoothstep(4.,19.,-g.y)*(1.-east);
   float nursery=smoothstep(2.31,6.82,length(p-vec2(223.,-127.)));
   vec2 grain=vec2(g.x-.23*g.y,g.y+.264*g.x);
   float cloud=grit(grain*vec2(.162,.237)+.37);
   float wash=grit(grain*vec2(.612,1.174)+.57*cloud);
   float brush=grit(grain*vec2(1.413,4.173)+.77*wash);
   float drag=.61*(wash-.5)+.31*(brush-.5);
   float worn=clamp(path,0.,1.);
   float wetEdge=wet+.43*drag;
   float damp=smoothstep(.077,.847,wetEdge);

   // Uneven runs of split bluestone. Each run shifts and changes span.
   // The hairline and its broken sunward lip share a chamfered outline.
   float course=grain.y*1.174+.938*cloud+.417*wash+.093*brush;
   course+=.263*sin(grain.x*.913+course*.512);
   float row=hash(vec2(floor(course),7.315));
   float run=grain.x*(.46+.311*row)+3.07*row+.39*wash+.068*brush;
   // Stretch adjacent intervals in opposite directions. The endpoints
   // are shared, so no extra search for the neighbouring stones is needed.
   float bend=fract(floor(run)*(.351+.235*row)+row);
   run+=.69*(mix(bend,fract(bend+.351+.235*row),fract(run))-.5);
   vec2 q=vec2(run,course);
   vec2 f=fract(q)-.5;
   float split=hash(floor(q)+13.287);
   vec2 gap=(.5-abs(f))*vec2(1.53,.822);
   gap-=max(vec2(0.),f.yx*sign(f)-vec2(.172,.241))*vec2(.264,.181)*split;
   float corner=.077+.136*split+.18*drag+.057*sign(f.x*f.y);
   float d=min(min(gap.x,gap.y),.72*(gap.x+gap.y-corner));
   d-=.012+.024*(1.-worn)+.046*max(0.,brush-.533);
   float joint=1.-smoothstep(-.007,.029,d);
   float lip=(1.-smoothstep(.017,.074,d))*(1.-joint);
   float face=gap.x<gap.y?sign(f.x)*.67:-sign(f.y);
   vec3 rock=mix(vec3(.342,.341,.285),vec3(.173,.263,.273),north);
   rock+=vec3(.126,.124,.101)*(split-.47)+vec3(.069,.063,.045)*drag;
   rock*=.817+.183*smoothstep(.016,.113,d);
   rock+=vec3(.144,.137,.108)*lip*(.28+face)*(.62+.67*brush);
   rock=mix(rock,vec3(.061,.088,.078),joint*(.44+.27*wash));

   // Sediment breaks the paving into islands. Leave the middle of the
   // seven beds clear and let the pool and the ink wash cover the edge.
   float laid=.659*worn+.457*(cloud-.5)+.242*(split-.5)+.389*drag;
   laid+=.087*north-.223*east-.414*damp;
   float bank=smoothstep(.283,.732,laid)*(.073+.927*nursery);
   float stone=bank*smoothstep(-.064,.012,d);
   vec3 silt=mix(soil,vec3(.343,.245,.166),.324*(1.-damp)*nursery);
   silt*=(.832+.181*worn+.24*drag)*(1.-.48*bank*joint);
   vec3 bed=mix(silt,rock,stone);
   // Lichen follows the last high-water mark and the broken ends of the
   // paving. The walked centre stays open for the crossing and its lights.
   float fringe=1.-smoothstep(.04,.316,abs(wetEdge-.421));
   float tuft=.54*wash+.32*cloud+.14*brush+.226*joint*stone-.253*worn;
   tuft+=.139*fringe+.068*(1.-bank);
   float moss=smoothstep(.494,.731,tuft)*nursery;
   vec3 green=mix(vec3(.058,.124,.117),vec3(.168,.263,.167),smoothstep(.27,.81,brush));
   bed=mix(bed,green,moss*.849);
   bed=mix(bed,vec3(.073,.183,.186),.224*fringe*(1.-stone));
   bed=washedBank(bed,wetEdge,damp,wash,east);

   // One broken tool stroke on a few stones, finer parallel pulls on
   // damp clay. Dropping this pass leaves every silhouette in place.
   if(shadeStep<.00078){
     float ink=grit(grain*vec2(2.183,12.34)+.87*brush);
     float mark=f.y+(1.74*split-1.27)*f.x+.211*(wash-.5)+.061*(brush-.5);
     float tip=1.-smoothstep(.049,.282,abs(f.x+.142));
     float cut=(1.-smoothstep(.004,.057,abs(mark)))*tip;
     float rim=(1.-smoothstep(.002,.043,abs(mark+.048)))*tip;
     bed+=vec3(.099,.089,.079)*(rim-cut)*stone*smoothstep(.801,.959,split);
     bed+=vec3(.076,.104,.112)*smoothstep(.644,.889,ink)*damp*wash;
     float chips=smoothstep(.748,.902,ink+.158*(brush-.5))*fringe;
     bed+=vec3(.099,.084,.064)*chips;
     bed*=1.+.229*(ink-.5)*(.31+.69*brush);
   }
   float sunPatch=smoothstep(.443,.71,.71*cloud+.242*wash+.083*brush);
   bed*=mix(vec3(.766,.849,.931),vec3(1.164,1.107,.963),sunPatch);
   bed+=vec3(.148,.103,.043)*sunPatch*smoothstep(.384,.745,wash)*(1.-.71*damp);
   return mix(soil,bed*(.533+.467*shadow),layer);
 }
`;

// Borrow the pavilion's existing strokes for the wet clay rather than
// evaluating the stone field a second time where two landings overlap.
export const springDew=`
  {
   float spill=.71*tide+.29*rub;
   float tuft=smoothstep(.469,.734,spill-.347*walk);
   vec3 clay=mix(slate,vec3(.073,.149,.131),.674*tuft);
   float stroke=smoothstep(.524,.872,rub)*smoothstep(.363,.794,tide);
   clay+=vec3(.143,.101,.052)*stroke*(.327+.673*walk);
   clay+=vec3(.107,.087,.053)*smoothstep(.452,.741,spill)*walk;
   float mark=wet+.31*rough;
   clay=washedBank(clay,mark,smoothstep(.077,.847,mark),rub,1.);
   slate=mix(slate,clay,gardenSun*(.821-.41*fighting));
  }
  if(dewFoot>1.5){
   float damp=1.-smoothstep(-.487,.06,world.y+.16*rough);
   float bleed=smoothstep(.48,.821,.63*tide+.37*rub);
   c*=mix(vec3(1.),vec3(.677,.829,.841),damp*gardenSun);
   c+=vec3(.117,.103,.058)*bleed*smoothstep(.66,.86,n.y)*(.27+.73*h)*gardenSun;
  }
`;
