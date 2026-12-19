import {thresholdOpening,trimTownCanopy} from './town-clearance.js';

// Work on the local copy of a static swatch. The same material still
// receives the actor cutaway, the moving chain's flash and scene shadows.
function tone(mesh,leaves){
 const {color,uv}=mesh.geometry.attributes;
 if(!color||!uv)return;
 const copy=mesh.geometry.clone();
 const dye=copy.attributes.color;
 let changed=false;
 for(let i=0;i<color.count;i++){
  const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
  if(uv.getY(i)<.91){
   if(leaves){
    copy.attributes.uv.setY(i,1);
    dye.setXYZ(i,.126,.091,.052);
    changed=true;
   }
   continue;
  }
  if(leaves){
   if(r<.143||g>r*.57||b>.135)continue;
   const light=.023+.29*r+.32*g;
   const tip=g>.223;
   dye.setXYZ(i,light*(tip?.98:.54),light*(tip?.779:.614),light*(tip?.369:.53));
  }else{
   if(b<=r*1.31||g<r*1.1)continue;
   const dark=.021+.633*g+.15*b;
   dye.setXYZ(i,dark*1.29,dark*.69,dark*.341);
  }
  changed=true;
 }
 if(!changed)return;
 // This GLB may also be displayed in the title or early saves.
 return copy;
}

export function pierPalette(nodes){
 let state=false,slots;
 return enabled=>{
  if(enabled===state)return;
  state=enabled;
  if(!slots){
   slots=[];
   nodes.DocksProp2?.traverse(o=>{
    if(!o.isMesh)return;
    const modern=tone(o,true);
    if(modern)slots.push({o,modern,original:o.geometry});
   });
   nodes.Way0?.updateWorldMatrix(true,true);
   const cut=[thresholdOpening(-4.1,45.92,4.1,49.439,-.046,2.21)];
   nodes.Way0?.traverse(o=>{
    if(!o.isMesh)return;
    const original=o.geometry;
    if(trimTownCanopy(o,cut))slots.push({o,original,modern:o.geometry});
   });
  }
  for(const {o,modern,original} of slots)o.geometry=enabled?modern:original;
 };
}

// This clone is used exclusively by the modern opening.
export function bronzeGong(frame){
 frame.traverse(o=>{
  if(o.isMesh)o.geometry=tone(o,false)||o.geometry;
 });
}
