import {openEaves} from './harbour-house.js';

// Broken areas of sapwood are exposed at knots. The cracks split and
// disappear along the length of each limb, including across the UV seam.
const rind=`
 float fibre=atan(vRind.z,vRind.y+.0001);
 float axisBark=vRind.x;
 vec2 skin=vec2(axisBark*.96,3.81*vRind.y+1.77*vRind.z);
 float flakeBark=grit(skin+coarse*.31);
 float phase=fibre*8.+2.4*sin(fibre*3.+axisBark*1.14)+1.17*sin(axisBark*4.93+fibre*2.)+3.41*flakeBark;
 float detail=1.-smoothstep(1.3,3.79,fwidth(phase));
 float fissure=detail*smoothstep(.43,.93,sin(phase))*smoothstep(.34,.7,flakeBark+.13*fine);
 float exposed=smoothstep(.17,.65,.48*n.y+.33*flakeBark+.19*scuff+.1*dye.g);
 vec3 darkWood=mix(vec3(.159,.116,.097),vec3(.544,.376,.222),dye.g);
 vec3 bone=mix(vec3(.672,.535,.367),vec3(.956,.915,.794),.7*flakeBark+.3*dye.g);
 float streak=grit(skin*vec2(1.72,3.24)+vec2(.48*fine,.53*flakeBark));
 wash=mix(darkWood,bone,exposed)*(.742+.334*keyLight+.182*(streak-.5));
 wash*=1.-.394*fissure;
 wash+=vec3(.12,.086,.05)*detail*smoothstep(.74,.98,sin(phase+.83))*smoothstep(.27,.7,streak);
 wash=mix(vec3(.147,.213,.142),wash,.47+.53*smoothstep(.17,1.43,world.y));
 wash=min(wash,vec3(.919,.876,.774));
`;
const beams=`
 float slate=smoothstep(.008,.149,dye.b-dye.r);
 vec2 boards=vec2(.85*world.x+.26*world.z,world.y*17.+world.z*2.43+coarse);
 float saw=grit(mix(boards,world.xz*vec2(18.,2.4),slate));
 wash=dye*(.688+.382*keyLight+.247*(saw-.5)+.147*(scuff-.5));
 wash+=vec3(.013,.022,.037)*(1.-keyLight)+vec3(-.034,.018,.053)*slate*keyLight;
 if(vDetail.x>3.94){
  // Overlap is measured on the sloping roof, so every joint bends around
  // its own raised roll even at the horns. Darken the run under the eave.
  float channel=vDetail.y,offset=fract(channel);
  float belly=4.*offset*(1.-offset);
  float course=vDetail.z-.203*belly+.072*hash(vec2(floor(channel),vDetail.w));
  float seam=fract(course);
  float tileTone=hash(vec2(floor(channel),floor(course)));
  float roll=1.-smoothstep(.048,.193,min(offset,1.-offset));
  float pan=.83+.191*tileTone+.157*belly+.082*seam;
  float mossTile=smoothstep(.64,.845,coarse*.52+.48*fine);
  wash=mix(vec3(.062,.132,.196),vec3(.189,.336,.414),.34+.517*keyLight+.196*scuff)*pan;
  wash*=.717+.283*smoothstep(.0,.191,seam);
  wash+=vec3(.106,.14,.128)*smoothstep(.82,.968,seam)*(.52+.48*coarse);
  wash+=vec3(.016,.093,.018)*mossTile*(1.-roll);
  wash=mix(wash,offset<.5?vec3(.091,.133,.153):vec3(.336,.472,.491),roll*.71);
 }
`;
const mountain=`
 // Hand-shaped shoulders keep a continuous direction across their facets.
 // Work in metres so the scale of lichen survives a camera change.
 bool cliff=abs(vDetail.x-1.)<.035;
 vec3 slopeN=cliff?normalize(vDetail.yzw+vec3(.00001)):n;
 float slopeLight=max(0.,dot(slopeN,light))*(.28+.72*h);
 float spine=world.x*.883+world.z*.417;
 float fold=grit(vec2(spine*.84+.19*world.y,world.y*.511));
 vec2 brush=vec2(spine*2.83-world.y*.91+fold*2.6,world.y*.898+.27*world.z);
 float strokes=grit(brush+.24*coarse);
 float speckle=grit(brush*vec2(4.23,2.71)+vec2(fine,coarse)*.68);
 float vein=grit(vec2(spine*.77,world.y*3.43-spine*.49+strokes*1.49));
 float cover=.31*fold+.22*coarse+.19*speckle+.13*strokes+.28*slopeN.y+.035*vein;
 float lichen=smoothstep(.568,.682,cover);
 vec3 lowRock=vec3(.076,.203,.224);
 vec3 highRock=vec3(.267,.436,.396);
 float body=clamp(.29*vein+.44*strokes+.29*fold+.23*(dye.g-.34),0.,1.);
 vec3 cliffColour=mix(lowRock,highRock,body);
 cliffColour+=vec3(-.034,.031,.118)*smoothstep(.34,.791,strokes)*(1.-lichen);
 cliffColour*=.85+.21*smoothstep(.15,.53,vein)+.14*(speckle-.5);
 vec3 patina=mix(vec3(.18,.344,.213),vec3(.549,.624,.299),.58*strokes+.42*speckle);
 cliffColour=mix(cliffColour,patina,lichen*.876);
 float edgeMoss=smoothstep(.63,.701,cover)*(1.-smoothstep(.701,.762,cover));
 cliffColour+=vec3(.117,.086,.016)*edgeMoss*smoothstep(.28,.801,vein);
 wash=cliff?cliffColour:dye*(.951+.209*(vein-.5));
 wash*=.542+.63*slopeLight+.18*scuff;
 wash+=vec3(.008,.047,.087)*(1.-slopeLight);
 if(abs(vDetail.x-2.)<.035){
  // Taper and curl the blade around its midrib. The edge and side veins
  // follow the surface, rather than facing the camera.
  float across=vDetail.y,along=clamp(vDetail.z,.001,.999);
  float border=abs(across)/max(.182,sin(3.14159*along));
  float tip=1.-smoothstep(.67,1.,along);
  float shaft=1.-smoothstep(.019,.072,abs(across)+.063*along);
  float veins=pow(.5+.5*sin(53.*along-7.12*abs(across)+vDetail.w),9.);
  vec3 leaf=mix(vec3(.031,.148,.139),dye,.428+.51*along);
  wash=leaf*(.762+.384*keyLight+.097*(fine-.5));
  wash+=vec3(.326,.269,.073)*(shaft*.972+veins*tip*.127+.365*smoothstep(.703,.975,border));
 }
 wash=mix(vec3(.03,.19,.207),wash,.371+.629*smoothstep(-1.11,.11,world.y));
`;
const cloudbank=`
 float shoulder=grit(vec2(world.x*.16+world.z*.073,world.y*.191));
 float ribbon=grit(vec2(world.x*.102+world.z*.14,world.y*.58+shoulder*.57));
 float air=1.-smoothstep(.842,5.39,world.y+3.16*shoulder-2.28*ribbon);
 float veil=clamp(.1+.69*air+.14*shoulder,0.,.873);
 wash=mix(wash*vec3(.91,1.11,1.176),vec3(.768,.851,.772),veil);
`;
const falls=`
 if(abs(vDetail.x-3.)<.035){
  float across=vDetail.y,fall=vDetail.z,seed=vDetail.w;
  float streamTime=valeTime*(1.37+.21*seed);
  vec2 flow=vec2(across*3.732+seed*9.17,fall*5.134-streamTime);
  float froth=grit(flow);
  float filaments=grit(flow*vec2(3.164,2.42)+vec2(.527*froth,.219*fall));
  float filament=grit(flow*vec2(4.32,.49)+vec2(froth*.414,0.));
  float margin=1.-smoothstep(.54,.994,abs(across)+fall*(.48-.862*froth));
  float thin=smoothstep(.493,.97,fall)*smoothstep(.41,.87,1.-filament);
  float white=.57*froth+.28*filament+.31*filaments;
  wash=mix(vec3(.101,.366,.414),vec3(.827,.936,.863),smoothstep(.131,1.076,white));
  wash+=vec3(.069,.068,.032)*(1.-smoothstep(.06,.26,fall));
  wash=mix(wash,vec3(.764,.881,.773),smoothstep(.67,.98,fall)*.41);
  cutaway*=margin*(.45+.53*white)*(1.-thin*.915);
  if(cutaway<.115)discard;
 }else{
  wash=mix(vec3(.394,.679,.612),vec3(.934,.972,.88),.51*coarse+.49*fine);
  cutaway*=.684;
 }
`;

// Each finish is shared across the patches using it. The eaves' player
// window and the stage's original actor cutaways still drive all solids.
export function valeFinishes(light,clock){
 const shade=openEaves(light),cache=new Map();
 const surface={timber:beams,stock:rind,rock:mountain,sky:mountain+cloudbank,falls};
 function get(kind){
  if(cache.has(kind))return cache.get(kind);
  const m=kind==='rock'?shade.material:openEaves(light).material;
  m.uniforms.passenger=shade.material.uniforms.passenger;
  m.uniforms.clearance=shade.material.uniforms.clearance;
  if(m.fragmentShader){
   if(kind==='stock'){
    m.vertexShader='attribute vec3 barkUV;varying vec3 vRind;\n'+
      m.vertexShader.replace('world = q.xyz;','vRind=barkUV;world = q.xyz;');
    m.fragmentShader='varying vec3 vRind;\n'+m.fragmentShader;
   }
   if(kind!=='stock'){
    m.defaultAttributeValues={...m.defaultAttributeValues,valeDetail:[0,0,0,0]};
    m.vertexShader='attribute vec4 valeDetail;varying vec4 vDetail;\n'+
      m.vertexShader.replace('world = q.xyz;','vDetail=valeDetail;world = q.xyz;');
    m.fragmentShader='varying vec4 vDetail;\n'+m.fragmentShader;
   }
   if(kind==='falls'){
    m.uniforms.valeTime=clock;
    m.fragmentShader='uniform float valeTime;\n'+m.fragmentShader;
   }
   const visit=m.fragmentShader.includes('#define SPRING_GROUND');
   const output=visit?'// SUN_AFTER_VALE':'gl_FragColor=vec4(c,cutaway';
   m.fragmentShader=m.fragmentShader.replace(output,`
    if(gardenSun>.001){
     vec3 dye=pow(max(paint,vec3(.001)),vec3(.4545));
     float keyLight=k*(.273+.727*h)*(.761+.306*cloud);
     vec3 wash;
     ${surface[kind]}
     float behind=focus.y-world.z;
     float distanceMist=smoothstep(6.1,26.4,behind+.32*world.y);
     float depthHaze=grit(vec2(world.x*.132+.1*world.z,world.y*.39));
     #ifdef SPRING_GROUND
       distanceMist*=1.-.65*springWeather.x;
     #endif
     wash=mix(wash,vec3(.626,.767,.71),(.28+.41*depthHaze)*distanceMist*distanceMist);
     float frontLip=smoothstep(5.,13.4,-behind);
     wash*=vec3(1.)-vec3(.245,.147,.146)*frontLip;
     c=mix(c,wash,.963*gardenSun);
    }
    `+output);
  }
  cache.set(kind,m);return m;
 }
 return {get,update:shade.update};
}
