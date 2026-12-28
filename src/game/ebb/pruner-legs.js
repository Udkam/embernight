import {Matrix4,Quaternion,Vector3} from '../../vendor/three.min.js';
import {legBuffers} from './pruner-figure.js';
import {joint,twoBone} from './pruner-joints.js';
import {prunerTransfer} from './spring-pruner-acting.js';

const hipHeight=.218;
const weights=new WeakMap();

// legs() appends complete left and right surfaces in that order. Some
// vertices at the inseam cross X=0, so never pick their leg by X.
function bindWeights(source){
 if(weights.has(source))return weights.get(source);
 const p=source.attributes.position;
 const bone=new Uint8Array(p.count),mix=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),slot=y>.056?0:y>-.681?1:2;
  const t=slot===0?(.328-y)/.262:slot===1?(-.392-y)/.18:(-.736-y)/.095;
  const k=Math.min(1,Math.max(0,t));
  bone[i]=slot+(i<p.count/2?0:4);
  mix[i]=k*k*(3-2*k);
 }
 const binding={bone,mix};
 weights.set(source,binding);
 return binding;
}

// Each bone is expressed in Body space. The bind pose has identity
// rotations, hence offsetting by the negative rest pivot is its inverse.
function skinMatrix(node,rest,parent){
 const inverse=new Matrix4().makeTranslation(-rest.x,-rest.y,-rest.z);
 const model=new Matrix4(),skin=new Matrix4();
 return {model,values:skin.elements,update(){
  node.updateMatrix();
  if(parent)model.multiplyMatrices(parent.model,node.matrix);
  else model.copy(node.matrix);
  skin.multiplyMatrices(model,inverse);
 }};
}

function leg(pelvis,root,side){
 const tag=side<0?'L':'R',f=side>0?.134:-.115;
 const top=new Vector3(side*.098,hipHeight,.021*side);
 const mid=new Vector3(side*.239,-.488,f+.026);
 const foot=new Vector3(side*.316,-.847,f);
 const thigh=joint(pelvis,'Hip'+tag,top.x,0,top.z);
 const shin=joint(thigh,'Knee'+tag),shoe=joint(shin,'Ankle'+tag);
 const hip=skinMatrix(thigh,top,root);
 const knee=skinMatrix(shin,mid,hip),ankle=skinMatrix(shoe,foot,knee);
 const upper=mid.clone().sub(top),lower=foot.clone().sub(mid);
 const solve=twoBone(upper.length(),lower.length());
 upper.normalize();lower.normalize();
 const base=new Vector3(),target=new Vector3(),bend=new Vector3(),axis=new Vector3();
 const pole=new Vector3(side*.24,0,1),a=new Quaternion(),b=new Quaternion();
 function plant(stride,lift,stance,tuck,heelDrop,act){
  const gait=act?.gait;
  // Rear heel stays planted through the wind-up. Only the front boot
  // advances. The toe rolls in the air and is flat again at contact.
  const advance=side>0?stance:0;
  const step=gait&&(side<0?gait.left:gait.right);
  const rise=(step?step.lift*gait.lift:Math.max(0,side*lift))+
   (gait?.pivot?0:.042*Math.sin(Math.PI*advance));
  base.copy(thigh.position).applyMatrix4(root.model);
  target.set(foot.x+.066*advance,foot.y+rise-(side<0?heelDrop:0),foot.z+side*stride+.116*advance);
  if(step){
   const c=Math.cos(step.angle),s=Math.sin(step.angle);
   // During a close turn the lead heel is already forward. Pivot the
   // whole planted position, including the step taken on the first cut.
   const x=gait.pivot?target.x:foot.x,z=gait.pivot?target.z:foot.z;
   target.x=c*x+s*z+step.dx+(gait.pivot?0:.066*advance);
   target.z=c*z-s*x+step.dz+(gait.pivot?0:.116*advance);
  }
  act?.take?.blend(tag,target);
  solve(base,target,pole,bend);
  axis.subVectors(bend,base);
  shin.position.copy(upper).multiplyScalar(axis.length());
  a.setFromUnitVectors(upper,axis.normalize());
  thigh.quaternion.copy(pelvis.quaternion).invert().multiply(a);
  axis.subVectors(target,bend);
  shoe.position.copy(lower).multiplyScalar(axis.length());
  b.setFromUnitVectors(lower,axis.normalize());
  shin.quaternion.copy(a).invert().multiply(b);
  // Point the trailing toe while the raised knee shows the other sole.
  // The toe is flat again before lowering the heel to the ground.
  shoe.rotation.set(-rise*.93+(side<0?.46:-.13)*tuck,side*rise*.41+(step?.angle||0),0);
  act?.take?.blend(shoe.name,shoe.quaternion);
  shoe.quaternion.premultiply(b.invert());
  hip.update();knee.update();ankle.update();
 }
 return {plant,matrices:[root.values,hip.values,knee.values,ankle.values]};
}

// Two influences per vertex, confined to the existing trouser/boot mesh.
// The robe, weapon, crown and sleeves never enter this CPU pass.
function deform(source,geo,binding,matrices){
 const {position,normal}=geo.attributes,p=position.array,n=normal.array;
 const points=source.attributes.position.array,normals=source.attributes.normal.array;
 const {bone,mix}=binding;
 for(let i=0,j=0;i<bone.length;i++,j+=3){
  const a=matrices[bone[i]],b=matrices[bone[i]+1],t=mix[i],u=1-t;
  const ax=u*a[0]+t*b[0],ay=u*a[1]+t*b[1],az=u*a[2]+t*b[2];
  const bx=u*a[4]+t*b[4],by=u*a[5]+t*b[5],bz=u*a[6]+t*b[6];
  const cx=u*a[8]+t*b[8],cy=u*a[9]+t*b[9],cz=u*a[10]+t*b[10];
  const x=points[j],y=points[j+1],z=points[j+2];
  p[j]=ax*x+bx*y+cx*z+u*a[12]+t*b[12];
  p[j+1]=ay*x+by*y+cy*z+u*a[13]+t*b[13];
  p[j+2]=az*x+bz*y+cz*z+u*a[14]+t*b[14];
  const l=normals[j],m=normals[j+1],h=normals[j+2];
  const nx=ax*l+bx*m+cx*h,ny=ay*l+by*m+cy*h,nz=az*l+bz*m+cz*h;
  const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
  n[j]=nx*inv;n[j+1]=ny*inv;n[j+2]=nz*inv;
 }
 position.needsUpdate=normal.needsUpdate=true;
}

export function bindLegs(body,source){
 const geo=legBuffers(source),binding=bindWeights(source);
 const pelvis=joint(body,'Pelvis',0,hipHeight,0);
 const root=skinMatrix(pelvis,pelvis.position);
 const left=leg(pelvis,root,-1),right=leg(pelvis,root,1);
 const matrices=left.matrices.concat(right.matrices);
 const last=new Float64Array(9).fill(NaN);
 const transfer=prunerTransfer();
 let acting;
 function step(stride,lift,open,bend,stance=0,drive=0,torque=0,tuck=0,heelDrop=0,act){
  const previous=acting;
  acting=act;
  transfer(act);
  if(!previous?.take&&!act?.take&&previous?.hipX===act?.hipX&&previous?.hipZ===act?.hipZ&&
     previous?.dip===act?.dip&&previous?.swivel===act?.swivel&&
     last[0]===stride&&last[1]===lift&&last[2]===open&&last[3]===bend&&
     last[4]===stance&&last[5]===drive&&last[6]===torque&&last[7]===tuck&&last[8]===heelDrop)return;
  last[0]=stride;last[1]=lift;last[2]=open;last[3]=bend;last[4]=stance;last[5]=drive;
  last[6]=torque;last[7]=tuck;last[8]=heelDrop;
  // Pivot over the planted back boot. Limit the lateral shift so the
  // right shoulder can still reach the shaft on the returning sweep.
  const shift=.047*drive-.367*lift+.017*torque;
  pelvis.position.set(shift,hipHeight-.864*bend-.183*open-.71*stride*stride,.053*drive);
  pelvis.rotation.set(-.34*bend,.138*drive-.43*stride+.41*torque,.76*shift-.036*torque,'YXZ');
  if(act){
   pelvis.position.x+=act.hipX;pelvis.position.y-=act.dip;pelvis.position.z+=act.hipZ;
   pelvis.rotation.y+=act.swivel;
   act.take?.blend('weight',pelvis.position);
   act.take?.blend('pelvis',pelvis.quaternion);
  }
  root.update();
  left.plant(stride,lift,stance,tuck,heelDrop,act);
  right.plant(stride,lift,stance,tuck,heelDrop,act);
  deform(source,geo,binding,matrices);
 }
 return {geo,pelvis,hipHeight,step,get acting(){return acting;}};
}
