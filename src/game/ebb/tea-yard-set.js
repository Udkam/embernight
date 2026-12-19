import * as T from '../../vendor/three.min.js';
import {crossings} from './delta.js';
import {spillSlug} from './warm-tail.js';
import {coldWall} from './tea-cellar.js';
import {hillside} from './tea-earth.js';
import {growingGround} from './tea-hill.js';
import {layBasket} from './tea-drying.js';
import {teaBasket} from './tea-service.js';
import {mountSpring} from './tea-well.js';
import {teaCoat,warmTeaPaint} from './tea-atlas.js';

const {abs}=Math;
function begin(root,batch,light){
 const group=new T.Group();group.name='TeaTerraces';
 const mat=teaCoat(light.material());
 const make=(name,draw,material=mat)=>{
  const b=batch();draw(b);
  const mesh=b.bake(material);mesh.name=name;group.add(mesh);return mesh;
 };
 const soil=hillside();
 make('TeaHeadland',b=>soil.paint(b),teaCoat(light.material(),'soil'));
 make('PickingHillside',b=>growingGround(b,soil),teaCoat(light.material(),'foliage'));
 make('IceCellar',b=>coldWall(b,crossings[spillSlug].winter));
 const basket=layBasket(make,soil),spring=mountSpring(make,light);
 group.userData.serve=(s,t,f)=>{
  basket(teaBasket(s),s.now??t,f.reduced);
  return spring(s,f);
 };
 root.add(group);
 return group;
}
export function mountTeaYard(root,batch,light){
 let scene;
 return (s,t,f)=>{
  const {x,z,w,depth}=f.center;
  const dx=abs(x-401)-w*.5,dz=abs(z-124)-depth;
  if(dx<83&&dz<80)warmTeaPaint(s.now??t??0,f.reduced);
  const show=dx<48&&dz<44;
  if(!show){if(scene)scene.visible=false;return [];}
  if(!scene)scene=begin(root,batch,light);
  scene.visible=true;
  return scene.userData.serve(s,t,f);
 };
}
