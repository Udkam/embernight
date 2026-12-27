import {carpentry} from './festival-joinery.js';
import {limb} from './aurora-bough.js';
import {bindweed} from './petal-trellis.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos}=Math;

// X, Z, crown, projection in metres. Follow the southern fold of the
// nursery below the flowers. Leave a deep notch under the split root
// and end before the live bridge, including its unraised silhouette.
const southern=[
 [233.68,-126.41,-.61,.44],[234.17,-126.24,-.43,.72],[234.73,-126.1,-.39,.65],
 [235.06,-125.95,-.54,.81],[235.65,-125.78,-.29,.92],[236.22,-125.44,-.35,.84],
 [236.66,-125.17,-.44,.48],[237.03,-124.98,-.31,.61],[237.74,-124.73,-.22,.81],
 [238.06,-124.53,-.18,.74],[238.52,-124.63,.02,.59],[239.19,-124.76,-.04,.93],
 [239.68,-124.69,.07,1.02],[240.13,-124.69,.15,.83],[240.53,-124.36,.32,.94],
 [241.18,-123.88,.43,1.29],[241.62,-123.67,.36,1.21],[242.02,-123.53,.21,.78],
 [242.26,-123.31,.32,.88],[243.1,-123.38,.53,1.43],[243.58,-123.33,.58,1.26],
 [243.98,-123.35,.42,.88],[244.42,-123.51,.21,.71],[244.81,-123.54,.27,.9],
 [245.32,-123.41,.49,1.24],[245.96,-123.25,.61,1.46],[246.4,-123.33,.5,1.18],
 [246.69,-123.34,.41,.83],[247.02,-123.36,.29,.74],[247.21,-123.36,.08,.42]
];
// Wrap around the short east face of the Petals island. The ends dive
// into the existing bank above the inlet and beside the diagonal bridge.
const elbow=[
 [233.59,-126.69,-.27,.38],[233.53,-126.41,-.11,.64],[233.48,-126.08,.03,.78],
 [233.42,-125.44,.16,.91],[233.37,-125.13,.09,.63],[233.31,-124.91,-.08,.57],
 [233.25,-124.47,-.16,.76],[233.24,-124.05,-.33,.43],[233.2,-123.82,-.7,.22]
];
const strata=['607061','818453','647659','53665f','33444b','4c675f',
 '617467','374e59','264152','1e3544'];
const bark=['503730','77513a','ae8555','90633f','634331','412e31'];

function bank(face,stations,east){
 let prev;
 for(const [i,[x,z,h,reach]]of stations.entries()){
  const cut=.11*sin(1.43*i)+.063*cos(.93*i);
  const tilt=.084*cos(2.13*i)+.057*sin(.45*i);
  const at=(r,t)=>{
   const d=reach*r;
   return [east?x+d:x,water+(h-water)*t,east?z:z+d];
  };
  // A shallow weathered cap, an undercut in the softer blue bed and a
  // second, lower outcrop. The two fracture lines wander independently.
  const row=[at(east?-.024:-.24,.81),at(.03,1),at(.29+cut,.976),at(.39+cut,.91),
   at(.34+cut,.72+tilt),at(.28,.6+tilt),at(.57-tilt,.57+tilt),
   at(.76-tilt,.49+tilt),at(.71+cut,.22),at(.99-cut,.034),at(1.13,-.34)];
  if(prev)for(const [j,c]of strata.entries())
   face([prev[j],row[j],row[j+1],prev[j+1]],c,0,.921+.113*sin(1.637*i+.91*j));
  prev=row;
 }
}

// Split plates lean out of the two exposed beds. Shear their broken
// fronts down into the parent rock, leaving a narrow dark joint below.
const rim=[[-.91,-.21],[-.66,.56],[.11,.88],[.63,.72],[.97,.21],[.71,-.68],[-.42,-.79]];
function plate(face,[x,z,h,w,d,depth,dip],i){
 const wet=h<-.51;
 const cap=wet?'566d69':['778658','8c8a64','688062','677873'][i%4];
 const rows=rim.map(([u,v],j)=>{
  const shear=.09*sin(i*2.39+j*1.64),tip=x+w*(u+shear),edge=z+d*(v+shear);
  const top=h+dip*u-depth*(.17*v+shear);
  return [[x+w*u*.83,top,z+d*v*.77],[tip,top-depth*.19,edge],
    [tip+.087*w,top-depth*.74,edge-d*.11],[x+w*u*.64,top-depth,z+d*v*.41]];
 });
 for(const [j,p]of rows.entries()){
  const q=rows[(j+1)%rows.length],shade=.88+.121*cos(2.98*i+j*1.36);
  face([[x,h+.081*depth,z],p[0],q[0]],cap,0,shade);
  face([p[0],p[1],q[1],q[0]],wet?'526c73':'878967',0,shade);
  face([p[1],p[2],q[2],q[1]],wet?'36535c':'475959',0,shade);
  face([p[2],p[3],q[3],q[2]],'2c404b',0,shade);
  face([p[3],q[3],[x,h-depth,z]],'26373d',0,.8);
 }
}
const plates=[
 [233.93,-125.63,.12,.46,.62,.69,-.11],[233.91,-124.63,-.49,.4,.57,.73,-.14],
 [234.39,-125.66,-.67,.58,.45,.58,.08],[235.79,-125.18,-.58,.87,.4,.65,.12],
 [237.18,-124.59,-.74,.61,.39,.48,.1],[238.35,-124.27,-.38,.71,.39,.67,.11],
 [238.89,-124.02,-.82,.63,.36,.46,-.05],[239.92,-124.3,-.28,.69,.41,.62,-.16],
 [240.78,-123.96,.19,.84,.49,.58,.19],[241.26,-122.99,-.43,.66,.58,.81,-.12],
 [241.76,-122.63,-.88,.43,.47,.49,-.07],[242.91,-123.19,.48,.79,.56,.64,.11],
 [243.72,-122.69,-.08,.86,.6,.87,-.22],[243.22,-122.14,-.67,.71,.49,.64,-.14],
 [244.26,-122.66,-.65,.51,.38,.57,.04],[245.3,-123.22,.32,.88,.56,.72,.25],
 [245.95,-122.48,-.17,.97,.63,.86,-.19],[245.17,-122.26,-.79,.52,.43,.49,.02],
 [246.34,-122.09,-.75,.74,.49,.58,-.16],[246.69,-123.06,.18,.47,.42,.66,-.18],
 // A few thin splinters caught in the seams where the steep beds meet.
 [235.05,-125.66,-.46,.32,.33,.38,-.08],[239.72,-123.66,-.78,.46,.27,.41,.13],
 [240.42,-123.84,-.31,.37,.26,.33,.09],[241.95,-122.82,-.71,.46,.37,.38,.14],
 [244.87,-122.81,-.28,.42,.26,.31,-.13]
];

function tendrils(b){
 const stock=(points,n=6)=>limb(b,points,n,bark);
 // Branches run across the grain, grip a projecting stone, then vanish
 // into a cleft or the water. Neither end points across the channel.
 const knee=[241.39,.45,-123.54,.17],heel=[241.89,-.39,-122.72,.129];
 stock([[240.13,.11,-124.87,.22],[240.68,.4,-124.06,.216],knee,
  [241.68,.18,-123.18,.154],heel,[241.58,-.73,-122.34,.094],[241.26,water-.14,-122.27,.05]]);
 stock([knee,[241.97,.41,-123.29,.1],[242.28,.28,-123.12,.072],[242.39,-.16,-122.9,.022]],5);
 stock([heel,[242.23,-.66,-122.61,.075],[242.59,-.75,-122.25,.043],[242.72,-.94,-122.27,.009]],4);
 const knot=[245.07,.29,-122.93,.16];
 stock([[246.34,.34,-123.54,.21],[245.8,.66,-123.04,.18],knot,
  [244.55,-.18,-122.81,.133],[244.31,-.48,-122.38,.084],[243.89,water-.07,-122.23,.031]]);
 stock([knot,[245.46,.13,-122.62,.1],[245.94,-.19,-122.09,.076],
  [246.27,-.42,-121.92,.043],[246.45,-.86,-121.73,.018]],5);
 stock([[233.53,-.17,-126.39,.14],[233.78,.12,-125.83,.118],[234.28,-.11,-125.35,.11],
  [234.11,-.61,-125.04,.067],[234.28,water-.08,-124.87,.026]],5);
}

function hangingLeaves(b){
 const {leaf}=bindweed(b),{face}=carpentry(b);
 const tufts=[[234.18,.07,-125.69,.48],[238.44,-.37,-124.15,.35],
  [240.89,.55,-123.74,.47],[241.42,-.52,-122.76,.43],[243.36,.53,-123.03,.54],
  [243.79,-.16,-122.45,.38],[245.74,.67,-122.88,.41],[246.44,-.3,-122.24,.38]];
 for(const [k,[x,h,z,size]]of tufts.entries()){
  const base=[x,h-.048,z];
  for(let j=0;j<4;j++)leaf(base,size*(.68+.32*cos(2.87*j+k)),.31+.81*j,k*4+j,j%2?.31:.07);
  for(let j=0;j<7;j++){
   const w=size*(.63+.37*sin(j*2.89+k)),u=(j-3)*size*.178;
   const tip=[x+u*1.23,h-w*1.17,z+size*.79+.07*cos(j)];
   const p=[x+u,h-w*.23,z+size*.68],q=[p[0]+.056,p[1]-.045,p[2]+.02];
   face([base,p,q],j%3?'728955':'8e964d');
   face([p,tip,q],j%2?'416859':'57784d');
  }
 }
}

export function buildSpringScarp(b){
 const {face}=carpentry(b);
 bank(face,southern,false);
 bank(face,elbow,true);
 for(const [i,p]of plates.entries())plate(face,p,i);
 tendrils(b);
 hangingLeaves(b);
}

export function scarpSurface(m){
 m.uniforms.printGain={value:0};
 return m;
}
