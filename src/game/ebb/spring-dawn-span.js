import {Group} from '../../vendor/three.min.js';
import {areas} from '../land.js';
import {gradeProfile} from './graded-path.js';
import {carpentry} from './festival-joinery.js';
import {dawnLanding} from './aurora-water.js';

const {min,max,hypot,cos,sin}=Math;
const smooth=t=>{const u=min(1,max(0,t));return u*u*(3-2*u);};
const maple=['8b613d','956842','946844','82583a','815b3e','9c7653','836241','896340'];

// A diagonal cut across a very short, flared grade. At the turn the
// outside shoulder is four metres off the chord; the inside is only one.
// Take the width from the actual survey, and bury the tails in the two
// old shores instead of carrying the round ends across the courtyard.
function sections(way){
 const [[x,z],,[u,v]]=way.points,len=hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
 const {nursery}=way;
 const shores=[areas[way.street],areas[way.end]];
 function row(t){
  const a=x+t*dx,b=z+t*dz;
  function edge(s){
   let l=0,r=5;
   for(let j=0;j<11;j++){
    const m=(l+r)*.5;
    if(gradeProfile(nursery,a-s*m*dz,b+s*m*dx).edge>0)l=m;else r=m;
   }
   return (r+.047)*s;
  }
  const l=edge(-1),r=edge(1),shore=t>5.34?shores[1]:shores[0];
  return (f,offset)=>{
   const w=l+f*(r-l),X=a-dz*w,Z=b+dx*w;
   const y=gradeProfile(nursery,X,Z).floor;
   let margin=Infinity;
   for(const q of shore.bounds)margin=min(margin,(X-q.x)*q.nx+(Z-q.y)*q.ny);
   const bury=.062*smooth((margin-.082+.077*sin(5*w)+.048*cos(8*w))/.73)*(1-smooth(y/.072));
   return [X,y+offset-bury,Z];
  };
 }
 return row;
}

// Curved laminated cheeks and a thin, closed intrados. At the crown the
// water can be seen a full metre below the timber, through the opening.
function bow({face,beam},row){
 const colours=['a88152','785033','503428','846043','4c382d','966d49','503c2e'];
 const steps=42;
 let prev;
 for(let i=0;i<=steps;i++){
  const t=i/steps,at=row(2.262+5.99*t);
  const cheek=[0,1].map(s=>{
   const f=s?1:-1;
   const h=-.367-.989*(2*t-1)**2;
   return [at(s,.009),at(s+.008*f,-.026),at(s+.009*f,-.117),
    at(s-.012*f,-.137),at(s-.013*f,h+.124),at(s+.006*f,h+.098),
    at(s+.006*f,h),at(s-.035*f,h-.04)];
  });
  if(prev){
   for(const s of [0,1])for(let k=0;k<7;k++){
    const p=prev[s],q=cheek[s];
    face([p[k],q[k],q[k+1],p[k+1]],colours[k],0,.88+.084*cos(t*13+s));
   }
   face([prev[0][7],cheek[0][7],cheek[1][7],prev[1][7]],'302e2a');
  }
  if(i===0||i===steps)for(let k=0;k<7;k++)
   face([cheek[0][k],cheek[0][k+1],cheek[1][k+1],cheek[1][k]],'383025');
  prev=cheek;
 }
 for(const d of [3.22,4.45,5.75,6.83]){
  const at=row(d);
  for(const side of [0,1]){
   const s=side?1:-1,a=at(side-.053*s,-.188),b=at(side+.045*s,-.178);
   beam(a,b,.183,.139,'724d32');
   beam(b,at(side+.052*s,-.177),.141,.119,'906d4c');
  }
 }
}

// Cross-laid boards follow the continuous crown. Their narrow bevels
// drop to the stringers, never to a hole in the playable surface.
function deck({face},row){
 const knots=[2.26,2.68,3.17,3.56,4.02,4.39,4.74,5.061,5.38,5.684,5.986,
  6.31,6.618,6.96,7.36,7.81,8.26];
 for(let i=1;i<knots.length;i++){
  const a=knots[i-1],b=knots[i];
  const bed=i<3||i>14;
  const colour=bed?(i%2?'867c65':'746e5b'):maple[i%8];
  const bevel=.018+.002*sin(i*3.467),n=22;
  let last;
  for(const [j,t]of [0,.066,.333,.651,.934,1].entries()){
   const at=row(a+(b-a)*t);
   const seam=j===0||j===5;
   const line=Array.from({length:n+1},(_,k)=>{
    const f=k/n;
    const wear=.002*sin(2.36*k+i)+.003*cos(13.51*f+.71*i);
    return at(f,seam?-.012:bevel+wear);
   });
   if(last)for(let k=0;k<n;k++){
    const shift=.968+.049*sin(k*.87+i);
    face([last[k],last[k+1],line[k+1],line[k]],seam?'553e30':colour,0,j===1?.684:shift);
   }
   last=line;
  }
 }
}

function finish(m){
 m.uniforms.printGain={value:0};
 if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace('// SUN_AFTER_VALE',`
  {
   vec2 p=world.xz-vec2(278.146,-134.967);
   vec2 run=vec2(.914*p.x+.403*p.y,.914*p.y-.403*p.x);
   float wash=grit(run*vec2(.99,.416)+.411*coarse);
   float thread=grit(run*vec2(23.71,1.24)+vec2(wash*2.71,world.y*5.27));
   float raised=smoothstep(.062,.175,paint.r-paint.b);
   float crown=smoothstep(.23,.861,n.y);
   float wet=1.-smoothstep(-.81,-.019,world.y+.092*wash);
   float vein=(thread-.5)*(1.-smoothstep(.049,.107,fwidth(run.x)));
   float eaves=smoothstep(1.08,2.96,run.x+.63*(wash-.5));
   float sill=smoothstep(-.89,1.42,run.x+.69*(wash-.467));
   vec3 wood=paint*(.94+.18*wash+.61*vein)*vec3(.946,1.029,1.16);
   wood+=vec3(.076,.078,.083)*wash;
   wood=mix(wood,wood*vec3(.682,.78,.859)+vec3(.015,.02,.022),eaves);
   vec3 rock=mix(vec3(.153,.143,.116),vec3(.291,.23,.158),.81*wash+.19*coarse);
   rock*=mix(vec3(1.),vec3(.451,.534,.634),eaves);
   vec3 surface=mix(rock,wood,raised)*(.472+.36*crown+.295*k*h);
   surface=mix(surface,vec3(.049,.084,.086)+.046*wash,wet*.712);
   c=mix(c,surface,.957*max(sill,1.-crown));
  }
  // SUN_AFTER_VALE`);
}

export function mountDawnSpan(way,batch,light,pool){
 const root=new Group(),b=batch(),m=light.material(),kit=carpentry(b),row=sections(way);
 root.name=way.slug;
 bow(kit,row);deck(kit,row);
 dawnLanding(m,way,null,pool);finish(m);
 const mesh=b.bake(m);
 mesh.name='DawnPaperArch';root.add(mesh);
 return root;
}
