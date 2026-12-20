import {Vector4} from '../../vendor/three.min.js';
import {pigments,soak} from '../shore-pigment.js';
import {seedTerrace,rainTerrace,sunCopy} from './nursery-way.js';
import {gradeProfile} from './graded-path.js';
import {carpentry} from './festival-joinery.js';

const mark='if(wick.w>.001)';
const waterline=`
 uniform vec4 dawnWater;
 uniform vec4 dawnWake;
 float floodLine(vec2 p){
  float curl=grit(p*vec2(.387,.583))-.5;
  float drag=grit(p*vec2(1.211,1.918)+.352*curl)-.5;
  vec2 basin=vec2(p.x-.372*p.y+.552+.737*sin(p.y*.56),p.y+3.43);
  float lip=(length(basin*vec2(.125,.112))-1.)*7.38;
  float cove=(length((p-vec2(1.16,-8.33))*vec2(.179,.207))-1.)*3.58;
  lip=min(lip,cove);
  float bend=1.181+1.047*sin(.467*p.y+.738);
  bend=mix(bend,1.536+.259*max(0.,p.y-20.5)+.297*sin(p.y*.917),smoothstep(15.,23.,p.y));
  float run=abs(p.x-bend)-.68-.83*smoothstep(6.,10.,p.y)-.924*smoothstep(13.,19.,p.y)+1.147*smoothstep(22.,29.,p.y);
  float ditch=max(1.671-p.y,run);
  float bank=min(lip,ditch)+.847*curl+.417*drag;
  return bank;
 }
 float gardenEdge(vec2 q){
  vec2 p=abs(q);
  return min(min(13.595-p.x,11.927-p.y),
   min(dot(vec2(.8275,.5616),vec2(13.595,2.982)-p),dot(vec2(.463,.8864),vec2(9.79,8.589)-p)));
 }
 vec3 pondPaint(vec2 q,float edge){
  float s=dawnWater.x,lightUp=dawnWater.y,battle=dawnWater.z;
  float tide=grit(q*.343);
  float curl=grit(q*vec2(.947,4.371)+tide*.526);
  float ripple=grit(q*vec2(1.497,18.631)+curl*.231+vec2(0.,s*.179));
  float salt=smoothstep(.637,.925,ripple)*smoothstep(.36,.81,curl);
  float line=floodLine(q);
  float water=1.-smoothstep(-.047,.063,line);
  float silt=1.-smoothstep(.043,1.317,line);
  float north=smoothstep(3.74,13.11,-q.y+tide*1.94);
  float run=exp(-1.18*abs(q.x-1.6-1.87*sin(.431*q.y-1.18)));
  vec3 mud=mix(vec3(.284,.243,.188),vec3(.156,.164,.173),silt*.881);
  float worn=smoothstep(.71,1.75,abs(q.y+.316*q.x-1.119))*.226;
  mud+=vec3(.094,.087,.057)*(1.-worn)*(1.-silt);
  float loam=grit(vec2(1.267*q.x,.734*q.y)+1.137*tide);
  mud*=.632+.204*tide+.263*loam+.156*curl;
  mud=rubbed(mud,q+vec2(.18*q.y,.131*q.x),false,.649);
  vec3 pool=mix(vec3(.102,.157,.171),vec3(.053,.085,.121),north);
  pool+=vec3(.051,.061,.089)*run+.071*(tide-.57);
  pool+=vec3(.149,.165,.169)*salt*(.386+.712*tide);
  pool+=vec3(.026,.047,.055)*curl+.021*(ripple-.5);
  float glass=exp(-abs(q.x-1.573+.436*q.y+.656*(curl-.5))*1.483);
  pool+=vec3(.351,.168,.053)*glass*lightUp*(.587+tide+.357*salt)*north;
  float distanceToFoot=length(q-dawnWake.xy);
  float ring=exp(-abs(distanceToFoot-dawnWake.z*1.471)*32.)*(1.-dawnWake.z);
  pool+=vec3(.191,.251,.259)*ring*dawnWake.w;
  vec3 soil=mix(mud,pool,water);
  soil+=exp(-13.32*abs(line-.027))*vec3(.147,.157,.124)*(.273+.727*ripple);
  float mouth=min(abs(q.x-1.31),abs(q.y-2.13+.339*(q.x+7.3)));
  float exposed=1.-smoothstep(.49,3.69,mouth+.526*(tide-.5));
  float bank=1.-smoothstep(-.63,2.394,edge+1.079*tide);
  vec3 margin=mix(vec3(.094,.126,.131),vec3(.218,.219,.247),exposed);
  margin*=.74+.23*curl+.139*ripple;
  margin=mix(margin,mud,smoothstep(12.4,17.9,q.y)*.77);
  soil=mix(soil,margin,bank*(1.-water*.671));
  vec2 reach=q-vec2(7.434,-11.22);
  float paneLight=exp(-.513*length(vec2(reach.x+.572*reach.y,reach.y*.561)));
  soil+=vec3(.499,.18,.054)*paneLight*lightUp*(.842+.289*curl+.567*salt*water);
  soil*=1.-.254*(1.-lightUp)*paneLight;
  // Exposed mud holds puddles of the four pressed seats. The soft
  // mark stays put in battle, independent of the directional shadow.
  float hollow=min(length(q-vec2(8.61,0.))-1.26,length(q-vec2(-4.30,6.2))-1.04);
  hollow=min(hollow,min(length(q-vec2(-4.3,-6.2))-1.04,length(q-vec2(-.981,8.423))-.71));
  soil*=1.-.467*(1.-smoothstep(-.112,1.17,hollow+.696*(loam-.5)));
  soil*=1.-.187*north;
  return mix(soil,soil*vec3(.634,.681,.773)+vec3(.024,.023,.025),battle);
 }
`;

function withBasin(source){
 return source.replace(/void main\(\)\s*\{/,header=>waterline+header);
}
export function dawnFloor(m,rain=false){
 if(!m.uniforms.tidePigment){pigments(m);soak();}
 m.uniforms.dawnWater={value:new Vector4()};
 m.uniforms.dawnWake={value:new Vector4()};
 if(m.fragmentShader)m.fragmentShader=withBasin(m.fragmentShader).replace(mark,`
  {
   vec2 q=world.xz-vec2(265.,-139.);
   float edge=gardenEdge(q);
   float joint=${rain?'1.-smoothstep(27.66,30.36,q.y+.263*coarse)':'smoothstep(-4.51,-.226,edge)'};
   float level=smoothstep(-.816,-.014,world.y${rain?'+.735*smoothstep(11.48,18.,q.y)':''});
   float dark=.676+.324*h;
   vec3 clay=pondPaint(q,edge)*dark+vec3(.213,.084,.037)*warm;
   float stain=grit(q*vec2(.522,1.822)+coarse*.373);
   vec3 side=mix(vec3(.038,.051,.074),vec3(.081,.093,.084),stain);
   side+=vec3(.067,.089,.071)*exp(-12.891*abs(world.y+1.112+.147*(stain-.441)));
   c=mix(c,mix(side,clay,level),joint);
  }
  if(wick.w>.001)`);
 return m;
}
export function dawnLanding(m,way,b){
 if(![seedTerrace,rainTerrace,sunCopy].includes(way.slug))return;
 const rain=way.slug===rainTerrace;
 dawnFloor(m,rain);
 if(!rain||!b)return;
 // Below the original survey. The approaching runnel carves a wider
 // channel into the south silt where the graded walk sinks to -0.735 m.
 const {face}=carpentry(b);
 for(const d of [-1,1]){
  let prev;
  for(let i=0;i<=54;i++){
   const y=-127.773+i*.334,axis=266.61+.231*Math.max(0,y+118.801);
   let l=0,r=9;
   for(let j=0;j<13;j++){
    const u=(l+r)/2;
    if(gradeProfile(way.nursery,axis+u*d,y).edge>=0)l=u;else r=u;
   }
   const x=axis+r*d,h=gradeProfile(way.nursery,x,y).floor;
   const stretch=.131+Math.sin(i*Math.PI/54)*(.973+.297*Math.sin(i*.618+d)+.139*Math.cos(i*1.617));
   const at=(w,z)=>[x+d*w*stretch,z,y];
   const row=[at(-.129,h-.172),at(.11,h-.058),at(.391,h-.119*stretch-.062),
    at(.74,h-.178*stretch-.122),at(1.142,-1.092),at(1.43,-1.382)];
   if(prev)for(const [k,c]of ['524132','63543e','4d4939','343e39','30373e'].entries())
    face([prev[k],row[k],row[k+1],prev[k+1]],c,0,.863+.117*Math.sin(i+k));
   if(stretch>.48&&(d<0&&i<21||d>0&&i>19)&&i%6!==1){
    const [u,bed,v]=row[2];
    for(let j=0;j<4;j++){
     const dx=.121+.143*Math.sin(i+j*1.827)**2;
     const tip=[u+d*dx,bed+.17+.329*Math.sin(i*.327+j*1.981)**2,v+.341*Math.cos(i*3.24+j)];
     const vein=[u+.083*d,bed+.174,v+.076];
     face([vein,tip,[u+.041*d,bed,v+.049]],j%2?'52624a':'435d4b');
     face([[u,bed-.04,v-.041],vein,tip],j%2?'7e7848':'6b7d54',0,.849);
    }
   }
   prev=row;
  }
 }
}

export function paperGlow(m,floor){
 m.uniforms.printGain={value:0};
 m.uniforms.dawnWater=floor.uniforms.dawnWater;
 if(!m.fragmentShader)return m;
 m.fragmentShader='uniform vec4 dawnWater;\n'+m.fragmentShader.replace(mark,`
  {
   vec3 wood=world-vec3(265.,0.,-139.);
   vec3 ledge=wood-vec3(8.064,1.561,-12.549);
   float window=exp(-.383*length(ledge*vec3(.784,1.527,1.613)));
   float ink=grit(vec2(wood.x*.46,wood.z*2.31+wood.y*3.791)+.927*coarse);
   c*=vec3(1.154,.951,.914)*(.896+.207*ink);
   c*=1.-.344*window*(1.-dawnWater.y);
   c+=vec3(.49,.167,.044)*window*dawnWater.y;
  }
  if(wick.w>.001)`);
 return m;
}

// Mirror about the water plane, then intersect the view ray with the
// water. The view matrix supplies the angle on both camera layouts.
// Only ink within the wet basin survives. No extra pass or screen image.
export function silverImage(m,floor,flowers){
 m.uniforms.printGain={value:0};
 m.uniforms.dawnWater=floor.uniforms.dawnWater;
 m.uniforms.dawnWake=floor.uniforms.dawnWake;
 m.uniforms.flowerOnly={value:flowers};
 if(!m.vertexShader||!m.fragmentShader)return m;
 m.vertexShader='uniform vec4 dawnWater,dawnWake;uniform float flowerOnly;\n'+m.vertexShader.replace('world = q.xyz;',`
   vec3 eyeRay=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
   float elevation=max(0.,q.y);
   q.xz+=eyeRay.xz*(elevation/max(.38,eyeRay.y));
   float r=length(q.xz-vec2(265.,-139.)-dawnWake.xy);
   float lens=exp(-abs(r-1.471*dawnWake.z)*3.)*dawnWake.w*(1.-dawnWake.z);
   float pulse=sin(5.*q.z+q.x*1.37+dawnWater.x);
   q.x+=pulse*(.022+.109*lens);
   q.y=.024+.009*flowerOnly-.00074*elevation;
   world=q.xyz;
 `);
 pigments(m);
 m.fragmentShader='uniform float flowerOnly;\n'+withBasin(m.fragmentShader).replace(mark,`
  {
   vec2 pond=world.xz-vec2(265.,-139.);
   float edge=gardenEdge(pond);
   float tide=floodLine(pond);
   if(edge<.033||tide>-.046)discard;
   vec3 bed=pondPaint(pond,edge)*(.676+.324*h)+vec3(.213,.084,.037)*warm;
   float warp=grit(pond*vec2(.941,13.34)+vec2(0.,dawnWater.x*.158));
   float paintMask=smoothstep(-.06,.491,-tide)*(1.-.926*dawnWater.z);
   float foot=length(pond-dawnWake.xy);
   paintMask*=.27+.73*smoothstep(.461,1.376,foot);
   vec3 branch=vec3(.025,.044,.058)+.118*base;
   vec3 lily=base*vec3(.811,.861,.917)*(.827+.247*warp);
   vec3 foil=vec3(.544,.281,.051)+base*vec3(.522,.609,.532);
   float pigment=flowerOnly>1.5?dawnWater.w:flowerOnly>.5?.521+.386*dawnWater.y:.696;
   vec3 mirror=flowerOnly>1.5?foil:flowerOnly>.5?lily:branch;
   c=mix(bed,mirror,paintMask*pigment*(.633+.363*warp));
  }
  if(wick.w>.001)`);
 return m;
}
