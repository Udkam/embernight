import {pierRead} from './pier-read.js';
import * as T from '../../vendor/three.min.js';
import {areas} from '../land.js';
import {contourSkinSteps} from '../terrain-skin.js';
import {harborGrade} from './harbor-layout.js';

const {min,max,abs,sin,cos,hypot}=Math,deck=areas.Docks;
const boundary=deck.bounds;
function deckEdge(x,y){
 let edge=Infinity;
 for(const w of boundary)edge=min(edge,(x-w.x)*w.nx+(y-w.y)*w.ny);
 return edge;
}
export function harborSkin(x,y){
 const old=deckEdge(x,y),local=harborGrade({x,y});
 if(old>=0)return {edge:max(old,local.edge),floor:0,id:'original'};
 return {edge:max(old,local.edge),floor:local.floor,id:local.edge>old?local.id:'original'};
}
function* harborSkinSteps(batch){
 yield* contourSkinSteps(batch,{
  bounds:[-16,25,45,76.5],pitch:.25,footer:'4e4a40',drop:1.65,
  sample:harborSkin,
  paint(v){
   const p=v.find(q=>q.edge>=0)||v[0];
   // Worn cobbles under the straight foot traffic to the pier, broad
   // compressed loading clay behind it, darker timbers in the wet berth.
   const focus=pierRead(p.x,p.y);
   const low=p.floor<-.27;
   const colour=low?'696555':p.y<67.3?focus.color:p.y>70?'756b56':'83735d';
   const shade=.966+.019*sin(p.x*.713+p.y*.392)+.017*cos(p.y*.418);
   return {colour,shade:p.y<67.3?focus.shade:shade};
  },
 });
}
export function buildHarborSkin(batch){for(const _ of harborSkinSteps(batch)){} }
export function mountHarbor(scene,parts,light,batch){
 const group=new T.Group(),mat=light.material();
 group.name='WorkingHarbor101';group.visible=false;scene.add(group);
 mat.uniforms.bakedClay.value=.077;
 let built=false,line=null,job=null;
 function attach(id){
  const obj=parts[id].clone(true);
  obj.visible=true;obj.traverse(q=>{if(q.isMesh)q.material=mat;});group.add(obj);return obj;
 }
 function* prepare(){
   const batches=batch();
   yield* harborSkinSteps(batches);
   // The ground previously used display-space colours directly as linear
   // light. Keep the stone and damp mortar darker than the working deck.
   const stone=batches.bake(mat),color=stone.geometry.attributes.color.array;
   for(let i=0;i<color.length;i++)if(i%4!==3)color[i]=color[i]**1.58;
   group.add(stone);
   line=attach('HarborDerrick101').getObjectByName('HarborLoadLine101');
   attach('HarborTally101');
   attach('HarborPunt101');
   built=true;
 }
 function advance(){
  if(built)return true;
  job??=prepare();
  if(job.next().done)job=null;
  return built;
 }
 function draw(s,t,f,show,pool){
  group.visible=show;
  if(!show)return;
  while(!advance()){}
  // A hung wire swings from the block; the crane's bearing never drifts.
  if(line)line.rotation.x=f.reduced?0:sin(t*1.46)*.043;
  const p=s.p;
  if(hypot(p.x-3.45,p.y-73.1)<11)pool.push({x:3.45,y:73.1,z:.88,w:.47});
 };
 draw.warm=advance;
 return draw;
}
