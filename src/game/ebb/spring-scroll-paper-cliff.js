// Along the ridge, across its flank (metres), relative height, then
// height over the sampled paper beneath the rocks (metres).
// This is independent of page indices and of the moving camera origin.
// The valley is opaque all the way to the foot. The route and the
// camera go around the rock; the shader only paints the surface.

// Tetrahedral value noise in stone metres. Four lattice corners per
// sample, including on vertical or overhanging faces. A projected paper
// grain alone stretches into stripes where a crag turns edge-on.
export const graniteKernel=`
 float feldspar(vec3 p){
  vec3 base=floor(p),d=fract(p);
  vec3 larger=step(d.yzx,d);
  vec3 a=min(larger,1.-larger.zxy);
  vec3 b=max(larger,1.-larger.zxy);
  float hi=max(d.x,max(d.y,d.z)),lo=min(d.x,min(d.y,d.z));
  float mid=d.x+d.y+d.z-hi-lo;
  vec3 m=vec3(17.131,51.073,30.719);
  vec4 k=dot(m,base)+vec4(0.,dot(m,a),dot(m,b),dot(m,vec3(1.)));
  k=fract(k*.1031);
  k*=k+33.33;
  return dot(fract(k*(k+k)),vec4(1.-hi,hi-mid,mid-lo,lo));
 }
`;

// The low shelves and the high flank take the same pigment. Avoid
// light-catching flecks on a front face. Fine grain belongs inside a
// stroke, never on every plane of the rock at full strength.
export const cliffWash=`
 vec2 flank=cliffFace.xy;
 float hRock=max(0.,cliffFace.z);
 float top=max(0.,n.y);
 vec3 pRock=vec3(flank,cliffAltitude)+vec3(.21,.44,-.16)*paperGrid.z;
 vec3 veins=vec3(dot(pRock,vec3(.81,.55,.21)),
  dot(pRock,vec3(-.54,.71,.425)),dot(pRock,vec3(.086,-.48,.868)));
 float bed=feldspar(veins*vec3(.48,.71,.296));
 float block=feldspar(veins.zxy*vec3(.812,.754,1.18)+2.17*bed);
 float crag=feldspar(veins.yzx*vec3(1.64,.61,1.24)+vec3(.74,-.32,.46)*block);
 float ravine=feldspar(veins*vec3(3.91,1.19,1.67)+vec3(.67,1.3,-.1)*crag);
 float shear=feldspar(veins.zxy*vec3(2.9,2.13,4.37)+vec3(.27,-.13,.52)*bed);
 float grain=feldspar(veins.yzx*8.24+vec3(.157,.638,-.51)*ravine);
 float streak=feldspar(pRock*20.31+vec3(.21,.42,.72)*shear);
 vec3 scaleRock=fwidth(pRock);
 float detail=1.-smoothstep(.025,.079,max(scaleRock.x,max(scaleRock.y,scaleRock.z)));
 float tooth=(.61*grain+.39*streak-.51)*(.21+.79*detail);
 float cut=abs(.58*ravine+.31*crag+.11*grain-.424);
 float joint=(1.-smoothstep(.001,.045,cut))*smoothstep(.357,.675,shear);
 float split=(1.-smoothstep(.007,.038,abs(shear+.145*tooth-.52)))*
             smoothstep(.43,.67,block)*(.31+.69*detail);
 float runnel=1.-smoothstep(.219,.61,.48*crag+.36*ravine+.16*grain);
 float lee=smoothstep(.18,.77,-dot(n,light)+.31*(1.-top));
 float plane=clamp(.088+.56*k*(.72+.28*h)+.131*u+.168*top+.16*block-.092*runnel,0.,1.);
 vec3 ridge=mix(vec3(.046,.098,.139),vec3(.383,.528,.511),plane);
 ridge+=vec3(.049,.062,.053)*(crag-.48)+vec3(.039,.03,.015)*dawn*k;
 ridge+=.074*tooth+.028*(ravine-.51);
 ridge*=1.-.153*joint-.073*split;
 float wetRoot=(1.-smoothstep(-.18,1.01,cliffFace.w-.41*runnel))*step(0.,cliffFace.z);
 ridge=mix(ridge,vec3(.032,.099,.128)+vec3(.094,.143,.119)*plane,wetRoot*.76);
 ridge+=vec3(.051,.073,.078)*smoothstep(.28,.96,hRock);
 if(quillBank.x>0.){
  vec2 notch=onFold(world.xz);
  float surround=(1.-smoothstep(4.,8.4,abs(notch.x)))*(1.-smoothstep(1.8,4.,abs(notch.y)));
  ridge=mix(ridge,vec3(.03,.089,.109)+.058*block,.17*surround*faultRock.w);
 }
`;

// The short spur continues into a few unequal washes of sediment.
// Fade by the cross-slope rather than stopping on a capsule boundary.
// Real wetness lights foam. Even a dry valley retains darker scree.
export const cliffEddy=`
 if(faultRock.w>0.){
  vec2 ledge=onFold(world.xz);
  float cap=max(0.,abs(ledge.x)-faultRock.x);
  float margin=length(vec2(cap,ledge.y))-faultRock.z;
  if(margin<3.36){
   float shoulder=smoothstep(2.4,6.34,abs(ledge.x));
   float reserve=1.-smoothstep(1.62,2.63,abs(ledge.x));
   float lip=faultRock.w*(1.-reserve*float(quillBank.z>2.5));
   float waterAtFoot=faultDamp(ledge);
   vec2 flake=faultStrike(ledge,world.y);
   float banklet=grit(flake*vec2(.52,.61)+vec2(.24*line,.39*coarse));
   float delta=1.44*(banklet-.5)+.51*(furrow-.5)+.21*torn;
   float scour=1.-smoothstep(-.39,.71+shoulder*(.69+.92*mountain),margin+delta);
   float weight=lip*scour*(.65+.25*waterAtFoot)*(1.-.54*smoothstep(6.,10.,abs(ledge.x)));
   vec3 wetBank=mix(vec3(.028,.094,.131),vec3(.129,.259,.264),.45*line+.55*banklet);
   vec3 shale=mix(vec3(.088,.166,.173),vec3(.34,.421,.362),.67*banklet+.33*mountain);
   ground=mix(ground,mix(shale,wetBank,waterAtFoot),weight);
   float eddy=margin-.62+.75*delta+.32*(current-.5);
   float wake=(1.-smoothstep(.016,.138,abs(eddy)))*smoothstep(.52,.78,.55*banklet+.26*feather+.19*line);
   float foam=smoothstep(.21,.68,tide)*detailWater*waterAtFoot;
   ground+=vec3(.102,.141,.146)*wake*foam*lip;
  }
 }
`;

// Both sides exposed the same sheet. The cleared path borrows the local
// bank dye, but a dry page never acquires a spurious second water signal.
export const clearPass=`
 if(quillBank.x>0.&&quillBank.z>2.5){
  vec2 lane=onFold(world.xz);
  float rim=quillBank.x+1.74;
  if(abs(lane.x)<3.07&&abs(lane.y)<rim){
   float wash=grit(vec2(.41*lane.y,2.48*lane.x+.24*lane.y+soak));
   float vein=lane.x-.14*sin(lane.y*.93)+.25*(wash-.5)+.15*torn;
   float cut=abs(vein);
   float worn=smoothstep(.34,.88,.39*wash+.33*feather+.28*mountain);
   float toe=1.-smoothstep(1.02,1.8,cut+.27*soak-.31*line);
   float pass=toe*(1.-smoothstep(quillBank.x-.37,rim,abs(lane.y)))*quillWind.w*faultRock.w;
   vec3 bank=mix(vec3(.189,.296,.199),vec3(.538,.557,.397),.52*worn+.48*valley);
   vec3 draw=mix(mix(vec3(.481,.576,.448),silk,.52),vec3(.251,.534,.481),stream);
   float wetEdge=smoothstep(.51,1.54,cut+.31*wash-.21*line);
   vec3 road=mix(draw,bank,wetEdge);
   road+=vec3(.109,.109,.078)*(worn-.28)+vec3(.088,.115,.091)*glimmer;
   ground=mix(ground,road,.855*pass);
   // Take a little ink off the unbroken white corners where the
   // saddle used to stand. The middle two metres stay clear. Fray
   // the edge in the direction of the fault as the wall meets water.
   float mouth=abs(lane.y)-faultRock.z;
   float wing=abs(lane.x);
   float nib=wing+.25*(wash-.47)+.14*torn+.12*(line-.49);
   float reach=1.-smoothstep(-.23,.56+.43*wash,mouth+.28*(furrow-.41));
   float pressed=smoothstep(1.02,1.69,nib)*smoothstep(1.,1.23,wing)*(1.-smoothstep(1.88,3.05,wing));
   float mark=pressed*reach*quillWind.w*faultRock.w;
   vec3 shore=mix(vec3(.11,.175,.183),vec3(.04,.118,.149),stream);
   shore+=vec3(.074,.089,.073)*(.42*wash+.58*line);
   ground=mix(ground,shore,mark*(.59+.22*worn));
  }
 }
`;
