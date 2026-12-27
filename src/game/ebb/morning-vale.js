import {Group,Mesh} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {valeFinishes} from './morning-vale-finish.js';
import {bakeRelief} from './morning-vale-relief.js';
import {measuring} from './folded-measure.js';
import {oldStock,reflectedBlooms,waterInk,spring,springInk} from './morning-vale-bough.js';
import {rocks,terraces,spitGarden,ferryWest,ferryEast,highSteps,wetShore,westSpur,moonArch,eastRidge,streamHead,cascade} from './morning-vale-banks.js';
import {shed} from './morning-vale-houses.js';
import {appendLandmark} from './spring-landmarks.js';
import {buildSpringWorks,workBounds} from './spring-headworks.js';
import {buildSpringGorge,gorgeBounds} from './spring-paths-gorges.js';
import {buildSpringBank} from './spring-paths-banks.js';
import {springDistance} from './spring-lens.js';
import {openFieldGate} from './spring-field-set.js';

const {cos,sin,abs,min,max,hypot}=Math;
const high=b=>shed(b,true),low=b=>shed(b,false),loft=b=>shed(b,true,true);
const west=b=>rocks(b,[[200.6,-116.7,6.45,8,7.3,1],[202,-129.91,8,9.5,9.14,4],
 [206.5,-142,9,7.7,11,9],[214.97,-148.46,8.48,7.31,7.52,6],[227,-149.78,10.65,8.58,8.36,2],
 [221.97,-140.42,3.27,2.83,2.53,7],[226.26,-142.16,5.11,4.3,4.58,3],
 [230.83,-140.62,3.83,3.17,1.79,8]],true);
const north=b=>rocks(b,[[238.5,-146.7,6.59,6.11,5.92,9],[242.54,-154.55,9.1,8.35,10.45,4],
 [254.53,-161.05,9.25,6.57,8.6,1],[265.72,-164.08,11.14,6.9,9.96,6],
 [276.31,-160.21,7,9.13,8.33,2],[287.23,-154.64,7.75,9.21,7.44,8],
 [270.73,-154.91,4.12,3.59,3.43,3],[274.74,-155.64,5.56,4.36,5.63,4]],true);
const rain=b=>rocks(b,[[253.33,-116.45,2.05,2.16,1.03,5,.71],
 [257.72,-112.91,2.53,1.53,.71,7,.61],[260.7,-112.15,1.51,1.37,.48,3,.57]]);

// The bounds enclose the canopies as well as the submerged toes. The
// higher entry of the fork is west of the old stock. The lower one is
// east of it. Keep the nursery root and the diagonal crossing unobstructed.
const tiles=[
 // name, band (0 bank, 1 landmark, 2 skyline), X, Z, half spans, peak, builder
 ['HighSteps',0,220,-106.65,4.06,7.22,4.54,highSteps],
 ['DryingHouse',1,220.53,-104,3.06,2.39,5.8,high],
 ['FerrySpit',0,234.6,-109.04,7.53,10.99,5.54,spitGarden],
 ['WinterWood',1,236.5,-104,8.6,6.4,4.97,oldStock],
 ['FerryWillows',0,218.51,-83,6.61,8,6.21,ferryWest],
 ['ReedScreen',0,244,-85,7.2,5,5.42,ferryEast],
 ['WaterEaves',1,244.96,-100.81,3.81,2.96,4.56,low],
 ['JadeWindow',1,254,-103.5,6.1,4.5,6.1,moonArch],
 ['SouthBluff',0,263.54,-88.5,17.78,6,5.71,wetShore],
 ['SeedSpur',1,207,-117,7.64,17.7,6.5,westSpur],
 ['NurseryBank',1,220,-140,17.6,8.1,5.7,terraces],
 ['SeedLoft',1,214.5,-139,5.4,4.5,7.2,loft],
 ['RainChannel',0,257,-114.7,6.4,4.4,2,rain],
 ['BambooSpine',1,275.5,-119.21,4.1,10.31,6.1,eastRidge],
 ['SpringBank',1,266,-152,22.3,9.5,6.6,streamHead],
 ['SilverRun',1,261.4,-154,3.4,3.6,4.6,cascade],
 ['WestPeaks',2,215,-133,26,30,12,west],
 ['NorthPeaks',2,263,-156,34,17,11.7,north],
];

export function mountMorningVale({root,batch,light,parts}){
 const grove=new Group();
 grove.name='MorningVale';grove.visible=false;root.add(grove);
 const patches=tiles.map(([id,band,x,z,rx,rz,top,build])=>{
  const works=build===spitGarden||build===highSteps||build===moonArch||build===wetShore;
  const envelope=works?workBounds(id):band===2?gorgeBounds(id):
   build===streamHead?{x:263,z:-154,rx:25,rz:8,top:5.1,bottom:-1.45}:null;
  return {id,band,x,z,rx,rz,top,build,works,envelope};
 });
 const clock={value:0};
 let shade;
 function prepare(q,visit){
  shade??=valeFinishes(light,clock);
  const group=new Group(),b=batch();
  group.name='Vale'+q.id;
  const replaced=visit&&(q.works?buildSpringWorks({id:q.id,batch:b}):
   q.band===2&&buildSpringGorge(q.id,b));
  const socket=replaced?null:q.build===oldStock?oldStock(b,visit):
   visit&&q.build===streamHead?buildSpringBank(b):q.build(b);
  const model=q.build;
  // The low camera can bring a gorge to the edge of the pool. Share
  // the bank's depth haze there rather than painting a fixed white foot.
  const finish=q.band===2&&!visit?'sky':model===oldStock?'stock':model===cascade?'falls':
   model===high||model===loft||model===low?'timber':'rock';
  const mat=shade.get(finish);
  if(visit&&(model===high||model===low))appendLandmark({id:q.id,batch:b,material:mat,clock});
  const mesh=bakeRelief(b,mat);
  mesh.name=q.id;
  if(visit)openFieldGate(mesh);
  // The authored envelope gets an unseen patch ready early. Once a
  // single-mesh bank is built, use its measured extents for culling.
  // Keep the larger bounds for the displaced reflection and jar groups.
  if(finish==='rock'||finish==='sky'||finish==='falls'){
   mesh.geometry.computeBoundingBox();
   const {min:lo,max:hi}=mesh.geometry.boundingBox;
   q.x=(lo.x+hi.x)*.5;q.z=(lo.z+hi.z)*.5;
   q.rx=(hi.x-lo.x)*.5;q.rz=(hi.z-lo.z)*.5;
   q.bottom=lo.y;q.top=hi.y;
  }
  if(q.band===2||q.build===cascade)mesh.layers.set(paintOnlyLayer);
  group.add(mesh);
  if(q.build===oldStock){
   socket(mesh.geometry,mat);
   const ink=waterInk(clock),bloom=batch();
   reflectedBlooms(bloom);
   const reflected=new Mesh(mesh.geometry,ink),flowers=bloom.bake(ink);
   reflected.name='FerryReflection';flowers.name='FerryBlossoms';
   for(const part of [reflected,flowers]){
    // The shader projects past the dry geometry's bounding sphere.
    part.frustumCulled=false;
    part.layers.set(paintOnlyLayer);group.add(part);
   }
   const stone=batch(),pool=batch(),run=batch();
   spring(stone,pool,run);
   const bank=bakeRelief(stone,shade.get('rock')),surface=pool.bake(springInk(clock,visit)),spill=bakeRelief(run,shade.get('falls'));
   bank.name='SpringRim';surface.name='BoughSpring';spill.name='FerryRun';
   surface.layers.set(paintOnlyLayer);spill.layers.set(paintOnlyLayer);
   group.add(bank,surface,spill);
  }
  if(Array.isArray(socket)){
   const jar=parts?.[q.build===high?'DawnPot':'CobaltJar']?.clone(true);
   if(jar){
    jar.name=q.id+'Jar';jar.visible=true;
    jar.position.set(...socket);jar.scale.setScalar(q.build===high?.39:.337);
    jar.traverse(part=>{if(part.isMesh)part.material=mat;});
    group.add(jar);
   }
  }
  grove.add(group);q.node=group;
 }

 // Project the entire box, including its height. During the low dolly, W
 // grows with camera depth. The furthest corner gives a conservative
 // screen extent even when only a tip of the distant bank is visible.
 return function draw(s,t,f){
  const c=f.center,p=f.frontGarden?{x:c.x,y:c.z}:s.p;
  if(!p||measuring(s.fight)||f.wardrobe||f.mode==='title'||
     p.x<174||p.x>315||p.y< -188||p.y> -50){
   grove.visible=false;return;
  }
  const yaw=f.theta||0,pitch=f.phi??.65,ax=cos(yaw),az=sin(yaw),up=cos(pitch),down=sin(pitch);
  const visit=s.spring===true&&!f.frontGarden;
  const vista=visit&&f.h?min(1,max(0,f.vista||0)):0;
  const reach=vista?springDistance(f,vista):32,slope=vista/reach;
  const halfW=c.w*.5,halfH=f.h!=null?f.h*.5:c.depth*down*.8;
  const fork=visit&&hypot(p.x-227,p.y+91)<9;
  const opening=fork&&!grove.children.length&&abs(p.x-c.x)<halfW&&abs(p.y-c.z)*down<halfH;
  // Half a second along the last actual stride. This changes only which
  // unseen bank to prepare, never the camera's visibility thresholds.
  const ahead=visit&&!s.fight&&Number.isFinite(p.drift)?min(6,(p.speed||0)*.55):0;
  const px=ahead?p.x+cos(p.drift)*ahead:p.x,pz=ahead?p.y+sin(p.drift)*ahead:p.y;
  let next,score=Infinity,visible=false;
  for(const q of patches){
   const box=visit&&!q.node&&q.envelope||q;
   const base=box.bottom??-1.8,ry=(box.top-base)*.5;
   const x=box.x-c.x,z=box.z-c.z,y=(box.top+base)*.5-(f.y??.675);
   const along=az*x+ax*z,radius=abs(az)*box.rx+abs(ax)*box.rz;
   const depth=(radius-along)*up+(ry-y)*down;
   const scale=1+slope*depth;
   const lateral=abs(ax*x-az*z)-abs(ax)*box.rx-abs(az)*box.rz-halfW*scale;
   const height=abs(up*y-down*along)-up*ry-down*radius-halfH*scale;
   const distance=hypot(max(0,abs(p.x-box.x)-box.rx),max(0,abs(p.y-box.z)-box.rz));
   const gap=max(lateral,height,vista?-reach-depth:-Infinity,distance-(q.band===2?54:q.band?42:34)-70*vista);
   q.show=f.atlas||gap<(q.node?.visible?3.5:2.5);
   if(f.atlas&&!q.node)prepare(q,visit);
   // There is no cutscene on entry. Give the first draw to the two
   // actual eaves together, including the one beyond a portrait edge.
   // Both stay in the same cache for the journey back to the ferry.
   // Keep the horizon continuous. A distant shoreline and its fall used
   // to appear many frames after the peaks which flank them. The first
   // low view also needs the tree and both sides of the passage together.
   const skyline=q.band===2||q.build===streamHead||q.build===cascade;
   const portal=q.build===oldStock||q.build===spitGarden||q.build===highSteps;
   const roofs=opening&&(q.build===high||q.build===low)&&gap<=10;
   if(!q.node&&(roofs||vista>.5&&q.show&&(skyline||opening&&portal)))prepare(q,visit);
   if(q.node){
    q.node.visible=q.show;
    if(q.show)visible=true;
    continue;
   }
   // Reduced motion cuts straight to the panorama, with no opening
   // dolly to hide a build. Use idle ferry frames after the near banks.
   // From the higher, wider panorama the east ridge joins the skyline.
   if(opening||gap>10+16*vista&&!(fork&&f.reduced&&(skyline||q.build===eastRidge)))continue;
   let rank=distance+q.band*2+(q.show?0:56+gap);
   if(visit){
    // A distant mountain can enclose the player in plan view. Complete
    // the two banks and the tree they frame before the foreground reeds.
    if(skyline&&vista>.5)rank-=80*vista;
    else if(q.band===2)rank+=32-60*vista;
    else{
     if(fork&&q.show){
      if(q.build===highSteps||q.build===spitGarden)rank-=16;
      else if(q.build===oldStock)rank-=8;
     }
     if(ahead)rank+=.72*(hypot(max(0,abs(px-box.x)-box.rx),max(0,abs(pz-box.z)-box.rz))-distance);
    }
   }
   if(rank<score){score=rank;next=q;}
  }
  if(next){
   prepare(next,visit);
   next.node.visible=next.show;
   visible||=next.show;
  }
  grove.visible=visible;
  if(!visible)return;
  clock.value=f.reduced||s.fight?0:t;
  shade.update(f.frontGarden?{p}:s,f);
  f.vale={built:grove.children.length,visible:grove.children.reduce((n,q)=>n+Number(q.visible),0)};
 };
}
