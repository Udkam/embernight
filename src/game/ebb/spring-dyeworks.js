import {Group,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {springDistance} from './spring-lens.js';
import {yardTools,finishYard,finishLight} from './spring-dyeworks-finish.js';
import {looms,silkMaterial,silkMesh} from './spring-dyeworks-silk.js';
import {dryingLine} from './spring-dyeworks-frame.js';
import {buildVats} from './spring-dyeworks-vats.js';
import {buildPans} from './spring-dyeworks-pans.js';
import {northBank} from './spring-dyeworks-bank.js';

export {fieldSurface} from './spring-dyeworks-bed.js';

const {cos,sin,hypot,abs,max}=Math;
const banks=[
 {name:'Azurite',x:256.7,z:-85.4,rx:10.8,rz:4.5,loom:looms[0],
  vat:{variant:'azure',x:249.21,y:.028,z:-82.954,yaw:-.274,scale:.846}},
 {name:'Cinnabar',x:275.5,z:-71.5,rx:4.3,rz:4.5,loom:looms[1],
  vat:{variant:'cinnabar',x:273.79,y:.102,z:-72.341,yaw:.296,scale:1.12}},
 {name:'Shoals',x:255.5,z:-66,rx:10.3,rz:3.2}
];

// A low survey may look back through a drying line from the old road.
// The ray below passes through the actor under the same mixed projection
// as springLens. Cut a small aperture through foreground cloth and poles.
const aperture=`
 uniform vec3 dyeFocus,dyeRay;
 float clearance(vec3 q){
  vec3 local=q-dyeFocus;
  float depth=dot(local,dyeRay);
  if(depth<.21)return 1.;
  vec3 offset=local-dyeRay*depth;
  return smoothstep(1.12,1.68,length(offset));
 }
`;
function finishes(light,wind,dawn,focus,ray){
 const silk=silkMaterial(wind,dawn,aperture),yard=light.material();
 yard.uniforms.printGain={value:0};
 for(const m of [silk,yard]){
  m.uniforms.dyeFocus={value:focus};
  m.uniforms.dyeRay={value:ray};
 }
 yard.fragmentShader=aperture+yard.fragmentShader.replace('if(wick.w>.001)',`
  float sight=clearance(world);
  if(sight<=.001 || (sight<.999&&hash(floor(gl_FragCoord.xy))>sight))discard;
  vec3 natural=base*(vec3(.58,.64,.706)+vec3(.52,.45,.341)*(.17+.83*h)*k+.11*u);
  natural+=.042*glint+.043*(coarse-.5);
  float bank=smoothstep(-.6,-.16,world.y);
  float dyke=1.-smoothstep(.11,.59,world.y);
  float earth=grit(vec2(world.x*.94,world.z*1.41+world.y*3.41)+.6*coarse);
  natural*=mix(.8,1.,bank);
  natural*=1.-dyke*(.28+.132*(.54-earth));
  c=mix(c,natural,.62+.29*dyke);
  ${finishLight}
  if(wick.w>.001)`);
 return {silk,yard};
}

function build(q,batch,materials,field){
 const group=new Group(),b=batch(),kit=yardTools(b);
 group.name='Dye'+q.name;
 buildPans(kit,field,q.name);
 if(q.name==='Azurite')northBank(kit);
 if(q.loom){
  dryingLine(kit,q.loom);
  buildVats(kit.surface,q.vat);
  const cloth=silkMesh(q.loom,materials.silk);
  cloth.name=group.name+'Silk';
  cloth.layers.set(paintOnlyLayer);
  group.add(cloth);
 }
 const bank=b.bake(materials.yard);
 finishYard(bank);
 bank.name=group.name+'Yard';
 group.add(bank);
 return group;
}

export function mountFieldArt({root,batch,light,field}){
 if(field.id!=='DyeFlat')return;
 const works=new Group(),lots=banks.map(q=>({...q}));
 works.name='DyeWorks';works.visible=false;root.add(works);
 const wind={value:0},dawn={value:0},focus=new Vector3(),ray=new Vector3();
 let materials;
 return function draw(s,f){
  const p=s.p;
  works.visible=false;
  if(s.spring!==true||!p||f.frontGarden||f.wardrobe||f.mode==='title')return;
  const vista=f.vista||0,theta=f.theta||0,phi=f.phi??.68;
  const slope=vista&&f.h?vista/springDistance(f):0;
  wind.value=f.reduced||s.fight?0:s.now||0;
  dawn.value=f.bloom||0;
  focus.set(p.x,(p.floor??0)+.71,p.y);
  ray.set(sin(theta)*cos(phi)+slope*((f.x??p.x)-p.x),
   sin(phi)+slope*((f.y??focus.y)-focus.y),cos(theta)*cos(phi)+slope*((f.z??p.y)-p.y)).normalize();
  for(const q of lots){
   const away=hypot(max(0,abs(p.x-q.x)-q.rx),max(0,abs(p.y-q.z)-q.rz));
   const inRange=f.atlas===true||away<32+51*vista+(q.node?.visible?3:0);
   if(inRange&&!q.node){
    materials??=finishes(light,wind,dawn,focus,ray);
    q.node=build(q,batch,materials,field);
    works.add(q.node);
   }
   if(q.node)q.node.visible=inRange;
   works.visible||=inRange;
  }
 };
}
