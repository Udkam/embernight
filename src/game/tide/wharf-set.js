import {wharfSurface} from './wharf-survey.js';
export const wharfLook=(s,f)=>!!s.tide&&s.run&&!f.wardrobe&&f.mode!=='title'&&!s.cut;
export function mountWharf(scene,parts,light){
 const floor=parts.WharfDeck97.clone(true),hall=parts.WharfHall97.clone(true);
 const roof=parts.WharfHallRoof97.clone(true),terrace=parts.WharfTerrace97.clone(true);
 const objects=[floor,hall,roof,terrace],matte=floor.getObjectByName('WharfQuietRefuge97');
 const material=light.material();material.transparent=true;material.depthWrite=false;
 roof.traverse(m=>{if(m.isMesh)m.material=material;});
 for(const x of objects){x.visible=false;scene.add(x);}
 return (s,f,pool)=>{
  const c=f.center,p=s.p,show=wharfLook(s,f)&&Math.abs(c.x)<37+c.w*.5&&Math.abs(c.z-57)<27+c.depth;
  for(const x of objects)x.visible=show;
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
