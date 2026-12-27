import {Object3D,Vector3} from '../../vendor/three.min.js';

// The compact runtime exposes Object3D and matrices. Each pivot has unit
// scale, so a fitted sleeve can change length without stretching its hand.
export function joint(parent,name,x=0,y=0,z=0){
 const node=new Object3D();
 node.name='Pruner'+name;
 node.position.set(x,y,z);
 parent.add(node);
 return node;
}

// Analytic elbow/knee in one coordinate space. The pole chooses the side
// of the bend. Keep a slight bend even at full extension. A solved chain
// is a function of the current targets alone, including after a seek.
export function twoBone(upper,lower){
 const axis=new Vector3(),bend=new Vector3();
 return (base,target,pole,middle)=>{
  axis.subVectors(target,base);
  const d=Math.max(1e-7,axis.length());
  axis.multiplyScalar(1/d);
  bend.copy(pole).addScaledVector(axis,-axis.dot(pole));
  if(bend.lengthSq()<1e-8){
   if(Math.abs(axis.x)<.8)bend.set(1,0,0);
   else bend.set(0,0,1);
   bend.addScaledVector(axis,-axis.dot(bend));
  }
  const reach=Math.min(d,(upper+lower)*.995);
  const along=.5*(reach+(upper*upper-lower*lower)/reach);
  const height=Math.sqrt(Math.max(0,upper*upper-along*along));
  middle.copy(base).addScaledVector(axis,along*d/reach).addScaledVector(bend.normalize(),height);
 };
}
