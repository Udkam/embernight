import {DynamicDrawUsage,Matrix4,Object3D,Vector3} from '../../vendor/three.min.js';

// These small meshes are already batched in city.glb. Skin in mesh space so
// the same positions and normals reach the colour, shadow and reflection
// passes. The cast owns the clone. Other actors keep the untouched source.
export function bendSurface(mesh,margin){
 const source=mesh.geometry,geo=source.clone(),dst=geo.attributes,src=source.attributes;
 for(const key of ['position','normal'])dst[key].setUsage(DynamicDrawUsage);
 geo.computeBoundingSphere();
 geo.boundingSphere.radius+=margin;
 mesh.geometry=geo;
 const root={node:mesh,origin:new Vector3(),pose:new Matrix4(),skin:new Matrix4()};
 const segments=[];
 function joint(suffix,x,y,z,parent=root){
  const node=new Object3D(),origin=new Vector3(x,y,z);
  node.name=mesh.name+suffix;
  node.position.subVectors(origin,parent.origin);
  parent.node.add(node);
  const segment={node,parent,origin,rotation:node.rotation,pose:new Matrix4(),skin:new Matrix4(),
   inverse:new Matrix4().makeTranslation(-x,-y,-z),indices:[],weights:[]};
  segments.push(segment);
  return segment;
 }
 // Each affected point follows one rigid part or blends across one hinge
 // with its parent. Untouched points remain exactly as authored.
 function bind(segment,i,weight=1){
  segment.indices.push(i);
  segment.weights.push(weight);
 }
 const point=new Vector3(),normal=new Vector3(),other=new Vector3(),pose=new Matrix4();
 function update(){
  let changed=false;
  for(const s of segments){
   s.node.updateMatrix();
   pose.multiplyMatrices(s.parent.pose,s.node.matrix);
   // A blended hinge still reads the parent even if its own world pose
   // is held still by a counter-rotation.
   s.changed=s.parent.changed||!pose.equals(s.pose);
   if(!s.changed)continue;
   s.pose.copy(pose);
   changed=true;
   s.skin.multiplyMatrices(s.pose,s.inverse);
   for(let j=0;j<s.indices.length;j++){
    const i=s.indices[j],weight=s.weights[j];
    point.fromBufferAttribute(src.position,i).applyMatrix4(s.skin);
    normal.fromBufferAttribute(src.normal,i).transformDirection(s.skin);
    if(weight<1){
     point.lerp(other.fromBufferAttribute(src.position,i).applyMatrix4(s.parent.skin),1-weight);
     normal.lerp(other.fromBufferAttribute(src.normal,i).transformDirection(s.parent.skin),1-weight).normalize();
    }
    dst.position.setXYZ(i,point.x,point.y,point.z);
    dst.normal.setXYZ(i,normal.x,normal.y,normal.z);
   }
  }
  if(changed)dst.position.needsUpdate=dst.normal.needsUpdate=true;
 }
 return {joint,bind,update,points:src.position};
}
