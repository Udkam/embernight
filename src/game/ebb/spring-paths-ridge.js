import {section} from '../tide/town-layout.js';
import {gradeProfile} from './graded-path.js';
import {carpentry,interp} from './festival-joinery.js';
import {limb} from './aurora-bough.js';
import {bindweed} from './petal-trellis.js';
import {ebbEstuarySurface as water} from './depth.js';
import {growRind} from './spring-paths-rind.js';

const {abs,cos,sin,hypot,min,max,ceil,PI}=Math;
const clip=t=>max(0,min(1,t));
const easing=t=>{const a=clip(t);return a*a*(3-2*a);};

// Walk the survey in metres. Average the direction through a bend but
// retain the exact centreline. Each flank stops at its own swept edge.
export function pathSections(way,ridge=false){
 const o=way.nursery,knots=o.points,stations=[0];
 for(let i=1;i<knots.length;i++){
  const [x,z]=knots[i],a=knots[i-1];
  stations.push(stations[i-1]+hypot(x-a[0],z-a[1]));
 }
 const length=stations.at(-1),n=ceil(length/.345);
 function centre(d){
  let i=1;
  while(i<stations.length-1&&stations[i]<d)i++;
  return interp(knots[i-1],knots[i],(d-stations[i-1])/(stations[i]-stations[i-1]));
 }
 return Array.from({length:n+1},(_,i)=>{
  const d=length*i/n,[x,z]=centre(d);
  const a=centre(max(0,d-1.54)),b=centre(min(length,d+1.54));
  const span=hypot(b[0]-a[0],b[1]-a[1]),nx=(a[1]-b[1])/span,nz=(b[0]-a[0])/span;
  function width(side){
   let lo=0,hi=way.width;
   for(let round=0;round<10;round++){
    const w=(lo+hi)*.5;
    if(section(o,x+side*nx*w,z+side*nz*w).edge>0)lo=w;else hi=w;
   }
   // Keep the chord between successive slices outside the swept edge.
   return hi+.017;
  }
  const left=width(-1),right=width(1);
  // Bury the western cut inside the high road. At the other end the
  // old diagonal's timbers pass intact over the taper of the root.
  const west=easing((1.7-d)/.87),east=easing(1-(length-d)/1.1);
  const bury=ridge?.164*west+.183*east:.044*west+.044*east;
  function at(u,h=0){
   const w=u*(u<0?left:right),xx=x+w*nx,zz=z+w*nz;
   const floor=gradeProfile(o,xx,zz).floor;
   return [xx,floor+h-bury,zz];
  }
  return {d,at};
 });
}

const sapwood=['493936','704932','4d3630','795039','986444','ad815d',
 '98694b','794f36','493129','694332','40322c'];
const under=['504235','41322e','323335','283e43','344641','513f30','4a4738'];
const bark=['674a35','8d6441','46382e','624c36','503930','3b4137'];

// One hollow old bole, scoured smooth by feet. The sapwood widens at
// the saddle and curves around a scar left by a much younger branch.
function crossSection({d,at}){
 const knot=Math.exp(-((d-11.03)**2)*.62);
 const shoulder=easing((3.65-d)/.84);
 const crown=[-1,-.87,-.745,-.681,-.42,-.236,.137,.411,.637,.716,.895,1];
 const lift=[-.041,-.009,.018,-.006,.014,.025,.021,.009,-.015,.02,-.002,-.038];
 const row=crown.map((u,k)=>{
  const grain=.113*sin(.71*d+1.42*u)+.055*cos(1.63*d-2*u)+.121*knot*sin(3*u+1.6);
  const ripple=.006*cos(d*2.34+u*5)+.003*sin(.89*d-8*u);
  const h=lift[k]+ripple;
  // Three unequal fingers surface through the paving at the west fork.
  const split=easing((2.03-d)/.49)*(.047+.045*sin(u*10+d));
  return at(u+(1-u*u)*grain,h+shoulder*(.036-.068*u**18-h)-split);
 });
 const belly=1.17+.218*sin(.73*d)+.144*cos(1.27*d)+.56*knot;
 const lip=1.046+.053*sin(2.61*d);
 for(const [u,h]of [[lip,-.224],[.855,-.63*belly],[.264,-belly],
  [-.428,-.89*belly],[-.875,-.661],[-1.042,-.247]])row.push(at(u,h));
 return row;
}

function grainScars(rows,face){
 for(let j=0;j<13;j++){
  const start=9+(j*17)%47,count=4+(j*3)%8;
  const base=-.842+((j*7)%23)*.047;
  let prior;
  for(let i=0;i<=count;i++){
   const {at,d}=rows[start+i];
   const u=base+.087*sin(d*.764+base)+.024*cos(d*1.707+j);
   const half=.002+(.017+.028*sin(j*3.61)**2)*sin(PI*i/count);
   const h=abs(u)>.76?.013:.031;
   const side=[at(u-half,h),at(u+.29*half,h+.004),at(u+half,h-.002)];
   if(prior){
    face([prior[0],prior[1],side[1],side[0]],j%3?'512f25':'76523c');
    face([prior[1],prior[2],side[2],side[1]],j%3?'a96c39':'c49257');
   }
   prior=side;
  }
 }
}

// The weight goes into two uneven buttresses. Their dark feet disappear
// beneath the waterline. A few thin living shoots remain outside the lip.
function buttresses(b,rows){
 const {leaf}=bindweed(b),row=t=>rows[Math.round(t*(rows.length-1))].at;
 for(const [t,side,size]of [[.309,-1,.84],[.633,1,1.02]]){
  const at=row(t),knee=row(t-.048),toe=row(t+.054);
  const a=at(.36*side,-size-.25),c=knee(.68*side,-size-.82),p=toe(.83*side,-1.64);
  const foot=[p[0],water-.24,p[2]];
  limb(b,[[...a,size],[...c,.86*size],[...interp(c,foot,.57),size*.57],[...foot,.41*size]],8,bark);
  const spur=at(side*1.28,-.872);
  limb(b,[[...c,.357],[...spur,.241],[...row(t+.049)(side*1.12,-.539),.061]],5,bark);
 }
 for(const [t,s]of [[.247,1],[.449,-1],[.654,-1],[.746,1]]){
  const a=row(t)(.947*s,-.258),joint=row(t+.014)(1.233*s,-.127);
  const tip=row(t+.048)(1.392*s,.134),twig=row(t+.007)(1.412*s,.039);
  limb(b,[[...a,.101],[...joint,.064],[...tip,.012]],5,bark);
  limb(b,[[...joint,.033],[...twig,.009]],4,bark);
  for(const [i,p]of [tip,twig,joint].entries())leaf(p,.258+.057*i,s*(.82+.583*i),i+3,.061);
 }
}

// Tuck a dark tenon under the diagonal's 63–64 mm low boards. Their
// narrow open joints must not expose the much deeper end of the trunk.
function tenon(way,face){
 const [x,z]=way.points.at(-1),r=way.width*.5+.02;
 const h=gradeProfile(way.nursery,x,z).floor-.068;
 face(Array.from({length:16},(_,i)=>{
  const a=i*PI/8;
  return [x+r*cos(a),h,z+r*sin(a)];
 }),'403024');
}

export function buildSpringRidge(batch,way){
 const {face}=carpentry(batch),rows=pathSections(way,true),colours=[...sapwood,...under];
 let prior;
 for(const item of rows){
  const row=crossSection(item);
  if(prior)for(let j=0;j<row.length;j++){
   const k=(j+1)%row.length;
   const shade=.936+.084*cos(item.d*1.473+j*.763)+.046*sin(item.d*2.26-j*1.104);
   face([prior[j],prior[k],row[k],row[j]],colours[j],0,shade);
  }
  prior=row;
 }
 grainScars(rows,face);
 growRind(batch,rows,way.nursery);
 buttresses(batch,rows);
 tenon(way,face);
}

// Preserve the stage's lighting, haze, shadow and reflection passes. The
// close grain is stationary in world space and fades out at a distance.
export function ridgeSurface(material){
 if(!material.fragmentShader?.includes('#define SPRING_GROUND')||
    material.fragmentShader.includes('vec2 trunk=world.xz'))return material;
 const output='gl_FragColor=vec4(c,cutaway*fade';
 material.fragmentShader=material.fragmentShader.replace(output,`
   {
    vec2 trunk=world.xz-vec2(236.4,-110.5);
    float along=trunk.x;
    float fibre=trunk.y-.17*along+.51*min(0.,along+4.)+
      .38*max(0.,along-4.9)+1.35*max(0.,along-9.3);
    float knot=grit(vec2(.68*along,1.57*fibre));
    float bark=fibre+.26*(knot-.5)+.097*sin(1.43*along+2.*fibre);
    float line=bark*27.+world.y*2.6+sin(1.74*along+fibre);
    float visible=1.-smoothstep(1.2,3.8,fwidth(line));
    float timber=smoothstep(.013,.073,paint.r-paint.b);
    float grain=grit(vec2(.91*along,8.6*bark)+.21*coarse);
    float split=visible*smoothstep(.52,.94,sin(line+.68*sin(2.73*line)));
    float moss=smoothstep(.64,1.07,abs(fibre))*smoothstep(.54,.81,.63*knot+.37*coarse);
    c*=1.+timber*(.24*(grain-.5)-.32*split*(.33+.67*fine)-.095);
    c=mix(c,c*vec3(.44,.87,.78)+vec3(.014,.047,.026),moss*timber);
    float sap=smoothstep(.61,.79,paint.r)*(1.-smoothstep(.051,.13,paint.b));
    c=mix(c,vec3(1.,.676,.267),.46*sap);
   }
   `+output);
 return material;
}
