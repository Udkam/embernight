import {Group} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {sightline} from '../tide/glints.js';
import {siltyFloor} from './mayfly-silt.js';
import {stain} from './festival-joinery.js';
import {openEaves} from './harbour-house.js';
import {islandReeds,liftNet,waterTools,wrack} from './mayfly-bank.js';
import {lampFoot} from './mayfly-plan.js';
import {mountMayfly} from './mayfly-set.js';
import {lampResponse,wetGlints,inlaidMarks} from './mayfly-lamps.js';
import {swayReeds} from './mayfly-rushes.js';
export {mountReedCauseway} from './mayfly-strait.js';
export {ferryMouth} from './mayfly-joints.js';


export function mountMayflyFerry(o,batch,light,parts,links,note){
 const group=new Group(),lamps=[],shade=openEaves(light);
 // The global cut protects a whole walking party behind architecture.
 // Out of battle the rack already admits the player's exact silhouette.
 // Preserve the party cut for enemies and allies during a live fight.
 const protect=shade.material.uniforms.guardParty={value:0};
 if(shade.material.fragmentShader)shade.material.fragmentShader='uniform float guardParty;\n'+
  shade.material.fragmentShader.replace(sightline,'if(guardParty>.5){'+sightline+'}');
 const mat=light.material(),bed=light.material(),wind=light.material();
 mat.uniforms.printGain={value:0};siltyFloor(bed);
 const update=swayReeds(wind);
 group.position.set(o.x,0,o.y);
 const floor=batch(),land=batch(),plants=batch(),net=batch(),marks=batch();
 floor.cap(o.edge,.005,stain('736351'));
 islandReeds(o,floor,plants);liftNet(net);waterTools(land,o);wetGlints(marks);wrack(marks);
 const add=(b,m,name,flat=false)=>{
  const mesh=b.bake(m);mesh.name=name;if(flat)mesh.layers.set(paintOnlyLayer);group.add(mesh);
 };
 add(floor,bed,'RushLanding',true);add(marks,mat,'LampChannel',true);
 add(land,mat,'TrapAndTrough');add(net,mat,'ReedLiftNet');add(plants,wind,'ReedEggs');
 const put=(id,x,z,size,yaw,h=0)=>{
  const item=parts[id].clone(true);item.visible=true;item.position.set(x,h,z);item.rotation.y=yaw;item.scale.setScalar(size);
  item.traverse(q=>{if(q.isMesh)q.material=id==='MayflySixLamps91'?shade.material:mat;});
  group.add(item);return item;
 };
 const boat=put('ReedFerry',-11.891,7.267,1.184,-.818,-1.831);
 const rack=put('MayflySixLamps91',...lampFoot,1,-.097);
 const turn=mountMayfly(o,put,links,note,rack),slip=group.getObjectByName('MayflyLampSlip91');
 slip.scale.set(1.348,1,1.227);
 const reed=light.material();
 reed.uniforms.printGain={value:0};
 if(reed.fragmentShader)reed.fragmentShader=reed.fragmentShader.replace('if(wick.w>.001)',`
   float gleam=dot(c,vec3(.32,.52,.16));
   c=vec3(.062,.029,.014)+vec3(1.193,.861,.486)*gleam;
   if(wick.w>.001)`);
 for(const id of ['MayflyPaperSill91','MayflyPetalSill91']){
  const stamp=group.getObjectByName(id),b=batch();
  inlaidMarks(stamp,b,id==='MayflyPaperSill91');
  stamp.children[0].traverse(q=>{if(q.isMesh)q.material=reed;});
  stamp.add(b.bake(mat));
 }
 const read=lampResponse(group,rack,slip,batch,shade.material,mat);
 return {group,lamps,draw(s,t,f){
  update(s,f);shade.update(s,f);turn(s,s.now,f);
  // A bow is just over a metre wide. Use a silhouette-sized opening
  // here so reading from the north-west does not erase all six lights.
  shade.material.uniforms.clearance.value=s.fight?.398:.182;
  protect.value=s.fight?1:0;
  read(o,s,f,lamps);bed.uniforms.liveFight.value=protect.value;
  const sway=f.reduced?0:Math.sin(s.now*.971);
  boat.position.y=-1.831+.034*sway;boat.rotation.z=.019*sway;
 }};
}
