import {wharfSurface} from './wharf-survey.js';
import {mountHarbor} from './harbor-stage.js';
import {formerWestBerth,oldRopeworkTrim,trimTownCanopy} from './town-clearance.js';
export const wharfLook=(s,f)=>!!s.tide&&s.run&&!f.wardrobe&&f.mode!=='title'&&!s.cut;
export function mountWharf(scene,parts,light,batch){
 const floor=parts.WharfDeck97.clone(true),hall=parts.WharfHall97.clone(true);
 const roof=parts.WharfHallRoof97.clone(true),terrace=parts.WharfTerrace97.clone(true);
 const ropeworks=terrace.clone(true);ropeworks.name='HarborIntactRopeRack';
 ropeworks.updateMatrixWorld(true);ropeworks.traverse(o=>{if(o.isMesh)trimTownCanopy(o,oldRopeworkTrim);});
 const objects=[floor,hall,roof,terrace],matte=floor.getObjectByName('WharfQuietRefuge97');
 const finishHarbor=mountHarbor(scene,parts,light,batch);
 const raw=floor.getObjectByName('WharfStoneFoundation97');
 let berth=null,last=false;
 const material=light.material();material.transparent=true;material.depthWrite=false;
 roof.traverse(m=>{if(m.isMesh)m.material=material;});
 for(const x of [...objects,ropeworks]){x.visible=false;scene.add(x);}
 return (s,t,f,pool)=>{
  const c=f.center,p=s.p,show=wharfLook(s,f)&&Math.abs(c.x)<37+c.w*.5&&Math.abs(c.z-57)<27+c.depth;
  for(const x of objects)x.visible=show;
  const rebuild=show&&s.tide.voyage;
  terrace.visible=show&&!rebuild;ropeworks.visible=rebuild;
  if(!!rebuild!==last){
   last=!!rebuild;
   if(last&&!berth){
    berth=[];
    parts.Houseboats?.updateWorldMatrix(true,true);
    parts.Houseboats?.traverse(o=>{
      if(!o.isMesh)return;
      const old=o.geometry;
      if(trimTownCanopy(o,formerWestBerth))berth.push({o,old,cleared:o.geometry});
    });
   }
   for(const q of berth??[])q.o.geometry=last?q.cleared:q.old;
  }
  if(raw)raw.visible=!rebuild;
  finishHarbor(s,t,f,rebuild,pool);
  const isPractice=!!s.tide?.pressure;
  if(parts.Levee)parts.Levee.visible=!show||isPractice;
  if(parts.BrakeFins)parts.BrakeFins.visible=!show||isPractice;
  if(matte)matte.visible=!isPractice;
  if(!show)return;
  const within=Math.abs(p.y-58.22)<2.46 && p.x>14.48 && p.x<22.79;
  material.uniforms.fade.value=within?.16:1;
  const on=wharfSurface(p,.05,p.floor);
  if(on?.id==='gallery')pool.push({x:19.6,y:57.1,z:2.38,w:.72},{x:21.1,y:61.2,z:1.35,w:.8});
  if(on?.id==='terrace')pool.push({x:-18.39,y:72.1,z:2.38,w:.8});
 };
}
