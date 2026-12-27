import {Group,Mesh,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {carpentry,stain,frame} from './festival-joinery.js';
import {openEaves} from './harbour-house.js';
import {mountAuroraBloom} from './aurora-bloom-set.js';
import {mountGraftedShoot} from './aurora-shoot.js';
import {mountPaperHome} from './paper-home-set.js';
import {mountKeepsake} from './spring-keepsake.js';
import {mountOrchardBeds,orchardBed} from './orchard-growing-bank.js';
import {shoreProps} from './banks.js';
import {pondStillness} from './aurora-still.js';
import {dawnFloor,silverImage,paperGlow} from './aurora-water.js';
import {fallenBough,ghostVines} from './aurora-bough.js';
import {springAuroraWood} from './spring-aurora-wood.js';
import {springFrameBank,springGardenTools} from './spring-aurora-shore.js';
import {wetGardenStone} from './spring-aurora-bed.js';
import {coldFrame,rootsAndStone,seedWindow} from './aurora-shore.js';

function slip(b){
 const {face,beam}=carpentry(b),at=frame(0,.064,0,-.427);
 const west=at(-.546,.036,-.266),east=at(.539,.027,-.282),end=at(.487,.017,.319);
 face([west,east,end,at(-.478,0,.344)],'dfc891',.045);
 face([west,east,at(.022,.153,.123)],'f6e3af',.073);
 face([at(-.033,.109,.149),at(-.135,.131,.044),at(.046,.153,-.061),at(.117,.156,.074)],'926337');
 beam(at(.298,-.012,.373),at(.596,.147,-.16),.047,.048,'574121');
}

// A stage owns its water. A path can be built before the courtyard, but
// reflection, basin and all three approaches must see the same uniforms.
export function gardenPool(o){
 const still=pondStillness(),water={value:new Vector4()},wake={value:new Vector4()};
 let state;
 return {water,wake,get state(){return state;},update(s,f){
  state=still(s,!!f.reduced);
  water.value.set(state.clock,state.awake,state.scattered,state.gold);
  wake.value.set(s.p.x-o.x,s.p.y-o.y,state.wave,state.wet);
  return state;
 }};
}
export function mountDawnGarden(o,batch,light,parts,note,shared){
 const pool=shared||gardenPool(o);
 const group=new Group(),lamps=[],shade=openEaves(light);
 group.position.set(o.x,0,o.y);
 const floor=dawnFloor(light.material(),false,pool),surface=light.material();
 floor.uniforms.printGain={value:0};surface.uniforms.printGain={value:0};
 const spring=!!light.springWater||Object.keys(light.season||{}).length>0;
 const ground=batch(),walls=batch(),plant=batch(),tool=batch(),window=batch(),letter=batch();
 const shadow=batch(),seeds=batch();
 const add=(mesh,name,flat=false)=>{
  mesh.name=name;if(flat)mesh.layers.set(paintOnlyLayer);
  group.add(mesh);return mesh;
 };
 ground.cap(o.edge,.004,stain('554c3f'));
 if(spring){
  springFrameBank(o,walls,plant);springGardenTools(o,tool);
 }else{
  coldFrame(o,walls,plant);rootsAndStone(o,tool);
 }
 const lightAt=seedWindow(walls,window);
 ghostVines(shadow,seeds);slip(letter);
 add(ground.bake(floor),'RainGarden',true);
 const dry=paperGlow(light.material(),floor);
 if(spring){wetGardenStone(dry);wetGardenStone(shade.material);}
 add(walls.bake(dry),'NurseryEmbankment');
 add(plant.bake(surface),'WaterVines');
 add(tool.bake(shade.material),'BrokenPresses');
 const paper=add(window.bake(surface),'DawnWindow');
 // Only this tree carries longitudinal grain. Leave the bank on paper ink.
 const trunk=spring?null:batch();
 if(trunk)fallenBough(trunk);
 const wood=add(spring?springAuroraWood(paperGlow(light.material(),floor)):trunk.bake(dry),'OverturnedStock');
 const message=add(letter.bake(surface),'OrchardSlip',true);
 message.position.set(note.x-o.x,0,note.y-o.y);
 const mirror=(mesh,name)=>{
  mesh.frustumCulled=false;
  return add(mesh,name,true);
 };
 // Geometry is shared. The image is a view-ray projection, not another
 // tree, and contributes no thickness to the shadow map or foot survey.
 mirror(new Mesh(wood.geometry,silverImage(light.material(),floor,0)),'WetBough');
 mirror(shadow.bake(silverImage(light.material(),floor,1)),'ReversedFlowers');
 const gold=mirror(seeds.bake(silverImage(light.material(),floor,2)),'SevenSeeds');
 const put=(id,x,z,size=1,yaw=0,h=0)=>{
  const item=parts[id].clone(true);item.visible=true;item.position.set(x,h,z);item.rotation.y=yaw;item.scale.setScalar(size);
  item.traverse(q=>{if(q.isMesh)q.material=surface;});
  group.add(item);return item;
 };
 const bloom=mountAuroraBloom(o,put);
 const archive=spring?mountKeepsake(o,batch,surface,group,'archive'):mountPaperHome(o,put);
 const graft=mountGraftedShoot(o,batch,surface,group);
 const trays=shoreProps(o).filter(orchardBed).map(q=>mountOrchardBeds(o,q,batch,surface,group));
 const lamp={x:o.x+lightAt[0],y:o.y+lightAt[2],z:lightAt[1],w:0};
 const letterLight={x:note.x,y:note.y,z:.648,w:.443};
 const draw=(s,t,f)=>{
  const state=shared?.state||pool.update(s,f);
  shade.update(s,f);
  shade.material.uniforms.clearance.value=state.fighting?.426:.247;
  bloom(s,f);archive(s,t,f);graft(s,f);
  for(const update of trays)update(s);
  gold.visible=state.gold>.001;
  paper.visible=state.won&&!state.fighting;
  message.visible=paper.visible&&!s.tide.arc.readings.includes(o.id);
  lamp.w=state.fighting?.241:paper.visible?.977:.367;
  lamps.length=1;lamps[0]=lamp;
  if(message.visible)lamps.push(letterLight);
 };
 return {group,lamps,draw};
}
