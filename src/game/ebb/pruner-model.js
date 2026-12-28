import {Mesh,Vector3,Matrix4,ShaderMaterial,DoubleSide} from '../../vendor/three.min.js';
import {robe,mantle,shoulder,sleeve} from './pruner-cloth.js';
import {pole,grasp,offering,crown} from './pruner-botany.js';
import {visage,legs,stepRig} from './pruner-figure.js';
import {bindLegs} from './pruner-legs.js';
import {bindSkeleton} from './pruner-skeleton.js';
import {tailorSpringPruner} from './spring-pruner-tailoring.js';

const {min,max}=Math;
const costumes=new WeakMap(),tissues=new WeakMap();
const kits=new Map();
function wardrobe(spring=false){
 if(!kits.has(spring)){
  const kit={
   body:legs(),robe:robe(spring),train:mantle(spring),head:visage(spring),
   staff:pole(spring),palm:offering(spring),fingers:grasp(spring),tree:crown(spring),
   upper:sleeve(false,spring),cuff:sleeve(true,spring),
   left:shoulder(-1,spring),right:shoulder(1,spring),
  };
  if(spring)tailorSpringPruner(kit);
  kits.set(spring,kit);
 }
 return kits.get(spring);
}

// Keep the actor's actual lighting, flash, projection and blade heat. Only
// the two petal meshes blend. Neither the tree nor its pollen is transparent.
function petalMaterial(source){
 if(tissues.has(source))return tissues.get(source);
 const material=source.isShaderMaterial?new ShaderMaterial({
  uniforms:source.uniforms,vertexColors:true,
  vertexShader:'varying float tissue;\n'+source.vertexShader.replace('void main() {',
   'void main() {\n#ifdef USE_COLOR_ALPHA\n tissue=color.a;\n#else\n tissue=.89;\n#endif\n'),
  fragmentShader:'varying float tissue;\n'+source.fragmentShader.replace(/}\s*$/,'gl_FragColor.a*=tissue;\n}'),
 }):source.clone();
 material.side=DoubleSide;
 material.transparent=true;
 material.depthWrite=false;
 material.forceSinglePass=true;
 tissues.set(source,material);
 return material;
}

// Orient an elbow and a hanging bell sleeve between fixed shoulder and
// wrist anchors. Local Z follows the fold's weight, not the hand's twist.
function sleeveFit(sign,upper,cuff){
 const socket=new Vector3(.201*sign,.687,.006);
 const wrist=new Vector3(),elbow=new Vector3(),gravity=new Vector3(),axis=new Vector3();
 const across=new Vector3(),along=new Vector3(),fold=new Vector3(),basis=new Matrix4();
 function fit(mesh,from,to){
  along.subVectors(to,from);
  const span=along.length();
  along.normalize();
  across.crossVectors(along,gravity).normalize();
  fold.crossVectors(across,along).normalize();
  mesh.position.copy(from);
  mesh.quaternion.setFromRotationMatrix(basis.makeBasis(across,along,fold));
  mesh.scale.y=span;
 }
 return (arm,slide,swing)=>{
  if(sign>0)wrist.set(.637,-.322+slide,.537);
  else wrist.set(-.574,-.263,.481);
  wrist.applyQuaternion(arm.quaternion).add(arm.position);
  axis.subVectors(wrist,socket);
  const length=axis.length();
  axis.normalize();
  gravity.set(sign*.248+swing,-1,-.637);
  gravity.addScaledVector(axis,-gravity.dot(axis)).normalize();
  const bend=max(.081,Math.sqrt(max(0,.354**2-.25*length**2)));
  elbow.lerpVectors(socket,wrist,.516).addScaledVector(gravity,bend);
  gravity.set(.163*sign+swing,-1,-.412);
  fit(upper,socket,elbow);
  fit(cuff,elbow,wrist);
 };
}

export function dressPruner(get){
 const body=get('Body'),head=get('Head'),left=get('ArmL'),right=get('ArmR');
 if(!body?.isMesh||!head?.isMesh||!left?.isMesh||!right?.isMesh)return;
 if(costumes.has(body))return costumes.get(body);
 const spring=!!body.material.defines?.SPRING_PRUNER;
 const kit=wardrobe(spring);
 const boots=spring?bindLegs(body,kit.body):stepRig(kit.body);
 body.geometry=boots.geo;
 function mount(parent,name,geometry,x=0,y=0,z=0,tissue=false){
  const mesh=body.getObjectByName(name)??new Mesh(geometry,body.material);
  mesh.name=name;
  mesh.layers.mask=body.layers.mask;
  mesh.geometry=geometry;
  mesh.material=tissue?petalMaterial(body.material):body.material;
  mesh.position.set(x,y,z);
  if(mesh.parent!==parent)parent.add(mesh);
  return mesh;
 }
 // The authored shoulder origins, palm, heel and pole ends remain in
 // arm-local space. A separate spine lets both feet stay in contact.
 const spine=mount(body,'PrunerSpine',kit.robe);
 for(const joint of [head,left,right,get('WingL'),get('WingR')]){
  if(joint&&joint.parent!==spine)spine.add(joint);
 }
 head.geometry=kit.head;
 head.scale.set(.871,.908,.901);
 head.position.set(.009,.997,.018);
 left.geometry=kit.palm.palm;right.geometry=kit.staff;
 const fan=mount(spine,'PrunerBoughs',kit.tree.stock,0,.756,-.162);
 const magnolias=mount(fan,'PrunerMagnolias',kit.tree.petals,0,0,0,true);
 // Only the mirror's temporary layer may show full flowers in the trial.
 if(spring)magnolias.layers.disableAll();
 const leaves=mount(spine,'PrunerLeaves',kit.train,0,.448,-.019);
 const fingers=mount(right,'PrunerGrip',kit.fingers);
 mount(left,'PrunerOffering',kit.palm.petals,0,0,0,true);
 const limbs=[-1,1].map(sign=>{
  const suffix=sign<0?'L':'R',wing=get('Wing'+suffix);
  if(wing){
   wing.geometry=sign<0?kit.left:kit.right;
   wing.position.set(sign*.213,.687,-.014);
  }
  const upper=mount(spine,'PrunerUpper'+suffix,kit.upper),cuff=mount(spine,'PrunerBell'+suffix,kit.cuff);
  return spring?{sign,wing,upper,cuff,arm:sign<0?left:right}:sleeveFit(sign,upper,cuff);
 });
 const solve=spring?bindSkeleton({boots,spine,head,leaves,fan,arms:limbs}):null;
 const nativeL=new Vector3(-.333,.356,.035),nativeR=new Vector3(.333,.356,.035);
 const pin=new Vector3(),inverse=spine.quaternion.clone();
 function arms(active,drop,trail,pivot,plant,crouch=0,attack=null,reduced=false,wake=0,flight=0,brace=0,catchPole){
  // The pole slides through the fist as it leaves the ground. By the
  // charged hold, all three contacts are back at their measured sockets.
  const grip=min(1,max(0,active/.89)),weight=grip*grip*(3-2*grip);
  // Leave the hook on its measured trajectory. The fist rides lower on
  // the shaft between cuts and the flower sweeps out past the near elbow.
  const slide=.656*(1-weight)*(1-.59*brace);
  fingers.position.y=slide;
  pin.set(.72,-1.159,.596).applyQuaternion(right.quaternion);
  right.position.set(.741,-1.015+.229*drop,.223).sub(pin).lerp(nativeR,weight);
  // Carry the fork around the nearest bloom before the full overhead hold.
  if(plant){
   right.position.x+=.257*Math.sin(Math.PI*Math.sqrt(grip))**2;
   right.position.y+=.52*weight*(1-weight);
  }
  pin.set(-.714,-.261,.612).applyQuaternion(left.quaternion);
  left.position.set(-.648,.544-.327*drop,.256).sub(pin).lerp(nativeL,weight);
  left.position.x-=.247*brace;
  left.position.y-=.329*brace;
  left.position.z+=.119*brace;
  if(flight){
   left.position.x-=.154*flight;
   left.position.y+=.429*flight;
   left.position.z+=.208*flight;
   right.position.y+=.13*flight;
  }
  // A bent knee lowers the shoulder line, never the hit locator.
  if(crouch){
   pin.set(0,crouch,0).applyQuaternion(inverse.copy(spine.quaternion).invert());
   right.position.add(pin);
   left.position.add(pin);
  }
  catchPole?.();
  if(solve)solve(slide,trail,attack,reduced,wake);
  else{
   limbs[0](left,0,trail);
   limbs[1](right,slide,trail);
  }
  // counterstep.js adds this same elbow roll after posePruner. A swing
  // has already been fitted to the final hand positions above.
  if(pivot){
   left.rotation.z+=pivot*.677;
   right.rotation.z-=pivot*.677;
  }
 }
 const outfit={spine,fan,leaves,arms,step:boots.step,spring};
 costumes.set(body,outfit);
 return outfit;
}
