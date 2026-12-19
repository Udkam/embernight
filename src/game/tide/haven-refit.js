// Keep the previous exterior in early versions and the title. The western
// span also changes for earlier voyages whose grove cargo quay is open.
export function marketMask(s,f){
 if(!s.run||!s.tide?.voyage||s.cut||f.wardrobe||f.home||f.river||f.mode==='title')return 0;
 return s.tide.chronicle?.modern?3:s.p.groveRoot?2:0;
}

export function havenFixtures(nodes){
 const masks=new Map();
 for(const [id,mask] of [
  ['HavenFoundation',1],['HavenStone',1],['HavenFresco',1],['WindDrumEast',1],['WindDrumWest',1],
  ['HavenProp0',1],['HavenProp1',1],['HavenProp2',1],['HavenProp3',1],['Way5',1],['Way8',2],
 ]){
  nodes[id]?.traverse(o=>{if(o.isMesh)masks.set(o,mask);});
 }
 // Retire the mesh below each pivot; leave the normal road culler, the
 // prop fade and the film pass in control of their respective groups.
 let previous=0;
 return {masks,apply(s,f){
  const mask=marketMask(s,f);
  if(mask!==previous){
   for(const [mesh,bit] of masks)mesh.visible=!(bit&mask);
   previous=mask;
  }
  return mask;
 }};
}
