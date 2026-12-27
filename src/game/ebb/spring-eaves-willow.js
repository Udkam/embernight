import {BufferAttribute} from '../../vendor/three.min.js';
import {limb,ring} from './aurora-bough.js';
import {carpentry} from './festival-joinery.js';
import {vertexTable} from './morning-vale-relief.js';
import {springBough} from './spring-bough.js';

const {sin,cos,PI,min,max,hypot,ceil}=Math;
const bark=['49373a','60483e','725443','876b4f','5a443b','3a3032','483732','745b45','483635'];
const ochre=['69523c','a38859','896949','534039','413237','503c35'];
const moss=['425147','728052','88854c','414b39','414236'];
const fork=([x,y,z],r)=>[x,y,z,r];

// Stations are in the posthouse frame, X / height / Z / radius. The
// submerged end and the three root toes follow the north-west rock shelf.
function timber(b,grain){
 const stock=[[-9.08,-.34,-9.67,.51],[-9.1,.52,-9.52,.83],[-9.43,1.13,-9.46,.58],
  [-9.71,1.59,-9.6,.6],[-9.65,1.96,-9.72,.48],[-9.77,2.52,-9.76,.65],
  [-9.51,2.98,-9.58,.57],[-8.89,3.22,-9.11,.43],[-8.69,3.79,-9.14,.34],
  [-8.74,4.14,-9.41,.39],[-8.21,4.64,-9.63,.198],[-7.32,4.77,-9.88,.107],[-6.61,5.41,-9.99,.035]];
 // The long bole carries the same torn plates and hollow knots as the
 // old tree at the ferry. Keep its upper elbow behind the tile wing.
 const {branch}=springBough(carpentry(b).face,grain);
 branch(stock,9,true);
 for(const toe of [
  [[-9.17,1.06,-8.93,.25],[-8.78,.78,-8.73,.18],[-8.66,.34,-8.41,.12],[-8.07,-.43,-8.21,.026]],
  [[-9.69,1.29,-9.36,.27],[-9.79,.83,-9.28,.23],[-10.43,.62,-9.66,.11],[-10.69,.01,-9.92,.04]],
  [[-9.07,.92,-9.66,.35],[-8.46,.79,-9.58,.19],[-7.84,.51,-9.91,.11],[-7.72,.04,-9.8,.03]]
 ])limb(b,toe,5,bark);
 limb(b,[[-9.23,.31,-8.94,.05],[-9.54,1.11,-8.97,.15],[-9.96,1.57,-9.16,.107],
  [-10.06,1.91,-9.39,.047],[-10.23,2.39,-9.49,.023]],4,moss);
 const west=[fork(stock[6],.38),[-10.22,3.57,-8.83,.327],[-10.61,4.02,-8.17,.219],
  [-11.32,4.48,-8.06,.257],[-11.92,5.27,-7.28,.137],[-13.19,5.32,-7.58,.036]];
 const near=[fork(west[2],.213),[-11.07,4.49,-7.22,.16],[-10.72,4.55,-6.21,.161],
  [-11.04,4.69,-5.26,.097],[-11.98,4.19,-4.48,.029]];
 const lintel=[fork(stock[7],.346),[-8.55,3.34,-8.14,.277],[-7.9,3.23,-7.32,.187],
  [-8.06,3.52,-6.17,.159],[-7.48,3.74,-4.85,.093],[-6.65,3.55,-4.25,.026]];
 const high=[fork(lintel[3],.109),[-8.45,4.23,-5.97,.084],[-8.05,4.69,-5.39,.045],[-7.49,4.61,-4.96,.015]];
 const billow=[fork(near[2],.096),[-10.19,4.7,-5.83,.08],[-9.91,4.57,-4.97,.052],[-9.46,4.79,-4.55,.021]];
 for(const arm of [west,lintel,near])limb(b,arm,6,bark);
 for(const twig of [high,billow,[fork(west[1],.15),[-10.27,3.84,-8.64,.085],
  [-10.61,4.47,-8.76,.043],[-10.43,4.79,-8.74,.014]],
  [fork(stock[9],.161),[-9.33,4.29,-9.04,.104],[-9.51,4.89,-8.78,.079],[-9.89,5.16,-8.56,.018]]
 ])limb(b,twig,5,ochre);
 return {stock,west,near,lintel,high,billow};
}

function rind(mesh,grain){
 const {position:p,color:c,normal:n}=mesh.geometry.attributes;
 for(let i=0;i<p.count;i++){
  const data=grain.get(p.getX(i),p.getY(i),p.getZ(i));
  if(!data)continue;
  const [arc,u,v,x,y,z,kind,ao]=data;
  const line=sin(6*u+7*v+arc*.47)+.38*cos(11*u+2.1*arc);
  const wear=(kind===1?.79+.21*line:1)*ao;
  c.setXYZ(i,c.getX(i)*wear,c.getY(i)*wear*1.04,c.getZ(i)*wear*1.17);
  if(kind===1){
   const side=n.getX(i)*x+n.getY(i)*y+n.getZ(i)*z<0?-1:1;
   n.setXYZ(i,x*side,y*side,z*side);
  }
 }
}

// The low banks cast cool colour into the undersides. Turn a few blades
// up towards the west light to show their paler reverse.
const leafPairs=[['244140','1c3036'],['3a5a4f','233e40'],['637960','364f49'],
 ['9a9c66','536653'],['c4b477','797e52']];
function foliage(b,arms,wind){
 const {face}=carpentry(b);
 let key=0;
 function switchlet([x,y,z],dx,dy,dz,bow,tint){
  const seed=++key*2.39996,fall=hypot(dx,dy,dz),n=ceil(4.56*fall)+4;
  const phase=.59*x-.31*z+.31*sin(seed);
  function flex(p,t,l=0){
   const k=t*t*(3-2*t),a=phase+1.43*t+.37*l;
   const r=(.035+.043*min(2,fall))*k+.023*l;
   wind.set(p,[[r*cos(a),.14*r*sin(a),.37*r*sin(a)],[r*sin(a),-.14*r*cos(a),-.37*r*cos(a)]]);
   return p;
  }
  let last;
  for(let j=0;j<=n;j++){
   const t=j/n,s=sin(PI*t),trail=1-(1-t)**1.73;
   const u=x+dx*trail+bow*s+.046*sin(6*t+seed)*s;
   const h=y-dy*t*t+.113*s,v=z+dz*t+.15*s*sin(seed);
   const r=.018*(1-.81*t);
   const row=[flex([u-r,h,v],t),flex([u+r,h,v-.013],t)];
   if(last)face([last[0],last[1],row[1],row[0]],t<.29?'6c5b3c':'56653a');
   last=row;
   if(!j)continue;
   // Spiral the blades about the switch. The last few are narrower, more
   // widely separated and pulled further down by their own weight.
   const a=seed+j*2.41+.42*sin(j*3.77),turn=cos(a);
   const length=(.57+.16*sin(j*4.14+seed))*(1-.48*t**3);
   const span=length*(.79-.53*t),w=.046+.053*(1-t)+.013*sin(1.1*a);
   const reach=span*turn+.24*dx*(1-t),depth=span*(.28+.56*sin(a));
   const low=length*(.53+.46*t),hook=.063*turn;
   const mid=(offset,d)=>flex([u+reach*.54+hook+w*offset,h-low*.37+offset*reach*.15,
    v+depth*.48+d+offset*w*.31],t,.51);
   const root=flex([u,h,v],t),ridge=mid(0,.023);
   const tip=flex([u+reach+.55*hook,h-low,v+depth],t,1);
   const index=min(4,max(0,tint+Math.round(.73*sin(a)+.48*cos(j*2.25)+1.46*t-.54)));
   const [sun,shade]=leafPairs[index];
   face([mid(-1,0),tip,ridge,root],shade);
   face([mid(.84,0),root,ridge,tip],sun);
  }
 }
 // Each fan has its own root span, reach and gravity. Keep the open
 // windows between fans. Only the far fan hangs below bridge headroom.
 function fan(branch,at,width,count,dx,drop,dz,bow,tint){
  for(let i=0;i<count;i++){
   const u=i/(count-1),a=2.83*key;
   const root=ring(branch,at-width*u);
   switchlet(root,dx*(1-.57*u)+.26*sin(a),drop*(.79+.21*cos(a)),
    dz*(1-.62*u)+.213*cos(1.81*a),bow+.18*sin(a*.71),tint);
  }
 }
 const {stock,west,near,lintel,high,billow}=arms;
 fan(stock,12,1.55,6,-.22,2.54,-.24,.38,1);
 fan(west,5,1.79,7,-.82,1.57,.83,-.49,1);
 fan(west,3.36,.75,4,-.36,1.07,.62,.22,0);
 fan(near,4,1.48,8,-.91,1.22,1.43,-.45,2);
 fan(near,2.94,.76,4,.13,1.26,1.13,.24,1);
 fan(billow,3,1.02,5,-.36,1.39,1.01,-.46,2);
 fan(high,3,1.1,6,-.23,1.42,.69,.28,2);
 fan(lintel,5,.81,5,.1,.49,.86,-.22,2);
 fan(near,4,.33,5,-1.14,2.17,2.04,-.16,1);
 fan(west,4.77,1.84,5,-.57,1.48,.57,-.22,0);
}

function bend(mesh,wind){
 const g=mesh.geometry,p=g.attributes.position;
 const a=new Float32Array(p.count*3),b=new Float32Array(a.length);
 for(let i=0;i<p.count;i++){
  const pair=wind.get(p.getX(i),p.getY(i),p.getZ(i));
  if(pair){a.set(pair[0],i*3);b.set(pair[1],i*3);}
 }
 g.morphTargetsRelative=true;
 g.morphAttributes.position=[new BufferAttribute(a,3),new BufferAttribute(b,3)];
 mesh.updateMorphTargets();
 return mesh.morphTargetInfluences;
}

// Parent owns spring visibility, lighting and stage disposal. A shared
// pair of relative shapes keeps the leaves, reflection and shadow in phase.
export function mountEavesWillow({group,batch,light}){
 const wood=batch(),leaf=batch(),material=light.material();
 material.uniforms.printGain={value:0};
 material.uniforms.peel.value=-.16;
 const wind=vertexTable(),grain=vertexTable();
 foliage(leaf,timber(wood,grain),wind);
 const trunk=wood.bake(material),tips=leaf.bake(material);
 trunk.name='EavesWillow';tips.name='WillowSprays';
 rind(trunk,grain);
 const weights=bend(tips,wind);
 group.add(trunk,tips);
 return (s,t,f)=>{
  const clock=s.now??t,still=f.reduced||f.atlas;
  const gust=still?0:.65+.26*sin(.71*clock)+.09*cos(1.34*clock);
  const a=1.79*clock+.38*sin(clock*.94);
  weights[0]=gust*sin(a);
  weights[1]=gust*cos(a);
 };
}
