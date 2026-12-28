import {BufferGeometry,BufferAttribute,Mesh,DoubleSide} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {sealTime} from './spring-scroll-space.js';
import {scrollSize} from './spring-scroll-terrain.js';

const {PI,cos,sin,hypot,atan2,max,min}=Math;
const delay=.33;
function ease(a,b,t){
 const x=min(1,max(0,(t-a)/(b-a)));
 return x*x*(3-2*x);
}

// Tapered strokes lie between the surveyed sheet (+.005) and the two
// crests of the wake (+.047). Keep the river visible through the figure.
function reflection(){
 const xyz=[],pigment=[],action=[],index=[];
 const ink=[.047,.129,.158],blue=[.075,.194,.229],pearl=[.718,.89,.797];
 const dusk=[.207,.411,.417],amber=[1,.733,.356];
 const edges=[-1,-.69,.56,1];
 function stroke(rows,color,opacity,part=0){
  const n=xyz.length/3;
  for(const [i,[x,z,r]] of rows.entries()){
   const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],w=r/hypot(dx,dz);
   for(const [j,u] of edges.entries()){
    xyz.push(x-u*w*dz,.029,z+u*w*dx);
    pigment.push(...color,j===0||j===3?0:opacity);
    action.push(part*i/(rows.length-1));
    if(i&&j){
     const k=n+4*i+j;
     index.push(k-5,k-4,k-1,k-1,k-4,k);
    }
   }
  }
 }
 // The tail doubles back to a white tip. One whole ear and one split
 // corner echo both the visitor and the folded animal on the branch.
 stroke([[.09,-.46,.064],[-.21,-.587,.174],[-.53,-.54,.194],[-.75,-.364,.177],
  [-.846,-.092,.144],[-.831,.167,.136],[-.732,.328,.104],[-.614,.437,.009]],blue,.87,1);
 stroke([[-.91,-.097,.007],[-.889,.17,.046],[-.766,.337,.092],[-.624,.441,.009]],pearl,.84,1);
 stroke([[.19,-.87,.007],[.105,-.676,.175],[.054,-.456,.303],[.035,-.214,.266],
  [.04,.037,.151],[.021,.283,.023]],ink,.79);
 stroke([[-.151,-.32,.057],[-.375,-.426,.096],[-.438,-.62,.036],[-.406,-.698,.004]],blue,.74);
 stroke([[.171,-.247,.091],[.363,-.186,.086],[.495,-.042,.091],[.543,.087,.055],
  [.607,.116,.012]],blue,.89,-1);
 stroke([[.47,-.094,.005],[.519,.044,.048],[.604,.118,.011]],pearl,.638,-1);
 stroke([[-.183,.449,.125],[-.316,.647,.137],[-.384,.854,.017]],blue,.94);
 stroke([[-.24,.581,.084],[-.147,.798,.021]],ink,.83);
 stroke([[.201,.481,.144],[.332,.664,.162],[.404,.834,.104],[.45,1.018,.008]],ink,.85);
 stroke([[.27,.599,.01],[.385,.792,.039],[.448,.974,.004]],dusk,.92);
 stroke([[.012,-.046,.025],[.006,.088,.279],[.019,.251,.411],[.02,.443,.439],
  [.007,.612,.305],[.052,.716,.005]],blue,.82);
 stroke([[-.384,.333,.009],[-.248,.229,.116],[.031,.223,.185],[.237,.287,.147],[.345,.353,.016]],ink,.86);
 for(const d of [-1,1]){
  const x=.138*d+.04;
  stroke([[x-.017,.181,.005],[x,.268,.051],[x+.01,.35,.005]],amber,.94);
 }
 stroke([[-.323,.508,.003],[-.154,.636,.032],[.046,.673,.059],[.233,.61,.036],[.282,.578,.003]],pearl,.786);
 stroke([[.288,.051,.004],[.392,.238,.025],[.411,.418,.039],[.342,.542,.004]],dusk,.724);
 stroke([[-.203,-.099,.007],[-.033,-.164,.052],[.113,-.145,.018],[.225,-.104,.005]],dusk,.847);
 stroke([[.142,-.135,.023],[.421,-.309,.054],[.674,-.348,.021],[.832,-.312,.004]],pearl,.467);
 const g=new BufferGeometry();
 g.setAttribute('position',new BufferAttribute(new Float32Array(xyz),3));
 g.setAttribute('pigment',new BufferAttribute(new Float32Array(pigment),4));
 g.setAttribute('turn',new BufferAttribute(new Float32Array(action),1));
 g.setIndex(index);
 return g;
}

// The visitor in the alley is the same cut-out that stayed behind the boat.
export {reflection as borrowedSilhouette};

const vertex=`
 attribute vec4 pigment;
 attribute float turn;
 uniform float phase,stepWeight,quiet;
 varying vec4 ink;
 varying vec2 paper;
 void main(){
  vec3 p=position;
  float tail=max(0.,turn),paw=max(0.,-turn);
  p.x+=tail*(.088*sin(phase*1.74)+.151*stepWeight)*(1.-quiet);
  p.z+=paw*(.041*cos(phase*2.48)+.284*stepWeight)*(1.-quiet);
  p.x+=.022*sin(17.43*p.z-2.03*phase)*(1.-quiet);
  ink=pigment;
  paper=p.xz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`;
const fragment=`
 uniform float phase,opacity,dry;
 varying vec2 paper;
 varying vec4 ink;
 void main(){
  float r=paper.y+.043*sin(4.1*paper.x+phase*1.71);
  float water=sin(31.*r-3.5*phase)+.34*sin(73.*r+6.2*paper.x+phase);
  float broken=smoothstep(.84,1.31,water);
  float width=.43+.45*sin(17.8*r+.34*cos(3.2*paper.x));
  float wet=1.-smoothstep(.02,.94,dry*(1.09+.87*width)+.037*water);
  vec3 light=ink.rgb+vec3(.077,.119,.093)*broken;
  gl_FragColor=vec4(light,ink.a*opacity*wet*(1.-broken*.54));
 }
`;

// The departing boat follows an accelerated straight reach. Evaluate it
// one beat late, brake the reflection upstream, then curl it back to the
// waiting place. No frame queue is needed to skip or replay the launch.
export function mountBorrowedShadow(group,light){
 const uniforms={phase:{value:0},quiet:{value:0},stepWeight:{value:0},opacity:{value:0},dry:{value:0}};
 const mat=light.material();
 Object.assign(mat,{vertexShader:vertex,fragmentShader:fragment,uniforms,side:DoubleSide,
  transparent:true,forceSinglePass:true,depthTest:true,depthWrite:false,vertexColors:false,toneMapped:false});
 const mesh=new Mesh(reflection(),mat);
 mesh.name='BorrowedShadow';mesh.layers.set(paintOnlyLayer);
 mesh.visible=false;mesh.renderOrder=1;group.add(mesh);
 return (q,t,quiet)=>{
  mesh.visible=false;
  const w=q?.shadow;
  if(!w||!q.signed||q.combat||q.state?.reply||hypot(q.x-w.x,q.z-w.z)>34)return;
  const age=q.sign>=0?t-q.sign:Infinity;
  const rest=-.411;
  let x=w.x,z=w.z,turn=rest,fade=1,dry=0,step=0;
  if(w.done){
   const since=t-w.at,elapsed=t-w.stepAt;
   const moved=w.stepAt>=w.at&&w.stepAt-w.at<3&&Number.isFinite(w.tx)&&Number.isFinite(w.tz);
   if(!(since>=0&&since<4.2))return;
   if(moved){
    const take=ease(delay,1.064,elapsed);
    step=sin(PI*take);
    if(!quiet){
     const dx=w.tx-w.px,dz=w.tz-w.pz;
     const angle=PI/2-atan2(dz,dx)-rest;
     turn+=atan2(sin(angle),cos(angle))*ease(delay,.846,elapsed);
     // Curl along the open side of the inlet so the face can turn clear
     // of the visitor's tail. Keep both ends pinned to the recorded step.
     const reachX=w.tx-w.x,reachZ=w.tz-w.z,arc=.394*step;
     x+=reachX*take+reachZ*arc;
     z+=reachZ*take-reachX*arc;
    }
    dry=ease(.97,1.73,elapsed);
   }else dry=ease(2.86,3.33,since);
   dry=max(dry,ease(3.53,4.19,since));
  }else if(!w.ready&&age<5.55){
   if(quiet)return;
   const g=max(0,age-.82*sealTime-delay);
   const slow=min(.82,max(0,age-4.22));
   const river=min(g,5.04-.82*sealTime-delay)-.5*slow*slow/.82;
   const pull=ease(4.22,5.55,age);
   x=.74*river*river;z=-scrollSize-1.9*river*river;
   x+=(w.x-x)*pull+.72*sin(pull*PI);
   z+=(w.z-z)*pull;
   const forward=PI-atan2(.74,1.9)*ease(.0,1.2,g);
   turn=forward+(rest-forward)*pull;
   fade=ease(.64*sealTime,.82*sealTime+.91,age);
  }
  if(fade<=.001||dry>=1)return;
  mesh.position.set(x,0,z);
  mesh.rotation.y=turn;
  uniforms.phase.value=quiet?0:t;
  uniforms.quiet.value=quiet?1:0;
  uniforms.stepWeight.value=step;
  uniforms.opacity.value=.823*fade;
  uniforms.dry.value=dry;
  mesh.visible=true;
 };
}
